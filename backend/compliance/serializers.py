from rest_framework import serializers

from .models import (
    BudgetClassification,
    AIConversation,
    AIMessage,
    ProcurementCategory,
    BudgetObject,
    ProcurementRule,
    ProcurementKnowledgeBase
)

class BudgetClassificationSerializer(serializers.ModelSerializer):

    class Meta:

        model = BudgetClassification
        fields = '__all__'


class ProcurementCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = ProcurementCategory
        fields = [
            "id",
            "name",
            "description",
            "active",
            "created_at",
        ]

class BudgetObjectSerializer(serializers.ModelSerializer):

    class Meta:
        model = BudgetObject
        fields = [
            "id",
            "code",
            "name",
            "description",
            "active",
            "created_at",
        ]

class ProcurementRuleSerializer(serializers.ModelSerializer):

    procurement_category_name = serializers.CharField(
        source="procurement_category.name",
        read_only=True
    )

    class Meta:
        model = ProcurementRule

        fields = [
            "id",
            "procurement_category",
            "procurement_category_name",
            "procurement_method",
            "minimum_amount",
            "maximum_amount",
            "rule_description",
            "require_public_posting",
            "requires_bac",
            "requires_bid_security",
            "priority",
            "active",
            "created_at",
        ]

    def validate(self, attrs):

        minimum_amount = attrs.get(
            "minimum_amount",
            getattr(self.instance, "minimum_amount", None)
        )

        maximum_amount = attrs.get(
            "maximum_amount",
            getattr(self.instance, "maximum_amount", None)
        )

        if (
            minimum_amount is not None
            and maximum_amount is not None
            and minimum_amount > maximum_amount
        ):
            raise serializers.ValidationError({
                "maximum_amount":
                    "Maximum amount must be greater than or equal to the minimum amount."
            })

        category = attrs.get(
            "procurement_category",
            getattr(
                self.instance,
                "procurement_category",
                None
            )
        )

        tenant = self.context.get("tenant")

        if category and tenant:
            if category.tenant_id != tenant.id:
                raise serializers.ValidationError({
                    "procurement_category":
                        "Invalid procurement category."
                })

        active = attrs.get(
            "active",
            getattr(self.instance, "active", True)
        )

        if active and category and tenant:
            overlapping_rules = ProcurementRule.objects.filter(
                tenant=tenant,
                procurement_category=category,
                active=True,
                minimum_amount__lte=maximum_amount,
                maximum_amount__gte=minimum_amount,
            )

            if self.instance:
                overlapping_rules = overlapping_rules.exclude(
                    id=self.instance.id
                )

            if overlapping_rules.exists():
                raise serializers.ValidationError({
                    "minimum_amount":
                        "This amount range overlaps with another active rule for the selected procurement category."
                })

        return attrs



from rest_framework import serializers

from .models import ProcurementKnowledgeBase


class ProcurementKnowledgeBaseSerializer(serializers.ModelSerializer):

    knowledge_type_display = serializers.CharField(
        source="get_knowledge_type_display",
        read_only=True
    )

    class Meta:
        model = ProcurementKnowledgeBase
        fields = [
            "id",
            "title",
            "knowledge_type",
            "knowledge_type_display",
            "content",
            "source_reference",
            "active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_title(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Knowledge title cannot be empty."
            )

        return value

    def validate_content(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Knowledge content cannot be empty."
            )

        return value


# AI Chatbot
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


