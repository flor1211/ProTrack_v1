import uuid

from django.db import models
from django.db.models import Q

from django.core.exceptions import ValidationError
from decimal import Decimal

class FiscalYear(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.CASCADE,
        related_name="fiscal_years"
    )

    year = models.PositiveIntegerField()

    start_date = models.DateField()

    end_date = models.DateField()

    is_active = models.BooleanField(
        default=False
    )

    is_closed = models.BooleanField(
        default=False
    )

    created_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:

        db_table = "planning_fiscal_year"

        ordering = [
            "-year"
        ]

        constraints = [

            models.UniqueConstraint(
                fields=["tenant", "year"],
                name="unique_fiscal_year_per_tenant"
            )

        ]

    def clean(self):

        if self.start_date >= self.end_date:

            raise ValidationError(
                "End date must be greater than start date."
            )

        if self.is_active:

            exists = FiscalYear.objects.filter(
                tenant=self.tenant,
                is_active=True
            ).exclude(
                id=self.id
            ).exists()

            if exists:

                raise ValidationError(
                    "Only one active fiscal year is allowed per tenant."
                )

    def __str__(self):

        return f"FY {self.year}"
    
class DepartmentBudget(models.Model):

    STATUS_CHOICES = [
        ("DRAFT", "Draft"),
        ("APPROVED", "Approved"),
        ("CLOSED", "Closed"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.CASCADE,
        related_name="department_budgets"
    )

    fiscal_year = models.ForeignKey(
        FiscalYear,
        on_delete=models.PROTECT,
        related_name="department_budgets"
    )

    department = models.ForeignKey(
        "departments.Department",
        on_delete=models.CASCADE,
        related_name="budgets"
    )

    source_of_funds = models.CharField(
        max_length=255
    )

    allocated_budget = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        default=Decimal("0.00")
    )

    committed_budget = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        default=Decimal("0.00")
    )

    po_committed_budget = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        default=Decimal("0.00")
    )

    utilized_budget = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        default=Decimal("0.00")
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="DRAFT"
    )

    created_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_department_budgets"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        db_table = "planning_department_budget"
        ordering = [
            "-fiscal_year__year",
            "department__name"
        ]
        constraints = [
            models.UniqueConstraint(
                fields=[
                    "tenant",
                    "department",
                    "fiscal_year",
                    "source_of_funds"
                ],
                name="unique_department_budget_per_fiscal_year_fund"
            )
        ]

    @property
    def total_ppmp_planned_budget(self):
        return sum(
            ppmp.total_budget
            for ppmp in self.ppmps.all()
        )

    @property
    def remaining_budget(self):
        return (
            self.allocated_budget
            - self.total_ppmp_planned_budget
        )

    def __str__(self):
        return (
            f"{self.department.name} "
            f"- FY {self.fiscal_year.year} "
            f"- {self.source_of_funds}"
        )

class PPMP(models.Model):

    PROCUREMENT_CLASSIFICATION_CHOICES = [
        ("GOODS", "Goods"),
        ("INFRASTRUCTURE_PROJECTS", "Infrastructure Projects"),
        ("CONSULTING_SERVICES", "Consulting Services"),
    ]

    PROCUREMENT_CLASSIFICATION_STATUS_CHOICES = [
        ("NOT_ANALYZED", "Not Analyzed"),
        ("PENDING_REVIEW", "Pending Review"),
        ("MANUAL_REVIEW", "Manual Review Required"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),
        ("OUTDATED", "Outdated"),
    ]

    PROCUREMENT_CLASSIFICATION_REVIEW_STATUS_CHOICES = [
        ("PENDING_REVIEW", "Pending Review"),
        ("MANUAL_REVIEW", "Manual Review Required"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),
    ]

    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
    ]

    PPMP_TYPE_CHOICES = [
        ('REGULAR', 'Regular'),
        ('SUPPLEMENTAL', 'Supplemental'),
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

    department = models.ForeignKey(
        'departments.Department',
        on_delete = models.CASCADE
    )

    department_budget = models.ForeignKey(
        DepartmentBudget,
        on_delete=models.PROTECT,
        related_name="ppmps",
        null=True,
        blank=True
    )

    selected_uacs_object_code = models.ForeignKey(
        "compliance.UACSObjectCode",
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="selected_for_ppmps",
    )

    selected_uacs_sub_object_code = models.ForeignKey(
        "compliance.UACSObjectCode",
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="selected_sub_object_for_ppmps",
        limit_choices_to={"level": "SUB_OBJECT_CODE"},
    )

    created_by = models.ForeignKey(
        'users.User',
        on_delete = models.CASCADE
    )

    fiscal_year = models.IntegerField()

    ppmp_number = models.CharField(
        max_length=100,
        unique=True,
        null=True,
        blank=True
    )

    ppmp_type = models.CharField(
        max_length=20,
        choices=PPMP_TYPE_CHOICES,
        default='REGULAR'
    )

    source_of_funds = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default='DRAFT'
    )

    total_budget = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        default=0
    )

    submitted_at = models.DateTimeField(null=True, blank=True)

    reviewed_at = models.DateTimeField(null=True, blank=True)

    reviewed_by = models.ForeignKey(
        'users.User',
        on_delete = models.SET_NULL,
        null = True,
        blank = True,
        related_name = 'reviewed_ppmps'
    )

    approved_at = models.DateTimeField(
        null=True,
        blank=True
    )

    approved_by = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_ppmps'
    )

    rejected_at = models.DateTimeField(
        null=True,
        blank=True
    )

    rejected_by = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='rejected_ppmps'
    )

    project_description = models.TextField(
        default="",
        blank=True
    )

    proposed_procurement_classification = models.CharField(
        max_length=40,
        choices=PROCUREMENT_CLASSIFICATION_CHOICES,
        null=True,
        blank=True,
    )

    ai_procurement_classification = models.CharField(
        max_length=40,
        choices=PROCUREMENT_CLASSIFICATION_CHOICES,
        null=True,
        blank=True,
    )

    procurement_classification_confidence = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
    )

    procurement_classification_reasoning = models.TextField(blank=True)

    procurement_classification_status = models.CharField(
        max_length=20,
        choices=PROCUREMENT_CLASSIFICATION_STATUS_CHOICES,
        default="NOT_ANALYZED",
    )

    final_procurement_classification = models.CharField(
        max_length=40,
        choices=PROCUREMENT_CLASSIFICATION_CHOICES,
        null=True,
        blank=True,
    )

    procurement_classification_source = models.CharField(
        max_length=10,
        choices=[("AI", "AI"), ("MANUAL", "Manual")],
        null=True,
        blank=True,
    )

    procurement_classification_analyzed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    procurement_classification_reviewed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    procurement_classification_reviewed_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_procurement_classifications",
    )

    procurement_classification_data_hash = models.CharField(
        max_length=64,
        blank=True,
    )

    procurement_classification_guidance_hash = models.CharField(
        max_length=64,
        blank=True,
    )

    procurement_classification_review_notes = models.TextField(blank=True)

    procurement_classification_analysis_started_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    procurement_classification_analysis_token = models.UUIDField(
        null=True,
        blank=True,
    )

    remarks = models.TextField(
        null = True,
        blank = True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(proposed_procurement_classification__isnull=True)
                    | Q(proposed_procurement_classification__in=[
                        "GOODS", "INFRASTRUCTURE_PROJECTS", "CONSULTING_SERVICES"
                    ])
                ),
                name="ppmp_proposed_classification_allowed",
            ),
            models.CheckConstraint(
                condition=(
                    Q(ai_procurement_classification__isnull=True)
                    | Q(ai_procurement_classification__in=[
                        "GOODS", "INFRASTRUCTURE_PROJECTS", "CONSULTING_SERVICES"
                    ])
                ),
                name="ppmp_ai_classification_allowed",
            ),
            models.CheckConstraint(
                condition=(
                    Q(final_procurement_classification__isnull=True)
                    | Q(final_procurement_classification__in=[
                        "GOODS", "INFRASTRUCTURE_PROJECTS", "CONSULTING_SERVICES"
                    ])
                ),
                name="ppmp_final_classification_allowed",
            ),
            models.CheckConstraint(
                condition=(
                    Q(procurement_classification_confidence__isnull=True)
                    | Q(
                        procurement_classification_confidence__gte=0,
                        procurement_classification_confidence__lte=100,
                    )
                ),
                name="ppmp_classification_confidence_range",
            ),
        ]


class PPMPProcurementClassificationAnalysis(models.Model):
    """Analysis/review snapshots retained when a PPMP is reanalyzed."""

    CLASSIFICATION_CHOICES = PPMP.PROCUREMENT_CLASSIFICATION_CHOICES
    STATUS_CHOICES = PPMP.PROCUREMENT_CLASSIFICATION_REVIEW_STATUS_CHOICES
    VALIDITY_STATUS_CHOICES = [
        ("CURRENT", "Current"),
        ("OUTDATED", "Outdated"),
        ("SUPERSEDED", "Superseded"),
    ]

    ppmp = models.ForeignKey(
        PPMP,
        on_delete=models.CASCADE,
        related_name="procurement_classification_analyses",
    )
    proposed_classification = models.CharField(
        max_length=40,
        choices=CLASSIFICATION_CHOICES,
        null=True,
        blank=True,
    )
    recommended_classification = models.CharField(
        max_length=40,
        choices=CLASSIFICATION_CHOICES,
    )
    confidence = models.DecimalField(max_digits=5, decimal_places=2)
    reasoning = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES)
    validity_status = models.CharField(
        max_length=12,
        choices=VALIDITY_STATUS_CHOICES,
        default="CURRENT",
    )
    invalidated_at = models.DateTimeField(null=True, blank=True)
    final_classification = models.CharField(
        max_length=40,
        choices=CLASSIFICATION_CHOICES,
        null=True,
        blank=True,
    )
    classification_source = models.CharField(
        max_length=10,
        choices=[("AI", "AI"), ("MANUAL", "Manual")],
        null=True,
        blank=True,
    )
    data_hash = models.CharField(max_length=64)
    guidance_hash = models.CharField(max_length=64, blank=True)
    guidance_snapshot = models.JSONField(default=list)
    review_notes = models.TextField(blank=True)
    analyzed_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        related_name="ppmp_classification_analyses",
    )
    analyzed_at = models.DateTimeField(auto_now_add=True)
    reviewed_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_ppmp_classification_analyses",
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-analyzed_at", "-pk"]
        indexes = [
            models.Index(
                fields=["ppmp", "-analyzed_at"],
                name="ppmp_class_analysis_latest_idx",
            )
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(confidence__gte=0, confidence__lte=100),
                name="ppmp_class_history_confidence_range",
            ),
            models.CheckConstraint(
                condition=Q(recommended_classification__in=[
                    "GOODS", "INFRASTRUCTURE_PROJECTS", "CONSULTING_SERVICES"
                ]),
                name="ppmp_history_recommendation_allowed",
            ),
            models.CheckConstraint(
                condition=(
                    Q(final_classification__isnull=True)
                    | Q(final_classification__in=[
                        "GOODS", "INFRASTRUCTURE_PROJECTS", "CONSULTING_SERVICES"
                    ])
                ),
                name="ppmp_history_final_classification_allowed",
            ),
        ]


class PPMPUACSAnalysis(models.Model):
    """A PPMP-level UACS Object Code recommendation snapshot."""

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    ppmp = models.ForeignKey(
        PPMP,
        on_delete=models.CASCADE,
        related_name="uacs_analyses",
    )
    recommended_uacs_object_code = models.ForeignKey(
        "compliance.UACSObjectCode",
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="recommended_for_ppmps",
    )
    recommended_uacs_sub_object_code = models.ForeignKey(
        "compliance.UACSObjectCode",
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="recommended_sub_object_for_ppmps",
        limit_choices_to={"level": "SUB_OBJECT_CODE"},
    )
    reasoning = models.TextField(blank=True, default="")
    analyzed_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="ppmp_uacs_analyses",
    )
    analyzed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-analyzed_at", "-pk"]
        indexes = [
            models.Index(fields=["ppmp", "-analyzed_at"], name="ppmp_uacs_analysis_latest_idx"),
        ]

class PPMPItem(models.Model):

    STATUS_CHOICES = [
        ("READY", "Ready"),
        ("FOR_REVIEW", "For Review"),
        ("REJECTED", "Rejected"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    ppmp = models.ForeignKey(
        PPMP,
        on_delete=models.CASCADE,
        related_name="items"
    )

    product = models.ForeignKey(
        "procurement.Product",
        on_delete=models.PROTECT,
        related_name="ppmp_items",
        null = True,
        blank = True,
    )

    requested_product_name = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    specification = models.TextField(blank=True, default = "")

    reason = models.TextField(
        blank=True,
        default=""
    )

    quantity = models.PositiveIntegerField()

    unit = models.CharField(
        max_length=50
    )

    estimated_unit_cost = models.DecimalField(
        max_digits=15,
        decimal_places=2
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="READY"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    @property
    def estimated_total_cost(self):
        return self.quantity * self.estimated_unit_cost

    @property
    def line_total(self):
        return self.estimated_total_cost

class PPMPItemQuarter(models.Model):

    QUARTER_CHOICES = [
        ("Q1", "Q1"),
        ("Q2", "Q2"),
        ("Q3", "Q3"),
        ("Q4", "Q4"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    ppmp_item = models.ForeignKey(
        PPMPItem,
        on_delete=models.CASCADE,
        related_name="quarter_allocations"
    )

    quarter = models.CharField(
        max_length=2,
        choices=QUARTER_CHOICES
    )

    quantity = models.PositiveIntegerField()

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["ppmp_item", "quarter"],
                name="unique_ppmp_item_quarter"
            )
        ]
        ordering = ["quarter"]

    def __str__(self):
        return (
            f"{self.ppmp_item.product.name} - "
            f"{self.quarter} - "
            f"{self.quantity}"
        )

class APP(models.Model):

    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('SUBMITTED', 'Submitted'),
        ('APPROVED', 'Approved'),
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

    fiscal_year = models.IntegerField()

    status = models.CharField(
        max_length = 30,
        choices = STATUS_CHOICES,
        default = 'DRAFT'
    )

    ppmps = models.ManyToManyField(PPMP, related_name='apps', blank=True)

    total_budget = models.DecimalField(
        max_digits = 15,
        decimal_places = 2,
        default = 0
    )

    generated_by = models.ForeignKey(
        'users.User',
        on_delete = models.SET_NULL,
        null = True,
        related_name = 'generated_apps'
    )

    submitted_at = models.DateTimeField(
        null = True,
        blank = True
    )

    approved_by = models.ForeignKey(
        'users.User',
        on_delete = models.SET_NULL,
        null = True,
        blank = True,
        related_name = 'approved_apps'
    )

    approved_at = models.DateTimeField(
        null = True,
        blank = True
    )

    rejected_by = models.ForeignKey(
        'users.User',
        on_delete = models.SET_NULL,
        null = True,
        blank = True,
        related_name = 'rejected_apps'
    )

    rejected_at = models.DateTimeField(
        null = True,
        blank = True
    )

    remarks = models.TextField(
        null = True,
        blank = True
    )

    created_at = models.DateTimeField(
        auto_now_add = True
    )

    class Meta:

        ordering = ["-fiscal_year", "-created_at"]

        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "fiscal_year"],
                name="unique_app_per_tenant_fiscal_year"
            )
        ]

    def __str__(self):
        return f"APP {self.fiscal_year}"

