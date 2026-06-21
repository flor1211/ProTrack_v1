from .models import (
    SupplierDocumentRequirement,
    SupplierDocument
)

def update_supplier_verification(supplier_profile):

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
        .values('requirement')
        .distinct()
        .count()
    )

    if (total_required > 0 and approved_documents == total_required):
        supplier_profile.verification_status = ('VERIFIED')
    else:
        supplier_profile.verification_status = ('PENDING')

    supplier_profile.save()


def calculate_rating(score):

    if score >= 90:
        return 'EXCELLENT'
    
    if score >= 80:
        return 'GOOD'
    
    if score >= 70:
        return 'SATISFACTORY'
    
    return 'POOR'