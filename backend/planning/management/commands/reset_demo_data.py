from django.core.management.base import BaseCommand
from django.db import transaction

from planning.models import (
    FiscalYear,
    DepartmentBudget,
    PPMP,
    PPMPItem,
    APP,
)

from procurement.models import (
    PurchaseRequest,
    PurchaseRequestItem,
)

from compliance.models import (
    ItemCategorization,
    BudgetClassification,
)

from rfq.models import (
    RFQ,
)

# Uncomment these if you already have them
# from supplier.models import Quotation
# from procurement.models import PurchaseOrder


class Command(BaseCommand):

    help = "Reset procurement demo data"

    @transaction.atomic
    def handle(self, *args, **kwargs):

        self.stdout.write(self.style.WARNING("Resetting procurement data..."))

        #
        # Supplier
        #

        # Quotation.objects.all().delete()

        #
        # RFQ
        #

        RFQ.objects.all().delete()

        #
        # Purchase Order
        #

        # PurchaseOrder.objects.all().delete()

        #
        # AI
        #

        ItemCategorization.objects.all().delete()
        BudgetClassification.objects.all().delete()

        #
        # Procurement
        #

        PurchaseRequestItem.objects.all().delete()
        PurchaseRequest.objects.all().delete()

        #
        # Planning
        #

        APP.objects.all().delete()

        PPMPItem.objects.all().delete()
        PPMP.objects.all().delete()

        #
        # Budget
        #

        DepartmentBudget.objects.all().delete()

        FiscalYear.objects.all().delete()

        self.stdout.write(
            self.style.SUCCESS(
                "✔ Procurement demo data successfully reset."
            )
        )