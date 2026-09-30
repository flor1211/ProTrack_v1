from rest_framework import serializers
from .models import PurchaseOrder, PurchaseOrderDocument

class PurchaseOrderSerializer(serializers.ModelSerializer):

    class Meta:
        model = PurchaseOrder
        fields = '__all__'

class PurchaseOrderListSerializer(serializers.ModelSerializer):

    rfq_number = serializers.CharField(
        source="rfq.rfq_number",
        read_only=True
    )

    pr_number = serializers.CharField(
        source="rfq.purchase_request.pr_number",
        read_only=True
    )

    department = serializers.CharField(
        source="rfq.purchase_request.department.name",
        read_only=True
    )

    supplier = serializers.CharField(
        source="supplier.company_name",
        read_only=True
    )

    class Meta:

        model = PurchaseOrder
        fields = [
            "id",
            "po_number",
            "rfq_number",
            "pr_number",
            "department",
            "supplier",
            "amount",
            "status",
            "created_at",
            "issued_at",
            "accepted_at",
            "rejected_at",
        ]

class PurchaseOrderDetailsSerializer(serializers.ModelSerializer):

    rfq_number = serializers.CharField(
        source="rfq.rfq_number",
        read_only=True
    )

    pr_number = serializers.CharField(
        source="rfq.purchase_request.pr_number",
        read_only=True
    )

    department = serializers.CharField(
        source="rfq.purchase_request.department.name",
        read_only=True
    )

    supplier = serializers.CharField(
        source="supplier.company_name",
        read_only=True
    )

    supplier_email = serializers.EmailField(
        source="supplier.user.email",
        read_only=True
    )

    supplier_contact = serializers.CharField(
        source="supplier.contact_person",
        read_only=True
    )

    quotation_number = serializers.SerializerMethodField()
    quotation_remarks = serializers.SerializerMethodField()
    quotation_file_url = serializers.SerializerMethodField()

    documents = serializers.SerializerMethodField()
    items = serializers.SerializerMethodField()
    timeline = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseOrder
        fields = [
            "id",
            "po_number",
            "rfq_number",
            "pr_number",
            "department",

            "supplier",
            "supplier_email",
            "supplier_contact",

            "amount",
            "status",

            "quotation_number",
            "quotation_remarks",
            "quotation_file_url",

            "created_at",
            "issued_at",
            "accepted_at",
            "rejected_at",
            "rejection_remarks",

            "documents",
            "items",
            "timeline",
        ]

    def get_quotation(self, obj):
        return getattr(obj.rfq, "awarded_quotation", None)

    def get_quotation_number(self, obj):
        quotation = self.get_quotation(obj)
        return quotation.quotation_number if quotation else None

    def get_quotation_remarks(self, obj):
        quotation = self.get_quotation(obj)
        return quotation.remarks if quotation else None

    def get_quotation_file_url(self, obj):
        quotation = self.get_quotation(obj)
        return quotation.file_url if quotation else None

    def get_documents(self, obj):
        return PurchaseOrderDocumentSerializer(
            obj.documents.all(),
            many=True
        ).data
    
    def get_items(self, obj):
        quotation = self.get_quotation(obj)

        if quotation:
            items = []

            for quotation_item in quotation.items.select_related("pr_item").all():
                pr_item = quotation_item.pr_item

                items.append({
                    "id": str(quotation_item.id),
                    "pr_item_id": str(pr_item.id) if pr_item else None,

                    # Original PR request
                    "requested_item": (
                        pr_item.item_name
                        if pr_item else None
                    ),
                    "requested_specification": (
                        pr_item.specification
                        if pr_item else None
                    ),

                    # Actual awarded supplier quotation
                    "item_name": quotation_item.item_name,
                    "specifications": quotation_item.specifications,
                    "quantity": quotation_item.quantity,
                    "unit": quotation_item.unit,
                    "unit_price": quotation_item.unit_price,
                    "line_total": quotation_item.line_total,

                    "pricing_source": "AWARDED_QUOTATION",
                })

            return items
        
    def get_timeline(self, obj):
        return {
            "generated_at": obj.created_at,
            "issued_at": obj.issued_at,
            "accepted_at": obj.accepted_at,
        }

class PurchaseOrderDocumentSerializer(serializers.ModelSerializer):

    document_type_display = serializers.CharField(
        source="get_document_type_display",
        read_only=True
    )

    uploaded_by_name = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseOrderDocument
        fields = [
            "id",
            "document_type",
            "document_type_display",
            "reference_number",
            "file_url",
            "remarks",
            "uploaded_at",
            "uploaded_by_name"
        ]

    def get_uploaded_by_name(self, obj):
        if obj.uploaded_by:
            return obj.uploaded_by.get_full_name()
        return None

class UploadPODocumentSerializer(serializers.Serializer):

    document_type = serializers.ChoiceField(
        choices=[
            'INVOICE',
            'OFFICIAL_RECEIPT',
            'WARRANTY',
            'OTHER'
        ]
    )

    reference_number = serializers.CharField(
        required=False,
        allow_blank=True
    )

    file_url = serializers.URLField()

    remarks = serializers.CharField(
        required = False,
        allow_blank = True
    )

class RejectPurchaseOrderSerializer(serializers.Serializer):

    remarks = serializers.CharField(
        allow_blank=False,
        trim_whitespace=True
    )
