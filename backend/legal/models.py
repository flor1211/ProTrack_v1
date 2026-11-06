
from django.conf import settings
from django.db import models
from django.db.models import Q


class LegalAcceptance(models.Model):

    class DocumentType(models.TextChoices):
        TERMS = "TERMS", "Terms and Conditions"
        PRIVACY = "PRIVACY", "Privacy Notice"

    class Action(models.TextChoices):
        ACCEPTED = "ACCEPTED", "Accepted"
        ACKNOWLEDGED = "ACKNOWLEDGED", "Acknowledged"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="legal_acceptances"
    )

    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="legal_acceptances"
    )

    document_type = models.CharField(
        max_length=20,
        choices=DocumentType.choices
    )

    version = models.CharField(max_length=20)

    action = models.CharField(
        max_length=20,
        choices=Action.choices
    )

    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-recorded_at"]

        constraints = [
            models.UniqueConstraint(
                fields=["user", "document_type", "version"],
                condition=Q(tenant__isnull=True),
                name="unique_global_user_legal_acceptance"
            ),
            models.UniqueConstraint(
                fields=[
                    "user",
                    "tenant",
                    "document_type",
                    "version"
                ],
                condition=Q(tenant__isnull=False),
                name="unique_tenant_user_legal_acceptance"
            ),
            models.CheckConstraint(
                condition=(
                    Q(
                        document_type="TERMS",
                        action="ACCEPTED"
                    )
                    | Q(
                        document_type="PRIVACY",
                        action="ACKNOWLEDGED"
                    )
                ),
                name="legal_action_matches_document"
            )
        ]

    def __str__(self):
        return (
            f"{self.user} - "
            f"{self.document_type} - "
            f"v{self.version}"
        )
