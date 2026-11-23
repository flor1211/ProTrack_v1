from rest_framework import serializers

from .models import (
    BudgetClassification,
    AIConversation,
    AIMessage,
    ProcurementCategory,
    ItemCategory,
    StandardizedItem,
    BudgetObject,
    ProcurementRule,
    ProcurementKnowledgeBase,
    UACSObjectCode,
)

from .uacs_service import UACS_CLASSIFICATION_DISPLAY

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

class ItemCategorySerializer(serializers.ModelSerializer):

    procurement_category_name = serializers.CharField(
        source="procurement_category.name",
        read_only=True
    )

    class Meta:
        model = ItemCategory

        fields = [
            "id",
            "procurement_category",
            "procurement_category_name",
            "name",
            "description",
            "active",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "procurement_category_name",
            "created_at",
        ]

    def validate_procurement_category(self, value):

        if not value.active:
            raise serializers.ValidationError(
                "The selected procurement category is inactive."
            )

        return value

class StandardizedItemSerializer(serializers.ModelSerializer):

    item_category_name = serializers.CharField(
        source="item_category.name",
        read_only=True
    )

    procurement_category_name = serializers.CharField(
        source="item_category.procurement_category.name",
        read_only=True
    )

    class Meta:
        model = StandardizedItem

        fields = [
            "id",
            "item_category",
            "item_category_name",
            "procurement_category_name",
            "name",
            "active",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "item_category_name",
            "procurement_category_name",
            "created_at",
        ]

    def validate(self, attrs):

        item_category = attrs.get(
            "item_category",
            getattr(self.instance, "item_category", None)
        )

        tenant = self.context.get("tenant")

        if not item_category:
            raise serializers.ValidationError({
                "item_category":
                    "Item category is required."
            })

        if not item_category.active:
            raise serializers.ValidationError({
                "item_category":
                    "The selected item category is inactive."
            })

        if tenant and item_category.tenant_id != tenant.id:
            raise serializers.ValidationError({
                "item_category":
                    "Invalid item category."
            })

        name = attrs.get(
            "name",
            getattr(self.instance, "name", None)
        )

        if name:
            normalized_name = " ".join(name.strip().lower().split())

            existing_items = StandardizedItem.objects.filter(
                tenant=tenant
            )

            if self.instance:
                existing_items = existing_items.exclude(
                    id=self.instance.id
                )

            duplicate = existing_items.filter(
                name__iexact=normalized_name
            ).first()

            if duplicate:
                raise serializers.ValidationError({
                    "name": f'A standardized item named "{duplicate.name}" already exists.'
                })

        return attrs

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


class UACSObjectCodeSerializer(serializers.ModelSerializer):
    classification = serializers.SerializerMethodField()

    class Meta:
        model = UACSObjectCode
        fields = [
            "id",
            "object_code",
            "uacs_code",
            "classification",
            "sub_class",
            "group",
        ]
        read_only_fields = fields

    def get_classification(self, obj):
        return UACS_CLASSIFICATION_DISPLAY.get(obj.sub_class)


class UACSObjectCodeCatalogueOptionSerializer(serializers.Serializer):
    """Expanded dropdown row; ``id`` always identifies the selectable parent."""

    id = serializers.SerializerMethodField()
    result_id = serializers.UUIDField(source="id", read_only=True)
    result_type = serializers.SerializerMethodField()
    object_code = serializers.SerializerMethodField()
    uacs_code = serializers.SerializerMethodField()
    classification = serializers.SerializerMethodField()
    sub_class = serializers.SerializerMethodField()
    group = serializers.SerializerMethodField()
    sub_object_code = serializers.SerializerMethodField()
    sub_object_uacs_code = serializers.SerializerMethodField()

    def _object_code(self, obj):
        return obj.parent if obj.level == UACSObjectCode.LEVEL_SUB_OBJECT_CODE else obj

    def get_id(self, obj):
        return str(self._object_code(obj).pk)

    def get_result_type(self, obj):
        return obj.level

    def get_object_code(self, obj):
        return self._object_code(obj).object_code

    def get_uacs_code(self, obj):
        return self._object_code(obj).uacs_code

    def get_classification(self, obj):
        return UACS_CLASSIFICATION_DISPLAY.get(self._object_code(obj).sub_class)

    def get_sub_class(self, obj):
        return self._object_code(obj).sub_class

    def get_group(self, obj):
        return self._object_code(obj).group

    def get_sub_object_code(self, obj):
        if obj.level == UACSObjectCode.LEVEL_SUB_OBJECT_CODE:
            return obj.sub_object_code
        return None

    def get_sub_object_uacs_code(self, obj):
        if obj.level == UACSObjectCode.LEVEL_SUB_OBJECT_CODE:
            return obj.uacs_code
        return None

class ProcurementRuleSerializer(serializers.ModelSerializer):

    procurement_category_name = serializers.CharField(
        source="procurement_category.name",
        read_only=True
    )

    rule_type_display = serializers.CharField(
        source="get_rule_type_display",
        read_only=True
    )

    class Meta:
        model = ProcurementRule

        fields = [
            "id",
            "procurement_category",
            "procurement_category_name",
            "procurement_method",
            "rule_type",
            "rule_type_display",
            "minimum_amount",
            "maximum_amount",
            "legal_reference",
            "applicability_conditions",
            "rule_description",
            "require_public_posting",
            "requires_bac",
            "requires_bid_security",
            "priority",
            "active",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "procurement_category_name",
            "rule_type_display",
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

        if category and not category.active:
            raise serializers.ValidationError({
                "procurement_category":
                    "The selected procurement category is inactive."
            })

        rule_type = attrs.get(
            "rule_type",
            getattr(
                self.instance,
                "rule_type",
                "AMOUNT_BASED"
            )
        )

        legal_reference = attrs.get(
            "legal_reference",
            getattr(
                self.instance,
                "legal_reference",
                ""
            )
        )

        applicability_conditions = attrs.get(
            "applicability_conditions",
            getattr(
                self.instance,
                "applicability_conditions",
                ""
            )
        )

        if rule_type == "AMOUNT_AND_CONDITION":

            if not str(legal_reference or "").strip():
                raise serializers.ValidationError({
                    "legal_reference":
                        "Legal reference is required for rules that use conditions."
                })

            if not str(applicability_conditions or "").strip():
                raise serializers.ValidationError({
                    "applicability_conditions":
                        "Applicability conditions are required for conditional rules."
                })

        tenant = self.context.get("tenant")

        # Amount-only rules are mutually exclusive within the same
        # tenant/category because the rule engine can deterministically
        # select them from the amount range.
        #
        # Conditional rules are intentionally allowed to overlap with
        # other rules because the same amount can satisfy different
        # procurement modes under different legal conditions.
        if (
            tenant
            and minimum_amount is not None
            and maximum_amount is not None
            and category
            and rule_type == "AMOUNT_BASED"
        ):
            overlapping_rules = ProcurementRule.objects.filter(
                tenant=tenant,
                procurement_category=category,
                rule_type="AMOUNT_BASED",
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
                        "This amount range overlaps with another active amount-based rule for the selected procurement category."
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


