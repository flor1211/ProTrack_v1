from django.db.models import Sum
from compliance.models import ItemCategorization

def get_reserved_ppmp_item_quantity(ppmp_item):
    from procurement.models import PurchaseRequestItem

    reserved = (
        PurchaseRequestItem.objects.filter(
            ppmp_item=ppmp_item,
            purchase_request__status__in=[
                "SUBMITTED",
                "UNDER_REVIEW",
                "APPROVED",
                "BAC_REVIEW",
                "BAC_RECOMMENDED",
                "BAC_RETURNED",
            ]
        )
        .aggregate(total=Sum("quantity"))["total"] or 0
    )

    return reserved


def sync_ppmp_budget_commitment(ppmp, old_total, new_total):
    """
    Synchronize DepartmentBudget.committed_budget when
    an approved PPMP's total budget changes.
    """

    if ppmp.status != "APPROVED":
        return

    difference = new_total - old_total

    if difference == 0:
        return

    department_budget = ppmp.department_budget

    department_budget.committed_budget += difference

    department_budget.save(
        update_fields=["committed_budget"]
    )

def sync_app_budget(ppmp):
    """
    Recalculate the total budget of every APP that contains
    the given PPMP.
    """

    apps = ppmp.apps.all()

    for app in apps:
        new_total = sum(
            attached_ppmp.total_budget
            for attached_ppmp in app.ppmps.all()
        )

        app.total_budget = new_total
        app.save(
            update_fields=["total_budget"]
        )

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