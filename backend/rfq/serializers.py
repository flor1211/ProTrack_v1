from rest_framework import serializers

from procurement.models import PurchaseRequestItem

from .models import (
    RFQ,
    RFQSupplier,
    Quotation
)

class RFQSerializer(serializers.ModelSerializer):

    class Meta:
        model = RFQ
        fields = '__all__'

class RFQItemSerializer(serializers.ModelSerializer):

    class Meta:

        model = PurchaseRequestItem

        fields = [
            'id',
            'item_name',
            'quantity',
            'unit'
        ]

class RFQQuotationSerialer(serializers.ModelSerializer):

    quotation_id = serializers.CharField(source="id")
    supplier_id = serializers.CharField(source="supplier.id")
    company_name = serializers.CharField(source="supplier.company_name")
    contact_person = serializers.CharField(source="supplier.contact_person")
    email = serializers.CharField(source="supplier.email")

    class Meta:
        model = Quotation
        fields = [
            "quotation_id",
            "supplier_id",
            "company_name",
            "contact_person",
            "email",
            "total_amount",
            "status",
            "submitted_at"
        ]

class RFQSupplierStatusSerializer(serializers.ModelSerializer):

    supplier_id = serializers.CharField(source="supplier.id")
    company_name = serializers.CharField(source="supplier.company_name")
    contact_person = serializers.CharField(source="supplier.contact_person")
    email = serializers.EmailField(source="supplier.email")
    has_submitted_quotation = serializers.SerializerMethodField()

    class Meta:

        model = RFQSupplier
        fields = [
            "supplier_id",
            "company_name",
            "contact_person",
            "email",
            "status",
            "invited_at",
            "viewed_at",
            "responded_at",
            "declined_at",
            "has_submitted_quotation"
        ]

    def get_has_submitted_quotation(self, obj):
        return Quotation.objects.filter(
            rfq=obj.rfq,
            supplier=obj.supplier
        ).exists()
    


class InviteSuppliersSerializer(serializers.Serializer):

    supplier_ids = serializers.ListField(
        child = serializers.UUIDField()
    )
    

class SupplierRFQSerializer(serializers.ModelSerializer):

    id = serializers.CharField(source = 'rfq.id')

    rfq_number = serializers.CharField(source = 'rfq.rfq_number')

    title = serializers.CharField(source = 'rfq.title')

    description = serializers.CharField(source = 'rfq.description')

    closing_date = serializers.DateTimeField(source = 'rfq.closing_date')

    status = serializers.CharField(source = 'rfq.status')

    invitation_status = serializers.CharField(source = "status")

    class Meta:

        model = RFQSupplier
        fields = [
            'id',
            'rfq_number',
            'title',
            'description',
            'closing_date',
            'status',
            'invitation_status'
        ]


class SubmitQuotationItemSerializer(serializers.Serializer):

    pr_item_id = serializers.UUIDField()

    unit_price = serializers.DecimalField(
        max_digits = 15,
        decimal_places = 2,
        min_value = 0.01
    )


class SubmitQuotationSerializer(serializers.Serializer):

    remarks = serializers.CharField(
        required = False,
        allow_blank = True
    )

    file_url = serializers.URLField()

    items = SubmitQuotationItemSerializer(many=True, min_length = 1)




