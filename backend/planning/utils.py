from django.db.models import Sum
from compliance.models import ItemCategorization
from .models import APP, PPMP


def get_effective_budget_object(categorization, tenant):
    """Return a valid manual resolution, or a sufficiently confident AI choice."""
    manual_choice = categorization.resolved_budget_object
    if categorization.resolved_budget_object_id:
        if (
            manual_choice
            and manual_choice.active
            and manual_choice.tenant_id == tenant.id
        ):
            return manual_choice, "MANUAL"
        # A stale manual choice must be resolved again; do not fall back to AI.
        return None, None

    ai_choice = categorization.suggested_budget_object
    confidence = categorization.budget_object_confidence
    if (
        ai_choice
        and ai_choice.active
        and ai_choice.tenant_id == tenant.id
        and confidence is not None
        and confidence >= 70
    ):
        return ai_choice, "AI"

    return None, None

def generate_ppmp_number(ppmp):
    department_code = ppmp.department.code
    fiscal_year = ppmp.fiscal_year

    prefix = "PPMP" if ppmp.ppmp_type == "REGULAR" else "SPPMP"

    base_number = f"{prefix}-{department_code}-{fiscal_year}-"

    existing_numbers = PPMP.objects.filter(
        tenant=ppmp.tenant,
        department=ppmp.department,
        fiscal_year=fiscal_year,
        ppmp_type=ppmp.ppmp_type,
        ppmp_number__startswith=base_number
    ).exclude(
        id=ppmp.id
    ).values_list(
        "ppmp_number",
        flat=True
    )

    sequence = 1

    for number in existing_numbers:
        try:
            current_sequence = int(number.split("-")[-1])
            sequence = max(sequence, current_sequence + 1)
        except (ValueError, IndexError):
            continue

    return f"{base_number}{sequence:03d}"

def get_total_ppmp_planned_budget(department_budget, exclude_ppmp=None):
    """
    Calculate the total budget currently planned by PPMPs
    under the same DepartmentBudget.
    """

    ppmps = department_budget.ppmps.all()

    if exclude_ppmp:
        ppmps = ppmps.exclude(id=exclude_ppmp.id)

    return sum(
        ppmp.total_budget
        for ppmp in ppmps
    )


def synchronize_apps_for_ppmp(ppmp):
    """Recalculate every same-tenant, same-fiscal-year APP containing PPMP."""
    apps = APP.objects.select_for_update().filter(
        tenant_id=ppmp.tenant_id,
        fiscal_year=ppmp.fiscal_year,
        ppmps__id=ppmp.id,
    )

    for app in apps:
        synchronize_app_budget(app)


def synchronize_app_budget(app):
    """Recalculate an APP from its same-tenant, same-fiscal-year PPMPs."""
    app.total_budget = sum(
        attached_ppmp.total_budget
        for attached_ppmp in app.ppmps.filter(
            tenant_id=app.tenant_id,
            fiscal_year=app.fiscal_year,
        )
    )
    app.save(update_fields=["total_budget"])
    return app.total_budget


def get_reserved_ppmp_item_quantity(ppmp_item):
    from procurement.models import PurchaseRequestItem

    reserved = (
        PurchaseRequestItem.objects.filter(
            ppmp_item=ppmp_item,
            purchase_request__status__in=[
                "SUBMITTED",
                "UNDER_REVIEW",
                "APPROVED",
            ]
        )
        .aggregate(total=Sum("quantity"))["total"] or 0
    )

    return reserved


def is_item_analysis_current(item, categorization):
    """
    Check whether the latest AI analysis was performed
    using the PPMP item's current classification-related data.
    """

    if not categorization:
        return False

    return (
        categorization.analyzed_item_name == item.item_name
        and categorization.analyzed_description == item.description
        and categorization.analyzed_unit == item.unit
    )


def get_current_item_categorization(item):
    """
    Return the latest AI categorization only if it still
    matches the current PPMP item data.
    """

    categorization = (
        ItemCategorization.objects
        .filter(ppmp_item=item)
        .order_by("-analyzed_at")
        .first()
    )

    if not is_item_analysis_current(
        item,
        categorization
    ):
        return None

    return categorization
