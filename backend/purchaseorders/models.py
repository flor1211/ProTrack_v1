import uuid

from django.db import models



class PurchaseOrder(models.Model):

    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('ISSUED', 'Issued'),
        ('ACCEPTED', 'Accepted'),
        ('DELIVERY_IN_PROGRESS', 'Delivery In Progress'),
        ('DELIVERED', 'Delivered'),
        ('RECEIVED', 'Received'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
        ('REJECTED', 'Rejected'),
    ]

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete = models.CASCADE
    )

    rfq = models.OneToOneField(
        'rfq.RFQ',
        on_delete = models.CASCADE
    )

    supplier = models.ForeignKey(
        'suppliers.SupplierProfile',
        on_delete = models.CASCADE
    )

    po_number = models.CharField(
        max_length = 50,
        unique = True
    )

    amount = models.DecimalField(
        max_digits = 15,
        decimal_places = 2
    )

    status = models.CharField(
        max_length = 30,
        choices = STATUS_CHOICES,
        default = 'DRAFT'
    )

    evaluation_status = models.BooleanField(default = False)

    issued_at = models.DateTimeField(null=True, blank=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    delivery_started_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)

    received_at = models.DateTimeField(null=True, blank=True)
    
    received_by = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='received_purchase_orders'
    )

    receiving_remarks = models.TextField(
        blank=True,
        null=True
    )

    completed_at = models.DateTimeField(null=True, blank=True)

    completed_by = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='completed_purchase_orders'
    )

    completion_remarks = models.TextField(
        blank=True,
        null=True
    )

    created_by = models.ForeignKey(
        'users.User',
        on_delete = models.SET_NULL,
        null = True
    )

    created_at = models.DateTimeField(auto_now_add = True)

    def __str__(self):
        return self.po_number

class PurchaseOrderDocument(models.Model):

    DOCUMENT_TYPES = [

        ('DELIVERY_RECEIPT', 'Delivery Receipt'),
        ('INSPECTION_REPORT', 'Inspection Report'),
        ('ACCEPTANCE_REPORT', 'Acceptance Report'),
        ('INVOICE', 'Invoice'),
        ('OFFICIAL_RECEIPT', 'Official Receipt'),
        ('WARRANTY', 'Warranty'),
        ('OTHER', 'Other')

    ]

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    purchase_order = models.ForeignKey(
        PurchaseOrder,
        on_delete = models.CASCADE,
        related_name = 'documents'
    )

    reference_number = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    document_type = models.CharField(
        max_length = 50,
        choices = DOCUMENT_TYPES
    )

    file_url = models.TextField()

    remarks = models.TextField(blank=True, null=True)

    uploaded_by = models.ForeignKey(
        'users.User',
        on_delete = models.SET_NULL,
        null = True
    )

    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.document_type}"

    class Meta:
        ordering = ['uploaded_at']

    

class SupplierPerformance(models.Model):

    RATING_CHOICES = [
        ('EXCELLENT', 'Excellent'),
        ('GOOD', 'Good'),
        ('SATISFACTORY', 'Satisfactory'),
        ('POOR', 'Poor')
    ]

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    supplier = models.ForeignKey(
        'suppliers.SupplierProfile',
        on_delete = models.CASCADE,
        related_name = 'performance_records'
    )

    purchase_order = models.OneToOneField(
        'purchaseorders.PurchaseOrder',
        on_delete = models.CASCADE,
        related_name = 'performance'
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