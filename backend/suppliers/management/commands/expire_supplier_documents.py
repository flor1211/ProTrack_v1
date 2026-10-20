from django.core.management.base import BaseCommand
from django.utils import timezone
from django.db import transaction

from suppliers.models import SupplierDocument

from suppliers.models import SupplierDocument, SupplierProfile
from suppliers.services import update_supplier_verification

class Command(BaseCommand):
    help = "Automatically mark expired supplier documents"

    def handle(self, *args, **options):
        today = timezone.localdate()

        with transaction.atomic():
            expired_documents = SupplierDocument.objects.filter(
                expiration_date__lt=today,
                status__in=["PENDING", "APPROVED"],
            )

            # Collect suppliers before updating the documents.
            supplier_ids = set(
                expired_documents.values_list(
                    "supplier_id",
                    flat=True,
                )
            )

            updated_count = expired_documents.update(
                status="EXPIRED"
            )

            # Recalculate each affected supplier.
            suppliers = SupplierProfile.objects.filter(
                id__in=supplier_ids
            )

            for supplier in suppliers:
                update_supplier_verification(supplier)

        self.stdout.write(
            self.style.SUCCESS(
                f"Expired documents updated: {updated_count}. "
                f"Supplier verification records checked: "
                f"{len(supplier_ids)}."
            )
        )