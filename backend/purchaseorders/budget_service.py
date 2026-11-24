from decimal import Decimal, ROUND_DOWN, ROUND_HALF_UP

from django.db import transaction
from django.db.models import Count, Q, Sum

from planning.models import DepartmentBudget
from procurement.models import PurchaseRequestItem
from rfq.consolidation_service import validate_consolidated_budget_lineage
from rfq.models import RFQItemAllocation

from .models import PurchaseOrder, PurchaseOrderBudgetAllocation


ACTIVE_PO_STATUSES = ("ISSUED", "ACCEPTED")
CENT = Decimal("0.01")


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
        allocations = list(
            PurchaseOrderBudgetAllocation.objects.filter(purchase_order=po)
            .select_related("department_budget")
            .order_by("department_budget_id", "id")
        )
        if allocations:
            if sum((Decimal(row.amount) for row in allocations), Decimal("0.00")) != Decimal(po.amount).quantize(CENT, rounding=ROUND_HALF_UP):
                raise ValueError("PO budget allocations do not equal the PO amount.")
            budget_amounts = {}
            for allocation in allocations:
                budget_amounts[allocation.department_budget_id] = (
                    budget_amounts.get(allocation.department_budget_id, Decimal("0.00"))
                    + Decimal(allocation.amount)
                )
            budgets = {
                budget.id: budget
                for budget in DepartmentBudget.objects.select_for_update()
                .filter(id__in=sorted(budget_amounts, key=str))
                .order_by("id")
            }
            if len(budgets) != len(budget_amounts):
                raise ValueError("A PO budget allocation references a missing DepartmentBudget.")
            for budget_id, amount in budget_amounts.items():
                budget = budgets[budget_id]
                budget.po_committed_budget = Decimal(budget.po_committed_budget) + amount
                budget.save(update_fields=["po_committed_budget", "updated_at"])
            return list(budgets.values())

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
        allocations = list(
            PurchaseOrderBudgetAllocation.objects.filter(purchase_order=po)
            .select_related("department_budget")
            .order_by("department_budget_id", "id")
        )
        if allocations:
            budget_amounts = {}
            for allocation in allocations:
                budget_amounts[allocation.department_budget_id] = (
                    budget_amounts.get(allocation.department_budget_id, Decimal("0.00"))
                    + Decimal(allocation.amount)
                )
            budgets = {
                budget.id: budget
                for budget in DepartmentBudget.objects.select_for_update()
                .filter(id__in=sorted(budget_amounts, key=str))
                .order_by("id")
            }
            if len(budgets) != len(budget_amounts):
                raise ValueError("A PO budget allocation references a missing DepartmentBudget.")
            for budget_id, amount in budget_amounts.items():
                budget = budgets[budget_id]
                if Decimal(budget.po_committed_budget) < amount:
                    raise ValueError("The DepartmentBudget commitment is smaller than the PO amount to release.")
                budget.po_committed_budget = Decimal(budget.po_committed_budget) - amount
                budget.save(update_fields=["po_committed_budget", "updated_at"])
            return list(budgets.values())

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


def calculate_consolidated_budget_breakdown(rfq, quotation):
    """Build cent-exact departmental amounts for every source RFQ allocation.

    Fractional-cent remainders are assigned by largest remainder within each
    RFQ item so its source rows reconcile exactly to the quoted line total.
    """
    errors = validate_consolidated_budget_lineage(rfq, rfq.tenant)
    if errors:
        raise ValueError(errors)

    quote_lines = {
        line.rfq_item_id: line
        for line in quotation.items.select_related("rfq_item").all()
    }
    breakdown = []
    for rfq_item in rfq.items.order_by("id"):
        quote_line = quote_lines.get(rfq_item.id)
        if quote_line is None or Decimal(quote_line.quantity) != Decimal(rfq_item.quantity):
            raise ValueError(f"The awarded quotation is incomplete for RFQ item {rfq_item.item_name}.")
        allocations = list(
            RFQItemAllocation.objects.filter(rfq_item=rfq_item)
            .select_related(
                "pr_item__purchase_request__department",
                "pr_item__ppmp_item__ppmp__department_budget",
            )
            .order_by("pr_item_id", "id")
        )
        unit_price = Decimal(quote_line.unit_price)
        raw_amounts = [Decimal(row.quantity) * unit_price for row in allocations]
        target_total = (Decimal(rfq_item.quantity) * unit_price).quantize(CENT, rounding=ROUND_HALF_UP)
        rounded_down = [amount.quantize(CENT, rounding=ROUND_DOWN) for amount in raw_amounts]
        cents_to_assign = int((target_total - sum(rounded_down, Decimal("0.00"))) / CENT)
        remainder_order = sorted(
            range(len(allocations)),
            key=lambda index: (raw_amounts[index] - rounded_down[index], -index),
            reverse=True,
        )
        amounts = list(rounded_down)
        for index in remainder_order[:cents_to_assign]:
            amounts[index] += CENT

        for allocation, amount in zip(allocations, amounts):
            budget = allocation.pr_item.ppmp_item.ppmp.department_budget
            breakdown.append({
                "rfq_item": rfq_item,
                "rfq_item_allocation": allocation,
                "department_budget": budget,
                "quantity": Decimal(allocation.quantity),
                "amount": amount,
                "unit_price": unit_price,
            })
    if sum((row["amount"] for row in breakdown), Decimal("0.00")) != Decimal(quotation.total_amount).quantize(CENT, rounding=ROUND_HALF_UP):
        raise ValueError("Departmental budget allocations do not reconcile to the awarded quotation total.")
    return breakdown


def create_consolidated_po_budget_allocations(po, rfq, quotation):
    breakdown = calculate_consolidated_budget_breakdown(rfq, quotation)
    rows = [
        PurchaseOrderBudgetAllocation(
            purchase_order=po,
            rfq_item_allocation=row["rfq_item_allocation"],
            department_budget=row["department_budget"],
            quantity=row["quantity"],
            amount=row["amount"],
        )
        for row in breakdown
    ]
    return PurchaseOrderBudgetAllocation.objects.bulk_create(rows)


def validate_consolidated_po_budget_allocations(po, rfq, quotation):
    expected = calculate_consolidated_budget_breakdown(rfq, quotation)
    existing = list(
        PurchaseOrderBudgetAllocation.objects.filter(purchase_order=po)
        .select_related("department_budget")
        .order_by("rfq_item_allocation_id")
    )
    expected_by_source = {row["rfq_item_allocation"].id: row for row in expected}
    existing_by_source = {row.rfq_item_allocation_id: row for row in existing}
    if set(existing_by_source) != set(expected_by_source):
        raise ValueError("The PO departmental budget allocations do not cover every RFQ source allocation exactly once.")
    for source_id, expected_row in expected_by_source.items():
        actual = existing_by_source[source_id]
        if (
            actual.department_budget_id != expected_row["department_budget"].id
            or Decimal(actual.quantity) != expected_row["quantity"]
            or Decimal(actual.amount) != expected_row["amount"]
        ):
            raise ValueError("A PO departmental budget allocation no longer matches its source PR item and awarded price.")
    if sum((row.amount for row in existing), Decimal("0.00")) != Decimal(po.amount).quantize(CENT, rounding=ROUND_HALF_UP):
        raise ValueError("The PO departmental budget allocations do not equal the PO amount.")
    return existing


def calculate_active_po_commitment(budget):
    """
    Recalculate active PO commitments for a DepartmentBudget.

    Includes both RFQ-based POs and Direct Acquisition POs.
    """

    active_allocations = PurchaseOrderBudgetAllocation.objects.filter(
        purchase_order__tenant=budget.tenant,
        purchase_order__status__in=ACTIVE_PO_STATUSES,
    )
    allocated_po_ids = list(active_allocations.values_list("purchase_order_id", flat=True).distinct())
    allocated_total = active_allocations.filter(
        department_budget=budget
    ).aggregate(total=Sum("amount")).get("total") or Decimal("0.00")

    consolidated_active_pos = list(
        PurchaseOrder.objects.filter(
            tenant=budget.tenant,
            status__in=ACTIVE_PO_STATUSES,
            rfq__isnull=False,
        )
        .annotate(
            source_pr_count=Count("rfq__purchase_request_links__purchase_request", distinct=True),
            expected_source_count=Count("rfq__items__allocations", distinct=True),
            actual_budget_count=Count("budget_allocations", distinct=True),
        )
        .filter(Q(rfq__purchase_request__isnull=True) | Q(source_pr_count__gt=1))
    )
    for po in consolidated_active_pos:
        if po.expected_source_count == 0 or po.expected_source_count != po.actual_budget_count:
            raise ValueError(f"Active consolidated PO {po.po_number} has incomplete budget allocations.")
        allocated_sum = PurchaseOrderBudgetAllocation.objects.filter(
            purchase_order=po
        ).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
        if Decimal(allocated_sum) != Decimal(po.amount):
            raise ValueError(f"Active consolidated PO {po.po_number} budget allocations do not equal its PO amount.")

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
        .exclude(id__in=allocated_po_ids)
        .filter(budget_item_filter)
        .values_list("id", flat=True)
        .distinct()
    )

    legacy_total = (
        PurchaseOrder.objects
        .filter(id__in=po_ids)
        .aggregate(total=Sum("amount"))
        .get("total")
        or Decimal("0.00")
    )
    return Decimal(allocated_total) + Decimal(legacy_total)


def sync_purchase_order_budget(budget):
    """
    Replace the stored PO commitment with the authoritative active-PO sum.
    """

    with transaction.atomic():
        locked_budget = DepartmentBudget.objects.select_for_update().get(id=budget.id)
        total = calculate_active_po_commitment(locked_budget)
        locked_budget.po_committed_budget = total
        locked_budget.save(update_fields=["po_committed_budget", "updated_at"])
        budget.po_committed_budget = total

    return total
