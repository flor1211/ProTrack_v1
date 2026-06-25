from rest_framework import serializers
from .models import PurchaseOrder, PurchaseOrderDocument

class PurchaseOrderSerializer(serializers.ModelSerializer):

    class Meta:

        model = PurchaseOrder
        fields = '__all__'


class PurchaseOrderDocumentSerializer(serializers.ModelSerializer):

    class Meta:

        model = PurchaseOrderDocument
        fields = '__all__'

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

    file_url = serializers.URLField()

    remarks = serializers.CharField(
        required = False,
        allow_blank = True
    )

class UploadDeliveryReceiptSerializer(serializers.Serializer):

    delivery_receipt_number = (
        serializers.CharField(max_length=100)
    )

    delivery_receipt_file = (
        serializers.URLField()
    )

