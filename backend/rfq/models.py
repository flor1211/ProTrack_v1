import uuid

from django.db import models

class RFQ(models.Model):

    STATUS_CHOICES = [
        ("DRAFT", "Draft"),
        ("PUBLISHED", "Published"),
        ("CLOSED", "Closed"),
        ("RECOMMENDED", "Recommended"),
        ("AWARDED", "Awarded"),
        ("CANCELLED", "Cancelled"),
    ]

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )
    
    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE
    )

    purchase_request = models.OneToOneField(
        'procurement.PurchaseRequest',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
    )

    rfq_number = models.CharField(
        max_length = 50,
        unique = True
    )

    title = models.CharField(
        max_length = 255
    )

    description = models.TextField(
        blank = True,
        null = True
    )
    
    closing_date = models.DateTimeField()

    status = models.CharField(
        max_length = 30,
        choices = STATUS_CHOICES,
        default = 'DRAFT'
    )

    published_at = models.DateTimeField(null = True, blank = True)

    created_by = models.ForeignKey(
        'users.User',
        on_delete = models.SET_NULL,
        null = True
    )

    awarded_supplier = models.ForeignKey(
        'suppliers.SupplierProfile',
        on_delete = models.SET_NULL,
        null = True,
        blank = True,
        related_name = 'awarded_rfqs'
    )

    awarded_quotation = models.ForeignKey(
        'rfq.Quotation',
        on_delete = models.SET_NULL,
        null = True,
        blank = True,
        related_name = 'awarded_rfqs'
    )

    awarded_amount = models.DecimalField(
        max_digits = 15,
        decimal_places = 2,
        null = True,
        blank = True
    )

    awarded_at = models.DateTimeField(null = True, blank = True)

    updated_at = models.DateTimeField(auto_now=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.rfq_number


class RFQPurchaseRequest(models.Model):
    """A source Purchase Request participating in an RFQ."""

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    rfq = models.ForeignKey(
        RFQ,
        on_delete=models.CASCADE,
        related_name="purchase_request_links",
    )

    purchase_request = models.ForeignKey(
        "procurement.PurchaseRequest",
        on_delete=models.PROTECT,
        related_name="rfq_links",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["rfq", "purchase_request"],
                name="unique_rfq_purchase_request",
            ),
        ]

    def __str__(self):
        return f"{self.rfq.rfq_number} - {self.purchase_request.pr_number}"


class RFQItem(models.Model):
    """A supplier-facing item line, with source quantities tracked separately."""

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    rfq = models.ForeignKey(
        RFQ,
        on_delete=models.CASCADE,
        related_name="items",
    )

    item_name = models.CharField(max_length=255)
    specification = models.TextField(blank=True, null=True)
    unit = models.CharField(max_length=50)
    quantity = models.DecimalField(max_digits=12, decimal_places=2)

    standardized_item = models.ForeignKey(
        "compliance.StandardizedItem",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="rfq_items",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["created_at", "id"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(quantity__gt=0),
                name="rfq_item_quantity_positive",
            ),
        ]
        indexes = [
            models.Index(fields=["rfq", "created_at"], name="rfqitem_rfq_created_idx"),
        ]

    def __str__(self):
        return f"{self.rfq.rfq_number} - {self.item_name}"


class RFQItemAllocation(models.Model):
    """Quantity contributed to an RFQ line by one source PR item."""

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    rfq_item = models.ForeignKey(
        RFQItem,
        on_delete=models.CASCADE,
        related_name="allocations",
    )

    pr_item = models.ForeignKey(
        "procurement.PurchaseRequestItem",
        on_delete=models.PROTECT,
        related_name="rfq_allocations",
    )

    quantity = models.DecimalField(max_digits=12, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["rfq_item", "pr_item"],
                name="unique_rfq_item_pr_item_allocation",
            ),
            models.CheckConstraint(
                condition=models.Q(quantity__gt=0),
                name="rfq_item_allocation_quantity_positive",
            ),
        ]
        indexes = [
            models.Index(fields=["pr_item", "rfq_item"], name="rfqalloc_pritem_rfqi_idx"),
        ]

    def __str__(self):
        return f"{self.pr_item_id} -> {self.rfq_item_id}: {self.quantity}"

class RFQSupplier(models.Model):

    STATUS_CHOICES = [
        ('INVITED', 'Invited'),
        ('VIEWED', 'Viewed'),
        ('RESPONDED', 'Responded'),
        ('DECLINED', 'Declined'),
    ]

    rfq = models.ForeignKey(
        RFQ,
        on_delete = models.CASCADE,
        related_name = 'suppliers'
    )

    supplier = models.ForeignKey(
        'suppliers.SupplierProfile',
        on_delete = models.CASCADE
    )

    status = models.CharField(
        max_length = 20,
        choices = STATUS_CHOICES,
        default = 'INVITED'
    )

    invited_at = models.DateTimeField(auto_now_add=True)

    viewed_at = models.DateTimeField(null=True, blank=True)

    responded_at = models.DateTimeField(null=True, blank=True)

    declined_at = models.DateTimeField(null=True, blank=True)

    class Meta:

        unique_together = [
            ('rfq', 'supplier')
        ]

class Quotation(models.Model):

    STATUS_CHOICES = [
        ('SUBMITTED', 'Submitted'),
        ('UNDER_EVALUATION', 'Under Evaluation'),
        ('RECOMMENDED', 'Recommended'),
        ('NOT_RECOMMENDED', 'Not Recommended'),
        ('AWARDED', 'Awarded'),
        ('CANCELLED', 'Cancelled'),
    ]

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    rfq = models.ForeignKey(
        RFQ,
        on_delete=models.CASCADE,
        related_name = 'quotations'
    )

    quotation_number = models.CharField(
        max_length = 50,
        unique = True,
        blank = True,
        null = True,
    )

    supplier = models.ForeignKey(
        'suppliers.SupplierProfile',
        on_delete = models.CASCADE,
        related_name = 'quotations'
    )

    total_amount = models.DecimalField(
        max_digits = 15,
        decimal_places = 2,
        default=0
    )

    remarks = models.TextField(
        blank = True,
        null = True
    )

    file_url = models.TextField()

    status = models.CharField(
        max_length = 30,
        choices = STATUS_CHOICES,
        default = 'SUBMITTED'
    )

    submitted_at = models.DateTimeField(auto_now_add=True)

    evaluated_at = models.DateTimeField(null=True, blank=True)
    evaluated_by = models.ForeignKey(
        'users.User',
        on_delete = models.SET_NULL,
        null = True,
        blank = True
    )

    class Meta:
        unique_together = [
            ('rfq', 'supplier')
        ]

class QuotationItem(models.Model):

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )
    
    quotation = models.ForeignKey(
        Quotation,
        on_delete = models.CASCADE,
        related_name = 'items'
    )

    pr_item = models.ForeignKey(
        'procurement.PurchaseRequestItem',
        on_delete = models.CASCADE,
        null=True,
        blank=True,
    )

    rfq_item = models.ForeignKey(
        "rfq.RFQItem",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="quotation_items",
    )

    item_name = models.CharField(
        max_length=255
    )

    unit = models.CharField(
        max_length=30
    )

    specifications = models.TextField()

    quantity = models.DecimalField(max_digits=12, decimal_places=2)

    unit_price = models.DecimalField(
        max_digits = 15,
        decimal_places = 2
    )

    created_at = models.DateTimeField(
        auto_now_add = True
    )

    class Meta:
        unique_together = [
            ('quotation', 'pr_item')
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(pr_item__isnull=False) | models.Q(rfq_item__isnull=False),
                name="quotation_item_has_source",
            ),
            models.UniqueConstraint(
                fields=["quotation", "rfq_item"],
                condition=models.Q(rfq_item__isnull=False),
                name="unique_quotation_rfq_item",
            ),
        ]

    @property
    def line_total(self):
        return (
            self.quantity *
            self.unit_price
        )
    
    def __str__(self):
        return self.item_name or (self.pr_item.item_name if self.pr_item_id else "Quotation item")

class QuotationEvaluation(models.Model):

    STATUS_CHOICES = [
        ("DRAFT", "Draft"),
        ("UNDER_REVIEW", "Under Review"),
        ("RECOMMENDED", "Recommended"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.CASCADE,
        related_name="quotation_evaluations"
    )

    rfq = models.OneToOneField(
        RFQ,
        on_delete=models.CASCADE,
        related_name="evaluation"
    )

    recommended_quotation = models.ForeignKey(
        Quotation,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="recommendations"
    )

    evaluation_summary = models.TextField(
        blank=True,
        null=True
    )

    recommendation_remarks = models.TextField(
        blank=True,
        null=True
    )

    recommended_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="recommended_quotation_evaluations"
    )

    recommended_at = models.DateTimeField(
        null=True,
        blank=True
    )

    approved_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="approved_quotation_evaluations"
    )

    approved_at = models.DateTimeField(
        null=True,
        blank=True
    )

    approval_remarks = models.TextField(
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default="DRAFT"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.rfq.rfq_number} Evaluation"
