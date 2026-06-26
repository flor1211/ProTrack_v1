import uuid

from django.db import models

class RFQ(models.Model):

    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('PUBLISHED', 'Published'),
        ('CLOSED', 'Closed'),
        ('AWARDED', 'Awarded')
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
        on_delete=models.CASCADE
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

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.rfq_number

class RFQSupplier(models.Model):

    rfq = models.ForeignKey(
        RFQ,
        on_delete = models.CASCADE,
        related_name = 'suppliers'
    )

    supplier = models.ForeignKey(
        'suppliers.SupplierProfile',
        on_delete = models.CASCADE
    )

    invited_at = models.DateTimeField(auto_now_add=True)

    has_responded = models.BooleanField(default = False)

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
        ('AWARDED', 'Awarded')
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

    supplier = models.ForeignKey(
        'suppliers.SupplierProfile',
        on_delete = models.CASCADE,
        related_name = 'quotations'
    )

    amount = models.DecimalField(
        max_digits = 15,
        decimal_places = 2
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
        on_delete = models.CASCADE
    )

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

    @property
    def quantity(self):
        return self.pr_item.quantity

    @property
    def line_total(self):

        return (
            self.quantity *
            self.unit_price
        )
    
    def __str__(self):

        return (
            f'{self.pr_item.item_name}'
        )

