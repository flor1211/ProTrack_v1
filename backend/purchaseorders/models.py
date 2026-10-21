import uuid

from django.db import models

class PurchaseOrder(models.Model):

    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('ISSUED', 'Issued'),
        ('ACCEPTED', 'Accepted'),
        ('REJECTED', 'Rejected'),
        ('CANCELLED', 'Cancelled'),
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
        on_delete = models.SET_NULL,
        null = True,
        blank = True,
        related_name="purchase_order",
    )

    procurement_activity = models.OneToOneField(
        "procurement.ProcurementActivity",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="purchase_order",
    )

    supplier = models.ForeignKey(
        'suppliers.SupplierProfile',
        on_delete = models.CASCADE
    )

    supplier_selection_basis = models.TextField(
        null=True,
        blank=True,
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

    delivery_term = models.TextField(
        blank=True,
        default="",
    )

    delivery_date = models.DateField(
        null=True,
        blank=True,
    )

    payment_terms = models.TextField(
        blank=True,
        default="",
    )

    delivery_address = models.TextField(
        blank=True,
        default="",
    )

    issued_at = models.DateTimeField(null=True, blank=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    rejected_at = models.DateTimeField(null=True, blank=True)
    rejection_remarks = models.TextField(null=True, blank=True)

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
        ("INVOICE", "Invoice"),
        ("OFFICIAL_RECEIPT", "Official Receipt"),
        ("WARRANTY", "Warranty"),
        ("OTHER", "Other"),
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
