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


class PurchaseOrderBudgetAllocation(models.Model):
    """The share of a PO attributable to one source PR item and budget."""

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    purchase_order = models.ForeignKey(
        PurchaseOrder,
        on_delete=models.CASCADE,
        related_name="budget_allocations",
    )

    rfq_item_allocation = models.ForeignKey(
        "rfq.RFQItemAllocation",
        on_delete=models.PROTECT,
        related_name="purchase_order_budget_allocations",
    )

    department_budget = models.ForeignKey(
        "planning.DepartmentBudget",
        on_delete=models.PROTECT,
        related_name="purchase_order_allocations",
    )

    quantity = models.DecimalField(max_digits=12, decimal_places=2)
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["purchase_order", "rfq_item_allocation"],
                name="unique_po_rfq_item_budget_allocation",
            ),
            models.CheckConstraint(
                condition=models.Q(quantity__gt=0),
                name="po_budget_allocation_quantity_positive",
            ),
            models.CheckConstraint(
                condition=models.Q(amount__gte=0),
                name="po_budget_allocation_amount_nonnegative",
            ),
        ]
        indexes = [
            models.Index(
                fields=["department_budget", "purchase_order"],
                name="pobudget_budget_po_idx",
            ),
        ]

    def __str__(self):
        return f"{self.purchase_order.po_number} - {self.department_budget_id}: {self.amount}"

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
