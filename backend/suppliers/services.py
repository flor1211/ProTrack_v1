from django.db.models import Q
from django.utils import timezone

from .models import (
    SupplierDocumentRequirement,
    SupplierDocument
)

def update_supplier_verification(supplier_profile):

    today = timezone.localdate()

    required_requirements = (
        SupplierDocumentRequirement.objects.filter(
            tenant = supplier_profile.tenant,
            is_required = True,
            is_active = True
        )
    )

    total_required = required_requirements.count()

    approved_documents = (
        SupplierDocument.objects.filter(
            supplier = supplier_profile,
            requirement__in = required_requirements,
            status = 'APPROVED'
        )
        .filter(
            Q(expiration_date__isnull=True)
            | Q(expiration_date__gte=today)
        )
        .values('requirement')
        .distinct()
        .count()
    )

    if (total_required > 0 and approved_documents == total_required):
        supplier_profile.verification_status = ('VERIFIED')
    else:
        supplier_profile.verification_status = ('PENDING')

    supplier_profile.save(
        update_fields=["verification_status"]
    )


def calculate_rating(score):

    if score >= 90:
        return 'EXCELLENT'
    
    if score >= 80:
        return 'GOOD'
    
    if score >= 70:
        return 'SATISFACTORY'
    
    return 'POOR'