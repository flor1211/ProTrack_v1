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
        #PPMP
        ("PPMP_SUBMITTED", "PPMP Submitted"),
        ("PPMP_REVIEWED", "PPMP Reviewed"),
        ("PPMP_APPROVED", "PPMP Approved"),
        ("PPMP_REJECTED", "PPMP Rejected"),
        ("PPMP_RESUBMITTED", "PPMP Resubmitted"),

        # APP
        ("APP_SUBMITTED", "APP Submitted"),
        ("APP_APPROVED", "APP Approved"),
        ("APP_REJECTED", "APP Rejected"),
        ("APP_RESUBMITTED", "APP Resubmitted"),

        #PR
        ("PR_SUBMITTED", "Purchase Request Submitted"),
        ("PR_REVIEWED", "Purchase Request Reviewed"),
        ("PR_APPROVED", "Purchase Request Approved"),
        ("PR_REJECTED", "Purchase Request Rejected"),
        ("PR_RESUBMITTED", "Purchase Request Resubmitted"),
        ("PR_SENT_TO_BAC", "Purchase Request Sent to BAC"),
        ("PR_BAC_RECOMMENDED", "Purchase Request Recommended by BAC"),
        ("PR_BAC_RETURNED", "Purchase Request Returned by BAC"),
        ("PR_BAC_REJECTED", "Purchase Request Rejected by BAC"),

        #RFQ 
        ("RFQ_INVITATION", "RFQ Invitation"),
        ("RFQ_CLOSED", "RFQ Closed"),

        #Quotation
        ("QUOTATION_SUBMITTED", "Quotation Submitted"),
        ("QUOTATION_RECOMMENDED", "Quotation Recommended"),
        ("QUOTATION_REJECTED", "Quotation Rejected"),
        ("QUOTATION_AWARDED", "Quotation Awarded"),
        ("QUOTATION_REJECTED", "Quotation Rejected"),

        #PO
        ("PO_ISSUED", "Purchase Order Issued"),
        ("PO_ACCEPTED", "Purchase Order Accepted"),
        ("PO_REJECTED", "Purchase Order Rejected"),

        #Delivery
        ("DELIVERY_STARTED", "Delivery Started"),
        ("DELIVERY_COMPLETED", "Delivery Completed"),
        ("DELIVERY_RECEIVED", "Delivery Received"),
        ("DELIVERY_CONFIRMED", "Delivery Confirmed"),

        #Supplier Docu
        ("DOCUMENT_APPROVED", "Document Approved"),
        ("DOCUMENT_REJECTED", "Document Rejected"),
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

