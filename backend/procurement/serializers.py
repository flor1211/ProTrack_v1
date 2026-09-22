from rest_framework import serializers
from django.db.models import Sum

from planning.models import PPMPItem

from .models import (
    PurchaseRequest,
    PurchaseRequestItem
)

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


    def get_committed_budget(self, obj):

        committed = (
            PurchaseRequest.objects.filter(
                app=obj.app,
                status__in=[
                    "SUBMITTED",
                    "UNDER_REVIEW",
                    "APPROVED",
                    "BAC_REVIEW",
                    "BAC_RECOMMENDED",
                    "BAC_RETURNED",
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
    bac_reviewed_by_name = serializers.SerializerMethodField()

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
            "bac_reviewed_at",
            "bac_reviewed_by_name"
            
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
    
    def get_bac_reviewed_by_name(self, obj):
        if obj.bac_reviewed_by:
            return f"{obj.bac_reviewed_by.first_name} {obj.bac_reviewed_by.last_name}"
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

            ppmp_item = PPMPItem.objects.get(id = ppmp_item_id)

        except PPMPItem.DoesNotExist:

            raise serializers.ValidationError('PPMP Item not found.')
        
        if ppmp_item.ppmp.department != pr.department:

            raise serializers.ValidationError(
                "Selected PPMP item does not belong to your department."
            )

        if ppmp_item.ppmp not in pr.app.ppmps.all():

            raise serializers.ValidationError(
                'Selected PPMP item is not part of the approved APP.'
            )
        
        attrs["ppmp_item"] = ppmp_item

        return attrs
    
    def create(self, validated_data):

        ppmp_item = validated_data.pop('ppmp_item')

        validated_data.pop('ppmp_item_id', None)

        return PurchaseRequestItem.objects.create(

            ppmp_item = ppmp_item,
            item_name = ppmp_item.item_name,
            specification = ppmp_item.description,
            unit = ppmp_item.unit,
            unit_cost = ppmp_item.estimated_cost,
            standardized_item = ppmp_item.standardized_item,
            **validated_data

        )
    

