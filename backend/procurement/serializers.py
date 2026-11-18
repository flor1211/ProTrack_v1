from rest_framework import serializers
from planning.utils import get_effective_budget_object
from django.db.models import Sum

from planning.models import PPMPItem

from .models import (
    PurchaseRequest,
    PurchaseRequestItem,
    Product,
    ProductRequest
)


class CreateProductRequestSerializer(serializers.ModelSerializer):

    class Meta:
        model = ProductRequest
        fields = [
            "product_name",
            "suggested_unit",
            "reason",
        ]

    def validate_product_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError(
                "Product name is required."
            )
        return value

class ProductRequestSerializer(serializers.ModelSerializer):

    requested_by_name = serializers.CharField(
        source="requested_by.get_full_name",
        read_only=True
    )

    processed_by_name = serializers.CharField(
        source="processed_by.get_full_name",
        read_only=True
    )

    class Meta:
        model = ProductRequest
        fields = [
            "id",
            "product_name",
            "suggested_unit",
            "reason",
            "status",
            "requested_by",
            "requested_by_name",
            "processed_by",
            "processed_by_name",
            "processed_at",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "status",
            "requested_by",
            "requested_by_name",
            "processed_by",
            "processed_by_name",
            "processed_at",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]

class ProductSerializer(serializers.ModelSerializer):

    procurement_category_name = serializers.CharField(
        source="procurement_category.name",
        read_only=True
    )

    item_category_name = serializers.CharField(
        source="item_category.name",
        read_only=True
    )

    standardized_item_name = serializers.CharField(
        source="standardized_item.name",
        read_only=True
    )

    budget_object_code = serializers.CharField(
        source="budget_object.code", read_only=True, allow_null=True
    )

    budget_object_name = serializers.CharField(
        source="budget_object.name", read_only=True, allow_null=True
    )

    budget_object_confidence = serializers.SerializerMethodField()
    budget_object_reasoning = serializers.SerializerMethodField()

    def _get_source_categorization(self, product):
        source_item = product.source_ppmp_item
        if not source_item or source_item.ppmp.tenant_id != product.tenant_id:
            return None
        cache_attr = "_serializer_latest_budget_object_categorization"
        if not hasattr(source_item, cache_attr):
            setattr(
                source_item,
                cache_attr,
                source_item.categorizations.order_by("-analyzed_at").first(),
            )
        return getattr(source_item, cache_attr)

    def get_budget_object_confidence(self, product):
        categorization = self._get_source_categorization(product)
        return categorization.budget_object_confidence if categorization else None

    def get_budget_object_reasoning(self, product):
        categorization = self._get_source_categorization(product)
        return categorization.budget_object_reasoning if categorization else ""

    class Meta:
        model = Product

        fields = [
            "id",
            "name",
            "procurement_category",
            "procurement_category_name",
            "item_category",
            "item_category_name",
            "standardized_item",
            "standardized_item_name",
            "budget_object",
            "budget_object_code",
            "budget_object_name",
            "budget_object_source",
            "budget_object_confidence",
            "budget_object_reasoning",
            "unit",
            "status",
            "created_by",
            "approved_by",
            "approved_at",
            "rejection_reason",
            "budget_object",
            "budget_object_code",
            "budget_object_name",
            "budget_object_source",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "status",
            "created_by",
            "approved_by",
            "approved_at",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]


class PurchaseRequestItemSerializer(serializers.ModelSerializer):

    line_total = serializers.ReadOnlyField()
    standardized_item = serializers.SerializerMethodField()
    budget_object_code = serializers.SerializerMethodField()
    budget_object_name = serializers.SerializerMethodField()
    budget_object_source = serializers.SerializerMethodField()
    budget_object_confidence = serializers.SerializerMethodField()
    budget_object_reasoning = serializers.SerializerMethodField()
    budget_object_review_required = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseRequestItem
        fields = [
            "id",
            "item_name",
            "specification",
            "quantity",
            "unit",
            "unit_cost",
            "line_total",
            "standardized_item",
            "budget_object_code",
            "budget_object_name",
            "budget_object_source",
            "budget_object_confidence",
            "budget_object_reasoning",
            "budget_object_review_required",
        ]

    def get_standardized_item(self, obj):
        if not obj.standardized_item:
            return None

        return obj.standardized_item.name

    def _get_budget_object(self, obj):
        ppmp_item = obj.ppmp_item
        if not ppmp_item:
            return None, None
        product = ppmp_item.product
        if product and product.budget_object_id:
            budget_object = product.budget_object
            if (
                budget_object.active
                and budget_object.tenant_id == product.tenant_id
                and budget_object.tenant_id == ppmp_item.ppmp.tenant_id
            ):
                return budget_object, product.budget_object_source
        categorization = ppmp_item.categorizations.order_by("-analyzed_at").first()
        if not categorization:
            return None, None
        return get_effective_budget_object(categorization, ppmp_item.ppmp.tenant)

    def get_budget_object_code(self, obj):
        budget_object, _source = self._get_budget_object(obj)
        return budget_object.code if budget_object else None

    def get_budget_object_name(self, obj):
        budget_object, _source = self._get_budget_object(obj)
        return budget_object.name if budget_object else None

    def get_budget_object_source(self, obj):
        _budget_object, source = self._get_budget_object(obj)
        return source

    def _get_source_categorization(self, obj):
        ppmp_item = obj.ppmp_item
        if not ppmp_item or ppmp_item.ppmp.tenant_id != obj.purchase_request.tenant_id:
            return None
        cache_attr = "_serializer_latest_budget_object_categorization"
        if not hasattr(ppmp_item, cache_attr):
            setattr(
                ppmp_item,
                cache_attr,
                ppmp_item.categorizations.order_by("-analyzed_at").first(),
            )
        return getattr(ppmp_item, cache_attr)

    def get_budget_object_confidence(self, obj):
        categorization = self._get_source_categorization(obj)
        return categorization.budget_object_confidence if categorization else None

    def get_budget_object_reasoning(self, obj):
        categorization = self._get_source_categorization(obj)
        return categorization.budget_object_reasoning if categorization else ""

    def get_budget_object_review_required(self, obj):
        budget_object, _source = self._get_budget_object(obj)
        if budget_object:
            return False
        categorization = self._get_source_categorization(obj)
        if not categorization:
            return False
        return get_effective_budget_object(
            categorization, obj.purchase_request.tenant
        )[0] is None

class PurchaseRequestDetailsSerializer(serializers.ModelSerializer):

    procurement_activity = serializers.SerializerMethodField()

    department_name = serializers.CharField(
        source="department.name",
        read_only=True
    )

    created_by_name = serializers.SerializerMethodField()
    approved_by_name = serializers.SerializerMethodField()
    rejected_by_name = serializers.SerializerMethodField()

    fiscal_year = serializers.IntegerField(
        source="app.fiscal_year",
        read_only=True
    )

    total_amount = serializers.ReadOnlyField()

    app_budget = serializers.DecimalField(
        source="app.total_budget",
        max_digits=15,
        decimal_places=2,
        read_only=True
    )

    committed_budget = serializers.SerializerMethodField()

    remaining_budget = serializers.SerializerMethodField()

    items = PurchaseRequestItemSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = PurchaseRequest
        fields = [
            "id",
            "pr_number",
            "purpose",
            "status",
            "procurement_activity",

            "department_name",
            "fiscal_year",

            "app_budget",
            "committed_budget",
            "remaining_budget",

            "total_amount",

            "created_by_name",
            "created_at",

            "approved_by_name",
            "approved_at",

            "rejected_by_name",
            "rejected_at",

            "remarks",

            "items",
        ]

    def get_procurement_activity(self, obj):
        try:
            activity = obj.procurement_activity
        except (AttributeError, PurchaseRequest.procurement_activity.RelatedObjectDoesNotExist):
            return None

        def user_name(user):
            if not user:
                return None
            return user.get_full_name() or f"{user.first_name} {user.last_name}".strip()

        return {
            "id": str(activity.id),
            "procurement_method": activity.procurement_method,
            "requires_bac": activity.requires_bac,
            "status": activity.status,
            # Negotiated Procurement details (empty for other methods).
            "negotiated_procurement_case": activity.negotiated_procurement_case,
            "negotiated_procurement_justification": activity.negotiated_procurement_justification,
            "negotiated_procurement_document_url": activity.negotiated_procurement_document_url,
            "negotiated_procurement_document_name": activity.negotiated_procurement_document_name,
            "negotiated_procurement_recorded_at": activity.negotiated_procurement_recorded_at,
            "negotiated_procurement_supplier_id": (
                str(activity.negotiated_procurement_supplier_id)
                if activity.negotiated_procurement_supplier_id else None
            ),
            "negotiated_procurement_supplier_name": (
                activity.negotiated_procurement_supplier.company_name
                if activity.negotiated_procurement_supplier else None
            ),
            "negotiated_procurement_supplier": (
                {
                    "id": str(activity.negotiated_procurement_supplier.id),
                    "company_name": activity.negotiated_procurement_supplier.company_name,
                }
                if activity.negotiated_procurement_supplier else None
            ),
            "negotiated_procurement_offer_amount": activity.negotiated_procurement_offer_amount,
            "negotiated_procurement_supplier_basis": activity.negotiated_procurement_supplier_basis,
            "negotiated_procurement_offer_recorded_at": activity.negotiated_procurement_offer_recorded_at,
            # Repeat Order details (empty for other methods).
            "repeat_order_previous_po_number": activity.repeat_order_previous_po_number,
            "repeat_order_justification": activity.repeat_order_justification,
            "repeat_order_document_url": activity.repeat_order_document_url,
            "repeat_order_document_name": activity.repeat_order_document_name,
            "repeat_order_supplier_id": str(activity.repeat_order_supplier_id) if activity.repeat_order_supplier_id else None,
            "repeat_order_supplier_name": activity.repeat_order_supplier.company_name if activity.repeat_order_supplier else None,
            "repeat_order_amount": activity.repeat_order_amount,
            "repeat_order_supplier_basis": activity.repeat_order_supplier_basis,
            "repeat_order_recorded_at": activity.repeat_order_recorded_at,
            # Unsolicited Offer with Bid Matching details.
            "unsolicited_original_supplier_id": str(activity.unsolicited_original_supplier_id) if activity.unsolicited_original_supplier_id else None,
            "unsolicited_original_supplier_name": activity.unsolicited_original_supplier.company_name if activity.unsolicited_original_supplier else None,
            "unsolicited_original_offer_amount": activity.unsolicited_original_offer_amount,
            "unsolicited_original_offer_description": activity.unsolicited_original_offer_description,
            "unsolicited_justification": activity.unsolicited_justification,
            "unsolicited_document_url": activity.unsolicited_document_url,
            "unsolicited_document_name": activity.unsolicited_document_name,
            "unsolicited_offer_recorded_at": activity.unsolicited_offer_recorded_at,
            "unsolicited_competing_offers": [
                {"id": str(offer.id), "supplier_id": str(offer.supplier_id), "supplier_name": offer.supplier.company_name,
                 "offer_amount": offer.offer_amount, "offer_basis": offer.offer_basis,
                 "document_url": offer.document_url, "document_name": offer.document_name, "recorded_at": offer.recorded_at}
                for offer in activity.unsolicited_competing_offers.select_related("supplier").all()
            ],
            "unsolicited_matching_decision": activity.unsolicited_matching_decision,
            "unsolicited_matching_amount": activity.unsolicited_matching_amount,
            "unsolicited_matching_notes": activity.unsolicited_matching_notes,
            "unsolicited_award_supplier_id": str(activity.unsolicited_award_supplier_id) if activity.unsolicited_award_supplier_id else None,
            "unsolicited_award_supplier_name": activity.unsolicited_award_supplier.company_name if activity.unsolicited_award_supplier else None,
            "unsolicited_award_amount": activity.unsolicited_award_amount,
            "unsolicited_award_basis": activity.unsolicited_award_basis,
            "unsolicited_matching_recorded_at": activity.unsolicited_matching_recorded_at,
            # "has_purchase_order": hasattr(activity, "purchase_order"),
            "purchase_order_id": (
                str(activity.purchase_order.id)
                if hasattr(activity, "purchase_order") else None
            ),
            "procurement_rule": (
                {
                    "id": str(activity.procurement_rule.id),
                    "description": activity.procurement_rule.rule_description,
                    "requires_bac": activity.procurement_rule.requires_bac,
                    "require_public_posting": activity.procurement_rule.require_public_posting,
                    "requires_bid_security": activity.procurement_rule.requires_bid_security,
                }
                if activity.procurement_rule else None
            ),
            "method_recommended_by": user_name(activity.method_recommended_by),
            "method_recommended_at": activity.method_recommended_at,
            "method_approved_by": user_name(activity.method_approved_by),
            "method_approved_at": activity.method_approved_at,
            "created_at": activity.created_at,
            "updated_at": activity.updated_at,
        }

    def get_committed_budget(self, obj):
        committed = (
            PurchaseRequest.objects.filter(
                app=obj.app,
                status__in=[
                    "SUBMITTED",
                    "UNDER_REVIEW",
                    "APPROVED",
                ]
            )
            .exclude(id=obj.id)
            .aggregate(
                total=Sum("total_amount")
            )["total"] or 0
        )

        return committed
    
    def get_remaining_budget(self, obj):

        return (
            obj.app.total_budget -
            self.get_committed_budget(obj) -
            obj.total_amount
        )

    def get_created_by_name(self, obj):
        if obj.created_by:
            return f"{obj.created_by.first_name} {obj.created_by.last_name}"
        return None

    def get_approved_by_name(self, obj):
        if obj.approved_by:
            return f"{obj.approved_by.first_name} {obj.approved_by.last_name}"
        return None

    def get_rejected_by_name(self, obj):
        if obj.rejected_by:
            return f"{obj.rejected_by.first_name} {obj.rejected_by.last_name}"
        return None


class PurchaseRequestSerializer(serializers.ModelSerializer):

    items = PurchaseRequestItemSerializer(
        many = True,
        read_only = True
    )

    class Meta:
        model = PurchaseRequest
        fields = '__all__'

class PurchaseRequestListSerializer(serializers.ModelSerializer):

    department_name = serializers.CharField(
        source="department.name",
        read_only=True
    )

    created_by_name = serializers.SerializerMethodField()
    submitted_by_name = serializers.SerializerMethodField()
    approved_by_name = serializers.SerializerMethodField()
    rejected_by_name = serializers.SerializerMethodField()

    total_amount = serializers.ReadOnlyField()

    class Meta:
        model = PurchaseRequest
        fields = [
            "id",
            "pr_number",
            "purpose",
            "status",
            "total_amount",
            "department_name",
            "created_by_name",
            "created_at",
            "submitted_at",
            "submitted_by_name",
            "approved_at",
            "approved_by_name",
            "rejected_at",
            "rejected_by_name",
        ]


    def get_created_by_name(self, obj):
        if obj.created_by:
            return f"{obj.created_by.first_name} {obj.created_by.last_name}"
        return None
    
    def get_submitted_by_name(self, obj):
        if obj.created_by:
            return f"{obj.created_by.first_name} {obj.created_by.last_name}"
        return None


    def get_approved_by_name(self, obj):
        if obj.approved_by:
            return f"{obj.approved_by.first_name} {obj.approved_by.last_name}"
        return None

    def get_rejected_by_name(self, obj):
        if obj.rejected_by:
            return f"{obj.rejected_by.first_name} {obj.rejected_by.last_name}"
        return None

    


class CreatePRItemSerializer(serializers.ModelSerializer):

    ppmp_item_id = serializers.UUIDField(write_only = True)

    class Meta:
        model = PurchaseRequestItem
        fields = ['ppmp_item_id',
                   'quantity']

    def validate(self, attrs):

        pr = self.context['purchase_request']

        if pr.status != "DRAFT":
            raise serializers.ValidationError(
                "Only draft Purchase Requests can be modified."
            )

        ppmp_item_id = attrs['ppmp_item_id']

        try:
           ppmp_item = (
                PPMPItem.objects
                .select_related(
                    "ppmp",
                    "ppmp__department",
                    "ppmp__tenant",
                    "product",
                )
                .get(id=ppmp_item_id)
            )

        except PPMPItem.DoesNotExist:
            raise serializers.ValidationError('PPMP Item not found.')
        
        if ppmp_item.ppmp.tenant != pr.tenant:
            raise serializers.ValidationError(
                "Selected PPMP item does not belong to your tenant."
            )
        
        if ppmp_item.ppmp.department != pr.department:
            raise serializers.ValidationError(
                "Selected PPMP item does not belong to your department."
            )

        if not pr.app.ppmps.filter(id=ppmp_item.ppmp_id).exists():
            raise serializers.ValidationError(
                'Selected PPMP item is not part of the approved APP.'
            )

        # One Purchase Request must belong to one PPMP / procurement project.
        existing_ppmp_id = (
            pr.items
            .filter(ppmp_item__isnull=False)
            .values_list("ppmp_item__ppmp_id", flat=True)
            .first()
        )

        if existing_ppmp_id and existing_ppmp_id != ppmp_item.ppmp_id:
            raise serializers.ValidationError(
                "All items in one Purchase Request must belong to the same PPMP."
            ) 

        if ppmp_item.status != "READY":
            raise serializers.ValidationError(
                "This PPMP Item is not ready for Purchase Request."
            )

        if not ppmp_item.product:
            raise serializers.ValidationError(
                "This PPMP Item does not have an approved Product."
            )

        if ppmp_item.product.status != "APPROVED":
            raise serializers.ValidationError(
                "The Product linked to this PPMP Item is not approved."
            )

        if ppmp_item.product.tenant_id != pr.tenant_id:
            raise serializers.ValidationError(
                "The Product linked to this PPMP Item belongs to another tenant."
            )

        categorization = ppmp_item.categorizations.order_by("-analyzed_at").first()
        effective_budget_object = None
        if categorization:
            effective_budget_object, _source = get_effective_budget_object(
                categorization, pr.tenant
            )
        product_budget_object = ppmp_item.product.budget_object
        if not effective_budget_object:
            raise serializers.ValidationError(
                "A valid tenant Budget Object classification is required before adding this PPMP item to a Purchase Request."
            )
        if product_budget_object and (
            not product_budget_object.active
            or product_budget_object.tenant_id != pr.tenant_id
            or product_budget_object.id != effective_budget_object.id
        ):
            raise serializers.ValidationError(
                "The Product Budget Object does not match the PPMP item's current classification."
            )

        quantity = attrs.get("quantity")

        if quantity is None or quantity <= 0:
            raise serializers.ValidationError(
                "Quantity must be greater than zero."
            )

        if quantity > ppmp_item.quantity:
            raise serializers.ValidationError(
                f"Requested quantity cannot exceed the PPMP quantity of {ppmp_item.quantity}."
            )
        
        attrs["ppmp_item"] = ppmp_item

        return attrs
    
    def create(self, validated_data):

        ppmp_item = validated_data.pop("ppmp_item")

        validated_data.pop("ppmp_item_id", None)

        product = ppmp_item.product

        return PurchaseRequestItem.objects.create(
            ppmp_item=ppmp_item,
            item_name=product.name,
            specification=ppmp_item.specification,
            unit=ppmp_item.unit,
            unit_cost=ppmp_item.estimated_unit_cost,
            standardized_item=product.standardized_item,
            **validated_data
        )

