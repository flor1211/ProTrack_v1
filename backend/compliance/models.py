import uuid

from django.db import models

from tenants.models import Tenant
from users.models import User
from rfq.models import RFQ

class ProcurementCategory(models.Model):

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )
    name = models.CharField(max_length = 100, unique = True)
    description = models.TextField(blank=True)
    active = models.BooleanField(default = True)
    created_at = models.DateTimeField(auto_now_add = True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name

class BudgetObject(models.Model):

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    tenant = models.ForeignKey(
        Tenant,
        on_delete=models.CASCADE,
        related_name="budget_objects"
    )

    code = models.CharField(max_length = 20)

    name = models.CharField(max_length=255)

    description = models.TextField(blank=True)

    active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "code"],
                name="unique_budget_object_code_per_tenant"
            )
        ]

    def __str__(self):
        return f"{self.code} - {self.name}"

class ProcurementRule(models.Model):

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    tenant = models.ForeignKey(
        Tenant,
        on_delete=models.CASCADE,
        related_name="procurement_rules"
    )

    procurement_category = models.ForeignKey(
        ProcurementCategory,
        on_delete=models.CASCADE
    )

    procurement_method = models.CharField(max_length = 100)

    RULE_TYPE_CHOICES = [
        (
            "AMOUNT_BASED",
            "Amount Based"
        ),
        (
            "AMOUNT_AND_CONDITION",
            "Amount + Conditions"
        ),
    ]

    rule_type = models.CharField(
        max_length=30,
        choices=RULE_TYPE_CHOICES,
        default="AMOUNT_BASED"
    )

    minimum_amount = models.DecimalField(
        max_digits=15,
        decimal_places=2
    )

    maximum_amount = models.DecimalField(
        max_digits = 15,
        decimal_places = 2
    )

    legal_reference = models.CharField(
        max_length=255,
        blank=True
    )

    applicability_conditions = models.TextField(blank=True)

    rule_description = models.TextField()

    require_public_posting = models.BooleanField(default=False)

    requires_bac = models.BooleanField(default=True)

    requires_bid_security = models.BooleanField(default=False)

    priority = models.PositiveIntegerField(default=1)

    active = models.BooleanField(default = True)

    created_at = models.DateTimeField(auto_now_add = True)

    def __str__(self):

        return (
            f"{self.procurement_category} - "
            f"{self.procurement_method}"
        )
  

class ItemCategory(models.Model):

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    tenant = models.ForeignKey(
        Tenant,
        on_delete=models.CASCADE,
        related_name="item_categories"
    )

    procurement_category = models.ForeignKey(
        ProcurementCategory,
        on_delete = models.CASCADE,
        related_name = 'item_categories'
    )

    name = models.CharField(max_length = 255)

    description = models.TextField(blank=True)

    active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["procurement_category__name", "name"]
        constraints = [
            models.UniqueConstraint(
                fields=[
                    "tenant",
                    "procurement_category",
                    "name"
                ],
                name="unique_item_category_per_tenant_procurement_category"
            )
        ]

    def __str__(self):
        return (
            f"{self.procurement_category.name}"
            f" - "
            f"{self.name}"
        )
    
class ItemCategorization(models.Model):

    COMPLIANCE_CHOICES = [
        ('COMPLIANT', 'Compliant'),
        ('REVIEW_REQUIRED', 'Review Required'),
        ('MANUAL_REVIEW', 'Manual Review'),
        ('NON_COMPLIANT', 'Non Compliant')
    ]

    STANDARDIZATION_STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
    ]

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    ppmp_item = models.ForeignKey(
        "planning.PPMPItem",
        on_delete=models.CASCADE,
        related_name="categorizations",
        null = True, # to be removed on prod
        blank = True # to be removed on prod
    )

    suggested_procurement_category = models.ForeignKey(
        ProcurementCategory,
        on_delete = models.SET_NULL,
        null = True,
        related_name = '+'
    )
    
    suggested_budget_object = models.ForeignKey(
        'compliance.BudgetObject',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    budget_object_reasoning = models.TextField(blank=True, default="")

    budget_object_confidence = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
    )

    resolved_budget_object = models.ForeignKey(
        "compliance.BudgetObject",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="manually_resolved_categorizations",
    )

    budget_object_resolved_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="resolved_budget_object_categorizations",
    )

    budget_object_resolved_at = models.DateTimeField(null=True, blank=True)

    suggested_item_category = models.ForeignKey(
        ItemCategory,
        on_delete = models.SET_NULL,
        null = True,
        related_name = '+'
    )

    suggested_standardized_item = models.CharField(
        max_length = 255,
        null = True,
        blank = True,
    )

    standardization_status = models.CharField(
        max_length=20,
        choices=STANDARDIZATION_STATUS_CHOICES,
        default='PENDING'
    )

    confidence_score = models.DecimalField(
        max_digits = 5,
        decimal_places = 2
    )

    ai_reasoning = models.TextField()

    analyzed_item_name = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    analyzed_description = models.TextField(
        blank=True,
        null=True
    )

    analyzed_unit = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    validation_result = models.JSONField(null=True, blank=True)

    compliance_status = models.CharField(
        max_length = 30,
        choices = COMPLIANCE_CHOICES,
        default = 'COMPLIANT'
    )

    compliance_notes = models.TextField(
        blank=True,
        null=True
    )

    rejection_reason = models.TextField(
        blank=True,
        null=True
    )

    analyzed_by = models.ForeignKey(
        'users.User',
        on_delete = models.SET_NULL,
        null = True
    )

    analyzed_at = models.DateTimeField(auto_now_add=True)


    def __str__(self):

        return (
            f"{self.ppmp_item.item_name}"
            f" - "
            f"{self.suggested_item_category}"
        )

# Item Standardization
class StandardizedItem(models.Model):

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    tenant = models.ForeignKey(
        Tenant,
        on_delete=models.CASCADE,
        related_name="standardized_items"
    )

    name = models.CharField(
        max_length = 255
    )

    item_category = models.ForeignKey(
        ItemCategory,
        on_delete = models.PROTECT,
        related_name = "standardized_items"
    )

    active = models.BooleanField(default = True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "name"],
                name="unique_standardized_item_per_tenant"
            )
        ]

    def __str__(self):
        return self.name

class StandardizedItemKeyword(models.Model):

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    standardized_item = models.ForeignKey(
        StandardizedItem,
        on_delete = models.CASCADE,
        related_name = "keywords"
    )

    keyword = models.CharField(max_length = 255)

    active = models.BooleanField(default = True)

    class Meta:
        unique_together = (
            "standardized_item",
            "keyword",
        )

    def __str__(self):
        return f"{self.keyword} - {self.standardized_item.name}"


class BudgetClassification(models.Model):

    COMPLIANCE_CHOICES = [
        ('COMPLIANT', 'Compliant'),
        ('WARNING', 'Warning'),
        ('NON_COMPLIANT', 'Non Compliant')
    ]

    RISK_LEVEL_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High')
    ]

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    purchase_request = models.ForeignKey(
        'procurement.PurchaseRequest',
        on_delete = models.CASCADE,
        related_name = 'classifications'
    )

    suggested_category = models.CharField(max_length=100)

    suggested_budget_object = models.CharField(max_length=255)

    suggested_procurement_method = models.CharField(max_length=100)

    compliance_status = models.CharField(
        max_length = 30,
        choices = COMPLIANCE_CHOICES
    )

    risk_level = models.CharField(
        max_length = 20,
        choices = RISK_LEVEL_CHOICES
    )

    confidence_score = models.DecimalField(
        max_digits = 5,
        decimal_places = 2
    )

    ai_reasoning = models.TextField()

    suggested_correction = models.TextField(null=True, blank=True)

    analyzed_by = models.ForeignKey(
        'users.User',
        on_delete = models.SET_NULL,
        null = True
    )

    analyzed_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):

        return (
            f"{self.purchase_request.pr_number}"
        )
    
class ItemKeyword(models.Model):

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    item_category = models.ForeignKey(
        ItemCategory,
        on_delete = models.CASCADE,
        related_name = 'keywords'
    )

    keyword = models.CharField(max_length = 255)

    active = models.BooleanField(default = True)

    created_at = models.DateTimeField(auto_now_add = True)

    class Meta: 
        unique_together = [
            ('item_category', 'keyword')
        ]

    def __str__(self):
        return (
            f"{self.keyword}"
            f" - "
            f"{self.item_category.name}"
        )


# AI Base Model
class ProcurementKnowledgeBase(models.Model):
        
    KNOWLEDGE_TYPES = [
        ('CATEGORY', 'Category'),
        ('METHOD', 'Method'),
        ('THRESHOLD', 'Threshold'),
        ('DOCUMENT', 'Required Document'),
        ('RULE', 'Rule'),
        ('DEFINITION', 'Definition'),
    ]

    id = models.UUIDField(
        primary_key = True,
        default = uuid.uuid4,
        editable = False
    )

    title = models.CharField(max_length=255)

    knowledge_type = models.CharField(
        max_length=30,
        choices=KNOWLEDGE_TYPES
    )

    content = models.TextField()

    source_reference = models.CharField(
        max_length = 255,
        blank = True
    )

    active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title
    
# AI Message
class AIConversation(models.Model):
    supplier = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="ai_conversations",
    )

    tenant = models.ForeignKey(
        Tenant,
        on_delete=models.CASCADE,
    )

    rfq = models.ForeignKey(
        RFQ,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="ai_conversations",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("supplier", "rfq")

    def __str__(self):
        if self.rfq:
            return f"{self.supplier.email} - {self.rfq.rfq_number}"
        return f"{self.supplier.email} - General AI"

class AIMessage(models.Model):

    ROLE_CHOICES = (
        ("user", "User"),
        ("assistant", "Assistant"),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    conversation = models.ForeignKey(
        AIConversation,
        on_delete=models.CASCADE,
        related_name="messages"
    )

    role = models.CharField(max_length=20, choices=ROLE_CHOICES)

    message = models.TextField()

    rfq = models.ForeignKey(
        RFQ,
        null=True,
        blank=True,
        on_delete=models.SET_NULL
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]


