import uuid

from django.core.exceptions import ValidationError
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


class UACSObjectCode(models.Model):
    """A versioned node imported from the official UACS object-code workbook."""

    LEVEL_CLASSIFICATION = "CLASSIFICATION"
    LEVEL_SUB_CLASS = "SUB_CLASS"
    LEVEL_GROUP = "GROUP"
    LEVEL_OBJECT_CODE = "OBJECT_CODE"
    LEVEL_SUB_OBJECT_CODE = "SUB_OBJECT_CODE"
    LEVEL_CHOICES = [
        (LEVEL_CLASSIFICATION, "Classification"),
        (LEVEL_SUB_CLASS, "Sub-Class"),
        (LEVEL_GROUP, "Group"),
        (LEVEL_OBJECT_CODE, "Object Code"),
        (LEVEL_SUB_OBJECT_CODE, "Sub-Object Code"),
    ]

    STATUS_ACTIVE = "Active"
    STATUS_INACTIVE = "Inactive"
    STATUS_CHOICES = [
        (STATUS_ACTIVE, "Active"),
        (STATUS_INACTIVE, "Inactive"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    level = models.CharField(max_length=20, choices=LEVEL_CHOICES)
    parent = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="children",
    )

    classification = models.CharField(max_length=100, blank=True, default="")
    sub_class = models.CharField(max_length=255, blank=True, default="")
    group = models.CharField(max_length=255, blank=True, default="")
    object_code = models.CharField(max_length=255, blank=True, default="")
    sub_object_code = models.CharField(max_length=255, blank=True, default="")
    uacs_code = models.CharField(max_length=10, db_index=True)
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        null=True,
        blank=True,
    )
    is_selectable = models.BooleanField(default=False)
    is_current = models.BooleanField(default=True)

    source_file = models.CharField(max_length=255)
    source_version = models.CharField(max_length=64)
    source_row_number = models.PositiveIntegerField()
    source_sha256 = models.CharField(max_length=64)
    imported_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["uacs_code", "level", "source_row_number"]
        constraints = [
            models.UniqueConstraint(
                fields=["source_version", "source_row_number"],
                name="unique_uacs_source_version_row",
            ),
            models.CheckConstraint(
                condition=(
                    models.Q(is_selectable=False)
                    | models.Q(
                        level="OBJECT_CODE",
                        parent__isnull=False,
                        is_current=True,
                    )
                ),
                name="uacs_selectable_current_object_with_parent",
            ),
        ]

    def clean(self):
        super().clean()
        if not self.is_selectable:
            return

        errors = {}
        if self.level != self.LEVEL_OBJECT_CODE:
            errors["level"] = "Only Object Code records can be selectable."
        if not self.parent_id:
            errors["parent"] = "A selectable Object Code must have a resolved parent."
        elif self.parent.level != self.LEVEL_GROUP:
            errors["parent"] = "A selectable Object Code must belong to a Group."
        elif any(
            getattr(self.parent, field) != getattr(self, field)
            for field in ("classification", "sub_class", "group")
        ):
            errors["parent"] = "The parent Group must match the Object Code hierarchy."
        if not self.is_current:
            errors["is_current"] = "Archived UACS records cannot be selectable."
        elif self.pk and not any(
            child.uacs_code.startswith(self.uacs_code.rstrip("0"))
            and all(
                getattr(child, field) == getattr(self, field)
                for field in ("classification", "sub_class", "group", "object_code")
            )
            for child in self.children.filter(
                level=self.LEVEL_SUB_OBJECT_CODE,
                status=self.STATUS_ACTIVE,
                is_current=True,
            )
        ):
            errors["is_selectable"] = (
                "An Object Code needs an Active Sub-Object Code to be selectable."
            )
        if errors:
            raise ValidationError(errors)

    def __str__(self):
        label = (
            self.object_code
            or self.group
            or self.sub_class
            or self.classification
            or self.sub_object_code
        )
        return f"{self.uacs_code} - {label}"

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


