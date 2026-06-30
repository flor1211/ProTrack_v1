from rest_framework import serializers

from planning.models import PPMPItem

from .models import (
    PurchaseRequest,
    PurchaseRequestItem
)

class PurchaseRequestItemSerializer(serializers.ModelSerializer):

    line_total = serializers.ReadOnlyField()

    class Meta:
        model = PurchaseRequestItem
        fields = '__all__'

class PurchaseRequestSerializer(serializers.ModelSerializer):

    items = PurchaseRequestItemSerializer(
        many = True,
        read_only = True
    )

    class Meta:
        model = PurchaseRequest
        fields = '__all__'


class CreatePRItemSerializer(serializers.ModelSerializer):

    ppmp_item_id = serializers.UUIDField(write_only = True)

    class Meta:
        model = PurchaseRequestItem
        fields = ['ppmp_item_id',
                   'quantity']

    def validate(self, attrs):

        pr = self.context['purchase_request']

        ppmp_item_id = attrs['ppmp_item_id']

        try:

            ppmp_item = PPMPItem.objects.get(id = ppmp_item_id)

        except PPMPItem.DoesNotExist:

            raise serializers.ValidationError('PPMP Item not found.')
        
        if ppmp_item.ppmp not in pr.app.ppmps.all():

            raise serializers.ValidationError('Selected PPMP item is not part of the approved APP.')
        
        if attrs['quantity'] > ppmp_item.quantity:

            raise serializers.ValidationError('Requested quantity exceeds PPMP quantity.')
        
        attrs['ppmp_item'] = ppmp_item

        return attrs
    
    def create(self, validated_data):

        ppmp_item = validated_data.pop('ppmp_item')

        validated_data.pop('ppmp_item_id', None)

        return PurchaseRequestItem.objects.create(

            ppmp_item = ppmp_item,
            item_name = ppmp_item.item_name,
            specification = ppmp_item.specification,
            unit = ppmp_item.unit,
            unit_cost = ppmp_item.estimated_cost,
            **validated_data

        )