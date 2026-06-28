import uuid

from django.db import models

class SupplierProfile(models.Model):

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('UNDER_REVIEW', 'Under Review'),
        ('VERIFIED', 'Verified'),
        ('REJECTED', 'Rejected')
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete = models.CASCADE
    )

    user = models.OneToOneField(
        'users.User',
        on_delete=models.CASCADE,
        related_name='supplier_profile'
    )

    company_name = models.CharField(max_length=255)

    contact_person = models.CharField(max_length=255, blank=True)

    email = models.EmailField()

    phone_number = models.CharField(max_length=50, blank=True)

    mobile_number = models.CharField(max_length=50, blank=True)
    
    business_type = models.CharField(max_length=100, blank=True)

    address = models.TextField(blank=True)

    verification_status = models.CharField(
        max_length = 30,
        choices = STATUS_CHOICES,
        default = 'Pending'
    )

    logo_url = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def profile_completion_percentage(self):
        
        fields = [
            
            self.company_name,
            self.contact_person,

            self.email,

            self.phone_number,
            self.mobile_number,

            self.business_type,

            self.address
        ]

        completed = sum(
            1 for field in fields
            if field
        )

        total = len(fields)

        return round(
            (completed / total) * 100, 2
        )
    
    @property
    def document_completion_percentage(self):

        required_documents = (
            SupplierDocumentRequirement.objects.filter(
                tenant = self.tenant,
                is_required = True,
                is_active = True
            )
        )

        total_required =required_documents.count()

        if total_required == 0:
            return 100
        
        uploaded_documents = (
            SupplierDocument.objects.filter(
                supplier = self,
                requirement__in = required_documents
            )
            .values('requirement')
            .distinct()
            .count()
        )

        return round(
            (uploaded_documents / total_required) * 100, 2
        )
    
        # return str(uploaded_documents) + "/" + str(total_required)

    @property
    def uploaded_documents_count(self):

        return SupplierDocument.objects.filter(
            supplier = self
        ).count()

    @property
    def required_documents_count(self):
        
        return SupplierDocumentRequirement.objects.filter(
            tenant = self.tenant,
            is_required = True,
            is_active = True
        ).count()

    def __str__(self):
        return self.company_name
    
class SupplierDocumentRequirement(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete = models.CASCADE
    )

    name = models.CharField(max_length=255)

    description = models.TextField(null=True, blank=True)

    document_number_label = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    is_required = models.BooleanField(default=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
    
class SupplierDocument(models.Model):

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected')
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    supplier = models.ForeignKey(
        SupplierProfile,
        on_delete=models.CASCADE,
        related_name='documents'
    )

    requirement = models.ForeignKey(
        SupplierDocumentRequirement,
        on_delete=models.CASCADE
    )

    document_number = models.CharField(
        max_length = 255,
        blank = True,
        null = True
    )

    file_url = models.TextField()

    remarks = models.TextField(blank=True, null=True)

    status = models.CharField(
        max_length=30,
        choices = STATUS_CHOICES,
        default = 'PENDING'
    )

    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    reviewed_at = models.DateTimeField(null=True, blank=True)
    
    reviewed_by = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

class SupplierPerformance(models.Model):

    RATING_CHOICES = [
        ('EXCELLENT', 'Excellent'),
        ('GOOD', 'Good'),
        ('SATISFACTION', 'Satisfactory'),
        ('POOR', 'Poor')
    ]

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    supplier = models.ForeignKey(
        SupplierProfile,
        on_delete = models.CASCADE,
        related_name = 'performance_records'
    )

    purchase_order = models.OneToOneField(
        'purchaseorders.PurchaseOrder',
        on_delete = models.CASCADE
    )

    delivery_score = models.DecimalField(
        max_digits = 5,
        decimal_places = 2
    )

    quality_score = models.DecimalField(
        max_digits = 5,
        decimal_places = 2
    )

    compliance_score = models.DecimalField(
        max_digits = 5,
        decimal_places = 2
    )

    overall_score = models.DecimalField(
        max_digits = 5,
        decimal_places = 2
    )

    rating = models.CharField(
        max_length = 20,
        choices = RATING_CHOICES
    )

    remarks = models.TextField(blank=True, null=True)

    evaluated_by = models.ForeignKey(
        'users.User',
        on_delete = models.SET_NULL,
        null = True
    )

    evaluated_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):

        return (
            f"{self.supplier.company_name}"
            f" - "
            f"{self.overall_score}"
        )