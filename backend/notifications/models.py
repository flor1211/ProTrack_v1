from django.conf import settings
from django.db import models


class DeviceToken(models.Model):

    PLATFORM_CHOICES = (
        ("ANDROID", "Android"),
        ("IOS", "iOS"),
        ("WEB", "Web"),
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="device_tokens",
    )

    token = models.TextField(
        unique=True,
    )

    platform = models.CharField(
        max_length=20,
        choices=PLATFORM_CHOICES,
        default="ANDROID",
    )

    is_active = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.email} ({self.platform})"
    
class Notification(models.Model):

    TYPE_CHOICES = (
        ("RFQ_INVITATION", "RFQ Invitation"),
        ("RFQ_REMINDER", "RFQ Reminder"),
        ("QUOTATION_SUBMITTED", "Quotation Submitted"),
        ("QUOTATION_AWARDED", "Quotation Awarded"),
        ("QUOTATION_REJECTED", "Quotation Rejected"),
        ("PO_ISSUED", "Purchase Order Issued"),
        ("PO_ACCEPTED", "Purchase Order Accepted"),
        ("PO_REJECTED", "Purchase Order Rejected"),
        ("PO_DELIVERY_REMINDER", "Delivery Reminder"),
        ("DELIVERY_RECEIVED", "Delivery Received"),
        ("SUPPLIER_EVALUATION", "Supplier Evaluation"),
    )

    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )

    title = models.CharField(
        max_length=255,
    )

    message = models.TextField()

    notification_type = models.CharField(
        max_length=50,
        choices=TYPE_CHOICES,
    )

    reference_id = models.UUIDField(
        null=True,
        blank=True,
    )

    is_read = models.BooleanField(
        default=False,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} - {self.recipient.email}"

