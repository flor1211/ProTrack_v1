from decimal import Decimal
from django.db.models import (
    Sum,
    Count,
    Value,
    DecimalField,
)
from django.db.models.functions import Coalesce
from django.utils import timezone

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
from .procurement_classification_service import (
    CLASSIFICATION_ANALYSIS_LEASE_SECONDS,
    AuthoritativeGuidanceUnavailable,
    get_authoritative_classification_guidance,
    ppmp_classification_fingerprint,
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

class PPMPClassificationStateSerializerMixin:
    def _latest_classification_analysis(self, obj):
        if hasattr(obj, "classification_latest_analysis_pk"):
            if obj.classification_latest_analysis_pk is None:
                return None
            return {
                "status": obj.classification_latest_analysis_status,
                "validity_status": obj.classification_latest_analysis_validity,
                "recommended_classification": obj.classification_latest_analysis_recommendation,
                "data_hash": obj.classification_latest_analysis_data_hash,
                "guidance_hash": obj.classification_latest_analysis_guidance_hash,
            }

        prefetched = getattr(obj, "_prefetched_objects_cache", {}).get(
            "procurement_classification_analyses"
        )
        if prefetched is not None:
            latest = max(prefetched, key=lambda analysis: (analysis.analyzed_at, analysis.pk), default=None)
        else:
            latest = obj.procurement_classification_analyses.order_by(
                "-analyzed_at", "-pk"
            ).first()
        if latest is None:
            return None
        return {
            "status": latest.status,
            "validity_status": latest.validity_status,
            "recommended_classification": latest.recommended_classification,
            "data_hash": latest.data_hash,
            "guidance_hash": latest.guidance_hash,
        }

    def _classification_state(self, obj):
        cache = getattr(self, "_classification_state_cache", None)
        if cache is None:
            cache = self._classification_state_cache = {}
        if obj.pk in cache:
            return cache[obj.pk]

        now = timezone.now()
        started_at = obj.procurement_classification_analysis_started_at
        analysis_in_progress = bool(
            obj.procurement_classification_analysis_token
            and started_at
            and (now - started_at).total_seconds() < CLASSIFICATION_ANALYSIS_LEASE_SECONDS
        )
        latest = self._latest_classification_analysis(obj)
        validity = latest["validity_status"] if latest else None

        if latest and validity == "CURRENT":
            guidance = self.context.get("classification_guidance")
            if "classification_guidance" not in self.context:
                try:
                    guidance = get_authoritative_classification_guidance()
                except AuthoritativeGuidanceUnavailable:
                    guidance = None
            current_fingerprint = (
                ppmp_classification_fingerprint(obj, guidance_hash=guidance["hash"])
                if guidance and obj.procurement_classification_data_hash
                else None
            )

            if (
                current_fingerprint is None
                or current_fingerprint != obj.procurement_classification_data_hash
                or current_fingerprint != latest["data_hash"]
                or guidance["hash"] != obj.procurement_classification_guidance_hash
                or guidance["hash"] != latest["guidance_hash"]
                or latest["recommended_classification"] != obj.ai_procurement_classification
            ):
                validity = "OUTDATED"

        review_eligible = bool(
            latest
            and validity == "CURRENT"
            and not analysis_in_progress
            and obj.procurement_classification_status in ("PENDING_REVIEW", "MANUAL_REVIEW")
            and latest["status"] in ("PENDING_REVIEW", "MANUAL_REVIEW")
            and latest["recommended_classification"] == obj.ai_procurement_classification
        )
        state = {
            "validity": validity,
            "is_current": validity == "CURRENT",
            "analysis_in_progress": analysis_in_progress,
            "review_eligible": review_eligible,
        }
        cache[obj.pk] = state
        return state

    def get_procurement_classification_recommendation_validity(self, obj):
        return self._classification_state(obj)["validity"]

    def get_procurement_classification_is_current(self, obj):
        return self._classification_state(obj)["is_current"]

    def get_procurement_classification_analysis_in_progress(self, obj):
        return self._classification_state(obj)["analysis_in_progress"]

    def get_procurement_classification_review_eligible(self, obj):
        return self._classification_state(obj)["review_eligible"]


class PPMPListSerializer(PPMPClassificationStateSerializerMixin, serializers.ModelSerializer):

    procurement_classification_recommendation_validity = serializers.SerializerMethodField()
    procurement_classification_is_current = serializers.SerializerMethodField()
    procurement_classification_analysis_in_progress = serializers.SerializerMethodField()
    procurement_classification_review_eligible = serializers.SerializerMethodField()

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

            "proposed_procurement_classification",
            "ai_procurement_classification",
            "procurement_classification_confidence",
            "procurement_classification_status",
            "final_procurement_classification",
            "procurement_classification_source",
            "procurement_classification_recommendation_validity",
            "procurement_classification_is_current",
            "procurement_classification_analysis_in_progress",
            "procurement_classification_review_eligible",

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
            "proposed_procurement_classification",
            "ai_procurement_classification",
            "procurement_classification_confidence",
            "procurement_classification_status",
            "final_procurement_classification",
            "procurement_classification_source",
            "procurement_classification_recommendation_validity",
            "procurement_classification_is_current",
            "procurement_classification_analysis_in_progress",
            "procurement_classification_review_eligible",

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
        prefetched_apps = getattr(obj, "_prefetched_objects_cache", {}).get("apps")
        if prefetched_apps is not None:
            return [
                app.pk for app in prefetched_apps
                if app.tenant_id == obj.tenant_id and app.fiscal_year == obj.fiscal_year
            ]
        return list(
            obj.apps.filter(
                tenant_id=obj.tenant_id,
                fiscal_year=obj.fiscal_year,
            ).values_list("id", flat=True)
        )


class PPMPSerializer(PPMPClassificationStateSerializerMixin, serializers.ModelSerializer):

    procurement_classification_recommendation_validity = serializers.SerializerMethodField()
    procurement_classification_is_current = serializers.SerializerMethodField()
    procurement_classification_analysis_in_progress = serializers.SerializerMethodField()
    procurement_classification_review_eligible = serializers.SerializerMethodField()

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
            "proposed_procurement_classification",
            "ai_procurement_classification",
            "procurement_classification_confidence",
            "procurement_classification_reasoning",
            "procurement_classification_status",
            "final_procurement_classification",
            "procurement_classification_source",
            "procurement_classification_analyzed_at",
            "procurement_classification_reviewed_at",
            "procurement_classification_reviewed_by",
            "procurement_classification_recommendation_validity",
            "procurement_classification_is_current",
            "procurement_classification_analysis_in_progress",
            "procurement_classification_review_eligible",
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
            "ai_procurement_classification",
            "procurement_classification_confidence",
            "procurement_classification_reasoning",
            "procurement_classification_status",
            "final_procurement_classification",
            "procurement_classification_source",
            "procurement_classification_analyzed_at",
            "procurement_classification_reviewed_at",
            "procurement_classification_reviewed_by",
            "procurement_classification_recommendation_validity",
            "procurement_classification_is_current",
            "procurement_classification_analysis_in_progress",
            "procurement_classification_review_eligible",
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

    procurement_classification = serializers.CharField(
        source="final_procurement_classification",
        read_only=True,
        allow_null=True,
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
            "procurement_classification",
            "procurement_classification_status",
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

