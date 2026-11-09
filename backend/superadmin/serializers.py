from rest_framework import serializers
from django.urls import reverse

from tenants.models import Tenant
from tenants.logo_service import private_logo_path
from users.models import User
from departments.models import Department

class TenantSerializer(serializers.ModelSerializer):

    user_count = serializers.SerializerMethodField()
    admin = serializers.SerializerMethodField()
    logo_url = serializers.SerializerMethodField()

    class Meta:
        model = Tenant
        fields = [
            "id",
            "organization_name",
            "subdomain",
            "address",
            "is_active",
            "created_at",
            "logo_url",
            "primary_color",
            "secondary_color",
            "user_count",
            "admin",
        ]

    def get_user_count(self, obj):
        return User.objects.filter(
            tenant=obj
        ).count()

    def get_logo_url(self, obj):
        value = obj.logo_url
        if not value:
            return None
        if value.startswith(("https://", "http://")):
            return value
        if private_logo_path(value, obj.id):
            return reverse("superadmin-tenant-logo-preview", kwargs={"tenant_id": obj.id})
        return None

    def get_admin(self, obj):
        admin = User.objects.filter(
            tenant=obj,
            role="TENANT_ADMIN"
        ).first()

        if not admin:
            return None

        return {
            "id": str(admin.id),
            "username": admin.username,
            "email": admin.email,
            "first_name": admin.first_name,
            "last_name": admin.last_name,
        }

class CreateTenantSerializer(serializers.Serializer):
    organization_name = serializers.CharField(max_length=255)
    subdomain = serializers.CharField(max_length=100)
    address = serializers.CharField(required = False, allow_blank = True, allow_null = True)

    admin_first_name = serializers.CharField(max_length=150)
    admin_last_name = serializers.CharField(max_length=150)
    admin_email = serializers.EmailField()
    admin_username = serializers.CharField(max_length=150)

    primary_color = serializers.CharField(max_length = 20, required = False)
    secondary_color = serializers.CharField(max_length = 20, required = False)

    def validate_subdomain(self, value):
        value = value.strip().lower()

        if Tenant.objects.filter(
            subdomain__iexact = value
        ).exists(): 

            raise serializers.ValidationError("This subdomain is already in use.")

        return value

    def validate_admin_email(self, value):

        if User.objects.filter(
            email__iexact = value
        ).exists():

            raise serializers.ValidationError("An account with this email already exists.")

        return value.lower()

    def validate_admin_username(self, value):
        if User.objects.filter(
            username__iexact = value
        ).exists():

            raise serializers.ValidationError("This username is already in use.")

        return value
    
class UpdateTenantSerializer(serializers.ModelSerializer):

    class Meta:
        model = Tenant
        fields = [
            'organization_name',
            'subdomain',
            'address',
            'is_active',
        ]


class UserSerializer(serializers.ModelSerializer):

    tenant_id = serializers.UUIDField(source="tenant.id", read_only=True, allow_null= True)
    tenant_name = serializers.SerializerMethodField()
    department_name = serializers.SerializerMethodField()
    department_id = serializers.UUIDField(source="department.id", read_only=True, allow_null= True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "role",
            "is_active",
            "is_verified",
            "is_invited",
            "created_at",
            "tenant_id",
            "tenant_name",
            "department_id",
            "department_name",
        ]

    def get_tenant_name(self, obj):
        return (
            obj.tenant.organization_name
            if obj.tenant else None
        )

    def get_department_name(self, obj):
        return (
            obj.department.name
            if obj.department else None
        )
        
class DepartmentSerializer(serializers.ModelSerializer):

    class Meta:
        model = Department
        fields = [
            "id",
            "name",
            "description",
        ]


class UpdateUserSerializer(serializers.Serializer):

    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    email = serializers.EmailField(max_length = 255)
    role = serializers.ChoiceField(
        choices=[
            ("TENANT_ADMIN", "Tenant Admin"),
            ("PROCUREMENT_HEAD", "Procurement Head"),
            ("PROCUREMENT_STAFF", "Procurement Staff"),
            ("BAC_MEMBER", "BAC Member"),
            ("DEPARTMENT_HEAD", "Department Head"),
            ("SUPPLIER", "Supplier"),
        ]
    )
    department_id = serializers.UUIDField(required=False, allow_null=True)





