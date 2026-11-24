from rest_framework import serializers
from .models import PurchaseOrder, PurchaseOrderDocument
from procurement.models import ProcurementActivity

class PurchaseOrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = PurchaseOrder
        fields = '__all__'

class PurchaseOrderListSerializer(serializers.ModelSerializer):

    rfq_number = serializers.SerializerMethodField()
    pr_number = serializers.SerializerMethodField()
    department = serializers.SerializerMethodField()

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
            "issued_at",
            "accepted_at",
            "rejected_at",
        ]

    def get_rfq_number(self, obj):
        if not obj.rfq_id:
            return None
        return obj.rfq.rfq_number

    def get_pr(self, obj):
        if obj.rfq_id:
            return obj.rfq.purchase_request

        if obj.procurement_activity_id:
            return obj.procurement_activity.purchase_request

        return None

    def get_pr_number(self, obj):
        pr = self.get_pr(obj)
        return pr.pr_number if pr else None

    def get_department(self, obj):
        pr = self.get_pr(obj)
        if not pr or not pr.department:
            return None
        return pr.department.name


class PurchaseOrderDetailsSerializer(serializers.ModelSerializer):

    rfq_number = serializers.SerializerMethodField()
    pr_number = serializers.SerializerMethodField()
    department = serializers.SerializerMethodField()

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

    quotation_number = serializers.SerializerMethodField()
    quotation_remarks = serializers.SerializerMethodField()
    quotation_file_url = serializers.SerializerMethodField()

    documents = serializers.SerializerMethodField()
    items = serializers.SerializerMethodField()
    timeline = serializers.SerializerMethodField()

    procurement_method = serializers.SerializerMethodField()
    source_purchase_requests = serializers.SerializerMethodField()
    budget_allocations = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseOrder
        fields = [
            "id",
            "po_number",
            "rfq_number",
            "pr_number",
            "department",

            "procurement_method",

            "supplier",
            "supplier_email",
            "supplier_contact",

            "amount",
            "delivery_term",
            "delivery_date",
            "payment_terms",
            "delivery_address",
            "status",
            "supplier_selection_basis",

            "quotation_number",
            "quotation_remarks",
            "quotation_file_url",

            "created_at",
            "issued_at",
            "accepted_at",
            "rejected_at",
            "rejection_remarks",

            "documents",
            "items",
            "timeline",
            "source_purchase_requests",
            "budget_allocations",
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if not self.context.get("include_internal_allocations"):
            data.pop("source_purchase_requests", None)
            data.pop("budget_allocations", None)
        return data

    def get_rfq_number(self, obj):
        if not obj.rfq_id:
            return None
        return obj.rfq.rfq_number

    def get_pr(self, obj):
        if obj.rfq_id:
            if obj.rfq.purchase_request_id:
                return obj.rfq.purchase_request
            return None

        if obj.procurement_activity_id:
            return obj.procurement_activity.purchase_request

        return None

    def get_pr_number(self, obj):
        pr = self.get_pr(obj)
        return pr.pr_number if pr else None

    def get_department(self, obj):
        pr = self.get_pr(obj)
        if not pr or not pr.department:
            return None
        return pr.department.name

    def get_source_purchase_requests(self, obj):
        if not obj.rfq_id:
            return []
        return [
            {
                "id": str(link.purchase_request_id),
                "pr_number": link.purchase_request.pr_number,
                "department_id": str(link.purchase_request.department_id),
                "department": link.purchase_request.department.name,
                "fiscal_year": link.purchase_request.app.fiscal_year,
            }
            for link in obj.rfq.purchase_request_links.select_related(
                "purchase_request__department", "purchase_request__app"
            ).all()
        ]

    def get_budget_allocations(self, obj):
        if not obj.rfq_id:
            return []
        return [
            {
                "id": str(row.id),
                "rfq_item_id": str(row.rfq_item_allocation.rfq_item_id),
                "rfq_item_allocation_id": str(row.rfq_item_allocation_id),
                "source_pr_item_id": str(row.rfq_item_allocation.pr_item_id),
                "purchase_request_id": str(row.rfq_item_allocation.pr_item.purchase_request_id),
                "pr_number": row.rfq_item_allocation.pr_item.purchase_request.pr_number,
                "department_id": str(row.department_budget.department_id),
                "department": row.department_budget.department.name,
                "department_budget_id": str(row.department_budget_id),
                "quantity": row.quantity,
                "amount": row.amount,
            }
            for row in obj.budget_allocations.select_related(
                "department_budget__department",
                "rfq_item_allocation__rfq_item",
                "rfq_item_allocation__pr_item__purchase_request",
            ).order_by("department_budget_id", "rfq_item_allocation_id")
        ]

    
    def get_procurement_method(self, obj):
        if obj.procurement_activity_id:
            return obj.procurement_activity.procurement_method

        if obj.rfq_id:
            if obj.rfq.purchase_request_id is None:
                return obj.rfq.purchase_request_links.select_related(
                    "purchase_request__procurement_activity"
                ).values_list("purchase_request__procurement_activity__procurement_method", flat=True).first()
            activity = ProcurementActivity.objects.filter(
                purchase_request=obj.rfq.purchase_request,
                tenant=obj.tenant,
            ).first()
            return activity.procurement_method if activity else None

        return None

    def get_quotation(self, obj):
        if not obj.rfq_id:
            return None

        try:
            return obj.rfq.awarded_quotation
        except Exception:
            return None

    def get_quotation_number(self, obj):
        quotation = self.get_quotation(obj)
        return quotation.quotation_number if quotation else None

    def get_quotation_remarks(self, obj):
        quotation = self.get_quotation(obj)
        return quotation.remarks if quotation else None

    def get_quotation_file_url(self, obj):
        quotation = self.get_quotation(obj)
        return quotation.file_url if quotation else None

    def get_documents(self, obj):
        return PurchaseOrderDocumentSerializer(
            obj.documents.all(),
            many=True,
        ).data

    def get_items(self, obj):
        # Existing RFQ-based workflow:
        # use the awarded supplier quotation items.
        quotation = self.get_quotation(obj)

        if quotation:
            items = []

            for quotation_item in quotation.items.select_related(
                "pr_item", "rfq_item"
            ).all():
                pr_item = quotation_item.pr_item
                rfq_item = quotation_item.rfq_item

                items.append({
                    "id": str(quotation_item.id),
                    "pr_item_id": (
                        str(pr_item.id) if pr_item else None
                    ),
                    "requested_item": (
                        rfq_item.item_name if rfq_item else (pr_item.item_name if pr_item else None)
                    ),
                    "requested_specification": (
                        rfq_item.specification if rfq_item else (pr_item.specification if pr_item else None)
                    ),
                    "rfq_item_id": str(rfq_item.id) if rfq_item else None,
                    "item_name": quotation_item.item_name,
                    "specifications": quotation_item.specifications,
                    "quantity": quotation_item.quantity,
                    "unit": quotation_item.unit,
                    "unit_price": quotation_item.unit_price,
                    "line_total": quotation_item.line_total,
                    "pricing_source": "AWARDED_QUOTATION",
                })

            return items

        # Direct Acquisition workflow:
        # no RFQ or quotation exists, so use the approved PR items.
        pr = self.get_pr(obj)

        if not pr:
            return []

        items = []

        for pr_item in pr.items.all():
            items.append({
                "id": str(pr_item.id),
                "pr_item_id": str(pr_item.id),
                "requested_item": pr_item.item_name,
                "requested_specification": pr_item.specification,
                "item_name": pr_item.item_name,
                "specifications": pr_item.specification,
                "quantity": pr_item.quantity,
                "unit": pr_item.unit,
                "unit_price": pr_item.unit_cost,
                "line_total": pr_item.line_total,
                "pricing_source": "DIRECT_ACQUISITION_PR",
            })

        return items

    def get_timeline(self, obj):
        return {
            "generated_at": obj.created_at,
            "issued_at": obj.issued_at,
            "accepted_at": obj.accepted_at,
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
        choices=[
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

class RejectPurchaseOrderSerializer(serializers.Serializer):

    remarks = serializers.CharField(
        allow_blank=False,
        trim_whitespace=True
    )
