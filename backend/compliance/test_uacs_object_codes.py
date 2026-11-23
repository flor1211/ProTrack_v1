import uuid
from pathlib import Path

from django.core.management import call_command
from django.core.management.base import CommandError
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.test import TestCase
from openpyxl import Workbook

from compliance.models import UACSObjectCode


HEADERS = [
    "Classification",
    "Sub-Class",
    "Group",
    "Object Code",
    "Sub-Object Code",
    "UACS",
    "Status",
]


class UACSObjectCodeModelTests(TestCase):
    def make_record(self, **overrides):
        values = {
            "level": UACSObjectCode.LEVEL_OBJECT_CODE,
            "classification": "Expenses",
            "sub_class": "Personnel Services",
            "group": "Salaries and Wages",
            "object_code": "Salaries and Wages - Regular",
            "uacs_code": "5010101000",
            "status": None,
            "is_selectable": False,
            "source_file": "reference.xlsx",
            "source_version": "reference",
            "source_row_number": 2,
            "source_sha256": "a" * 64,
        }
        values.update(overrides)
        return UACSObjectCode.objects.create(**values)

    def test_active_object_code_can_be_selectable(self):
        parent = self.make_record(
            level=UACSObjectCode.LEVEL_GROUP,
            object_code="",
            group="Salaries and Wages",
            uacs_code="5010100000",
        )
        record = self.make_record(
            source_row_number=3,
            parent=parent,
            status=None,
            is_selectable=True,
        )
        self.make_record(
            source_row_number=4,
            parent=record,
            level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE,
            sub_object_code="Basic Salary",
            uacs_code="5010101001",
            status="Active",
        )
        record.full_clean()
        self.assertTrue(record.is_selectable)

    def test_model_validation_requires_an_active_child(self):
        group = self.make_record(
            level=UACSObjectCode.LEVEL_GROUP,
            object_code="",
            group="Salaries and Wages",
            uacs_code="5010100000",
        )
        record = self.make_record(
            source_row_number=3,
            parent=group,
            status=None,
            is_selectable=True,
        )
        with self.assertRaises(ValidationError):
            record.full_clean()

    def test_inactive_object_code_cannot_be_selectable(self):
        group = self.make_record(
            level=UACSObjectCode.LEVEL_GROUP,
            object_code="",
            group="Salaries and Wages",
            uacs_code="5010100000",
        )
        object_code = self.make_record(
            source_row_number=3,
            parent=group,
            status=None,
        )
        self.make_record(
            source_row_number=4,
            parent=object_code,
            level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE,
            sub_object_code="Legacy Pay",
            status="Inactive",
        )
        object_code.is_selectable = True
        with self.assertRaises(ValidationError):
            object_code.full_clean()

    def test_sub_object_code_cannot_be_selectable(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            group = self.make_record(
                level=UACSObjectCode.LEVEL_GROUP,
                object_code="",
                group="Salaries and Wages",
                uacs_code="5010100000",
            )
            parent = self.make_record(
                source_row_number=3,
                parent=group,
                level=UACSObjectCode.LEVEL_OBJECT_CODE,
                status="Active",
                is_selectable=True,
            )
            self.make_record(
                source_row_number=4,
                level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE,
                parent=parent,
                sub_object_code="Basic Salary",
                status="Active",
                is_selectable=True,
            )

    def test_parent_and_child_relationship_is_preserved(self):
        parent = self.make_record(
            level=UACSObjectCode.LEVEL_GROUP,
            object_code="",
            group="Salaries and Wages",
            uacs_code="5010100000",
        )
        child = self.make_record(
            source_row_number=3,
            parent=parent,
            object_code="Salaries and Wages - Regular",
            uacs_code="5010101000",
        )
        self.assertEqual(child.parent_id, parent.id)
        self.assertEqual(parent.children.get(), child)

    def test_duplicate_uacs_codes_are_allowed_across_source_rows(self):
        first = self.make_record()
        second = self.make_record(
            source_row_number=3,
            level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE,
            sub_object_code="Basic Salary - Civilian",
            status="Active",
            uacs_code=first.uacs_code,
        )
        self.assertEqual(first.uacs_code, second.uacs_code)

    def test_source_version_and_row_are_unique(self):
        self.make_record()
        with self.assertRaises(IntegrityError), transaction.atomic():
            self.make_record(uacs_code="5010101001")


class UACSImportCommandTests(TestCase):
    def write_workbook(self, rows, filename=None):
        workbook = Workbook()
        sheet = workbook.active
        sheet.title = "UACS Code"
        sheet.append(HEADERS)
        for row in rows:
            sheet.append(row)
        filename = filename or f".test-uacs-{uuid.uuid4().hex}.xlsx"
        path = Path(__file__).resolve().parent / filename
        self.addCleanup(lambda: path.unlink(missing_ok=True))
        workbook.save(path)
        workbook.close()
        return path

    def test_import_preserves_hierarchy_status_and_selectability(self):
        path = self.write_workbook([
            ["Expenses", None, None, None, None, "5000000000", None],
            ["Expenses", "Personnel Services", None, None, None, "5010000000", None],
            ["Expenses", "Personnel Services", "Salaries and Wages", None, None, "5010100000", None],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Salaries and Wages - Regular", None, "5010101000", None],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Salaries and Wages - Regular", "Basic Salary", "5010101001", "Active"],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Salaries and Wages - Regular", "Legacy Salary", "5010101002", "Inactive"],
        ])

        call_command("import_uacs_object_codes", file=str(path), verbosity=0)

        records = list(UACSObjectCode.objects.order_by("source_row_number"))
        self.assertEqual(len(records), 6)
        object_code, sub_object, inactive_sub_object = records[3:]
        self.assertEqual(object_code.level, UACSObjectCode.LEVEL_OBJECT_CODE)
        self.assertIsNone(object_code.status)
        self.assertTrue(object_code.is_selectable)
        self.assertEqual(sub_object.parent_id, object_code.id)
        self.assertEqual(sub_object.status, "Active")
        self.assertFalse(sub_object.is_selectable)
        self.assertEqual(inactive_sub_object.status, "Inactive")
        self.assertFalse(inactive_sub_object.is_selectable)
        self.assertEqual(records[2].parent_id, records[1].id)
        self.assertEqual(records[1].parent_id, records[0].id)

    def test_repeated_import_is_idempotent_and_updates_existing_rows(self):
        path = self.write_workbook([
            ["Expenses", "Personnel Services", "Salaries and Wages", "Regular", None, "5010101000", None],
        ])
        call_command("import_uacs_object_codes", file=str(path), verbosity=0)
        first_id = UACSObjectCode.objects.get().id
        call_command("import_uacs_object_codes", file=str(path), verbosity=0)
        self.assertEqual(UACSObjectCode.objects.count(), 1)
        self.assertEqual(UACSObjectCode.objects.get().id, first_id)

    def test_missing_status_remains_unresolved_not_active(self):
        path = self.write_workbook([
            ["Expenses", "Personnel Services", "Salaries and Wages", "Regular", None, "5010101000", None],
        ])
        call_command("import_uacs_object_codes", file=str(path), verbosity=0)
        record = UACSObjectCode.objects.get()
        self.assertIsNone(record.status)
        self.assertFalse(record.is_selectable)

    def test_missing_uacs_code_fails_without_partial_import(self):
        path = self.write_workbook([
            ["Expenses", None, None, None, None, None, None],
        ])
        with self.assertRaises(CommandError):
            call_command("import_uacs_object_codes", file=str(path), verbosity=0)
        self.assertEqual(UACSObjectCode.objects.count(), 0)

    def test_repeated_uacs_values_are_imported_as_separate_hierarchy_rows(self):
        path = self.write_workbook([
            ["Expenses", "Personnel Services", "Salaries and Wages", "Regular", None, "5010101000", None],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Regular", "Basic Salary", "5010101000", "Active"],
        ])
        call_command("import_uacs_object_codes", file=str(path), verbosity=0)
        records = list(UACSObjectCode.objects.order_by("source_row_number"))
        self.assertEqual(len(records), 2)
        self.assertEqual(records[0].uacs_code, records[1].uacs_code)
        self.assertNotEqual(records[0].level, records[1].level)
        self.assertEqual(records[1].parent_id, records[0].id)

    def test_new_source_version_archives_prior_records_without_deleting_them(self):
        row = ["Expenses", "Personnel Services", "Salaries and Wages", "Regular", None, "5010101000", None]
        old_path = self.write_workbook([row], "test-uacs-v1.xlsx")
        new_path = self.write_workbook([row], "test-uacs-v2.xlsx")
        call_command("import_uacs_object_codes", file=str(old_path), verbosity=0)
        call_command("import_uacs_object_codes", file=str(new_path), verbosity=0)

        old_record = UACSObjectCode.objects.get(source_version="test-uacs-v1")
        new_record = UACSObjectCode.objects.get(source_version="test-uacs-v2")
        self.assertFalse(old_record.is_current)
        self.assertTrue(new_record.is_current)
        self.assertEqual(UACSObjectCode.objects.count(), 2)

    def test_active_inactive_mixed_and_childless_object_selectability(self):
        path = self.write_workbook([
            ["Expenses", None, None, None, None, "5000000000", None],
            ["Expenses", "Personnel Services", None, None, None, "5010000000", None],
            ["Expenses", "Personnel Services", "Salaries and Wages", None, None, "5010100000", None],
            # The active child precedes its parent Object Code row.
            ["Expenses", "Personnel Services", "Salaries and Wages", "Regular", "Basic Salary", "5010101001", "Active"],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Regular", None, "5010101000", None],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Contractual", None, "5010102000", None],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Contractual", "Legacy Pay", "5010102001", "Inactive"],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Mixed", None, "5010103000", None],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Mixed", "Legacy Pay", "5010103002", "Inactive"],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Mixed", "Current Pay", "5010103001", "Active"],
            ["Expenses", "Personnel Services", "Salaries and Wages", "No Children", None, "5010104000", None],
        ])
        call_command("import_uacs_object_codes", file=str(path), verbosity=0)

        objects = {
            row.object_code: row
            for row in UACSObjectCode.objects.filter(
                level=UACSObjectCode.LEVEL_OBJECT_CODE
            )
        }
        self.assertTrue(objects["Regular"].is_selectable)
        self.assertEqual(
            objects["Regular"].children.get().uacs_code,
            "5010101001",
        )
        self.assertFalse(objects["Contractual"].is_selectable)
        self.assertTrue(objects["Mixed"].is_selectable)
        self.assertFalse(objects["No Children"].is_selectable)

    def test_missing_parent_is_not_guessed_from_previous_object(self):
        path = self.write_workbook([
            ["Expenses", None, None, None, None, "5000000000", None],
            ["Expenses", "Personnel Services", None, None, None, "5010000000", None],
            ["Expenses", "Personnel Services", "Salaries and Wages", None, None, "5010100000", None],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Regular", None, "5010101000", None],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Regular", "Basic Salary", "5010101001", "Active"],
            ["Expenses", "Personnel Services", "Salaries and Wages", "Orphan", "Unmatched Pay", "5090901001", "Active"],
        ])
        call_command("import_uacs_object_codes", file=str(path), verbosity=0)

        orphan = UACSObjectCode.objects.get(uacs_code="5090901001")
        regular = UACSObjectCode.objects.get(uacs_code="5010101000")
        self.assertIsNone(orphan.parent_id)
        self.assertEqual(regular.children.count(), 1)
        self.assertTrue(regular.is_selectable)
