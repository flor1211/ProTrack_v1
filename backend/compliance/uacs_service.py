from django.core.exceptions import ValidationError
from django.db.models import F, Q

from .models import UACSObjectCode


UACS_CLASSIFICATION_DISPLAY = {
    "Personnel Services": "PS",
    "Maintenance and Other Operating Expenses": "MOOE",
    "Capital Outlays": "CO",
}


def eligible_uacs_object_codes():
    """Return current selectable Object Codes with a consistent Group parent."""
    return (
        UACSObjectCode.objects.filter(
            level=UACSObjectCode.LEVEL_OBJECT_CODE,
            is_current=True,
            is_selectable=True,
            parent__level=UACSObjectCode.LEVEL_GROUP,
            parent__is_current=True,
            classification=F("parent__classification"),
            sub_class=F("parent__sub_class"),
            group=F("parent__group"),
        )
        .exclude(status=UACSObjectCode.STATUS_INACTIVE)
        .select_related("parent")
        .order_by("uacs_code", "source_row_number", "pk")
    )


def eligible_uacs_sub_object_codes():
    """Return current Active children whose Object Code parent is selectable."""
    eligible_parent_ids = eligible_uacs_object_codes().values_list("pk", flat=True)
    return (
        UACSObjectCode.objects.filter(
            level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE,
            parent_id__in=eligible_parent_ids,
            parent__level=UACSObjectCode.LEVEL_OBJECT_CODE,
            parent__is_current=True,
            is_current=True,
            status=UACSObjectCode.STATUS_ACTIVE,
            classification=F("parent__classification"),
            sub_class=F("parent__sub_class"),
            group=F("parent__group"),
            object_code=F("parent__object_code"),
        )
        .order_by("uacs_code", "source_row_number", "pk")
    )


def eligible_uacs_catalogue_entries():
    """Return eligible Object Codes and active, resolved children of those codes."""
    eligible_ids = eligible_uacs_object_codes().values_list("pk", flat=True)
    return (
        UACSObjectCode.objects.filter(
            Q(
                level=UACSObjectCode.LEVEL_OBJECT_CODE,
                pk__in=eligible_ids,
            )
            | Q(
                level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE,
                parent_id__in=eligible_ids,
                parent__level=UACSObjectCode.LEVEL_OBJECT_CODE,
                parent__is_current=True,
                is_current=True,
                status=UACSObjectCode.STATUS_ACTIVE,
                classification=F("parent__classification"),
                sub_class=F("parent__sub_class"),
                group=F("parent__group"),
                object_code=F("parent__object_code"),
            )
        )
        .select_related("parent", "parent__parent")
        .order_by("uacs_code", "level", "source_row_number", "pk")
    )


def validate_uacs_object_code_selection(object_code_or_id):
    """Resolve and validate a UACS Object Code for a new selection.

    This deliberately excludes historical selections that have since become
    inactive or non-selectable; callers should continue to display those by FK.
    """
    object_code_id = getattr(object_code_or_id, "pk", object_code_or_id)
    try:
        object_code = eligible_uacs_object_codes().filter(
            pk=object_code_id
        ).first()
    except (TypeError, ValueError, ValidationError):
        object_code = None

    if object_code is None:
        raise ValidationError(
            "The selected UACS Object Code does not exist or is not eligible for new selections."
        )
    return object_code



def validate_uacs_sub_object_code_selection(
    sub_object_code_or_id,
    object_code_or_id,
):
    """
    Validate a Sub-Object Code and ensure it belongs to
    the selected eligible Object Code.
    """
    object_code_id = getattr(object_code_or_id, "pk", object_code_or_id)
    sub_object_code_id = getattr(
        sub_object_code_or_id, "pk", sub_object_code_or_id
    )

    # Validate the parent Object Code first.
    object_code = validate_uacs_object_code_selection(object_code_id)

    try:
        sub_object_code = (
            eligible_uacs_sub_object_codes()
            .select_related("parent")
            .filter(
                pk=sub_object_code_id,
                parent_id=object_code.pk,
            )
            .first()
        )
    except (TypeError, ValueError, ValidationError):
        sub_object_code = None

    if sub_object_code is None:
        raise ValidationError(
            "The selected Sub-Object Code does not exist, is not "
            "eligible, or does not belong to the selected Object Code."
        )

    return sub_object_code
