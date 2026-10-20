import uuid

from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):

    ROLE_CHOICES = [
        ('SUPER_ADMIN', 'Super Admin'),
        ('TENANT_ADMIN', 'Tenant Admin'),
        ('PROCUREMENT_HEAD', 'Procurement Head'),
        ('PROCUREMENT_STAFF', 'Procurement Staff'),
        ('BAC_MEMBER', 'Bac Member'),
        ('DEPARTMENT_HEAD', 'Department Head'),
        ('SUPPLIER', 'Supplier'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    tenant = models.ForeignKey('tenants.Tenant', on_delete=models.CASCADE, null=True, blank=True)

    department = models.ForeignKey(
        'departments.Department',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    role = models.CharField(max_length=50, choices=ROLE_CHOICES)

    is_verified = models.BooleanField(default=False)

    invitation_token = models.UUIDField(
        default = uuid.uuid4,
        editable = False,
        null = True,
        blank = True
    )

    invitation_expires_at = models.DateTimeField(null=True, blank=True)

    is_invited = models.BooleanField(default = False)

    password_reset_token = models.UUIDField(null=True, blank=True)

    password_reset_expires_at = models.DateTimeField(null=True, blank=True)

    password_reset_code = models.CharField(max_length=255, null=True, blank=True)

    password_reset_code_expires_at = models.DateTimeField(null=True, blank=True)

    password_reset_attempts = models.PositiveSmallIntegerField(default=0)

    activated_at = models.DateTimeField(null = True, blank = True)

    created_at = models.DateTimeField(auto_now_add=True)
