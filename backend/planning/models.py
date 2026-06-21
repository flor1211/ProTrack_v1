import uuid

from django.db import models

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

    def __str__(self):
        return f"APP {self.fiscall_year}"

    