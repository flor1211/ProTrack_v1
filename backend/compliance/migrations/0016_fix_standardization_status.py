from django.db import migrations


def fix_standardization_status(apps, schema_editor):

    ItemCategorization = apps.get_model(
        "compliance",
        "ItemCategorization"
    )

    ItemCategorization.objects.filter(
        ppmp_item__standardized_item__isnull=False
    ).exclude(
        standardization_status="REJECTED"
    ).update(
        standardization_status="APPROVED"
    )


def reverse_fix_standardization_status(apps, schema_editor):

    ItemCategorization = apps.get_model(
        "compliance",
        "ItemCategorization"
    )

    ItemCategorization.objects.filter(
        standardization_status="APPROVED",
        ppmp_item__standardized_item__isnull=False
    ).update(
        standardization_status="PENDING"
    )


class Migration(migrations.Migration):

    dependencies = [
        ("compliance", "0015_itemcategorization_standardization_status"),
        ("planning", "0013_ppmpitem_standardized_item"),
    ]

    operations = [
        migrations.RunPython(
            fix_standardization_status,
            reverse_fix_standardization_status
        ),
    ]