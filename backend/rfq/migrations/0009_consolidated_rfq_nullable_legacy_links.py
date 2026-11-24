from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ("rfq", "0008_rfq_consolidation_models"),
    ]

    operations = [
        migrations.AlterField(
            model_name="rfq",
            name="purchase_request",
            field=models.OneToOneField(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                to="procurement.purchaserequest",
            ),
        ),
        migrations.AlterField(
            model_name="quotationitem",
            name="pr_item",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                to="procurement.purchaserequestitem",
            ),
        ),
        migrations.AddConstraint(
            model_name="quotationitem",
            constraint=models.CheckConstraint(
                condition=models.Q(pr_item__isnull=False) | models.Q(rfq_item__isnull=False),
                name="quotation_item_has_source",
            ),
        ),
        migrations.AddConstraint(
            model_name="quotationitem",
            constraint=models.UniqueConstraint(
                condition=models.Q(rfq_item__isnull=False),
                fields=("quotation", "rfq_item"),
                name="unique_quotation_rfq_item",
            ),
        ),
    ]
