import uuid

from django.db import models

class AuditLog(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE
    )

    user = models.ForeignKey(
        'users.User',
        on_delete=models.SET_NULL,
        null=True
    )

    module = models.CharField(max_length=100)

    action = models.CharField(max_length=255)

    record_id = models.CharField(max_length=255)

    description = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.module} - {self.action}"
    
    

