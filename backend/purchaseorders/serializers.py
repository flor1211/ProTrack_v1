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
            "delivered_at",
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

    documents = serializers.SerializerMethodField()

    items = serializers.SerializerMethodField()

    timeline = serializers.SerializerMethodField()

    received_by_name = serializers.SerializerMethodField()
    completed_by_name = serializers.SerializerMethodField()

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
            "created_at",
            "issued_at",
            "accepted_at",
            "delivery_started_at",
            "delivered_at",
            "received_at",
            "received_by_name",
            "completed_at",
            "completed_by_name",
            # "delivery_receipt_number",
            # "inspection_remarks",
            "documents",
            "items",
            "timeline",
        ]

    def get_documents(self, obj):
        return PurchaseOrderDocumentSerializer(
            obj.documents.all(),
            many=True
        ).data
    
    def get_items(self, obj):
        items = []
        for item in obj.rfq.purchase_request.items.all():
            items.append({
                "id": str(item.id),
                "item_name": item.item_name,
                "specification": item.specification,
                "quantity": item.quantity,
                "unit": item.unit,
                "unit_cost": item.unit_cost,
                "estimated_total": item.quantity * item.unit_cost,
            })
        return items
    
    def get_received_by_name(self, obj):
        if obj.received_by:
            return obj.received_by.get_full_name()
        return None

    def get_completed_by_name(self, obj):
        if obj.completed_by:
            return obj.completed_by.get_full_name()
        return None
    
    def get_timeline(self, obj):
        return {
            "generated_at": obj.created_at,
            "issued_at": obj.issued_at,
            "accepted_at": obj.accepted_at,
            "delivery_started_at": obj.delivery_started_at,
            "delivered_at": obj.delivered_at,
            "received_at": obj.received_at,
            "completed_at": obj.completed_at,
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
        
        choices = [
            'DELIVERY_RECEIPT',
            'INSPECTION_REPORT',
            'ACCEPTANCE_REPORT',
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

class DeliverPurchaseOrderSerializer(serializers.Serializer):

    delivery_receipt_number = serializers.CharField(
        max_length=100
    )

    delivery_receipt_url = serializers.URLField()

    remarks = serializers.CharField(
        required=False,
        allow_blank=True
    )