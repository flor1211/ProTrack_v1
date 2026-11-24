import warnings
from decimal import Decimal, ROUND_HALF_UP
import uuid

import django.db.models.deletion
from django.db import migrations, models


CENT = Decimal("0.01")


def backfill_legacy_po_budget_allocations(apps, schema_editor):
    PurchaseOrder = apps.get_model("purchaseorders", "PurchaseOrder")
    PurchaseOrderBudgetAllocation = apps.get_model(
        "purchaseorders", "PurchaseOrderBudgetAllocation"
    )
    RFQItemAllocation = apps.get_model("rfq", "RFQItemAllocation")
    QuotationItem = apps.get_model("rfq", "QuotationItem")

    database = schema_editor.connection.alias

    for po in (
        PurchaseOrder.objects.using(database)
        .filter(rfq_id__isnull=False)
        .select_related("rfq__awarded_quotation")
        .iterator()
    ):
        quotation = po.rfq.awarded_quotation
        if quotation is None:
            warnings.warn(
                f"RFQ PO {po.po_number} ({po.pk}) has no awarded quotation; "
                "budget allocations were not backfilled.",
                RuntimeWarning,
            )
            continue

        allocations = list(
            RFQItemAllocation.objects.using(database)
            .filter(rfq_item__rfq_id=po.rfq_id)
            .select_related(
                "pr_item__purchase_request",
                "pr_item__ppmp_item__ppmp__department_budget",
            )
        )
        quote_items = list(
            QuotationItem.objects.using(database)
            .filter(quotation_id=quotation.pk)
            .select_related("pr_item__purchase_request", "rfq_item")
        )
        quote_by_pr_item = {item.pr_item_id: item for item in quote_items}
        source_item_ids = {source.pr_item_id for source in allocations}
        rows = []
        total = Decimal("0.00")
        reason = None
        if source_item_ids != set(quote_by_pr_item):
            reason = "awarded quotation source items do not exactly match RFQ allocations"

        if not allocations or len(quote_by_pr_item) != len(quote_items):
            reason = "quotation source items are missing or ambiguous"

        for source in allocations:
            quote_item = quote_by_pr_item.get(source.pr_item_id)
            if quote_item is None:
                reason = "an RFQ source allocation has no awarded quotation line"
                break
            if quote_item.rfq_item_id != source.rfq_item_id:
                reason = "an awarded quotation line points to a different RFQ item"
                break
            if Decimal(quote_item.quantity) != Decimal(source.quantity):
                reason = "an awarded quotation quantity differs from its source allocation"
                break

            pr_item = source.pr_item
            ppmp_item = pr_item.ppmp_item
            budget = ppmp_item.ppmp.department_budget if ppmp_item and ppmp_item.ppmp_id else None
            if (
                budget is None
                or budget.tenant_id != po.tenant_id
                or budget.department_id != pr_item.purchase_request.department_id
            ):
                reason = "a source PR item has no matching tenant/department budget"
                break

            amount = (
                Decimal(source.quantity) * Decimal(quote_item.unit_price)
            ).quantize(CENT, rounding=ROUND_HALF_UP)
            total += amount
            rows.append((source, budget, amount))

        if reason is None and total != Decimal(po.amount).quantize(CENT):
            reason = (
                f"derived allocations total {total}, which does not equal "
                f"the PO amount {po.amount}"
            )

        if reason:
            warnings.warn(
                f"RFQ PO {po.po_number} ({po.pk}) was not assigned legacy "
                f"budget allocations: {reason}.",
                RuntimeWarning,
            )
            continue

        for source, budget, amount in rows:
            PurchaseOrderBudgetAllocation.objects.using(database).create(
                id=uuid.uuid4(),
                purchase_order_id=po.pk,
                rfq_item_allocation_id=source.pk,
                department_budget_id=budget.pk,
                quantity=source.quantity,
                amount=amount,
            )


def reverse_backfill_legacy_po_budget_allocations(apps, schema_editor):
    PurchaseOrderBudgetAllocation = apps.get_model(
        "purchaseorders", "PurchaseOrderBudgetAllocation"
    )
    PurchaseOrderBudgetAllocation.objects.using(
        schema_editor.connection.alias
    ).all().delete()


class Migration(migrations.Migration):
    dependencies = [
        ("planning", "0027_ppmpuacsanalysis_recommended_uacs_sub_object_code"),
        ("purchaseorders", "0012_purchaseorder_delivery_address_and_more"),
        ("rfq", "0008_rfq_consolidation_models"),
    ]

    operations = [
        migrations.CreateModel(
            name="PurchaseOrderBudgetAllocation",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("quantity", models.DecimalField(decimal_places=2, max_digits=12)),
                ("amount", models.DecimalField(decimal_places=2, max_digits=15)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("department_budget", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="purchase_order_allocations", to="planning.departmentbudget")),
                ("purchase_order", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="budget_allocations", to="purchaseorders.purchaseorder")),
                ("rfq_item_allocation", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="purchase_order_budget_allocations", to="rfq.rfqitemallocation")),
            ],
            options={
                "ordering": ["created_at", "id"],
                "indexes": [models.Index(fields=["department_budget", "purchase_order"], name="pobudget_budget_po_idx")],
                "constraints": [
                    models.UniqueConstraint(fields=("purchase_order", "rfq_item_allocation"), name="unique_po_rfq_item_budget_allocation"),
                    models.CheckConstraint(condition=models.Q(quantity__gt=0), name="po_budget_allocation_quantity_positive"),
                    models.CheckConstraint(condition=models.Q(amount__gte=0), name="po_budget_allocation_amount_nonnegative"),
                ],
            },
        ),
        migrations.RunPython(
            backfill_legacy_po_budget_allocations,
            reverse_backfill_legacy_po_budget_allocations,
        ),
    ]
