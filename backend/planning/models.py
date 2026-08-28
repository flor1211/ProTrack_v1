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
                    "fiscal_year"
                ],
                name="unique_department_budget_per_fiscal_year"
            )
        ]

    @property
    def remaining_budget(self):
        return (
            self.allocated_budget
            - self.committed_budget
            - self.utilized_budget
        )

    def __str__(self):
        return (
            f"{self.department_name} "
            f"- FY {self.fiscal_year.year}"
        )


class PPMP(models.Model):

    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('SUBMITTED', 'Submitted'),
        ('UNDER_REVIEW', 'Under Review'),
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

    remarks = models.TextField(
        null = True,
        blank = True
    )

    created_at = models.DateTimeField(auto_now_add=True)

class PPMPItem(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    ppmp = models.ForeignKey(
        PPMP,
        on_delete=models.CASCADE,
        related_name='items'
    )

    item_name = models.CharField(max_length=255)

    description = models.TextField(blank=True, null=True)

    standardized_item = models.ForeignKey(
        "compliance.StandardizedItem",
        on_delete = models.SET_NULL,
        null = True,
        blank = True,
        related_name = "ppmp_items"
    )

    quantity = models.IntegerField()

    unit = models.CharField(max_length=50)

    estimated_cost = models.DecimalField(max_digits=15, decimal_places=2)

    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def line_total(self):
        return self.quantity * self.estimated_cost
    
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

