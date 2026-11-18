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

    BUDGET_OBJECT_SOURCE_CHOICES = [
        ("AI", "AI recommendation"),
        ("MANUAL", "Manual resolution"),
    ]

    budget_object = models.ForeignKey(
        "compliance.BudgetObject",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="products",
    )

    budget_object_source = models.CharField(
        max_length=10,
        choices=BUDGET_OBJECT_SOURCE_CHOICES,
        null=True,
        blank=True,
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
    
class ProcurementActivity(models.Model):

    STATUS_CHOICES = [
        ("PENDING_MODE", "Pending Procurement Mode"),
        ("MODE_RECOMMENDED", "Procurement Mode Recommended"),
        ("MODE_APPROVED", "Procurement Mode Approved"),

        ("AWAITING_BAC", "Awaiting BAC"),
        ("BAC_IN_PROGRESS", "BAC Processing"),

        ("IN_PROGRESS", "Procurement In Progress"),
        ("AWARD_RECOMMENDED", "Award Recommended"),
        ("AWARDED", "Awarded"),
        ("COMPLETED", "Completed"),
        ("CANCELLED", "Cancelled"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.CASCADE,
        related_name="procurement_activities"
    )

    purchase_request = models.OneToOneField(
        "procurement.PurchaseRequest",
        on_delete=models.PROTECT,
        related_name="procurement_activity"
    )

    procurement_method = models.CharField(
        max_length=100,
        null=True,
        blank=True
    )

    procurement_rule = models.ForeignKey(
        "compliance.ProcurementRule",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="procurement_activities"
    )

    requires_bac = models.BooleanField(
        default=True
    )

    method_recommended_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="recommended_procurement_activities"
    )

    method_recommended_at = models.DateTimeField(
        null=True,
        blank=True
    )

    method_approved_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="approved_procurement_activities"
    )

    method_approved_at = models.DateTimeField(
        null=True,
        blank=True
    )

    bac_started_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="started_bac_activities"
    )

    bac_started_at = models.DateTimeField(
        null=True,
        blank=True
    )

    # Negotiated Procurement documentation. These fields remain empty
    # for all other procurement methods.
    negotiated_procurement_case = models.CharField(
        max_length=150,
        blank=True,
        null=True,
    )

    negotiated_procurement_justification = models.TextField(
        blank=True,
        null=True,
    )

    negotiated_procurement_document_url = models.TextField(
        blank=True,
        null=True,
    )

    negotiated_procurement_document_name = models.CharField(
        max_length=255,
        blank=True,
        null=True,
    )

    negotiated_procurement_recorded_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="recorded_negotiated_procurements",
    )

    negotiated_procurement_recorded_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    negotiated_procurement_supplier = models.ForeignKey(
        "suppliers.SupplierProfile",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="negotiated_procurement_activities",
    )

    negotiated_procurement_offer_amount = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        null=True,
        blank=True,
    )

    negotiated_procurement_supplier_basis = models.TextField(
        blank=True,
        null=True,
    )

    negotiated_procurement_offer_recorded_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="recorded_negotiated_procurement_offers",
    )

    negotiated_procurement_offer_recorded_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    # Repeat Order records. Empty for other procurement methods.
    repeat_order_previous_po_number = models.CharField(max_length=100, blank=True, null=True)
    repeat_order_justification = models.TextField(blank=True, null=True)
    repeat_order_document_url = models.TextField(blank=True, null=True)
    repeat_order_document_name = models.CharField(max_length=255, blank=True, null=True)
    repeat_order_supplier = models.ForeignKey(
        "suppliers.SupplierProfile", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="repeat_order_activities"
    )
    repeat_order_amount = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    repeat_order_supplier_basis = models.TextField(blank=True, null=True)
    repeat_order_recorded_by = models.ForeignKey(
        "users.User", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="recorded_repeat_orders"
    )
    repeat_order_recorded_at = models.DateTimeField(null=True, blank=True)

    # Unsolicited Offer with Bid Matching — original offer and matching outcome.
    unsolicited_original_supplier = models.ForeignKey(
        "suppliers.SupplierProfile", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="unsolicited_original_offer_activities"
    )
    unsolicited_original_offer_amount = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    unsolicited_original_offer_description = models.TextField(blank=True, null=True)
    unsolicited_justification = models.TextField(blank=True, null=True)
    unsolicited_document_url = models.TextField(blank=True, null=True)
    unsolicited_document_name = models.CharField(max_length=255, blank=True, null=True)
    unsolicited_offer_recorded_by = models.ForeignKey(
        "users.User", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="recorded_unsolicited_offers"
    )
    unsolicited_offer_recorded_at = models.DateTimeField(null=True, blank=True)
    unsolicited_matching_decision = models.CharField(max_length=20, blank=True, null=True)
    unsolicited_matching_amount = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    unsolicited_matching_notes = models.TextField(blank=True, null=True)
    unsolicited_award_supplier = models.ForeignKey(
        "suppliers.SupplierProfile", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="unsolicited_award_activities"
    )
    unsolicited_award_amount = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    unsolicited_award_basis = models.TextField(blank=True, null=True)
    unsolicited_matching_recorded_by = models.ForeignKey(
        "users.User", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="recorded_unsolicited_matching_outcomes"
    )
    unsolicited_matching_recorded_at = models.DateTimeField(null=True, blank=True)

    remarks = models.TextField(
        blank=True,
        null=True
    )

    ###
    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default="PENDING_MODE"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"{self.purchase_request.pr_number} - "f"Procurement Activity"


class UnsolicitedCompetingOffer(models.Model):
    """Competing offer recorded against an Unsolicited Offer with Bid Matching activity."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    activity = models.ForeignKey(ProcurementActivity, on_delete=models.CASCADE, related_name="unsolicited_competing_offers")
    supplier = models.ForeignKey("suppliers.SupplierProfile", on_delete=models.PROTECT, related_name="unsolicited_competing_offers")
    offer_amount = models.DecimalField(max_digits=15, decimal_places=2)
    offer_basis = models.TextField()
    document_url = models.TextField(blank=True, null=True)
    document_name = models.CharField(max_length=255, blank=True, null=True)
    recorded_by = models.ForeignKey("users.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="recorded_unsolicited_competing_offers")
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["offer_amount", "recorded_at"]
        constraints = [models.UniqueConstraint(fields=["activity", "supplier"], name="unique_unsolicited_competing_supplier_per_activity")]

    def __str__(self):
        return f"{self.activity.purchase_request.pr_number} - {self.supplier.company_name}"


