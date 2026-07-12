from rest_framework import serializers

from .models import (
    BudgetClassification
)

class BudgetClassificationSerializer(serializers.ModelSerializer):

    class Meta:

        model = BudgetClassification
        fields = '__all__'

class AIChatSerializer(serializers.Serializer):

    message = serializers.CharField(
        required=True,
        allow_blank=False,
        max_length=2000
    )

    rfq_id = serializers.UUIDField(
        required=False,
        allow_null=True
    )

    history = serializers.ListField(
        required=False,
        default=list,
    )