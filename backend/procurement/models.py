import uuid

from django.db import models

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
    

