from rest_framework import serializers

from .models import (
    BudgetClassification,
    AIConversation,
    AIMessage,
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


class AIMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIMessage
        fields = [
            "id",
            "role",
            "message",
            "created_at",
        ]


class AIConversationSerializer(serializers.ModelSerializer):

    messages = AIMessageSerializer(many=True, read_only=True)

    class Meta:
        model = AIConversation
        fields = [
            "id",
            "messages",
            "created_at",
            "updated_at",
        ]


