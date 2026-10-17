from decimal import Decimal

from django.db import transaction
from django.db.models import Q, Sum

from planning.models import DepartmentBudget
from procurement.models import PurchaseRequestItem

from .models import PurchaseOrder


ACTIVE_PO_STATUSES = ("ISSUED", "ACCEPTED")


def get_purchase_request_for_po(po):
    """
    Resolve the Purchase Request associated with a Purchase Order.

    RFQ-based PO:
        PO -> RFQ -> Purchase Request

    Direct Acquisition PO:
        PO -> Procurement Activity -> Purchase Request
    """

    if po.rfq_id:
        return po.rfq.purchase_request

    if po.procurement_activity_id:
        return po.procurement_activity.purchase_request

    return None


def get_department_budget_for_po(po, *, lock=False):
    """
    Resolve the DepartmentBudget associated with a Purchase Order.

    The Purchase Request's items are expected to reference the PPMP items
    associated with the department budget.
    """

    purchase_request = get_purchase_request_for_po(po)

    if purchase_request is None:
        return None

    budget_ids = list(
        PurchaseRequestItem.objects
        .filter(
            purchase_request=purchase_request,
            ppmp_item__ppmp__department_budget__isnull=False,
        )
        .values_list(
            "ppmp_item__ppmp__department_budget_id",
            flat=True,
        )
        .distinct()
    )

    budget_ids = [budget_id for budget_id in budget_ids if budget_id]

    if not budget_ids:
        return None

    if len(budget_ids) > 1:
        raise ValueError(
            "The Purchase Request is linked to multiple Department Budgets."
        )

    queryset = DepartmentBudget.objects

    if lock:
        queryset = queryset.select_for_update()

    return queryset.get(
        id=budget_ids[0],
        tenant=po.tenant,
        department=purchase_request.department,
    )


def commit_purchase_order_budget(po):
    """
    Add this PO amount to the budget's active PO commitments.

    Call only when a PO transitions from DRAFT -> ISSUED.
    """

    with transaction.atomic():
        budget = get_department_budget_for_po(po, lock=True)

        if budget is None:
            return None

        budget.po_committed_budget = (
            budget.po_committed_budget + Decimal(po.amount or 0)
        )
        budget.save(update_fields=["po_committed_budget", "updated_at"])

        return budget


def release_purchase_order_budget(po):
    """
    Release this PO amount from the budget's active PO commitments.

    Call when an active PO transitions to REJECTED or CANCELLED.
    """

    with transaction.atomic():
        budget = get_department_budget_for_po(po, lock=True)

        if budget is None:
            return None

        release_amount = Decimal(po.amount or 0)

        budget.po_committed_budget = max(
            Decimal("0.00"),
            budget.po_committed_budget - release_amount,
        )
        budget.save(update_fields=["po_committed_budget", "updated_at"])

        return budget


def calculate_active_po_commitment(budget):
    """
    Recalculate active PO commitments for a DepartmentBudget.

    Includes both RFQ-based POs and Direct Acquisition POs.
    """

    budget_item_filter = Q(
        rfq__purchase_request__items__ppmp_item__ppmp__department_budget=budget
    ) | Q(
        procurement_activity__purchase_request__items__ppmp_item__ppmp__department_budget=budget
    )

    po_ids = (
        PurchaseOrder.objects
        .filter(
            tenant=budget.tenant,
            status__in=ACTIVE_PO_STATUSES,
        )
        .filter(budget_item_filter)
        .values_list("id", flat=True)
        .distinct()
    )

    return (
        PurchaseOrder.objects
        .filter(id__in=po_ids)
        .aggregate(total=Sum("amount"))
        .get("total")
        or Decimal("0.00")
    )


def sync_purchase_order_budget(budget):
    """
    Replace the stored PO commitment with the authoritative active-PO sum.
    """

    total = calculate_active_po_commitment(budget)

    budget.po_committed_budget = total
    budget.save(update_fields=["po_committed_budget", "updated_at"])

    return total