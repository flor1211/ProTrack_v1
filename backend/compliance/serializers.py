from rest_framework import serializers

from .models import (
    BudgetClassification
)

class BudgetClassificationSerializer(serializers.ModelSerializer):

    class Meta:

        model = BudgetClassification
        fields = '__all__'