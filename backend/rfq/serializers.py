from rest_framework import serializers

from .models import (
    RFQ,
    RFQSupplier
)

class RFQSerializer(serializers.ModelSerializer):

    class Meta:
        model = RFQ
        fields = '__all__'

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

    class Meta:

        model = RFQSupplier
        fields = [
            'id',
            'rfq_number',
            'title',
            'description',
            'closing_date',
            'status',
            'has_responded'
        ]

class SubmitQuotationSerializer(serializers.Serializer):

    amount = serializers.DecimalField(
        max_digits = 15,
        decimal_places = 2
    )

    remarks = serializers.CharField(
        required = False,
        allow_blank = True
    )

    file_url = serializers.URLField()


