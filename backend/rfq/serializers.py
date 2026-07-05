from rest_framework import serializers

from procurement.models import PurchaseRequestItem

from .models import (
    RFQ,
    RFQSupplier,
    Quotation,
)

from procurement.models import (
    PurchaseRequest
)

class RFQSerializer(serializers.ModelSerializer):

    class Meta:
        model = RFQ
        fields = '__all__'

class RFQListSerializer(serializers.ModelSerializer):

    pr_number = serializers.CharField(
        source="purchase_request.pr_number",
        read_only=True
    )

    department_name = serializers.CharField(
        source="purchase_request.department.name",
        read_only=True
    )

    invited_suppliers = serializers.SerializerMethodField()

    quotation_count = serializers.SerializerMethodField()

    awarded_supplier_name = serializers.CharField(
        source="awarded_supplier.company_name",
        read_only=True
    )

    class Meta:
        model = RFQ
        fields = [
            "id",
            "rfq_number",
            "title",
            "closing_date",
            "status",

            "pr_number",
            "department_name",

            "invited_suppliers",
            "quotation_count",

            "awarded_amount",
            "awarded_supplier_name",

            "published_at",
            "created_at",
        ]

    def get_invited_suppliers(self, obj):
        return obj.suppliers.count()

    def get_quotation_count(self, obj):
        return obj.quotations.count()

class RFQItemSerializer(serializers.ModelSerializer):

    estimated_total = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseRequestItem
        fields = [
            'id',
            'item_name',
            'specification',
            'quantity',
            'unit',
            'unit_cost',
            'estimated_total',
        ]

    def get_estimated_total(self, obj):
        return obj.quantity * obj.unit_cost

class RFQQuotationSerializer(serializers.ModelSerializer):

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

    quotation_id = serializers.SerializerMethodField()
    supplier_id = serializers.CharField(source="supplier.id")
    company_name = serializers.CharField(source="supplier.company_name")
    contact_person = serializers.CharField(source="supplier.contact_person")
    email = serializers.EmailField(source="supplier.email")
    has_submitted_quotation = serializers.SerializerMethodField()

    class Meta:

        model = RFQSupplier
        fields = [
            "id",
            "supplier_id",
            "company_name",
            "contact_person",
            "email",
            "status",
            "invited_at",
            "viewed_at",
            "responded_at",
            "declined_at",
            "quotation_id",
            "has_submitted_quotation"
        ]

    def get_has_submitted_quotation(self, obj):
        return Quotation.objects.filter(
            rfq=obj.rfq,
            supplier=obj.supplier
        ).exists()

    def get_quotation_id(self, obj):

        quotation = Quotation.objects.filter(
            rfq=obj.rfq,
            supplier=obj.supplier
        ).first()

        return quotation.id if quotation else None
        
class AvailablePurchaseRequestSerializer(serializers.ModelSerializer):

    department_name = serializers.CharField(
        source="department.name",
        read_only=True
    )

    item_count = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseRequest
        fields = [
            "id",
            "pr_number",
            "purpose",
            "department_name",
            "total_amount",
            "item_count",
        ]

    def get_item_count(self, obj):
        return obj.items.count()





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




