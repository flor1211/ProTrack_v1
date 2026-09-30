from django.core.management.base import BaseCommand

from planning.models import DepartmentBudget
from purchaseorders.budget_service import sync_purchase_order_budget


class Command(BaseCommand):
    help = "Rebuild DepartmentBudget.po_committed_budget from active Purchase Orders."

    def handle(self, *args, **options):
        budgets = DepartmentBudget.objects.all().order_by("id")
        count = budgets.count()

        self.stdout.write(
            self.style.NOTICE(
                f"Synchronizing {count} department budget(s)..."
            )
        )

        for budget in budgets:
            total = sync_purchase_order_budget(budget)
            self.stdout.write(
                f"{budget.department.name} / FY {budget.fiscal_year.year} / "
                f"{budget.source_of_funds}: PO committed = {total}"
            )

        self.stdout.write(
            self.style.SUCCESS("Department PO budget commitments synchronized.")
        )
