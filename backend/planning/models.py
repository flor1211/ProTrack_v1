import uuid

from django.db import models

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

    remarks = models.TextField(
        null = True,
        blank = True
    )

    created_at = models.DateTimeField(auto_now_add=True)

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

