from rest_framework import serializers

from django.db.models import Sum

from .models import (
    FiscalYear,
    DepartmentBudget,
    PPMP,
    PPMPItem,
    PPMPItemQuarter,
    APP
)

from compliance.models import ItemCategorization

from procurement.models import PurchaseRequestItem

from planning.utils import get_current_item_categorization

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
            "po_committed_budget",
            "utilized_budget",
            "remaining_budget",
            "status"
        ]


class FiscalYearDetailsSerializer(serializers.ModelSerializer):

    total_departments = serializers.SerializerMethodField()
    total_allocated_budget = serializers.SerializerMethodField()
    total_committed_budget = serializers.SerializerMethodField()
    total_utilized_budget = serializers.SerializerMethodField()
    total_po_committed_budget = serializers.SerializerMethodField()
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
            "total_po_committed_budget",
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

    def get_total_po_committed_budget(self, obj):

        budgets = DepartmentBudget.objects.filter(
            tenant=obj.tenant,
            fiscal_year=obj
        )

        return sum(
            budget.po_committed_budget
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

    total_ppmp_planned_budget = serializers.SerializerMethodField()

    remaining_budget = serializers.SerializerMethodField()

    fiscal_year = FiscalYearSerializer(read_only=True)

    class Meta:
        model = DepartmentBudget
        fields = [
            "id",
            "department",
            "department_name",
            "fiscal_year",
            "source_of_funds",
            "allocated_budget",
            "total_ppmp_planned_budget",
            "committed_budget",
            "po_committed_budget",
            "utilized_budget",
            "remaining_budget",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "department_name",
            "fiscal_year",
            "total_ppmp_planned_budget",
            "committed_budget",
            "po_committed_budget",
            "utilized_budget",
            "remaining_budget",
            "created_at",
            "updated_at",
        ]

    def get_total_ppmp_planned_budget(self, obj):
        return obj.total_ppmp_planned_budget

    def get_remaining_budget(self, obj):
        return obj.remaining_budget

    

class CreateDepartmentBudgetSerializer(serializers.ModelSerializer):

    class Meta:
        model = DepartmentBudget
        fields = [
            "department",
            "fiscal_year",
            "source_of_funds",
            "allocated_budget",
        ]

    def validate_source_of_funds(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError(
                "Source of funds is required."
            )
        if value.upper() == "UNSPECIFIED":
            raise serializers.ValidationError(
                "UNSPECIFIED cannot be used for new budget allocations."
            )
        return value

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


class PPMPItemQuarterSerializer(serializers.ModelSerializer):

    class Meta:
        model = PPMPItemQuarter
        fields = [
            "id",
            "quarter",
            "quantity",
        ]
        read_only_fields = [
            "id",
        ]

class PPMPItemSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    procurement_category = serializers.CharField(
        source="product.procurement_category.name",
        read_only=True
    )

    item_category = serializers.CharField(
        source="product.item_category.name",
        read_only=True
    )

    standardized_item = serializers.CharField(
        source="product.standardized_item.name",
        read_only=True
    )

    estimated_total_cost = serializers.ReadOnlyField()

    quarter_allocations = PPMPItemQuarterSerializer(
        many=True,
        read_only=True
    )

    product_rejection = serializers.SerializerMethodField()

    pending_product = serializers.SerializerMethodField()

    def get_product_rejection(self, obj):
        rejected_product = (
            obj.created_products
            .filter(status="REJECTED")
            .order_by("-updated_at")
            .first()
        )

        if not rejected_product:
            return None

        return {
            "product_id": str(rejected_product.id),
            "product_name": rejected_product.name,
            "status": rejected_product.status,
            "rejection_reason": rejected_product.rejection_reason,
        }

    def get_pending_product(self, obj):
        pending_product = (
            obj.created_products
            .filter(status="PENDING")
            .order_by("-created_at")
            .first()
        )

        if not pending_product:
            return None

        return {
            "product_id": str(pending_product.id),
            "product_name": pending_product.name,
            "procurement_category": (
                pending_product.procurement_category.name
                if pending_product.procurement_category
                else None
            ),
            "item_category": (
                pending_product.item_category.name
                if pending_product.item_category
                else None
            ),
            "standardized_item": (
                pending_product.standardized_item.name
                if pending_product.standardized_item
                else None
            ),
            "unit": pending_product.unit,
            "status": pending_product.status,
        }

    class Meta:
        model = PPMPItem
        fields = [
            "id",

            "product",
            "product_name",
            "requested_product_name",

            "procurement_category",
            "item_category",
            "standardized_item",

            "specification",
            "reason",
            "unit",
            "quantity",

            "status",

            "estimated_unit_cost",
            "estimated_total_cost",
            "line_total",

            "quarter_allocations",

            "product_rejection",
            "pending_product",
        ]

        read_only_fields = [
            "id",
            "product_name",
            "procurement_category",
            "item_category",
            "standardized_item",
            "estimated_total_cost",
            "line_total",
            "quarter_allocations",
            "product_rejection",
            "pending_product",
        ]

class PPMPListSerializer(serializers.ModelSerializer):

    department_name = serializers.CharField(
        source="department.name",
        read_only=True
    )

    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = PPMP
        fields = [
            "id",
            "department_name",
            "created_by",
            "created_by_name",

            "fiscal_year",

            "ppmp_number",
            "ppmp_type",
            "source_of_funds",

            "status",
            "total_budget",

            "created_at",
        ]

        read_only_fields = [
            "id",
            "department_name",
            "created_by",
            "created_by_name",

            "fiscal_year",

            "ppmp_number",
            "ppmp_type",
            "source_of_funds",

            "status",
            "total_budget",

            "created_at",
        ]

    def get_created_by_name(self, obj):
        return obj.created_by.get_full_name()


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

    class Meta:
        model = PPMP
        fields = [
            "id",
            "tenant",
            "department",
            "department_name",
            "department_budget",

            "created_by",
            "created_by_name",

            "fiscal_year",

            "ppmp_number",
            "ppmp_type",
            "source_of_funds",

            "status",
            "total_budget",

            "project_description",
            "remarks",
            "created_at",

            "items",
        ]

        read_only_fields = [
            "id",
            "tenant",
            "created_by",
            "created_by_name",
            "department_name",
            "department_budget",
            "ppmp_number",
            "status",
            "total_budget",
            "created_at",
            "items",
        ]

    def get_created_by_name(self, obj):
        return obj.created_by.get_full_name()

class PPMPItemAIReviewSerializer(serializers.ModelSerializer):

    procurement_category = serializers.CharField(
        source="suggested_procurement_category.name",
        read_only=True
    )

    item_category = serializers.CharField(
        source="suggested_item_category.name",
        read_only=True
    )

    standardized_item = serializers.SerializerMethodField()

    suggested_standardized_item = serializers.CharField(
        read_only=True
    )

    budget_object = serializers.CharField(
        source="suggested_budget_object.code",
        read_only=True
    )

    class Meta:
        model = ItemCategorization
        fields = [
            "id",
            "procurement_category",
            "item_category",
            "standardized_item",
            "suggested_standardized_item",
            "standardization_status",
            "rejection_reason",
            "budget_object",
            "confidence_score",
            "ai_reasoning",
            "compliance_status",
            "compliance_notes",
            "analyzed_item_name",
            "analyzed_description",
            "analyzed_unit",
            "analyzed_at",
        ]

        read_only_fields = fields

    def get_standardized_item(self, obj):
        return None

   
    
class APPPPMPSerializer(serializers.ModelSerializer):

    department = serializers.CharField(
        source="department.name",
        read_only=True
    )

    class Meta:
        model = PPMP
        fields = [
            "id",
            "ppmp_number",
            "department",
            "fiscal_year",
            "ppmp_type",
            "source_of_funds",
            "total_budget",
        ]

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

    ppmp_id = serializers.UUIDField(
        source="ppmp.id",
        read_only=True
    )

    ppmp_number = serializers.CharField(
        source="ppmp.ppmp_number",
        read_only=True
    )

    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    specification = serializers.CharField(
        read_only=True
    )

    ppmp_quantity = serializers.IntegerField(
        source="quantity",
        read_only=True
    )

    reserved_quantity = serializers.SerializerMethodField()

    available_quantity = serializers.SerializerMethodField()

    unit_cost = serializers.DecimalField(
        source="estimated_unit_cost",
        max_digits=15,
        decimal_places=2,
        read_only=True
    )

    department = serializers.CharField(
        source="ppmp.department.name",
        read_only=True
    )

    line_total = serializers.ReadOnlyField()

    class Meta:
        model = PPMPItem
        fields = [
            "id",

            "ppmp_id",
            "ppmp_number",

            "product",
            "product_name",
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
                    "UNDER_REVIEW",
                    "APPROVED",
                    "BAC_REVIEW",
                    "BAC_RECOMMENDED",
                    "BAC_RETURNED",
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
    
    