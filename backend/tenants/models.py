import uuid
from django.db import models

class Tenant(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    
    organization_name = models.CharField(max_length=255)
    
    subdomain = models.CharField(max_length=100, unique=True)

    address = models.TextField(blank = True, null = True)

    logo_url = models.TextField(null=True, blank=True)
    
    primary_color = models.CharField(max_length=20, default='#0d6efd')
    secondary_color = models.CharField(max_length=20, default='#ffffff')

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.organization_name


class Attachment(models.Model):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE)

    file_name = models.CharField(max_length=255)
    file_url = models.TextField()
    file_type = models.CharField(max_length=100)
    module = models.CharField(max_length=100)

    uploaded_by = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.file_name
    
