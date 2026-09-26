import uuid

from django.db import models


class Product(models.Model):

    STATUS_CHOICES = [
        ("PENDING", "Pending"),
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
        related_name="products"
    )

    source_ppmp_item = models.ForeignKey(
        "planning.PPMPItem",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_products",
    )

    name = models.CharField(
        max_length=255
    )

    procurement_category = models.ForeignKey(
        "compliance.ProcurementCategory",
        on_delete=models.PROTECT,
        related_name="products"
    )

    item_category = models.ForeignKey(
        "compliance.ItemCategory",
        on_delete=models.PROTECT,
        related_name="products"
    )

    standardized_item = models.ForeignKey(
        "compliance.StandardizedItem",
        on_delete=models.PROTECT,
        related_name="products"
    )

    unit = models.CharField(
        max_length=50
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PENDING"
    )

    created_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_products"
    )

    approved_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="approved_products"
    )

    approved_at = models.DateTimeField(
        null=True,
        blank=True
    )

    rejection_reason = models.TextField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        db_table = "procurement_product"
        ordering = ["name"]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "name"],
                condition=~models.Q(status="REJECTED"),
                name="unique_active_product_per_tenant",
            ),
        ]

    def __str__(self):
        return self.name

class ProductRequest(models.Model):

    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("PROCESSING", "Processing"),
        ("COMPLETED", "Completed"),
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
        related_name="product_requests"
    )

    requested_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="product_requests"
    )

    product_name = models.CharField(
        max_length=255
    )

    suggested_unit = models.CharField(
        max_length=50,
        blank=True,
        null=True
    )

    specification = models.TextField(
        blank = True, null = True
    )

    reason = models.TextField(
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PENDING"
    )

    processed_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="processed_product_requests"
    )

    processed_at = models.DateTimeField(
        null=True,
        blank=True
    )

    rejection_reason = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        db_table = "procurement_product_request"
        ordering = ["-created_at"]

    def __str__(self):
        return self.product_name

class ProductCategorization(models.Model):

    STANDARDIZATION_STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    product_request = models.ForeignKey(
        ProductRequest,
        on_delete=models.CASCADE,
        related_name="categorizations"
    )

    suggested_procurement_category = models.ForeignKey(
        "compliance.ProcurementCategory",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+"
    )

    suggested_item_category = models.ForeignKey(
        "compliance.ItemCategory",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+"
    )

    standardized_item = models.ForeignKey(
        "compliance.StandardizedItem",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="product_categorizations"
    )

    suggested_standardized_item = models.CharField(
        max_length=255,
        null=True,
        blank=True
    )

    confidence_score = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True
    )

    ai_reasoning = models.TextField(
        blank=True,
        null=True
    )

    standardization_status = models.CharField(
        max_length=20,
        choices=STANDARDIZATION_STATUS_CHOICES,
        default="PENDING"
    )

    analyzed_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="product_categorizations"
    )

    analyzed_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        db_table = "procurement_product_categorization"
        ordering = ["-analyzed_at"]

    def __str__(self):
        return (
            f"{self.product_request.product_name} "
            f"- {self.standardization_status}"
        )

class PurchaseRequest(models.Model):

    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('SUBMITTED', 'Submitted'),
        ('UNDER_REVIEW', 'Under Review'),
        ('APPROVED', 'Approved'),
        ('BAC_REVIEW', 'BAC Review'),
        ('BAC_RECOMMENDED', 'BAC Recommended'),
        ('BAC_RETURNED', 'BAC Returned'),
        ('REJECTED', 'Rejected')
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE
    )

    department = models.ForeignKey(
        'departments.Department',
        on_delete=models.CASCADE
    )

    app = models.ForeignKey(
        'planning.APP',
        on_delete=models.CASCADE
    )

    created_by = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE
    )

    pr_number = models.CharField(
        max_length = 50,
        unique = True
    )

    purpose = models.TextField()

    status = models.CharField(
        max_length = 30,
        choices = STATUS_CHOICES,
        default = 'DRAFT'
    )

    total_amount = models.DecimalField(
        max_digits = 15,
        decimal_places = 2,
        default = 0
    )

    submitted_at = models.DateTimeField(null=True, blank=True)

    reviewed_at = models.DateTimeField(null=True, blank=True)

    reviewed_by = models.ForeignKey(
        'users.User',
        on_delete = models.SET_NULL,
        null = True,
        blank = True,
        related_name = 'reviewed_prs'
    )

    approved_at = models.DateTimeField(null=True, blank=True)

    approved_by = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null = True,
        blank = True,
        related_name='approved_prs'
    )

    rejected_at = models.DateTimeField(null=True, blank=True)

    rejected_by = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null = True,
        blank = True,
        related_name='rejected_prs'
    )

    remarks = models.TextField(blank=True, null=True)

    bac_reviewed_at = models.DateTimeField(null=True, blank=True)

    bac_reviewed_by = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='bac_reviewed_prs'
    )

    bac_recommendation = models.TextField(null=True, blank=True)

    bac_remarks = models.TextField(null = True, blank = True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.pr_number
    
class PurchaseRequestItem(models.Model):
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    purchase_request = models.ForeignKey(
        PurchaseRequest,
        on_delete=models.CASCADE,
        related_name='items'
    )

    ppmp_item = models.ForeignKey(
        'planning.PPMPItem',
        on_delete=models.PROTECT,
        null=True,
        blank=True
    )   

    standardized_item = models.ForeignKey(
        'compliance.StandardizedItem',
        on_delete = models.PROTECT,
        null = True,
        blank = True,
        related_name = 'purchase_request_item'
    )

    item_name = models.CharField(max_length=255)
    
    specification = models.TextField(blank=True, null=True)

    quantity = models.IntegerField()

    unit = models.CharField(max_length = 50)

    unit_cost = models.DecimalField(max_digits=15, decimal_places=2)

    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def line_total(self):
        return self.quantity * self.unit_cost
    

