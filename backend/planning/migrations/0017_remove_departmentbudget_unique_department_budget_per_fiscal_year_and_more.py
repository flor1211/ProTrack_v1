from django.conf import settings
from django.db import migrations, models


def set_existing_fund_sources(apps, schema_editor):
    DepartmentBudget = apps.get_model("planning", "DepartmentBudget")

    # Existing DepartmentBudget records were created before
    # source_of_funds was required.
    #
    # We intentionally do NOT guess their actual fund source.
    # Keep them temporarily identifiable until the administrator
    # updates them with the correct source of funds.
    DepartmentBudget.objects.filter(
        source_of_funds__isnull=True
    ).update(
        source_of_funds="UNSPECIFIED"
    )


class Migration(migrations.Migration):

    dependencies = [
        ('departments', '0002_department_code'),
        ('planning', '0016_departmentbudget_source_of_funds'),
        ('tenants', '0002_tenant_address'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [

        migrations.RunPython(
            set_existing_fund_sources,
            migrations.RunPython.noop
        ),

        migrations.RemoveConstraint(
            model_name='departmentbudget',
            name='unique_department_budget_per_fiscal_year',
        ),

        migrations.AlterField(
            model_name='departmentbudget',
            name='source_of_funds',
            field=models.CharField(max_length=255),
        ),

        migrations.AddConstraint(
            model_name='departmentbudget',
            constraint=models.UniqueConstraint(
                fields=(
                    'tenant',
                    'department',
                    'fiscal_year',
                    'source_of_funds'
                ),
                name='unique_department_budget_per_fiscal_year_fund'
            ),
        ),
    ]