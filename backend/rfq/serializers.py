from rest_framework import serializers

from procurement.models import PurchaseRequestItem

from .models import (
    RFQ,
    RFQSupplier,
    Quotation,
    QuotationItem
)

from procurement.models import (
    PurchaseRequest
)

class RFQSerializer(serializers.ModelSerializer):

    class Meta:
        model = RFQ
        fields = '__all__'

class RFQListSerializer(serializers.ModelSerializer):

    pr_number = serializers.CharField(
        source="purchase_request.pr_number",
        read_only=True
    )

    department_name = serializers.CharField(
        source="purchase_request.department.name",
        read_only=True
    )

    # Values are calculated directly by the queryset.
    invited_suppliers = serializers.IntegerField(
        source="invited_suppliers_total",
        read_only=True
    )

    quotation_count = serializers.IntegerField(
        source="quotation_total",
        read_only=True
    )

    awarded_supplier_name = serializers.CharField(
        source="awarded_supplier.company_name",
        read_only=True
    )

    class Meta:
        model = RFQ
        fields = [
            "id",
            "rfq_number",
            "title",
            "closing_date",
            "status",

            "pr_number",
            "department_name",

            "invited_suppliers",
            "quotation_count",

            "awarded_amount",
            "awarded_supplier_name",

            "published_at",
            "created_at",
        ]

class RFQItemSerializer(serializers.ModelSerializer):

    estimated_total = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseRequestItem
        fields = [
            'id',
            'item_name',
            'specification',
            'quantity',
            'unit',
            'unit_cost',
            'estimated_total',
        ]

    def get_estimated_total(self, obj):
        return obj.quantity * obj.unit_cost

class RFQQuotationSerializer(serializers.ModelSerializer):

    quotation_id = serializers.CharField(source="id")
    supplier_id = serializers.CharField(source="supplier.id")
    company_name = serializers.CharField(source="supplier.company_name")
    contact_person = serializers.CharField(source="supplier.contact_person")
    email = serializers.CharField(source="supplier.email")
    items = serializers.SerializerMethodField()

    class Meta:
        model = Quotation
        fields = [
            "quotation_id",
            "supplier_id",
            "company_name",
            "contact_person",
            "email",
            "total_amount",
            "status",
            "submitted_at",
            "remarks",
            "file_url",
            "items",
        ]

    def get_items(self, obj):
        return QuotationItemSerializer(
            obj.items.all(),
            many=True
        ).data

class QuotationItemSerializer(serializers.ModelSerializer):

    line_total = serializers.SerializerMethodField()

    pr_item_id = serializers.UUIDField(
        source="pr_item.id",
        read_only=True
    )

    requested_item = serializers.CharField(
        source="pr_item.item_name",
        read_only=True
    )

    requested_specification = serializers.CharField(
        source="pr_item.specification",
        read_only=True
    )

    class Meta:
        model = QuotationItem
        fields = [
            "id",

            # Original PR requirement
            "pr_item_id",
            "requested_item",
            "requested_specification",

            # Supplier's actual offer
            "item_name",
            "specifications",

            # Pricing/order information
            "quantity",
            "unit",
            "unit_price",
            "line_total",
        ]

    def get_line_total(self, obj):
        return obj.line_total

class QuotationDetailsSerializer(serializers.ModelSerializer):

    company_name = serializers.CharField(
        source="supplier.company_name"
    )

    contact_person = serializers.CharField(
        source="supplier.contact_person"
    )

    email = serializers.EmailField(
        source="supplier.email"
    )

    items = QuotationItemSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Quotation
        fields = [
            "id",
            "company_name",
            "contact_person",
            "email",
            "remarks",
            "status",
            "submitted_at",
            "total_amount",
            "file_url",
            "items",
        ]

class SupplierComparisonSerializer(serializers.ModelSerializer):

    supplier_id = serializers.CharField(source="supplier.id")

    company_name = serializers.CharField(
        source="supplier.company_name"
    )

    items = QuotationItemSerializer(
        many=True,
        read_only=True
    )

    class Meta:

        model = Quotation

        fields = [
            "id",
            "supplier_id",
            "company_name",
            "total_amount",
            "status",
            "items",
        ]

class RFQComparisonSerializer(serializers.ModelSerializer):

    quotations = SupplierComparisonSerializer(
        many=True,
        read_only=True
    )

    class Meta:

        model = RFQ

        fields = [
            "id",
            "rfq_number",
            "title",
            "quotations",
        ]

class RFQSupplierStatusSerializer(serializers.ModelSerializer):

    quotation_id = serializers.SerializerMethodField()
    supplier_id = serializers.CharField(source="supplier.id")
    company_name = serializers.CharField(source="supplier.company_name")
    contact_person = serializers.CharField(source="supplier.contact_person")
    email = serializers.EmailField(source="supplier.email")
    has_submitted_quotation = serializers.SerializerMethodField()

    class Meta:

        model = RFQSupplier
        fields = [
            "id",
            "supplier_id",
            "company_name",
            "contact_person",
            "email",
            "status",
            "invited_at",
            "viewed_at",
            "responded_at",
            "declined_at",
            "quotation_id",
            "has_submitted_quotation"
        ]

    def _get_quotation_id(self, obj):
        quotation_ids_by_supplier = self.context.get("quotation_ids_by_supplier")
        if quotation_ids_by_supplier is not None:
            return quotation_ids_by_supplier.get(obj.supplier_id)

        # Fallback for any future caller that does not provide the cached map.
        return (
            Quotation.objects
            .filter(rfq=obj.rfq, supplier_id=obj.supplier_id)
            .values_list("id", flat=True)
            .first()
        )

    def get_has_submitted_quotation(self, obj):
        return self._get_quotation_id(obj) is not None

    def get_quotation_id(self, obj):
        return self._get_quotation_id(obj)
        
class AvailablePurchaseRequestSerializer(serializers.ModelSerializer):

    department_name = serializers.CharField(
        source="department.name",
        read_only=True
    )

    item_count = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseRequest
        fields = [
            "id",
            "pr_number",
            "purpose",
            "department_name",
            "total_amount",
            "item_count",
        ]

    def get_item_count(self, obj):
        return obj.items.count()



class InviteSuppliersSerializer(serializers.Serializer):

    supplier_ids = serializers.ListField(
        child=serializers.UUIDField(),
        min_length=1
    )

    def validate_supplier_ids(self, value):
        if len(value) != len(set(value)):
            raise serializers.ValidationError(
                "Each supplier can only be selected once."
            )

        return value

class SupplierRFQSerializer(serializers.ModelSerializer):

    id = serializers.CharField(source = 'rfq.id')

    rfq_number = serializers.CharField(source = 'rfq.rfq_number')

    title = serializers.CharField(source = 'rfq.title')

    description = serializers.CharField(source = 'rfq.description')

    closing_date = serializers.DateTimeField(source = 'rfq.closing_date')

    status = serializers.CharField(source = 'rfq.status')

    invitation_status = serializers.CharField(source = "status")

    class Meta:

        model = RFQSupplier
        fields = [
            'id',
            'rfq_number',
            'title',
            'description',
            'closing_date',
            'status',
            'invitation_status'
        ]

class SubmitQuotationItemSerializer(serializers.Serializer):

    pr_item_id = serializers.UUIDField()

    item_name = serializers.CharField(max_length=255)

    specifications = serializers.CharField(allow_blank=False)

    unit_price = serializers.DecimalField(
        max_digits = 15,
        decimal_places = 2,
        min_value = 0.01
    )

class SubmitQuotationSerializer(serializers.Serializer):

    remarks = serializers.CharField(
        required = False,
        allow_blank = True
    )

    file_url = serializers.URLField()

    items = SubmitQuotationItemSerializer(many=True, min_length = 1)

    def validate_items(self, value):

        item_ids = [
            str(item["pr_item_id"])
            for item in value
        ]

        if len(item_ids) != len(set(item_ids)):
            raise serializers.ValidationError(
                "Each Purchase Request item can only appear once."
            )

        return value




class EvaluationRFQListSerializer(serializers.ModelSerializer):

    pr_number = serializers.CharField(
        source="purchase_request.pr_number"
    )

    department_name = serializers.CharField(
        source="purchase_request.department.name"
    )

    quotation_count = serializers.IntegerField(
        source="quotation_total",
        read_only=True
    )

    recommendation = serializers.SerializerMethodField()

    class Meta:
        model = RFQ
        fields = [
            "id",
            "rfq_number",
            "title",
            "pr_number",
            "department_name",
            "closing_date",
            "status",
            "quotation_count",
            "recommendation",
        ]
    
    def get_recommendation(self, obj):

        evaluation = getattr(obj, "evaluation", None)

        if not evaluation:
            return None

        quotation = evaluation.recommended_quotation

        if not quotation:
            return None

        return {
            "quotation_id": str(quotation.id),
            "supplier_id": str(quotation.supplier.id),
            "company_name": quotation.supplier.company_name,
            "contact_person": quotation.supplier.contact_person,
            "email": quotation.supplier.email,
            "recommended_amount": quotation.total_amount,
            "recommendation_remarks": evaluation.recommendation_remarks,
            "evaluation_summary": evaluation.evaluation_summary,
            "recommended_by": (
                evaluation.recommended_by.get_full_name()
                if evaluation.recommended_by
                else None
            ),
            "recommended_at": evaluation.recommended_at,
            "status": evaluation.status,
        }

class EvaluationRFQDetailsSerializer(serializers.ModelSerializer):

    purchase_request = serializers.SerializerMethodField()
    items = serializers.SerializerMethodField()
    quotations = serializers.SerializerMethodField()
    summary = serializers.SerializerMethodField()
    recommendation = serializers.SerializerMethodField()
    award = serializers.SerializerMethodField()
    purchase_order = serializers.SerializerMethodField()
    procurement_method = serializers.SerializerMethodField()

    class Meta:
        model = RFQ
        fields = [
            "id",
            "rfq_number",
            "title",
            "description",
            "status",
            "procurement_method",
            "closing_date",
            "published_at",
            "created_at",
            "purchase_request",
            "items",
            "quotations",
            "summary",
            "recommendation",
            "award",
            "purchase_order"
        ]

    def get_procurement_method(self, obj):
        try:
            activity = obj.purchase_request.procurement_activity
        except Exception:
            activity = None

        return (
            activity.procurement_method
            if activity
            else None
        )

    def get_purchase_request(self, obj):

        pr = obj.purchase_request

        return {
            "id": str(pr.id),
            "pr_number": pr.pr_number,
            "department_name": pr.department.name,
            "purpose": pr.purpose,
            "total_amount": pr.total_amount,
        }

    def get_items(self, obj):

        return RFQItemSerializer(
            obj.purchase_request.items.all(),
            many=True
        ).data

    def get_quotations(self, obj):

        return RFQQuotationSerializer(
            obj.quotations.all(),
            many=True
        ).data

    def get_summary(self, obj):

        return {
            "quotation_count": obj.quotations.count(),
            "supplier_count": obj.suppliers.count(),
        }
    
    def get_recommendation(self, obj):

        evaluation = getattr(obj, "evaluation", None)

        if not evaluation:
            return None

        quotation = evaluation.recommended_quotation

        if not quotation:
            return None

        return {
            "quotation_id": str(quotation.id),
            "supplier": quotation.supplier.company_name,
            "amount": quotation.total_amount,
            "status": evaluation.status,
            "evaluation_summary": evaluation.evaluation_summary,
            "recommendation_remarks": evaluation.recommendation_remarks,
            "recommended_by": (
                evaluation.recommended_by.get_full_name()
                if evaluation.recommended_by
                else None
            ),
            "recommended_at": evaluation.recommended_at,
        }
    
    def get_award(self, obj):

        if obj.status != "AWARDED":
            return None

        evaluation = getattr(obj, "evaluation", None)

        if not evaluation:
            return None

        quotation = obj.awarded_quotation

        if not quotation:
            return None

        return {
            "supplier": quotation.supplier.company_name,
            "quotation_id": str(quotation.id),
            "amount": quotation.total_amount,
            "awarded_at": obj.awarded_at,
            "approved_by": (
                evaluation.approved_by.get_full_name()
                if evaluation.approved_by
                else None
            ),
            "approval_remarks": evaluation.approval_remarks,
        }

    def get_purchase_order(self, obj):
        po = getattr(obj, "purchase_order", None)

        if po is None:
            return {
                "exists": False
            }

        return {
            "exists": True,
            "id": str(po.id),
            "po_number": po.po_number,
            "status": po.status,
        }


class RecommendSupplierSerializer(serializers.Serializer):

    quotation_id = serializers.UUIDField()

    recommendation_remarks = serializers.CharField(
        required=False,
        allow_blank=True
    )


class ProcurementHeadRecommendationSerializer(serializers.ModelSerializer):

    pr_number = serializers.CharField(
        source="purchase_request.pr_number",
        read_only=True
    )

    department = serializers.CharField(
        source="purchase_request.department.name",
        read_only=True
    )

    recommended_supplier = serializers.SerializerMethodField()
    recommended_amount = serializers.SerializerMethodField()
    recommended_at = serializers.SerializerMethodField()

    class Meta:
        model = RFQ
        fields = [
            "id",
            "rfq_number",
            "pr_number",
            "department",
            "recommended_supplier",
            "recommended_amount",
            "recommended_at",
            "status",
        ]

    def get_recommended_supplier(self, obj):
        evaluation = getattr(obj, "evaluation", None)

        if evaluation and evaluation.recommended_quotation:
            return evaluation.recommended_quotation.supplier.company_name

        return None

    def get_recommended_amount(self, obj):
        evaluation = getattr(obj, "evaluation", None)

        if evaluation and evaluation.recommended_quotation:
            return evaluation.recommended_quotation.total_amount

        return None

    def get_recommended_at(self, obj):
        evaluation = getattr(obj, "evaluation", None)

        if evaluation:
            return evaluation.recommended_at

        return None
    

    
class ApproveRecommendationSerializer(serializers.Serializer):

    approval_remarks = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=1000,
    )


class AwardedRFQSerializer(serializers.ModelSerializer):

    rfq_number = serializers.CharField(read_only=True)

    pr_number = serializers.CharField(
        source="purchase_request.pr_number",
        read_only=True
    )

    department = serializers.CharField(
        source="purchase_request.department.name",
        read_only=True
    )

    supplier = serializers.CharField(
        source="awarded_supplier.company_name",
        read_only=True
    )

    amount = serializers.DecimalField(
        source="awarded_amount",
        max_digits=14,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = RFQ
        fields = [
            "id",
            "rfq_number",
            "pr_number",
            "department",
            "supplier",
            "amount",
            "awarded_at",
            "status",
        ]





