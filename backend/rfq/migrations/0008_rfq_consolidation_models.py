import uuid

import django.db.models.deletion
from django.db import migrations, models


def backfill_rfq_items(apps, schema_editor):
    RFQ = apps.get_model("rfq", "RFQ")
    RFQPurchaseRequest = apps.get_model("rfq", "RFQPurchaseRequest")
    RFQItem = apps.get_model("rfq", "RFQItem")
    RFQItemAllocation = apps.get_model("rfq", "RFQItemAllocation")
    QuotationItem = apps.get_model("rfq", "QuotationItem")

    database = schema_editor.connection.alias
    item_map = {}

    for rfq in RFQ.objects.using(database).select_related("purchase_request").iterator():
        RFQPurchaseRequest.objects.using(database).get_or_create(
            rfq_id=rfq.pk,
            purchase_request_id=rfq.purchase_request_id,
        )

        source_items = rfq.purchase_request.items.using(database).all().iterator()
        for pr_item in source_items:
            rfq_item = RFQItem.objects.using(database).create(
                rfq_id=rfq.pk,
                item_name=pr_item.item_name,
                specification=pr_item.specification,
                unit=pr_item.unit,
                quantity=pr_item.quantity,
                standardized_item_id=pr_item.standardized_item_id,
            )
            allocation = RFQItemAllocation.objects.using(database).create(
                rfq_item_id=rfq_item.pk,
                pr_item_id=pr_item.pk,
                quantity=pr_item.quantity,
            )
            item_map[(rfq.pk, pr_item.pk)] = allocation.rfq_item_id

    for quotation_item in (
        QuotationItem.objects.using(database)
        .select_related("quotation")
        .all()
        .iterator()
    ):
        rfq_item_id = item_map.get((quotation_item.quotation.rfq_id, quotation_item.pr_item_id))
        if rfq_item_id:
            quotation_item.rfq_item_id = rfq_item_id
            quotation_item.save(using=database, update_fields=["rfq_item"])


def reverse_backfill_rfq_items(apps, schema_editor):
    # The newly created data is additive; keep it if this schema migration is
    # reversed so that a later forward migration can safely reuse it.
    pass


class Migration(migrations.Migration):
    dependencies = [
        ("compliance", "0033_uacsobjectcode"),
        ("planning", "0027_ppmpuacsanalysis_recommended_uacs_sub_object_code"),
        ("procurement", "0026_procurementactivity_repeat_order_amount_and_more"),
        ("rfq", "0007_quotation_quotation_number"),
    ]

    operations = [
        migrations.CreateModel(
            name="RFQItem",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("item_name", models.CharField(max_length=255)),
                ("specification", models.TextField(blank=True, null=True)),
                ("unit", models.CharField(max_length=50)),
                ("quantity", models.DecimalField(decimal_places=2, max_digits=12)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("rfq", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="items", to="rfq.rfq")),
                ("standardized_item", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.PROTECT, related_name="rfq_items", to="compliance.standardizeditem")),
            ],
            options={
                "ordering": ["created_at", "id"],
                "indexes": [models.Index(fields=["rfq", "created_at"], name="rfqitem_rfq_created_idx")],
                "constraints": [models.CheckConstraint(condition=models.Q(quantity__gt=0), name="rfq_item_quantity_positive")],
            },
        ),
        migrations.CreateModel(
            name="RFQPurchaseRequest",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("purchase_request", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="rfq_links", to="procurement.purchaserequest")),
                ("rfq", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="purchase_request_links", to="rfq.rfq")),
            ],
            options={
                "constraints": [models.UniqueConstraint(fields=("rfq", "purchase_request"), name="unique_rfq_purchase_request")],
            },
        ),
        migrations.CreateModel(
            name="RFQItemAllocation",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("quantity", models.DecimalField(decimal_places=2, max_digits=12)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("pr_item", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="rfq_allocations", to="procurement.purchaserequestitem")),
                ("rfq_item", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="allocations", to="rfq.rfqitem")),
            ],
            options={
                "ordering": ["created_at", "id"],
                "indexes": [models.Index(fields=["pr_item", "rfq_item"], name="rfqalloc_pritem_rfqi_idx")],
                "constraints": [
                    models.UniqueConstraint(fields=("rfq_item", "pr_item"), name="unique_rfq_item_pr_item_allocation"),
                    models.CheckConstraint(condition=models.Q(quantity__gt=0), name="rfq_item_allocation_quantity_positive"),
                ],
            },
        ),
        migrations.AddField(
            model_name="quotationitem",
            name="rfq_item",
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="quotation_items", to="rfq.rfqitem"),
        ),
        migrations.RunPython(backfill_rfq_items, reverse_backfill_rfq_items),
    ]
