from decimal import Decimal
from django.db.models import (
    Sum,
    Count,
    Value,
    DecimalField,
)
from django.db.models.functions import Coalesce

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
from .utils import get_effective_budget_object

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

    total_departments = serializers.IntegerField(read_only=True)
    total_allocated_budget = serializers.DecimalField(
        max_digits=15,
        decimal_places=2,
        read_only=True
    )
    total_committed_budget = serializers.DecimalField(
        max_digits=15,
        decimal_places=2,
        read_only=True
    )
    total_utilized_budget = serializers.DecimalField(
        max_digits=15,
        decimal_places=2,
        read_only=True
    )
    total_po_committed_budget = serializers.DecimalField(
        max_digits=15,
        decimal_places=2,
        read_only=True
    )
    total_remaining_budget = serializers.SerializerMethodField()

    department_budgets = DepartmentBudgetSummarySerializer(
        source="optimized_department_budgets",
        many=True,
        read_only=True
    )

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
            "department_budgets",
        ]

    def get_total_remaining_budget(self, obj):
        budgets = getattr(
            obj,
            "optimized_department_budgets",
            []
        )

        return sum(
            (budget.remaining_budget for budget in budgets),
            Decimal("0.00")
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

    budget_object_code = serializers.SerializerMethodField()
    budget_object_name = serializers.SerializerMethodField()
    budget_object_source = serializers.SerializerMethodField()
    budget_object_confidence = serializers.SerializerMethodField()
    budget_object_reasoning = serializers.SerializerMethodField()
    budget_object_review_required = serializers.SerializerMethodField()
    ai_budget_object_code = serializers.SerializerMethodField()
    ai_budget_object_name = serializers.SerializerMethodField()
    standardization_status = serializers.SerializerMethodField()

    def _get_product_budget_object(self, product, tenant_id):
        if not product or not product.budget_object_id:
            return None
        budget_object = product.budget_object
        if (
            not budget_object.active
            or budget_object.tenant_id != tenant_id
            or product.tenant_id != tenant_id
        ):
            return None
        return budget_object

    def _get_item_budget_object(self, obj):
        if not obj.ppmp_id:
            return None
        if obj.product_id:
            product_budget_object = self._get_product_budget_object(
                obj.product, obj.ppmp.tenant_id
            )
            if product_budget_object:
                return product_budget_object
        categorization = self._get_latest_categorization(obj)
        if not categorization:
            return None
        budget_object, _source = get_effective_budget_object(
            categorization, obj.ppmp.tenant
        )
        return budget_object

    def _get_item_budget_object_source(self, obj):
        product_budget_object = self._get_product_budget_object(
            obj.product, obj.ppmp.tenant_id
        ) if obj.product_id and obj.ppmp_id else None
        if product_budget_object:
            return obj.product.budget_object_source
        categorization = self._get_latest_categorization(obj)
        if not categorization or not obj.ppmp_id:
            return None
        _budget_object, source = get_effective_budget_object(
            categorization, obj.ppmp.tenant
        )
        return source

    def get_budget_object_code(self, obj):
        budget_object = self._get_item_budget_object(obj)
        return budget_object.code if budget_object else None

    def get_budget_object_name(self, obj):
        budget_object = self._get_item_budget_object(obj)
        return budget_object.name if budget_object else None

    def get_budget_object_source(self, obj):
        return self._get_item_budget_object_source(obj)

    def _get_latest_categorization(self, obj):
        cache_attr = "_serializer_latest_budget_object_categorization"
        if not hasattr(obj, cache_attr):
            setattr(
                obj,
                cache_attr,
                obj.categorizations.order_by("-analyzed_at").first(),
            )
        return getattr(obj, cache_attr)

    def get_budget_object_confidence(self, obj):
        categorization = self._get_latest_categorization(obj)
        return categorization.budget_object_confidence if categorization else None

    def get_budget_object_reasoning(self, obj):
        categorization = self._get_latest_categorization(obj)
        return categorization.budget_object_reasoning if categorization else ""

    def get_budget_object_review_required(self, obj):
        if self._get_item_budget_object(obj):
            return False
        categorization = self._get_latest_categorization(obj)
        if not categorization:
            return False
        return get_effective_budget_object(categorization, obj.ppmp.tenant)[0] is None

    def _get_ai_budget_object(self, obj):
        categorization = self._get_latest_categorization(obj)
        if not categorization or not categorization.suggested_budget_object_id:
            return None
        suggested = categorization.suggested_budget_object
        if obj.ppmp_id and suggested.tenant_id == obj.ppmp.tenant_id:
            return suggested
        return None

    def get_ai_budget_object_code(self, obj):
        budget_object = self._get_ai_budget_object(obj)
        return budget_object.code if budget_object else None

    def get_ai_budget_object_name(self, obj):
        budget_object = self._get_ai_budget_object(obj)
        return budget_object.name if budget_object else None

    def get_standardization_status(self, obj):
        categorization = self._get_latest_categorization(obj)
        return categorization.standardization_status if categorization else None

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
            "budget_object_code": (
                self._get_product_budget_object(rejected_product, obj.ppmp.tenant_id).code
                if self._get_product_budget_object(rejected_product, obj.ppmp.tenant_id)
                else None
            ),
            "budget_object_name": (
                self._get_product_budget_object(rejected_product, obj.ppmp.tenant_id).name
                if self._get_product_budget_object(rejected_product, obj.ppmp.tenant_id)
                else None
            ),
            "budget_object_source": (
                rejected_product.budget_object_source
                if self._get_product_budget_object(rejected_product, obj.ppmp.tenant_id)
                else None
            ),
            "budget_object_confidence": self.get_budget_object_confidence(obj),
            "budget_object_reasoning": self.get_budget_object_reasoning(obj),
            "budget_object_review_required": self.get_budget_object_review_required(obj),
            "ai_budget_object_code": self.get_ai_budget_object_code(obj),
            "ai_budget_object_name": self.get_ai_budget_object_name(obj),
            "standardization_status": self.get_standardization_status(obj),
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
            "budget_object_code": (
                self._get_product_budget_object(pending_product, obj.ppmp.tenant_id).code
                if self._get_product_budget_object(pending_product, obj.ppmp.tenant_id)
                else None
            ),
            "budget_object_name": (
                self._get_product_budget_object(pending_product, obj.ppmp.tenant_id).name
                if self._get_product_budget_object(pending_product, obj.ppmp.tenant_id)
                else None
            ),
            "budget_object_source": (
                pending_product.budget_object_source
                if self._get_product_budget_object(pending_product, obj.ppmp.tenant_id)
                else None
            ),
            "budget_object_confidence": self.get_budget_object_confidence(obj),
            "budget_object_reasoning": self.get_budget_object_reasoning(obj),
            "budget_object_review_required": self.get_budget_object_review_required(obj),
            "ai_budget_object_code": self.get_ai_budget_object_code(obj),
            "ai_budget_object_name": self.get_ai_budget_object_name(obj),
            "standardization_status": self.get_standardization_status(obj),
        }

    class Meta:
        model = PPMPItem
        fields = [
            "id",

            "product",
            "product_name",
            "budget_object_code",
            "budget_object_name",
            "budget_object_source",
            "budget_object_confidence",
            "budget_object_reasoning",
            "budget_object_review_required",
            "ai_budget_object_code",
            "ai_budget_object_name",
            "standardization_status",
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
            "budget_object_code",
            "budget_object_name",
            "budget_object_source",
            "budget_object_confidence",
            "budget_object_reasoning",
            "budget_object_review_required",
            "ai_budget_object_code",
            "ai_budget_object_name",
            "standardization_status",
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
    attached_app_ids = serializers.SerializerMethodField()

    class Meta:
        model = PPMP
        fields = [
            "id",
            "department_name",
            "created_by",
            "created_by_name",
            "attached_app_ids",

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
            "attached_app_ids",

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

    def get_attached_app_ids(self, obj):
        return list(
            obj.apps.filter(
                tenant_id=obj.tenant_id,
                fiscal_year=obj.fiscal_year,
            ).values_list("id", flat=True)
        )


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

    budget_object = serializers.SerializerMethodField()
    budget_object_code = serializers.SerializerMethodField()
    budget_object_name = serializers.SerializerMethodField()
    ai_budget_object_code = serializers.CharField(
        source="suggested_budget_object.code", read_only=True
    )
    budget_object_resolution_source = serializers.SerializerMethodField()
    budget_object_resolved_by = serializers.SerializerMethodField()

    budget_object_review_required = serializers.SerializerMethodField()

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
            "budget_object_code",
            "budget_object_name",
            "budget_object_reasoning",
            "budget_object_confidence",
            "budget_object_review_required",
            "ai_budget_object_code",
            "budget_object_resolution_source",
            "budget_object_resolved_by",
            "budget_object_resolved_at",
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

    def get_budget_object_review_required(self, obj):
        tenant = obj.ppmp_item.ppmp.tenant if obj.ppmp_item_id else None
        return tenant is None or get_effective_budget_object(obj, tenant)[0] is None

    def _get_effective_budget_object(self, obj):
        if not obj.ppmp_item_id:
            return None, None
        return get_effective_budget_object(obj, obj.ppmp_item.ppmp.tenant)

    def get_budget_object(self, obj):
        budget_object, _source = self._get_effective_budget_object(obj)
        return budget_object.code if budget_object else None

    def get_budget_object_code(self, obj):
        return self.get_budget_object(obj)

    def get_budget_object_name(self, obj):
        budget_object, _source = self._get_effective_budget_object(obj)
        return budget_object.name if budget_object else None

    def get_budget_object_resolution_source(self, obj):
        _budget_object, source = self._get_effective_budget_object(obj)
        return source

    def get_budget_object_resolved_by(self, obj):
        if not obj.budget_object_resolved_by_id:
            return None
        return obj.budget_object_resolved_by.get_full_name() or obj.budget_object_resolved_by.username

   
    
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

    total_ppmps = serializers.IntegerField(read_only=True)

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

    budget_object_code = serializers.SerializerMethodField()
    budget_object_name = serializers.SerializerMethodField()
    budget_object_source = serializers.SerializerMethodField()
    budget_object_confidence = serializers.SerializerMethodField()
    budget_object_reasoning = serializers.SerializerMethodField()
    budget_object_review_required = serializers.SerializerMethodField()

    def _get_budget_object_data(self, obj):
        cache_attr = "_serializer_pr_item_budget_object_data"
        if hasattr(obj, cache_attr):
            return getattr(obj, cache_attr)

        tenant = obj.ppmp.tenant
        budget_object = None
        source = None
        if obj.product_id and obj.product.budget_object_id:
            candidate = obj.product.budget_object
            if (
                candidate.active
                and candidate.tenant_id == tenant.id
                and obj.product.tenant_id == tenant.id
            ):
                budget_object = candidate
                source = obj.product.budget_object_source

        categorization = obj.categorizations.order_by("-analyzed_at").first()
        if categorization and budget_object is None:
            budget_object, source = get_effective_budget_object(categorization, tenant)
        data = {
            "budget_object": budget_object,
            "source": source,
            "confidence": categorization.budget_object_confidence if categorization else None,
            "reasoning": categorization.budget_object_reasoning if categorization else "",
            "review_required": bool(
                budget_object is None
                and categorization
                and get_effective_budget_object(categorization, tenant)[0] is None
            ),
        }
        setattr(obj, cache_attr, data)
        return data

    def get_budget_object_code(self, obj):
        budget_object = self._get_budget_object_data(obj)["budget_object"]
        return budget_object.code if budget_object else None

    def get_budget_object_name(self, obj):
        budget_object = self._get_budget_object_data(obj)["budget_object"]
        return budget_object.name if budget_object else None

    def get_budget_object_source(self, obj):
        return self._get_budget_object_data(obj)["source"]

    def get_budget_object_confidence(self, obj):
        return self._get_budget_object_data(obj)["confidence"]

    def get_budget_object_reasoning(self, obj):
        return self._get_budget_object_data(obj)["reasoning"]

    def get_budget_object_review_required(self, obj):
        return self._get_budget_object_data(obj)["review_required"]

    class Meta:
        model = PPMPItem
        fields = [
            "id",

            "ppmp_id",
            "ppmp_number",

            "product",
            "product_name",
            "budget_object_code",
            "budget_object_name",
            "budget_object_source",
            "budget_object_confidence",
            "budget_object_reasoning",
            "budget_object_review_required",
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
        reserved_quantities = self.context.get(
            "reserved_quantities",
            {}
        )

        return reserved_quantities.get(obj.id, 0)


    def get_available_quantity(self, obj):
        remaining = (
            obj.quantity - self.get_reserved_quantity(obj)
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

        items = [
            item
            for ppmp in obj.department_ppmps
            for item in ppmp.items.all()
        ]

        if not items:
            return []

        item_ids = [item.id for item in items]

        # Calculate all reserved quantities in one query
        reserved_data = (
            PurchaseRequestItem.objects
            .filter(
                ppmp_item_id__in=item_ids,
                purchase_request__status__in=[
                    "SUBMITTED",
                    "UNDER_REVIEW",
                    "APPROVED",
                ]
            )
            .values("ppmp_item_id")
            .annotate(
                total_reserved=Sum("quantity")
            )
        )

        # Map PPMP item IDs to their reserved quantities
        reserved_quantities = {
            row["ppmp_item_id"]: row["total_reserved"]
            for row in reserved_data
        }

        return ApprovedAPPItemSerializer(
            items,
            many=True,
            context={
                **self.context,
                "reserved_quantities": reserved_quantities,
            }
        ).data

