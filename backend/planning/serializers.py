from rest_framework import serializers

from django.db.models import Sum

from .models import (
    FiscalYear,
    DepartmentBudget,
    PPMP,
    PPMPItem,
    APP
)

from compliance.models import ItemCategorization

from procurement.models import PurchaseRequestItem

class FiscalYearSerializer(serializers.ModelSerializer):

    class Meta:

        model = FiscalYear

        fields = [
            "id",
            "year",
            "start_date",
            "end_date",
            "is_active",
            "is_closed",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
        ]

class DepartmentBudgetSummarySerializer(serializers.ModelSerializer):

    department = serializers.CharField(
        source="department.name",
        read_only=True
    )

    class Meta:

        model = DepartmentBudget
        fields = [
            "id",
            "department",
            "allocated_budget",
            "committed_budget",
            "utilized_budget",
            "remaining_budget",
            "status"
        ]


class FiscalYearDetailsSerializer(serializers.ModelSerializer):

    total_departments = serializers.SerializerMethodField()
    total_allocated_budget = serializers.SerializerMethodField()
    total_committed_budget = serializers.SerializerMethodField()
    total_utilized_budget = serializers.SerializerMethodField()
    total_remaining_budget = serializers.SerializerMethodField()
    department_budgets = serializers.SerializerMethodField()

    class Meta:

        model = FiscalYear
        fields = [
            "id",
            "year",
            "start_date",
            "end_date",
            "is_active",
            "is_closed",
            "total_departments",
            "total_allocated_budget",
            "total_committed_budget",
            "total_utilized_budget",
            "total_remaining_budget",
            "department_budgets"
        ]

    def get_department_budgets(self, obj):

        budgets = DepartmentBudget.objects.filter(
            tenant=obj.tenant,
            fiscal_year=obj
        ).select_related("department")

        return DepartmentBudgetSummarySerializer(
            budgets,
            many=True
        ).data

    def get_total_departments(self, obj):

        return DepartmentBudget.objects.filter(
            tenant=obj.tenant,
            fiscal_year=obj
        ).count()

    def get_total_allocated_budget(self, obj):

        budgets = DepartmentBudget.objects.filter(
            tenant=obj.tenant,
            fiscal_year=obj
        )

        return sum(
            budget.allocated_budget
            for budget in budgets
        )

    def get_total_committed_budget(self, obj):

        budgets = DepartmentBudget.objects.filter(
            tenant=obj.tenant,
            fiscal_year=obj
        )

        return sum(
            budget.committed_budget
            for budget in budgets
        )

    def get_total_utilized_budget(self, obj):

        budgets = DepartmentBudget.objects.filter(
            tenant=obj.tenant,
            fiscal_year=obj
        )

        return sum(
            budget.utilized_budget
            for budget in budgets
        )

    def get_total_remaining_budget(self, obj):

        budgets = DepartmentBudget.objects.filter(
            tenant=obj.tenant,
            fiscal_year=obj
        )

        return sum(
            budget.remaining_budget
            for budget in budgets
        )


class CreateFiscalYearSerializer(serializers.ModelSerializer):

    class Meta:

        model = FiscalYear

        fields = [
            "year",
            "start_date",
            "end_date",
            "is_active",
        ]

    def validate_year(self, value):

        if value < 2000:
            raise serializers.ValidationError(
                "Invalid fiscal year."
            )

        return value

    def validate(self, attrs):

        if attrs["start_date"] >= attrs["end_date"]:

            raise serializers.ValidationError(
                "End date must be after start date."
            )

        return attrs

class DepartmentBudgetSerializer(serializers.ModelSerializer):

    department_name = serializers.CharField(
        source="department.name",
        read_only=True
    )

    remaining_budget = serializers.ReadOnlyField()

    fiscal_year = FiscalYearSerializer(read_only=True)

    class Meta:

        model = DepartmentBudget

        fields = [
            "id",
            "department",
            "department_name",
            "fiscal_year",
            "allocated_budget",
            "committed_budget",
            "utilized_budget",
            "remaining_budget",
            "status",
            "created_at",
        ]


class CreateDepartmentBudgetSerializer(serializers.ModelSerializer):

    class Meta:

        model = DepartmentBudget

        fields = [
            "department",
            "fiscal_year",
            "allocated_budget",
        ]

    def validate_allocated_budget(self, value):

        if value <= 0:

            raise serializers.ValidationError(
                "Allocated budget must be greater than zero."
            )

        return value

class UpdateDepartmentBudgetSerializer(serializers.ModelSerializer):

    class Meta:

        model = DepartmentBudget

        fields = [
            "allocated_budget",
            "status",
        ]

    def validate_allocated_budget(self, value):

        if value <= 0:

            raise serializers.ValidationError(
                "Allocated budget must be greater than zero."
            )

        return value

class PPMPItemSerializer(serializers.ModelSerializer):

    line_total = serializers.ReadOnlyField()
    ai_analysis = serializers.SerializerMethodField()
    standardized_item = serializers.SerializerMethodField()
    suggested_standardized_item = serializers.SerializerMethodField()
    standardization_status = serializers.SerializerMethodField()

    class Meta:
        model = PPMPItem
        fields = [
            "id",
            "item_name",
            "description",
            "unit",
            "quantity",
            "estimated_cost",
            "line_total",
            "standardized_item",
            "suggested_standardized_item",
            "standardization_status",
            "ai_analysis"
        ]
        read_only_fields = ['ppmp']

    def get_standardized_item(self, obj):
        if not obj.standardized_item:
            return None

        return obj.standardized_item.name

    def get_suggested_standardized_item(self, obj):
        categorization = (
            ItemCategorization.objects.filter(ppmp_item = obj)
                .order_by("-analyzed_at").first()
        )

        if not categorization:
            return None

        return categorization.suggested_standardized_item


    def get_standardization_status(self, obj):
        categorization = (
            ItemCategorization.objects
            .filter(ppmp_item=obj)
            .order_by("-analyzed_at")
            .first()
        )

        if not categorization:
            return "PENDING"

        return categorization.standardization_status

    def get_ai_analysis(self, obj):
        categorization = (
            ItemCategorization.objects
            .filter(ppmp_item = obj)
            .order_by("-analyzed_at")
            .first()
        )

        if not categorization:
            return {
                "analyzed": False,
                "status": "PENDING"
            }

        return {
            "analyzed": True,
            "status": categorization.compliance_status,
            "procurement_category": categorization.suggested_procurement_category.name,
            "item_category": categorization.suggested_item_category.name,
            "budget_object": (
                categorization.suggested_budget_object.name
                if categorization.suggested_budget_object else None
            ),
            "confidence": categorization.confidence_score,
            "reasoning": categorization.ai_reasoning,
            "analyzed_at": categorization.analyzed_at
        }

class PPMPSerializer(serializers.ModelSerializer):

    items = PPMPItemSerializer(
        many=True,
        read_only=True
    )

    department_name = serializers.CharField(
        source="department.name",
        read_only=True
    )

    department_budget = serializers.ReadOnlyField(
        source="department_budget.allocated_budget"
    )

    created_by_name = serializers.SerializerMethodField()
    reviewed_by_name = serializers.SerializerMethodField()
    approved_by_name = serializers.SerializerMethodField()
    rejected_by_name = serializers.SerializerMethodField()

    def get_created_by_name(self, obj):
        return f"{obj.created_by.first_name} {obj.created_by.last_name}"

    def get_reviewed_by_name(self, obj):
        
        if not obj.reviewed_by:
            return None
        
        return (
            f"{obj.reviewed_by.first_name} "
            f"{obj.reviewed_by.last_name}"
        )
    
    def get_approved_by_name(self, obj):
        
        if not obj.approved_by:
            return None
        
        return (
            f"{obj.approved_by.first_name} "
            f"{obj.approved_by.last_name}"
        )
    
    def get_rejected_by_name(self, obj):
        
        if not obj.rejected_by:
            return None
        
        return (
            f"{obj.rejected_by.first_name} "
            f"{obj.rejected_by.last_name}"
        )
    

    class Meta:
        model = PPMP
        fields = [
            'id',
            'tenant',
            'department',
            'department_name',
            'department_budget',
            'created_by',
            'created_by_name',

            'fiscal_year',

            'status',
            'total_budget',

            'submitted_at',

            'reviewed_at',
            'reviewed_by',
            'reviewed_by_name',

            'approved_at',
            'approved_by',
            'approved_by_name',

            'rejected_at',
            'rejected_by',
            'rejected_by_name',

            'remarks',

            'created_at',

            'items'
        ]


class APPPPMPSerializer(serializers.ModelSerializer):

    department = serializers.CharField(
        source="department.name",
        read_only=True
    )

    approved_by_name = serializers.SerializerMethodField()

    class Meta:
        model = PPMP
        fields = [
            "id",
            "department",
            "status",
            "total_budget",
            "approved_at",
            "approved_by_name",
        ]

    def get_approved_by_name(self, obj):
        if obj.approved_by:
            return obj.approved_by.get_full_name()
        return None


class APPListSerializer(serializers.ModelSerializer):

    generated_by_name = serializers.SerializerMethodField()
    approved_by_name = serializers.SerializerMethodField()

    total_ppmps = serializers.SerializerMethodField()

    class Meta:
        model = APP
        fields = [
            "id",
            "fiscal_year",
            "status",
            "total_budget",
            "created_at",
            "submitted_at",
            "approved_at",
            "generated_by_name",
            "approved_by_name",
            "total_ppmps",
        ]

    def get_generated_by_name(self, obj):
        if obj.generated_by:
            return obj.generated_by.get_full_name()
        return None

    def get_approved_by_name(self, obj):
        if obj.approved_by:
            return obj.approved_by.get_full_name()
        return None

    def get_total_ppmps(self, obj):
        return obj.ppmps.count()


class APPSerializer(serializers.ModelSerializer):

    ppmps = APPPPMPSerializer(
        many=True,
        read_only=True
    )

    generated_by_name = serializers.SerializerMethodField()
    approved_by_name = serializers.SerializerMethodField()
    rejected_by_name = serializers.SerializerMethodField()

    total_ppmps = serializers.SerializerMethodField()

    class Meta:
        model = APP
        fields = "__all__"

    def get_generated_by_name(self, obj):
        if obj.generated_by:
            return obj.generated_by.get_full_name()
        return None

    def get_approved_by_name(self, obj):
        if obj.approved_by:
            return obj.approved_by.get_full_name()
        return None

    def get_rejected_by_name(self, obj):
        if obj.rejected_by:
            return obj.rejected_by.get_full_name()
        return None

    def get_total_ppmps(self, obj):
        return obj.ppmps.count()


class ApprovedAPPItemSerializer(serializers.ModelSerializer):

    specification = serializers.CharField(
        source="description",
        read_only=True
    )

    ppmp_quantity = serializers.IntegerField(
        source="quantity",
        read_only=True
    )

    reserved_quantity = serializers.SerializerMethodField()

    available_quantity = serializers.SerializerMethodField()


    unit_cost = serializers.DecimalField(
        source="estimated_cost",
        max_digits=15,
        decimal_places=2,
        read_only=True
    )

    department = serializers.CharField(
        source="ppmp.department.department_name",
        read_only=True
    )

    line_total = serializers.ReadOnlyField()

    class Meta:
        model = PPMPItem
        fields = [
            "id",
            "item_name",
            "specification",
            "unit",

            "ppmp_quantity",
            "reserved_quantity",
            "available_quantity",

            "unit_cost",
            "line_total",
            "department",
        ]

    def get_reserved_quantity(self, obj):

        return (
            PurchaseRequestItem.objects.filter(
                ppmp_item=obj,
                purchase_request__status__in=[
                    "SUBMITTED",
                    "REVIEWED",
                    "APPROVED",
                ]
            )
            .aggregate(
                total=Sum("quantity")
            )["total"] or 0
        )

    def get_available_quantity(self, obj):

        remaining = (
            obj.quantity -
            self.get_reserved_quantity(obj)
        )

        return max(remaining, 0)

class ApprovedAPPSerializer(serializers.ModelSerializer):

    generated_by_name = serializers.CharField(
        source="generated_by.name",
        read_only=True
    )

    approved_by_name = serializers.CharField(
        source="approved_by.name",
        read_only=True
    )

    committed_budget = serializers.SerializerMethodField()

    remaining_budget = serializers.SerializerMethodField()

    items = serializers.SerializerMethodField()

    class Meta:
        model = APP
        fields = [
            "id",
            "fiscal_year",
            "status",
            "total_budget",
            "committed_budget",
            "remaining_budget",
            "generated_by_name",
            "approved_by_name",
            "items",
        ]

    def get_committed_budget(self, obj):
        # TODO: Calculate from approved Purchase Requests
        return 0

    def get_remaining_budget(self, obj):
        return obj.total_budget - self.get_committed_budget(obj)

    def get_items(self, obj):

        request = self.context.get("request")

        department = request.user.department

        items = []

        for ppmp in obj.ppmps.filter(department=department):

            items.extend(ppmp.items.all())

        return ApprovedAPPItemSerializer(
            items,
            many=True
        ).data
    
    