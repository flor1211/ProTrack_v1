import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("compliance", "0031_itemcategorization_manual_budget_resolution"),
        ("procurement", "0026_procurementactivity_repeat_order_amount_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="product",
            name="budget_object",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.PROTECT,
                related_name="products",
                to="compliance.budgetobject",
            ),
        ),
        migrations.AddField(
            model_name="product",
            name="budget_object_source",
            field=models.CharField(
                blank=True,
                choices=[("AI", "AI recommendation"), ("MANUAL", "Manual resolution")],
                max_length=10,
                null=True,
            ),
        ),
    ]
