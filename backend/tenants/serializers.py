from rest_framework import serializers

from .models import Tenant
from users.models import User
from departments.models import Department

class BrandingSerializer(serializers.ModelSerializer):

    class Meta:
        model = Tenant
        fields = [
            'organization_name',
            'logo_url',
            'primary_color',
            'secondary_color'
        ]

class UserSerializer(serializers.ModelSerializer):

    department_name = serializers.SerializerMethodField()
    department_id = serializers.UUIDField(source="department.id", read_only=True, allow_null= True)
    tenant_id = serializers.UUIDField(source="tenant.id", read_only=True, allow_null= True)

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
            "last_login",
            "created_at",
            "department_id",
            "department_name",
            "tenant_id",
        ]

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

