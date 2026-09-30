from rest_framework import serializers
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
            "unit",
            "status",
            "created_by",
            "approved_by",
            "approved_at",
            "rejection_reason",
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
        ]

    def get_standardized_item(self, obj):
        if not obj.standardized_item:
            return None

        return obj.standardized_item.name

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

