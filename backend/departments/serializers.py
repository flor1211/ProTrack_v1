from rest_framework import serializers
from .models import Department

from django.db.models import Sum

from users.models import User
from planning.models import DepartmentBudget, PPMP
from procurement.models import PurchaseRequest


class DepartmentSerializer(serializers.ModelSerializer):

    class Meta:
        model = Department
        fields = '__all__'
        read_only_fields = [
            'tenant'
        ]

class DepartmentHeadSerializer(serializers.Serializer):

    first_name = serializers.CharField()
    last_name = serializers.CharField()
    email = serializers.EmailField()
    username = serializers.CharField()

class CreateDepartmentSerializer(serializers.Serializer):

    department = DepartmentSerializer()
    department_head = DepartmentHeadSerializer()

class DepartmentDetailsSerializer(serializers.ModelSerializer):

    department_head = serializers.SerializerMethodField()

    total_users = serializers.SerializerMethodField()

    active_budget = serializers.SerializerMethodField()

    remaining_budget = serializers.SerializerMethodField()

    total_ppmps = serializers.SerializerMethodField()

    total_purchase_requests = serializers.SerializerMethodField()

    class Meta:

        model = Department

        fields = [

            "id",

            "name",
            "code",

            "description",

            "is_active",

            "created_at",

            "department_head",

            "total_users",

            "active_budget",

            "remaining_budget",

            "total_ppmps",

            "total_purchase_requests",

        ]

    def get_department_head(self, obj):

        head = User.objects.filter(
            tenant=obj.tenant,
            department=obj,
            role="DEPARTMENT_HEAD"
        ).first()

        if not head:

            return None

        return {

            "id": head.id,

            "name": f"{head.first_name} {head.last_name}",

            "email": head.email

        }

    def get_total_users(self, obj):

        return User.objects.filter(
            tenant=obj.tenant,
            department=obj
        ).count()

    def get_active_budget(self, obj):

        budget = DepartmentBudget.objects.filter(
            tenant=obj.tenant,
            department=obj,
            fiscal_year__is_active=True
        ).first()

        if not budget:

            return 0

        return budget.allocated_budget

    def get_remaining_budget(self, obj):

        budget = DepartmentBudget.objects.filter(
            tenant=obj.tenant,
            department=obj,
            fiscal_year__is_active=True
        ).first()

        if not budget:

            return 0

        return budget.remaining_budget

    def get_total_ppmps(self, obj):

        return PPMP.objects.filter(
            tenant=obj.tenant,
            department=obj
        ).count()

    def get_total_purchase_requests(self, obj):

        return PurchaseRequest.objects.filter(
            tenant=obj.tenant,
            department=obj
        ).count()