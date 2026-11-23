import hashlib
import uuid
from collections import Counter, defaultdict
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone
from openpyxl import load_workbook

from compliance.models import UACSObjectCode


EXPECTED_HEADERS = [
    "Classification",
    "Sub-Class",
    "Group",
    "Object Code",
    "Sub-Object Code",
    "UACS",
    "Status",
]

PATH_INDEXES_BY_LEVEL = {
    UACSObjectCode.LEVEL_CLASSIFICATION: (0,),
    UACSObjectCode.LEVEL_SUB_CLASS: (0, 1),
    UACSObjectCode.LEVEL_GROUP: (0, 1, 2),
    UACSObjectCode.LEVEL_OBJECT_CODE: (0, 1, 2, 3),
    UACSObjectCode.LEVEL_SUB_OBJECT_CODE: (0, 1, 2, 3, 4),
}

PARENT_LEVEL_BY_LEVEL = {
    UACSObjectCode.LEVEL_SUB_CLASS: UACSObjectCode.LEVEL_CLASSIFICATION,
    UACSObjectCode.LEVEL_GROUP: UACSObjectCode.LEVEL_SUB_CLASS,
    UACSObjectCode.LEVEL_OBJECT_CODE: UACSObjectCode.LEVEL_GROUP,
    UACSObjectCode.LEVEL_SUB_OBJECT_CODE: UACSObjectCode.LEVEL_OBJECT_CODE,
}

BATCH_SIZE = 100

def _clean(value):
    if value is None:
        return ""
    return " ".join(str(value).split())


def _code(value):
    """Read codes as strings and retain zero padding if the cell is numeric."""
    if value is None or value == "":
        return ""
    if isinstance(value, int):
        return f"{value:010d}"
    if isinstance(value, float) and value.is_integer():
        return f"{int(value):010d}"
    return _clean(value)


def _row_level(values):
    if values[4]:
        return UACSObjectCode.LEVEL_SUB_OBJECT_CODE
    if values[3]:
        return UACSObjectCode.LEVEL_OBJECT_CODE
    if values[2]:
        return UACSObjectCode.LEVEL_GROUP
    if values[1]:
        return UACSObjectCode.LEVEL_SUB_CLASS
    if values[0]:
        return UACSObjectCode.LEVEL_CLASSIFICATION
    return None


def _parent_key(level, names):
    parent_level = PARENT_LEVEL_BY_LEVEL.get(level)
    if not parent_level:
        return None
    parent_path = tuple(
        names[index] for index in PATH_INDEXES_BY_LEVEL[parent_level]
    )
    return parent_level, parent_path


def _is_code_descendant(parent_code, child_code):
    """Use the significant UACS prefix; trailing zero positions vary by level."""
    significant_parent = parent_code.rstrip("0")
    return bool(significant_parent) and child_code.startswith(significant_parent)


def _batches(items, batch_size=BATCH_SIZE):
    for start in range(0, len(items), batch_size):
        yield items[start : start + batch_size]


class Command(BaseCommand):
    help = "Import the versioned UACS object-code hierarchy from an Excel workbook."

    def add_arguments(self, parser):
        parser.add_argument("--file", required=True, help="Path to the UACS Excel workbook.")

    def handle(self, *args, **options):
        workbook_path = Path(options["file"]).expanduser().resolve()
        if not workbook_path.is_file():
            raise CommandError(f"Workbook does not exist: {workbook_path}")

        digest = hashlib.sha256(workbook_path.read_bytes()).hexdigest()
        source_file = workbook_path.name
        source_version = workbook_path.stem
        try:
            workbook = load_workbook(workbook_path, data_only=True, read_only=True)
        except Exception as exc:
            raise CommandError(f"Unable to read workbook: {exc}") from exc

        try:
            if not workbook.worksheets:
                raise CommandError("Workbook has no worksheets.")
            sheet = workbook.active
            headers = [_clean(cell.value) for cell in sheet[1]]
            if headers != EXPECTED_HEADERS:
                raise CommandError(
                    f"Unexpected columns in {sheet.title!r}: {headers!r}; "
                    f"expected {EXPECTED_HEADERS!r}."
                )

            rows = []
            stats = Counter()
            code_counts = Counter()
            for row_number, raw_values in enumerate(
                sheet.iter_rows(min_row=2, values_only=True), start=2
            ):
                values = list(raw_values)
                values.extend([None] * (len(EXPECTED_HEADERS) - len(values)))
                names = [_clean(value) for value in values[:5]]
                code = _code(values[5])
                raw_status = _clean(values[6])
                level = _row_level(names)

                if not any(names) and not code and not raw_status:
                    stats["blank_rows"] += 1
                    continue
                if not level or not code:
                    raise CommandError(
                        f"Row {row_number} has hierarchy data but no valid level or UACS code."
                    )
                if raw_status not in ("", "Active", "Inactive"):
                    stats["unrecognized_status"] += 1
                    status = None
                else:
                    status = raw_status or None

                record = {
                    "row_number": row_number,
                    "names": names,
                    "level": level,
                    "code": code,
                    "status": status,
                }
                rows.append(record)
                stats["duplicate_uacs_rows"] += int(code_counts[code] > 0)
                code_counts[code] += 1
                if len(rows) % BATCH_SIZE == 0:
                    self.stdout.write(f"Read {len(rows)} UACS data rows...")

            if not rows:
                raise CommandError("Workbook contains no UACS data rows.")

            parent_candidates = defaultdict(list)
            for record in rows:
                key = (
                    record["level"],
                    tuple(
                        record["names"][index]
                        for index in PATH_INDEXES_BY_LEVEL[record["level"]]
                    ),
                )
                parent_candidates[key].append(record["row_number"])

            with transaction.atomic():
                existing_nodes = {
                    node.source_row_number: node
                    for node in UACSObjectCode.objects.filter(
                        source_version=source_version
                    )
                }
                imported_nodes = {}
                new_nodes = []
                changed_nodes = []
                updated_row_numbers = set()
                imported_at = timezone.now()
                scalar_fields = [
                    "level",
                    "classification",
                    "sub_class",
                    "group",
                    "object_code",
                    "sub_object_code",
                    "uacs_code",
                    "status",
                    "is_selectable",
                    "is_current",
                    "source_file",
                    "source_sha256",
                    "imported_at",
                ]

                for record in rows:
                    names = record["names"]
                    node = existing_nodes.get(record["row_number"])
                    created = node is None
                    if created:
                        node = UACSObjectCode(
                            id=uuid.uuid4(),
                            source_version=source_version,
                            source_row_number=record["row_number"],
                            parent=None,
                        )

                    values = {
                        "level": record["level"],
                        "classification": names[0],
                        "sub_class": names[1],
                        "group": names[2],
                        "object_code": names[3],
                        "sub_object_code": names[4],
                        "uacs_code": record["code"],
                        "status": record["status"],
                        "is_current": True,
                        "source_file": source_file,
                        "source_sha256": digest,
                    }
                    if created:
                        for field, value in values.items():
                            setattr(node, field, value)
                        node.is_selectable = False
                        node.imported_at = imported_at
                        new_nodes.append(node)
                        stats["created"] += 1
                    else:
                        changed = any(
                            getattr(node, field) != value
                            for field, value in values.items()
                        )
                        if changed:
                            for field, value in values.items():
                                setattr(node, field, value)
                            node.is_selectable = False
                            node.imported_at = imported_at
                            changed_nodes.append(node)
                            updated_row_numbers.add(record["row_number"])

                    imported_nodes[record["row_number"]] = node

                for batch_number, batch in enumerate(_batches(new_nodes), start=1):
                    UACSObjectCode.objects.bulk_create(batch, batch_size=BATCH_SIZE)
                    self.stdout.write(
                        f"Inserted {min(batch_number * BATCH_SIZE, len(new_nodes))}"
                        f"/{len(new_nodes)} new records..."
                    )

                for batch_number, batch in enumerate(
                    _batches(changed_nodes), start=1
                ):
                    UACSObjectCode.objects.bulk_update(
                        batch,
                        scalar_fields,
                        batch_size=BATCH_SIZE,
                    )
                    updated_row_numbers.update(
                        node.source_row_number for node in batch
                    )
                    self.stdout.write(
                        f"Updated {min(batch_number * BATCH_SIZE, len(changed_nodes))}"
                        f"/{len(changed_nodes)} existing records..."
                    )

                parent_updates = []
                active_child_parent_ids = set()
                inactive_child_parent_ids = set()
                for record in rows:
                    node = imported_nodes[record["row_number"]]
                    parent_key = _parent_key(
                        record["level"], record["names"]
                    )
                    matching_parent_rows = []
                    if parent_key is not None:
                        matching_parent_rows = [
                            parent_row_number
                            for parent_row_number in parent_candidates.get(parent_key, [])
                            if _is_code_descendant(
                                imported_nodes[parent_row_number].uacs_code,
                                record["code"],
                            )
                        ]

                    if parent_key is None or len(matching_parent_rows) != 1:
                        expected_parent = None
                        if parent_key is not None:
                            stats["unresolved_parents"] += 1
                        if len(matching_parent_rows) > 1:
                            stats["ambiguous_parents"] += 1
                    else:
                        expected_parent = imported_nodes[matching_parent_rows[0]]

                    if node.parent_id != getattr(expected_parent, "id", None):
                        node.parent = expected_parent
                        if node.is_selectable:
                            node.is_selectable = False
                        parent_updates.append(node)
                        if record["row_number"] in existing_nodes:
                            updated_row_numbers.add(record["row_number"])

                    if node.level == UACSObjectCode.LEVEL_SUB_OBJECT_CODE and node.parent_id:
                        if node.status == UACSObjectCode.STATUS_ACTIVE:
                            active_child_parent_ids.add(node.parent_id)
                        elif node.status == UACSObjectCode.STATUS_INACTIVE:
                            inactive_child_parent_ids.add(node.parent_id)

                for batch_number, batch in enumerate(
                    _batches(parent_updates), start=1
                ):
                    UACSObjectCode.objects.bulk_update(
                        batch,
                        ["parent", "is_selectable"],
                        batch_size=BATCH_SIZE,
                    )
                    self.stdout.write(
                        f"Linked {min(batch_number * BATCH_SIZE, len(parent_updates))}"
                        f"/{len(parent_updates)} hierarchy rows..."
                    )

                selectable_objects = []
                for record in rows:
                    node = imported_nodes[record["row_number"]]
                    if node.level != UACSObjectCode.LEVEL_OBJECT_CODE:
                        continue
                    should_be_selectable = (
                        node.parent_id is not None
                        and node.id in active_child_parent_ids
                    )
                    if node.is_selectable != should_be_selectable:
                        node.is_selectable = should_be_selectable
                        selectable_objects.append(node)
                        if record["row_number"] in existing_nodes:
                            updated_row_numbers.add(record["row_number"])
                    if should_be_selectable:
                        stats["selectable"] += 1
                    elif node.id in inactive_child_parent_ids and node.id not in active_child_parent_ids:
                        stats["inactive_only_objects"] += 1
                    else:
                        stats["unresolved_objects"] += 1

                UACSObjectCode.objects.bulk_update(
                    selectable_objects,
                    ["is_selectable"],
                    batch_size=BATCH_SIZE,
                )

                UACSObjectCode.objects.exclude(source_version=source_version).filter(
                    is_current=True
                ).update(
                    is_current=False,
                    is_selectable=False,
                )
                UACSObjectCode.objects.filter(
                    source_version=source_version,
                    is_current=True,
                    source_row_number__gt=max(r["row_number"] for r in rows),
                ).update(is_current=False, is_selectable=False)

                stats["updated"] = len(updated_row_numbers)
                stats["unchanged"] = len(rows) - len(new_nodes) - len(updated_row_numbers)

            stats["imported"] = len(rows)
            stats["active"] = sum(
                record["status"] == UACSObjectCode.STATUS_ACTIVE for record in rows
            )
            stats["inactive"] = sum(
                record["status"] == UACSObjectCode.STATUS_INACTIVE for record in rows
            )
            stats["unresolved_status"] = sum(
                record["status"] is None for record in rows
            )
        finally:
            workbook.close()

        existing_for_version = UACSObjectCode.objects.filter(source_version=source_version).count()
        self.stdout.write(self.style.SUCCESS("UACS import complete"))
        self.stdout.write(f"Source file: {source_file}")
        self.stdout.write(f"Source version: {source_version}")
        self.stdout.write(f"Workbook rows: {len(rows) + stats['blank_rows']}")
        self.stdout.write(f"Imported rows this run: {stats['imported']}")
        self.stdout.write(f"Created: {stats['created']}; updated: {stats['updated']}")
        self.stdout.write(f"Unchanged: {stats['unchanged']}")
        self.stdout.write(f"Records stored for version: {existing_for_version}")
        self.stdout.write(f"Selectable Object Codes: {stats['selectable']}")
        self.stdout.write(f"Inactive-only Object Codes: {stats['inactive_only_objects']}")
        self.stdout.write(f"Unresolved Object Codes: {stats['unresolved_objects']}")
        self.stdout.write(f"Active statuses: {stats['active']}; inactive statuses: {stats['inactive']}")
        self.stdout.write(f"Unresolved/missing statuses: {stats['unresolved_status']}")
        self.stdout.write(f"Rows with a repeated UACS value: {stats['duplicate_uacs_rows']}")
        self.stdout.write(f"Rows with unresolved parent: {stats['unresolved_parents']}")
        self.stdout.write(f"Rows with ambiguous parent: {stats['ambiguous_parents']}")
        self.stdout.write(f"Blank rows skipped: {stats['blank_rows']}")
        self.stdout.write(f"Unrecognized statuses: {stats['unrecognized_status']}")
