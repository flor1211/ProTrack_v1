
from decimal import Decimal
from datetime import timedelta
from django.utils import timezone
from django.db import transaction
from django.db.models import Count, F, Prefetch, Q
from django.utils.dateparse import parse_datetime
from rest_framework import serializers

from auditlogs.utils import create_audit_log
from users.models import User
from notifications.services import notify_user

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.response import Response

from procurement.models import (
    PurchaseRequest,
    PurchaseRequestItem,
    ProcurementActivity,
)

from suppliers.models import SupplierProfile

from .models import (
    RFQ,
    RFQItem,
    RFQItemAllocation,
    RFQPurchaseRequest,
    RFQSupplier,
    Quotation,
    QuotationItem,
    QuotationEvaluation,
)

from .serializers import (
    RFQSerializer,
    RFQListSerializer,

    AvailablePurchaseRequestSerializer,
    ConsolidationSelectionSerializer,
    CreateConsolidatedRFQSerializer,

    RFQItemSerializer,
    ConsolidatedRFQItemSerializer,
    RFQQuotationSerializer,
    InviteSuppliersSerializer,
    RFQSupplierStatusSerializer,
    SupplierRFQSerializer,
    SubmitQuotationSerializer,
    
    EvaluationRFQListSerializer,
    EvaluationRFQDetailsSerializer,
    RFQComparisonSerializer,
    RecommendSupplierSerializer,

    ProcurementHeadRecommendationSerializer,
    
    ApproveRecommendationSerializer,
    AwardedRFQSerializer,

    QuotationDetailsSerializer,

)

from .permissions import (
    IsProcurementHead,
    IsProcurementStaff,
    IsSupplier,
    IsBACMember,
    CanManageRFQ
)

from .consolidation_service import (
    get_allocated_quantities,
    get_eligible_pr_records,
    get_item_budget_for_source,
    get_item_match_key_for_source,
    group_available_items,
    is_consolidated_rfq,
    validate_consolidated_rfq_for_publication,
    validate_consolidated_award,
    lock_consolidated_rfq_sources,
    normalize_method,
    serialize_pr_record,
)


def is_small_value_procurement(method):
    """Return True for both canonical and display-form SVP method values."""
    normalized = "_".join(str(method or "").strip().upper().replace("-", " ").split())
    return normalized == "SMALL_VALUE_PROCUREMENT"

def is_direct_contracting(method):
    """Return True for canonical and display-form Direct Contracting values."""
    normalized = "_".join(str(method or "").strip().upper().replace("-", " ").split())
    return normalized == "DIRECT_CONTRACTING"

def is_competitive_bidding(method):
    """Return True for canonical and display-form Competitive Bidding values."""
    normalized = "_".join(str(method or "").strip().upper().replace("-", " ").split())
    return normalized == "COMPETITIVE_BIDDING"

def is_limited_source_bidding(method):
    """Return True for canonical and display-form Limited Source Bidding values."""
    normalized = "_".join(str(method or "").strip().upper().replace("-", " ").split())
    return normalized == "LIMITED_SOURCE_BIDDING"

def is_competitive_dialogue(method):
    """Return True for canonical and display-form Competitive Dialogue values."""
    normalized = "_".join(str(method or "").strip().upper().replace("-", " ").split())
    return normalized == "COMPETITIVE_DIALOGUE"


def is_rfq_based_method(method):
    """Return True for methods using the shared supplier invitation flow."""
    return (
        is_small_value_procurement(method)
        or is_direct_contracting(method)
        or is_competitive_bidding(method)
    )

def get_rfq_eligible_purchase_requests(tenant):
    """Return approved PRs whose BAC-in-progress activity uses the RFQ flow."""
    activities = (
        ProcurementActivity.objects
        .filter(
            tenant=tenant,
            purchase_request__tenant=tenant,
            purchase_request__status="APPROVED",
            status="BAC_IN_PROGRESS",
            requires_bac=True,
        )
        .select_related("purchase_request")
    )

    eligible_pr_ids = [
        activity.purchase_request_id
        for activity in activities
        if is_rfq_based_method(activity.procurement_method)
    ]

    return (
        PurchaseRequest.objects
        .filter(
            id__in=eligible_pr_ids,
            tenant=tenant,
            status="APPROVED",
        )
        .filter(rfq__isnull=True)
        .select_related("department")
        .prefetch_related("items")
    )


@api_view(["GET"])
@permission_classes([IsProcurementHead])
def rfq_preview(request, pr_id):

    try:
        pr = get_rfq_eligible_purchase_requests(request.user.tenant).get(id=pr_id)

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": (
                    "Purchase Request not found or not eligible for RFQ creation. "
                    "It must be approved, have BAC processing in progress, and use "
                    "Small Value Procurement, Direct Contracting, Competitive Bidding, Limited Source Bidding, or Competitive Dialogue"
                )
            }, status=404,
        )

    if RFQ.objects.filter(purchase_request=pr).exists():
        return Response(
            {
                "success": False,
                "message": "RFQ already exists for this Purchase Request."
            }, status=400,
        )

    sequence = (
        RFQ.objects.filter(
            tenant=request.user.tenant
        ).count() + 1
    )

    return Response({
        "success": True,
        "data": {
            "purchase_request": pr.id,
            "rfq_number": f"RFQ-{timezone.now().year}-{sequence:05d}",
            "title": pr.purpose,
            "description": pr.purpose,
            "suggested_closing_date": (timezone.now() + timedelta(days=7)).date(),
            "pr_number": pr.pr_number,
            "department_name": pr.department.name,
            "purpose": pr.purpose,
            "total_amount": pr.total_amount,
            "item_count": pr.items.count(),
        }
    })

@api_view(['POST'])
@permission_classes([IsProcurementStaff])
def create_rfq(request, pr_id):

    closing_date = request.data.get("closing_date")

    if not closing_date:
        return Response(
            {
                "success": False,
                "message": "Closing date is required"
            }, status = 400
        )

    closing_date = parse_datetime(closing_date)


    if closing_date is None:
        return Response(
            {
                "success": False,
                "message": "Invalid closing date."
            }, status=400
        )

    if timezone.is_naive(closing_date):
        closing_date = timezone.make_aware(closing_date)

    if closing_date <= timezone.now():
        return Response(
            {
                "success": False,
                "message": "Closing date must be in the future."
            }, status=400
        )

    try:
        activity = (
            ProcurementActivity.objects
            .select_related(
                "purchase_request",
            )
            .get(
                purchase_request_id=pr_id,
                tenant=request.user.tenant,
            )
        )

    except ProcurementActivity.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Procurement Activity not found for this Purchase Request."
            }, status=404
        )

    is_svp = is_small_value_procurement(
        activity.procurement_method
    )

    is_direct = is_direct_contracting(
        activity.procurement_method
    )

    is_bidding = is_competitive_bidding(activity.procurement_method)
    is_limited_bidding = is_limited_source_bidding(activity.procurement_method)
    is_competitive_dialogue_method = is_competitive_dialogue(activity.procurement_method)

    if not (is_svp or is_direct or is_bidding or is_limited_bidding or is_competitive_dialogue_method):
        return Response(
            {
                "success": False,
                "message": (
                    "RFQ creation is currently available only "
                    "for Small Value Procurement, Direct Contracting, Competitive Bidding, Limited Source Bidding, or Competitive Dialogue."
                ),
                "procurement_method": activity.procurement_method,
            },
            status=400,
        )
    
    pr = activity.purchase_request  

    if pr.status != "APPROVED":
        return Response(
            {
                "success": False,
                "message": "Only an approved Purchase Request can proceed to RFQ"
            }, status = 400
        )

    if not activity.requires_bac:
        return Response(
            {
                "success": False,
                "message": "This procurement activity does not require BAC processing."
            }, status=400
        )

    if activity.status != "BAC_IN_PROGRESS":
        return Response(
            {
                "success": False,
                "message": "The procurement activity must be in BAC processing before an RFQ can be created."
            }, status=400
        )

    if RFQ.objects.filter(purchase_request = pr).exists():
        return Response(
            {
                "success": False,
                "message": "An RFQ already exists for this Purchase Request"
            }, status = 400
        )

    with transaction.atomic():

        pr = PurchaseRequest.objects.select_for_update().get(
            id=pr.id,
            tenant=request.user.tenant,
        )
        activity = ProcurementActivity.objects.select_for_update().get(
            id=activity.id,
            tenant=request.user.tenant,
        )
        source_items = list(
            PurchaseRequestItem.objects.filter(purchase_request=pr)
            .select_for_update(of=("self",))
            .select_related("standardized_item")
            .order_by("id")
        )

        if pr.status != "APPROVED" or activity.status != "BAC_IN_PROGRESS" or not activity.requires_bac:
            return Response(
                {
                    "success": False,
                    "message": "The PR and Procurement Activity are no longer eligible for RFQ creation.",
                }, status=400
            )
        if not (
            is_small_value_procurement(activity.procurement_method)
            or is_direct_contracting(activity.procurement_method)
            or is_competitive_bidding(activity.procurement_method)
            or is_limited_source_bidding(activity.procurement_method)
            or is_competitive_dialogue(activity.procurement_method)
        ):
            return Response(
                {
                    "success": False,
                    "message": "The Procurement Activity no longer uses a supported RFQ-based method.",
                }, status=400
            )

        if RFQ.objects.filter(purchase_request=pr).exists():
            return Response(
                {
                    "success": False,
                    "message": "An RFQ already exists for this Purchase Request.",
                }, status=400
            )

        if RFQPurchaseRequest.objects.filter(purchase_request=pr).exists() or RFQItemAllocation.objects.filter(
            pr_item__purchase_request=pr
        ).exists():
            return Response(
                {
                    "success": False,
                    "message": "This PR already has item quantities allocated to an RFQ and cannot be processed as a full-PR RFQ.",
                }, status=400
            )

        sequence = RFQ.objects.filter(tenant = request.user.tenant).count() + 1

        rfq = RFQ.objects.create(
            tenant=request.user.tenant,
            purchase_request=pr,
            rfq_number=f"RFQ-{timezone.now().year}-"f"{sequence:05d}",
            title=f"RFQ - {pr.pr_number}",
            description=pr.purpose,
            closing_date=closing_date,
            status="DRAFT",
            created_by=request.user,
        )

        RFQPurchaseRequest.objects.create(
            rfq=rfq,
            purchase_request=pr,
        )
        for source_item in source_items:
            rfq_item = RFQItem.objects.create(
                rfq=rfq,
                item_name=source_item.item_name,
                specification=source_item.specification,
                unit=source_item.unit,
                quantity=Decimal(source_item.quantity),
                standardized_item_id=source_item.standardized_item_id,
            )
            RFQItemAllocation.objects.create(
                rfq_item=rfq_item,
                pr_item=source_item,
                quantity=Decimal(source_item.quantity),
            )

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="RFQ",
            action="CREATED",
            record_id=rfq.id,
            description=f"RFQ {rfq.rfq_number} created for {pr.pr_number}.",
        )

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PROCUREMENT_ACTIVITY",
            action="STARTED",
            record_id=activity.id,
            description= f"RFQ procurement workflow started for {pr.pr_number}.",
        )

    serializer = RFQSerializer(rfq)

    return Response({
        "success": True,
        "message": "RFQ draft created successfully.",
        "data": {
            "rfq": serializer.data,
            "procurement_activity": {
                "id": str(activity.id),
                "status": activity.status,
                "procurement_method": activity.procurement_method,
            },
        },
    })

@api_view(["GET"])
@permission_classes([IsProcurementHead])
def available_prs(request):

    purchase_requests = (
        get_rfq_eligible_purchase_requests(request.user.tenant)
        .order_by("-created_at")
    )

    serializer = AvailablePurchaseRequestSerializer(
        purchase_requests,
        many=True
    )

    return Response({
        "success": True,
        "count": purchase_requests.count(),
        "data": serializer.data,
    })


def _consolidated_rfq_workflow_block(rfq):
    if not is_consolidated_rfq(rfq):
        return None
    return Response(
        {
            "success": False,
            "message": (
                "This consolidated RFQ requires the updated supplier and "
                "quotation workflow. It cannot use the current single-PR workflow."
            ),
        },
        status=400,
    )


def _selected_consolidation_records(tenant, purchase_request_ids):
    records, errors = get_eligible_pr_records(tenant, purchase_request_ids)
    if errors or len(records) != len(purchase_request_ids):
        return None, errors or [{"reason": "One or more selected PRs are not eligible."}]
    return records, []


def _consolidation_compatibility_data(records):
    return {
        "compatible": True,
        "purchase_requests": [
            {
                "id": str(record["pr"].id),
                "pr_number": record["pr"].pr_number,
                "department": record["pr"].department.name,
                "app_id": str(record["pr"].app_id),
                "fiscal_year": record["pr"].app.fiscal_year,
                "procurement_method": record["activity"].procurement_method,
            }
            for record in records
        ],
    }


@api_view(["GET"])
@permission_classes([IsProcurementStaff])
def consolidation_eligible_prs(request):
    records, _errors = get_eligible_pr_records(request.user.tenant)
    data = [serialize_pr_record(record) for record in records]
    return Response({"success": True, "count": len(data), "data": data})


@api_view(["POST"])
@permission_classes([IsProcurementStaff])
def validate_consolidation(request):
    serializer = ConsolidationSelectionSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    records, errors = _selected_consolidation_records(
        request.user.tenant,
        serializer.validated_data["purchase_request_ids"],
    )
    if errors:
        return Response(
            {"success": False, "message": "Selected PRs cannot be consolidated.", "errors": errors},
            status=400,
        )
    return Response({"success": True, "data": _consolidation_compatibility_data(records)})


@api_view(["POST"])
@permission_classes([IsProcurementStaff])
def preview_consolidation(request):
    serializer = ConsolidationSelectionSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    records, errors = _selected_consolidation_records(
        request.user.tenant,
        serializer.validated_data["purchase_request_ids"],
    )
    if errors:
        return Response(
            {"success": False, "message": "Selected PRs cannot be consolidated.", "errors": errors},
            status=400,
        )

    return Response({
        "success": True,
        "data": {
            **_consolidation_compatibility_data(records),
            "items": group_available_items(records),
        },
    })


@api_view(["POST"])
@permission_classes([IsProcurementStaff])
def create_consolidated_rfq(request):
    serializer = CreateConsolidatedRFQSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    tenant = request.user.tenant

    closing_date = data["closing_date"]
    if timezone.is_naive(closing_date):
        closing_date = timezone.make_aware(closing_date)
    if closing_date <= timezone.now():
        raise serializers.ValidationError({"closing_date": "Closing date must be in the future."})

    purchase_request_ids = data["purchase_request_ids"]
    submitted_lines = data["items"]
    all_pr_item_ids = [
        allocation["pr_item_id"]
        for line in submitted_lines
        for allocation in line["allocations"]
    ]

    with transaction.atomic():
        # Lock PRs and item rows in stable order. Concurrent creators using
        # this endpoint serialize on the same source item rows.
        locked_prs = list(
            PurchaseRequest.objects.select_for_update()
            .filter(tenant=tenant, id__in=purchase_request_ids)
            .order_by("id")
        )
        if len(locked_prs) != len(purchase_request_ids):
            raise serializers.ValidationError(
                {"purchase_request_ids": "One or more PRs were not found in this tenant."}
            )

        list(
            ProcurementActivity.objects.select_for_update()
            .filter(
                tenant=tenant,
                purchase_request_id__in=purchase_request_ids,
            )
            .order_by("id")
        )

        locked_items = list(
            PurchaseRequestItem.objects.select_for_update()
            .filter(
                purchase_request__tenant=tenant,
                purchase_request_id__in=purchase_request_ids,
                id__in=all_pr_item_ids,
            )
            .select_for_update(of=("self",))
            .select_related(
                "purchase_request__department",
                "purchase_request__app",
                "standardized_item",
                "ppmp_item__product",
                "ppmp_item__ppmp__department_budget__fiscal_year",
                "ppmp_item__ppmp__department_budget__department",
                "ppmp_item__ppmp",
            )
            .order_by("id")
        )
        if len(locked_items) != len(set(all_pr_item_ids)):
            raise serializers.ValidationError(
                {"items": "A source PR item is invalid, duplicated, or outside the selected PRs."}
            )

        records, errors = _selected_consolidation_records(tenant, purchase_request_ids)
        if errors:
            raise serializers.ValidationError({"errors": errors})

        source_items = {
            item["pr_item_id"]: item
            for record in records
            for item in record["items"]
        }
        source_models = {str(item.id): item for item in locked_items}

        # Re-read aggregate allocations after acquiring source item locks.
        allocated_quantities = get_allocated_quantities(
            [item.id for item in locked_items]
        )
        requested_source_ids = set()
        contributing_pr_ids = set()
        prepared_lines = []

        for line_number, submitted_line in enumerate(submitted_lines, start=1):
            prepared_allocations = []
            match_keys = []
            line_quantity = Decimal("0.00")

            for allocation in submitted_line["allocations"]:
                source_id = str(allocation["pr_item_id"])
                if source_id in requested_source_ids:
                    raise serializers.ValidationError({
                        "items": f"Source PR item {source_id} is allocated more than once."
                    })
                requested_source_ids.add(source_id)

                source = source_items.get(source_id)
                pr_item = source_models.get(source_id)
                if source is None or pr_item is None:
                    raise serializers.ValidationError({
                        "items": f"Source PR item {source_id} is not available in the selected PRs."
                    })
                if source["budget_issue"]:
                    raise serializers.ValidationError({
                        "items": f"{source['pr_number']} item {source_id}: {source['budget_issue']}"
                    })

                already_allocated = Decimal(
                    allocated_quantities.get(pr_item.id) or Decimal("0.00")
                )
                remaining = Decimal(pr_item.quantity) - already_allocated
                quantity = allocation["quantity"]
                if quantity <= 0:
                    raise serializers.ValidationError({"items": "Allocation quantities must be positive."})
                if quantity > remaining:
                    raise serializers.ValidationError({
                        "items": (
                            f"Allocation for {source['pr_number']} item {source_id} exceeds its "
                            f"remaining quantity of {remaining}."
                        )
                    })

                match_keys.append(get_item_match_key_for_source(pr_item))
                prepared_allocations.append((pr_item, quantity))
                line_quantity += quantity
                contributing_pr_ids.add(pr_item.purchase_request_id)

            if len(prepared_allocations) > 1:
                if None in match_keys or len(set(match_keys)) != 1:
                    raise serializers.ValidationError({
                        "items": f"Allocations in RFQ line {line_number} do not identify the same item, specification, and unit."
                    })

            prepared_lines.append((prepared_allocations, line_quantity))

        if contributing_pr_ids != set(purchase_request_ids):
            raise serializers.ValidationError({
                "items": "Every selected PR must contribute at least one source item allocation."
            })

        sequence = RFQ.objects.filter(tenant=tenant).count() + 1
        pr_numbers = [record["pr"].pr_number for record in records]
        default_title = f"Consolidated RFQ - {', '.join(pr_numbers)}"[:255]
        default_description = "Consolidated requirement from: " + ", ".join(pr_numbers)
        rfq = RFQ.objects.create(
            tenant=tenant,
            purchase_request=None,
            rfq_number=f"RFQ-{timezone.now().year}-{sequence:05d}",
            title=(data.get("title") or default_title),
            description=data.get("description") or default_description,
            closing_date=closing_date,
            status="DRAFT",
            created_by=request.user,
        )

        for record in records:
            RFQPurchaseRequest.objects.create(
                rfq=rfq,
                purchase_request=record["pr"],
            )

        created_items = []
        for prepared_allocations, line_quantity in prepared_lines:
            representative = prepared_allocations[0][0]
            rfq_item = RFQItem.objects.create(
                rfq=rfq,
                item_name=representative.item_name,
                specification=representative.specification,
                unit=representative.unit,
                quantity=line_quantity,
                standardized_item_id=representative.standardized_item_id,
            )
            allocation_payload = []
            for pr_item, quantity in prepared_allocations:
                RFQItemAllocation.objects.create(
                    rfq_item=rfq_item,
                    pr_item=pr_item,
                    quantity=quantity,
                )
                allocation_payload.append({
                    "pr_item_id": str(pr_item.id),
                    "pr_number": pr_item.purchase_request.pr_number,
                    "department": pr_item.purchase_request.department.name,
                    "quantity": quantity,
                })
            created_items.append({
                "id": str(rfq_item.id),
                "item_name": rfq_item.item_name,
                "specification": rfq_item.specification or "",
                "unit": rfq_item.unit,
                "quantity": line_quantity,
                "allocations": allocation_payload,
            })

        create_audit_log(
            tenant=tenant,
            user=request.user,
            module="RFQ",
            action="CONSOLIDATED_DRAFT_CREATED",
            record_id=rfq.id,
            description=(
                f"RFQ {rfq.rfq_number} draft created from PRs "
                f"{', '.join(pr_numbers)}."
            ),
        )
        for record in records:
            pr = record["pr"]
            activity = record["activity"]
            create_audit_log(
                tenant=tenant,
                user=request.user,
                module="PURCHASE_REQUEST",
                action="LINKED_TO_CONSOLIDATED_RFQ",
                record_id=pr.id,
                description=f"{pr.pr_number} linked to consolidated RFQ {rfq.rfq_number}.",
            )
            create_audit_log(
                tenant=tenant,
                user=request.user,
                module="PROCUREMENT_ACTIVITY",
                action="LINKED_TO_CONSOLIDATED_RFQ",
                record_id=activity.id,
                description=f"Procurement Activity for {pr.pr_number} linked to RFQ {rfq.rfq_number}.",
            )

    return Response({
        "success": True,
        "message": "Consolidated RFQ draft created successfully.",
        "data": {
            "rfq": RFQSerializer(rfq).data,
            "purchase_requests": [
                {
                    "id": str(record["pr"].id),
                    "pr_number": record["pr"].pr_number,
                    "department": record["pr"].department.name,
                    "procurement_activity_id": str(record["activity"].id),
                }
                for record in records
            ],
            "items": created_items,
            "downstream_workflow_ready": False,
        },
    }, status=201)

@api_view(['PATCH'])
@permission_classes([IsBACMember])
def publish_rfq(request, rfq_id):
    
    try:
        rfq = (
            RFQ.objects
            .select_related( "purchase_request")
            .get(
                id=rfq_id,
                tenant=request.user.tenant,
                status="DRAFT",
            )
        )

    except RFQ.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Draft RFQ not found or has already been published'
            }, status = 404
        )

    pr = rfq.purchase_request
    if is_consolidated_rfq(rfq):
        errors = validate_consolidated_rfq_for_publication(rfq, request.user.tenant)
        if errors:
            return Response({"success": False, "message": "Consolidated RFQ failed publication validation.", "errors": errors}, status=400)
        first_pr = rfq.purchase_request_links.select_related("purchase_request").order_by("purchase_request_id").first().purchase_request
        activity = ProcurementActivity.objects.get(purchase_request=first_pr, tenant=request.user.tenant)
    else:
        try:
            activity = ProcurementActivity.objects.get(purchase_request=pr, tenant=request.user.tenant)
        except ProcurementActivity.DoesNotExist:
            return Response({"success": False, "message": "No procurement activity is associated with this Purchase Request"}, status=400)
        if pr.status != "APPROVED":
            return Response({"success": False, "message": "The Purchase Request must be approved before the RFQ can be published."}, status=400)
        if not activity.requires_bac:
            return Response({"success": False, "message": "BAC processing is not required for this procurement activity"}, status=400)
        if activity.status != "BAC_IN_PROGRESS":
            return Response({"success": False, "message": "The procurement activity must be in BAC processing before the RFQ can be published"}, status=400)

    is_svp = is_small_value_procurement(
        activity.procurement_method
    )

    is_direct = is_direct_contracting(
        activity.procurement_method
    )

    is_bidding = is_competitive_bidding(activity.procurement_method)
    is_limited_bidding = is_limited_source_bidding(activity.procurement_method)
    is_competitive_dialogue_method = is_competitive_dialogue(activity.procurement_method)

    if not (is_svp or is_direct or is_bidding or is_limited_bidding or is_competitive_dialogue_method):
        return Response(
            {
                "success": False,
                "message": "This supplier invitation flow is available for Small Value Procurement, Direct Contracting, Competitive Bidding, Limited Source Bidding, or Competitive Dialogue.",
                "procurement_method": activity.procurement_method,
            }, status=400
        )

    if rfq.closing_date <= timezone.now():
        return Response(
            {
                "success": False,
                "message": "The RFQ closing date must be in the future."
            }, status=400
        )

    supplier_count = RFQSupplier.objects.filter(
        rfq=rfq
    ).count()

    if is_direct and supplier_count != 1:
        return Response(
            {
                "success": False,
                "message": (
                    "Direct Contracting requires exactly one selected supplier "
                    "before the RFQ can be published."
                ),
                "supplier_count": supplier_count,
                "procurement_method": activity.procurement_method,
            }, status=400
        )

    if (is_svp or is_bidding or is_limited_bidding) and supplier_count == 0:
        return Response(
            {
                "success": False,
                "message": (
                    "At least one supplier must be invited "
                    "before the RFQ can be published."
                ),
                "supplier_count": supplier_count,
                "procurement_method": activity.procurement_method,
            }, status=400
        )

    with transaction.atomic():
        if is_consolidated_rfq(rfq):
            list(
                PurchaseRequestItem.objects.select_for_update()
                .filter(rfq_allocations__rfq_item__rfq=rfq)
                .distinct()
                .order_by("id")
            )
            errors = validate_consolidated_rfq_for_publication(rfq, request.user.tenant)
            if errors:
                return Response({"success": False, "message": "Consolidated RFQ failed publication validation.", "errors": errors}, status=400)
        
        rfq.status = 'PUBLISHED'
        rfq.published_at = timezone.now()
        rfq.save(
            update_fields=[
                'status',
                'published_at',
                'updated_at',
            ]
        )

        create_audit_log(
            tenant = request.user.tenant,
            user = request.user,
            module = 'RFQ',
            action = 'PUBLISHED',
            record_id = rfq.id,
            description = f"RFQ {rfq.rfq_number} published by BAC" + (f" for {pr.pr_number}." if pr else ".")
        )

    
    procurement_staff = User.objects.filter(
        tenant=request.user.tenant,
        role="PROCUREMENT_STAFF",
        is_active=True,
    )

    for staff in procurement_staff:
        notify_user(
            user=staff,
            title="RFQ Published",
            message=f"RFQ {rfq.rfq_number} has been published by the BAC.",
            notification_type="RFQ_PUBLISHED",
            reference_id=rfq.id,
        )

    return Response(
        {
            "success": True,
            "message": "RFQ published successfully.",
            "data": {
                "rfq_id": str(rfq.id),
                "rfq_number": rfq.rfq_number,
                "status": rfq.status,
                "published_at": rfq.published_at,
                "published_by": (
                    f"{request.user.first_name} "
                    f"{request.user.last_name}"
                ).strip(),
            },
        }
    )

# Action by BAC
@api_view(["PATCH"])
@permission_classes([IsBACMember])
def close_rfq(request, rfq_id):

    try:
        rfq = RFQ.objects.get(
            id=rfq_id,
            tenant=request.user.tenant,
            status="PUBLISHED"
        )

    except RFQ.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Published RFQ not found."
            }, status=404
        )

    # if timezone.now() < rfq.closing_date:
    #     return Response(
    #         {
    #             "success": False,
    #             "message": "The RFQ cannot be closed before its closing date."
    #         }, status=400
    #     )

    rfq.status = "CLOSED"
    rfq.save(update_fields=["status"])

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="RFQ",
        action="CLOSED",
        record_id=rfq.id,
        description=f"RFQ {rfq.rfq_number} closed by BAC after the quotation deadline"
    )

    bac_members = User.objects.filter(
        tenant = request.user.tenant,
        role = "BAC_MEMBER",
        is_active = True,
    )

    for user in bac_members:
        notify_user(
            user=user,
            title="RFQ Ready for Evaluation",
            message=(
                f"RFQ {rfq.rfq_number} has been closed"
                f" and is ready for quotation evaluation"
            ),
            notification_type="RFQ_CLOSED",
            reference_id=rfq.id,
        )

    return Response({
        "success": True,
        "message": "RFQ closed successfully."
    })



@api_view(['GET'])
@permission_classes([CanManageRFQ])
def list_rfqs(request):

    rfqs = (
        RFQ.objects
        .filter(tenant=request.user.tenant)
        .select_related(
            "purchase_request",
            "purchase_request__department",
            "purchase_request__app",
            "purchase_request__procurement_activity",
            "awarded_supplier",
        )
        .prefetch_related(
            Prefetch(
                "purchase_request_links",
                queryset=RFQPurchaseRequest.objects
                .filter(
                    purchase_request__tenant_id=request.user.tenant_id,
                    purchase_request__department__tenant_id=request.user.tenant_id,
                )
                .select_related(
                    "purchase_request__department",
                    "purchase_request__app",
                    "purchase_request__procurement_activity",
                )
                .order_by("purchase_request_id"),
            )
        )
        .annotate(
            invited_suppliers_total=Count("suppliers", distinct=True),
            quotation_total=Count("quotations", distinct=True),
            source_pr_count=Count(
                "purchase_request_links__purchase_request",
                filter=Q(
                    purchase_request_links__purchase_request__tenant_id=F("tenant_id"),
                    purchase_request_links__purchase_request__department__tenant_id=F("tenant_id"),
                ),
                distinct=True,
            ),
        )
        .order_by("-created_at")
    )

    serializer = RFQListSerializer(rfqs, many=True)
    data = serializer.data

    return Response({
        "success": True,
        "count": len(data),
        "data": data,
    })

@api_view(['GET'])
@permission_classes([CanManageRFQ])
def rfq_details_procurement(request, rfq_id):

    try:
        rfq = (
            RFQ.objects
            .select_related(
                "purchase_request",
                "purchase_request__department",
                "purchase_request__department__tenant",
                "purchase_request__app",
                "purchase_request__procurement_activity",
                "created_by",
            )
            .prefetch_related(
                "purchase_request__items",
                Prefetch(
                    "items",
                    queryset=RFQItem.objects.prefetch_related(
                        Prefetch(
                            "allocations",
                            queryset=RFQItemAllocation.objects.select_related(
                                "pr_item__purchase_request__department",
                                "pr_item__ppmp_item__ppmp",
                            ).order_by("pr_item_id", "id"),
                        )
                    ),
                ),
                Prefetch(
                    "purchase_request_links",
                    queryset=RFQPurchaseRequest.objects.select_related(
                        "purchase_request__department",
                        "purchase_request__department__tenant",
                        "purchase_request__app",
                        "purchase_request__app__tenant",
                        "purchase_request__procurement_activity",
                    ).order_by("purchase_request_id"),
                ),
            )
            .get(
                id=rfq_id,
                tenant=request.user.tenant
            )
        )
    
    except RFQ.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "RFQ not found"
            }, status = 404
        )

    source_links = list(rfq.purchase_request_links.all())
    linked_prs = [
        link.purchase_request for link in source_links
        if link.purchase_request.tenant_id == request.user.tenant_id
        and link.purchase_request.department.tenant_id == request.user.tenant_id
    ]
    if not linked_prs and rfq.purchase_request_id:
        anchor_pr = rfq.purchase_request
        if anchor_pr.tenant_id == request.user.tenant_id and anchor_pr.department.tenant_id == request.user.tenant_id:
            linked_prs = [anchor_pr]

    consolidated = rfq.purchase_request_id is None or len(source_links) > 1
    if consolidated:
        activity = next((
            getattr(pr, "procurement_activity", None)
            for pr in linked_prs
            if getattr(pr, "procurement_activity", None)
            and pr.procurement_activity.tenant_id == request.user.tenant_id
        ), None)
        items = ConsolidatedRFQItemSerializer(
            rfq.items.all(), many=True, context={"tenant_id": request.user.tenant_id}
        ).data
    else:
        anchor_pr = linked_prs[0] if linked_prs else None
        activity = getattr(anchor_pr, "procurement_activity", None) if anchor_pr else None
        if activity and activity.tenant_id != request.user.tenant_id:
            activity = None
        items = RFQItemSerializer(anchor_pr.items.all(), many=True).data if anchor_pr else []

    participant_payloads = []
    for pr in linked_prs:
        app = pr.app if pr.app_id and pr.app.tenant_id == request.user.tenant_id else None
        participant_payloads.append({
            "id": str(pr.id),
            "pr_number": pr.pr_number,
            "department_id": str(pr.department_id),
            "department": pr.department.name,
            "purpose": pr.purpose,
            "total_amount": pr.total_amount,
            "app": ({
                "id": str(app.id),
                "fiscal_year": app.fiscal_year,
                "status": app.status,
            } if app else None),
            "fiscal_year": app.fiscal_year if app else None,
        })

    app_ids = {participant["app"]["id"] for participant in participant_payloads if participant["app"]}
    fiscal_years = {participant["fiscal_year"] for participant in participant_payloads if participant["fiscal_year"] is not None}
    all_planning_context_present = (
        len(participant_payloads) > 0
        and all(participant["app"] is not None for participant in participant_payloads)
    )
    every_source_link_is_internal = not source_links or len(source_links) == len(linked_prs)
    shared_planning_context = bool(
        all_planning_context_present
        and len(app_ids) == 1
        and len(fiscal_years) == 1
        and every_source_link_is_internal
    )
    shared_app = participant_payloads[0]["app"] if shared_planning_context else None
    shared_fiscal_year = participant_payloads[0]["fiscal_year"] if shared_planning_context else None

    # Materialize each related collection once. The quotation lookup is then
    # reused by RFQSupplierStatusSerializer instead of querying per supplier.
    suppliers_qs = list(
        rfq.suppliers.select_related("supplier").all()
    )
    quotations_qs = list(
        rfq.quotations
        .select_related("supplier")
        .prefetch_related("items__pr_item", "items__rfq_item")
    )
    quotation_ids_by_supplier = {
        quotation.supplier_id: quotation.id
        for quotation in quotations_qs
    }

    suppliers = RFQSupplierStatusSerializer(
        suppliers_qs,
        many=True,
        context={"quotation_ids_by_supplier": quotation_ids_by_supplier},
    ).data

    quotations = RFQQuotationSerializer(
        quotations_qs,
        many=True
    ).data

    invited_suppliers = len(suppliers_qs)
    responded_suppliers = sum(
        1 for supplier_invitation in suppliers_qs
        if supplier_invitation.status == "RESPONDED"
    )
    quotation_count = len(quotations_qs)

    return Response({

        "success": True,
        "data": {
            "id": str(rfq.id),
            "rfq_number": rfq.rfq_number,
            "title": rfq.title,
            "description": rfq.description,
            "status": rfq.status,
            "rfq_type": "CONSOLIDATED" if consolidated else "LEGACY",
            "is_consolidated": consolidated,
            "procurement_method": (
                activity.procurement_method
                if activity else None
            ),
            "closing_date": rfq.closing_date,
            "published_at": rfq.published_at,
            "created_at": rfq.created_at,
            "purchase_request": ({
                "id": str(rfq.purchase_request.id),
                "pr_number": rfq.purchase_request.pr_number,
                "department": rfq.purchase_request.department.name,
                "purpose": rfq.purchase_request.purpose,
                "total_amount": rfq.purchase_request.total_amount,
                "app": next((p["app"] for p in participant_payloads if p["id"] == str(rfq.purchase_request.id)), None),
                "fiscal_year": next((p["fiscal_year"] for p in participant_payloads if p["id"] == str(rfq.purchase_request.id)), None),
            } if rfq.purchase_request_id
                and rfq.purchase_request.tenant_id == request.user.tenant_id
                and rfq.purchase_request.department.tenant_id == request.user.tenant_id else None),
            "purchase_requests": participant_payloads,
            "planning_context": {
                "is_shared": bool(shared_planning_context),
                "app": shared_app,
                "fiscal_year": shared_fiscal_year,
            },
            "summary": {
                "invited_suppliers": invited_suppliers,
                "responded_suppliers": responded_suppliers,
                "quotation_count": quotation_count
            },
            "items": items,
            "suppliers": suppliers,
            "quotations": quotations
        }
    })

@api_view(["GET"])
@permission_classes([CanManageRFQ])
def verified_suppliers(request, rfq_id):

    try:
        rfq = RFQ.objects.get(
            id=rfq_id,
            tenant=request.user.tenant,
            status="DRAFT",
        )

    except RFQ.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Draft RFQ not found."
            }, status=404
        )

    if timezone.now() >= rfq.closing_date:
        return Response(
            {
                "success": False,
                "message": "The RFQ submission period has ended.",
            }, status=400,
        )

    invited_supplier_ids = RFQSupplier.objects.filter(
        rfq=rfq
    ).values_list("supplier_id", flat=True)

    suppliers = SupplierProfile.objects.filter(
        tenant=request.user.tenant,
        verification_status="VERIFIED",
    ).exclude(
        id__in=invited_supplier_ids
    ).select_related("user"
    ).order_by("company_name")

    data = []

    for supplier in suppliers:
        data.append({
            "id": str(supplier.id),
            "company_name": supplier.company_name,
            "contact_person": supplier.contact_person,
            "email": supplier.email,
        })

    return Response({
        "success": True,
        "count": len(data),
        "data": data,
    })

# Direct Acquisition
@api_view(["GET"])
@permission_classes([CanManageRFQ])
def direct_acquisition_suppliers(request):
    suppliers = SupplierProfile.objects.filter(
        tenant=request.user.tenant,
        verification_status="VERIFIED",
    ).select_related("user").order_by("company_name")

    data = [
        {
            "id": str(supplier.id),
            "company_name": supplier.company_name,
            "contact_person": supplier.contact_person,
            "email": supplier.email,
        }
        for supplier in suppliers
    ]

    return Response({
        "success": True,
        "count": len(data),
        "data": data,
    })

@api_view(['POST'])
@permission_classes([IsProcurementStaff])
def invite_suppliers(request, rfq_id):

    serializer = InviteSuppliersSerializer(data = request.data)

    serializer.is_valid(raise_exception=True)

    try:
        rfq = RFQ.objects.select_related(
            "purchase_request"
        ).get(
            id=rfq_id,
            tenant=request.user.tenant,
            status="DRAFT"
        )

    except RFQ.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Draft RFQ not found'
            }, status = 404
        )

    if timezone.now() >= rfq.closing_date:
        return Response(
            {
                "success": False,
                "message": "The RFQ submission period has ended.",
            }, status=400,
        )

    if is_consolidated_rfq(rfq):
        eligibility_errors = validate_consolidated_rfq_for_publication(rfq, request.user.tenant)
        if eligibility_errors:
            return Response({"success": False, "message": "Consolidated RFQ is no longer eligible for invitations.", "errors": eligibility_errors}, status=400)
        linked_prs = [link.purchase_request for link in rfq.purchase_request_links.select_related("purchase_request").all()]
        activities = list(ProcurementActivity.objects.filter(
            tenant=request.user.tenant,
            purchase_request_id__in=[pr.id for pr in linked_prs],
        ).order_by("purchase_request_id"))
        if len(activities) != len(linked_prs):
            return Response({"success": False, "message": "Procurement activity not found for every participating Purchase Request."}, status=404)
        activity = activities[0]
    else:
        try:
            activity = ProcurementActivity.objects.get(purchase_request=rfq.purchase_request, tenant=request.user.tenant)
        except ProcurementActivity.DoesNotExist:
            return Response({"success": False, "message": "Procurement activity not found."}, status=404)
        if rfq.purchase_request.status != "APPROVED":
            return Response({"success": False, "message": "The Purchase Request must be approved."}, status=400)
        if not activity.requires_bac:
            return Response({"success": False, "message": "BAC processing is not required for this RFQ."}, status=400)

    is_svp = is_small_value_procurement(
        activity.procurement_method
    )

    is_direct = is_direct_contracting(
        activity.procurement_method
    )

    is_bidding = is_competitive_bidding(activity.procurement_method)
    is_limited_bidding = is_limited_source_bidding(activity.procurement_method)
    is_competitive_dialogue_method = is_competitive_dialogue(activity.procurement_method)

    if not (is_svp or is_direct or is_bidding or is_limited_bidding or is_competitive_dialogue_method):
        return Response(
            {
                "success": False,
                "message": "Supplier invitation is currently available for Small Value Procurement, Direct Contracting, Competitive Bidding, Limited Source Bidding, or Competitive Dialogue.",
            }, status=400,
        )
    
    if activity.status != "BAC_IN_PROGRESS":
        return Response(
            {
                "success": False,
                "message": "The procurement activity is not currently being processed by BAC."
            }, status=400
        )

    supplier_ids = serializer.validated_data["supplier_ids"]

    # Direct Contracting allows only ONE supplier.
    if is_direct:
        existing_supplier_count = RFQSupplier.objects.filter(
            rfq=rfq
        ).count()

        if existing_supplier_count > 0:
            return Response(
                {
                    "success": False,
                    "message": "A supplier has already been selected for this Direct Contracting request.",
                }, status=400,
            )

        if len(supplier_ids) != 1:
            return Response(
                {
                    "success": False,
                    "message": "Direct Contracting requires exactly one supplier.",
                }, status=400,
            )

    suppliers = SupplierProfile.objects.filter(
        id__in=supplier_ids,
        tenant=request.user.tenant,
        verification_status="VERIFIED"
    ).select_related("user")

    found_supplier_ids = {
        supplier.id for supplier in suppliers
    }

    invalid_supplier_ids = [
        supplier_id
        for supplier_id in supplier_ids
        if supplier_id not in found_supplier_ids
    ]

    if invalid_supplier_ids:
        return Response(
            {
                "success": False,
                "message": "One or more selected suppliers are not verified or do not belong to this tenant.",
                "invalid_supplier_ids": invalid_supplier_ids,
            }, status=400,
        )

    invited = []
    already_invited = []

    for supplier in suppliers:

        rfq_supplier, created = (
            RFQSupplier.objects.get_or_create(
                rfq=rfq,
                supplier=supplier
            )
        )

        if created:
            invited.append(
                {
                    "id": str(supplier.id),
                    "name": supplier.company_name
                }
            )

            create_audit_log(
                tenant=request.user.tenant,
                user=request.user,
                module="RFQ",
                action="SUPPLIER_INVITED",
                record_id=rfq.id,
                description=f"Supplier '{supplier.company_name}' was invited to RFQ {rfq.rfq_number}."
            )

            notify_user(
                user=supplier.user,
                title="New RFQ Invitation",
                message=(
                    f"You have been invited to submit a quotation for "
                    f" RFQ {rfq.rfq_number}."
                ),
                notification_type="RFQ_INVITATION",
                reference_id=rfq.id,
            )

        else:
            already_invited.append({
                "id": str(supplier.id),
                "name": supplier.company_name,
                "status": rfq_supplier.status,
            })

    return Response({
        "success": True,
        "message": "Supplier invitation process completed.",
        "data": {
            "rfq_id": str(rfq.id),
            "rfq_number": rfq.rfq_number,
            "invited_count": len(invited),
            "already_invited_count": len(already_invited),
            "invited_suppliers": invited,
            "already_invited": already_invited,
        }
    })


@api_view(['GET'])
@permission_classes([CanManageRFQ])
def rfq_suppliers(request, rfq_id):
    try:

        rfq = RFQ.objects.get(
            id=rfq_id,
            tenant=request.user.tenant
        )

    except RFQ.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "RFQ not found."
            },
            status=404
        ) 

    suppliers = list(
        RFQSupplier.objects
        .filter(rfq=rfq)
        .select_related("supplier")
        .order_by("supplier__company_name")
    )
    quotation_ids_by_supplier = dict(
        Quotation.objects
        .filter(rfq=rfq)
        .values_list("supplier_id", "id")
    )

    serializer = RFQSupplierStatusSerializer(
        suppliers,
        many=True,
        context={"quotation_ids_by_supplier": quotation_ids_by_supplier},
    )
    data = serializer.data

    return Response({
        "success": True,
        "count": len(data),
        "data": data,
    })



@api_view(['GET'])
@permission_classes([IsSupplier])
def my_rfqs(request):

    try:
        profile = SupplierProfile.objects.get(user=request.user, tenant=request.user.tenant)

    except SupplierProfile.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Supplier profile not found'
            }, status = 404
        )
    
    invitations = (
        RFQSupplier.objects
        .filter(
            supplier=profile,
            rfq__tenant=request.user.tenant,
        )
        .select_related("rfq")
        .order_by("-invited_at")
    )

    serializer = SupplierRFQSerializer(invitations, many=True)
    data = serializer.data

    return Response({
        "success": True,
        "count": len(data),
        "data": data,
    })
    
@api_view(['GET'])
@permission_classes([IsSupplier])
def rfq_details(request, rfq_id):

    try:
        profile = SupplierProfile.objects.get(user=request.user, tenant=request.user.tenant)

    except SupplierProfile.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': "Supplier profile not found"
            }, status = 404
        )
    
    try:
        invitation = (
            RFQSupplier.objects
            .select_related(
                "rfq",
                "rfq__purchase_request",
            )
            .get(
                rfq_id=rfq_id,
                rfq__tenant=request.user.tenant,
                supplier=profile,
            )
        )

    except RFQSupplier.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'RFQ not found'
            }, status = 404 
        )

    if invitation.status == 'INVITED':
        invitation.status = 'VIEWED'
        invitation.viewed_at = timezone.now()
        invitation.save(update_fields=["status", "viewed_at"])

    rfq = invitation.rfq

    has_submitted = Quotation.objects.filter(
        rfq = rfq,
        supplier = profile
    ).exists()

    can_submit = (
        rfq.status == "PUBLISHED"
        and
        timezone.now() <= rfq.closing_date
        and
        not has_submitted
    )
    
    if is_consolidated_rfq(rfq):
        items = [
            {
                "id": str(item.id),
                "requested_item": item.item_name,
                "requested_specification": item.specification or "",
                "quantity": item.quantity,
                "unit": item.unit,
            }
            for item in rfq.items.all()
        ]
    else:
        items = [
            {
                "id": str(item.id),
                "requested_item": item.item_name,
                "requested_specification": item.specification,
                "quantity": item.quantity,
                "unit": item.unit,
                "estimated_unit_cost": item.unit_cost,
            }
            for item in rfq.purchase_request.items.all()
        ]

    return Response({
        'success': True,
        'data': {
            'id': str(rfq.id),
            'rfq_number': rfq.rfq_number,
            'title': rfq.title,
            'description': rfq.description,
            'closing_date': rfq.closing_date,
            'status': rfq.status,
            'supplier_status': invitation.status,
            'has_submitted': has_submitted,
            "can_submit": can_submit,
            'items': items
        }
    })

@api_view(["POST"])
@permission_classes([IsSupplier])
def decline_rfq(request, rfq_id):

    try:
        profile = SupplierProfile.objects.get(user=request.user, tenant=request.user.tenant)

    except SupplierProfile.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Supplier profile not found.",
            }, status=404,
        )

    try:
        invitation = (
            RFQSupplier.objects
            .select_related("rfq")
            .get(
                rfq_id=rfq_id,
                rfq__tenant=request.user.tenant,
                supplier=profile,
            )
        )

    except RFQSupplier.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "RFQ invitation not found.",
            }, status=404,
        )

    if invitation.status == "DECLINED":
        return Response(
            {
                "success": False,
                "message": "You have already declined this RFQ.",
            }, status=400,
        )

    if invitation.status == "RESPONDED":
        return Response(
            {
                "success": False,
                "message": "You cannot decline an RFQ after submitting a quotation.",
            }, status=400,
        )

    if invitation.status not in ["INVITED", "VIEWED"]:
        return Response(
            {
                "success": False,
                "message": "This RFQ invitation cannot be declined.",
            }, status=400,
        )

    if invitation.rfq.status != "PUBLISHED":
        return Response(
            {
                "success": False,
                "message": "This RFQ is no longer accepting responses.",
            }, status=400,
        )

    invitation.status = "DECLINED"
    invitation.declined_at = timezone.now()

    invitation.save(
        update_fields=[
            "status",
            "declined_at",
        ]
    )

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="RFQ",
        action="SUPPLIER_DECLINED",
        record_id=invitation.rfq.id,
        description=(
            f"Supplier '{profile.company_name}' "
            f"declined RFQ {invitation.rfq.rfq_number}."
        ),
    )

    procurement_staff = User.objects.filter(
        tenant=request.user.tenant,
        role="PROCUREMENT_STAFF",
        is_active=True,
    )

    for user in procurement_staff:
        notify_user(
            user=user,
            title="RFQ Invitation Declined",
            message=(
                f"{profile.company_name} declined "
                f"RFQ {invitation.rfq.rfq_number}."
            ),
            notification_type="RFQ_DECLINED",
            reference_id=invitation.rfq.id,
        )

    return Response({
        "success": True,
        "message": "RFQ invitation declined successfully.",
        "data": {
            "rfq_id": str(invitation.rfq.id),
            "rfq_number": invitation.rfq.rfq_number,
            "status": invitation.status,
            "declined_at": invitation.declined_at,
        },
    })


@api_view(['POST'])
@permission_classes([IsSupplier])
def submit_quotation(request, rfq_id):

    serializer = SubmitQuotationSerializer(data = request.data)

    serializer.is_valid(raise_exception=True)

    try:
        profile = SupplierProfile.objects.get(user=request.user, tenant=request.user.tenant)
   
    except SupplierProfile.DoesNotExist:
        return Response(
        {
            'success': False,
            'message': "Supplier profile not found"
        }, status = 404
    )
    

    try:
        invitation = RFQSupplier.objects.select_related(
            "rfq",
            "rfq__purchase_request",
        ).get(
            rfq_id = rfq_id,
            rfq__tenant = request.user.tenant,
            supplier = profile
        )

    except RFQSupplier.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'You are not invited to this RFQ'
            }, status = 403
        )

    # Invitation validation
    if invitation.status not in ["INVITED", "VIEWED"]:
        if invitation.status == "DECLINED":
            message = "You declined this RFQ and can no longer submit a quotation."
        elif invitation.status == "RESPONDED":
            message = "A quotation has already been submitted for this RFQ."
        else:
            message = "This RFQ invitation is no longer available."
        return Response(
            {
                "success": False,
                "message": message,
            }, status=400,
        )

    rfq = invitation.rfq

    if rfq.status != "PUBLISHED":
        return Response(
            {
                "success": False,
                "message": "RFQ is not accepting quotations"
            }, status = 400
        )
    
    if timezone.now() > rfq.closing_date:
        return Response(
            {
                "success": False,
                "message": "RFQ has already closed"
            }, status = 400
        )

    # Prevent duplicate quotation
    if Quotation.objects.filter(
        rfq = rfq,
        supplier = profile
    ).exists():
        
        return Response(
            {
                "success": False,
                "message": "Quotation already submitted for this RFQ"
            }, status = 400
        )
    
    consolidated = is_consolidated_rfq(rfq)
    lines = serializer.validated_data["items"]
    source_key = "rfq_item_id" if consolidated else "pr_item_id"
    forbidden_key = "pr_item_id" if consolidated else "rfq_item_id"
    if any(line.get(forbidden_key) for line in lines):
        return Response({"success": False, "message": "Quotation lines must reference the correct RFQ item type."}, status=400)
    submitted_ids = [str(line[source_key]) for line in lines if line.get(source_key)]
    required_items = list(rfq.items.all()) if consolidated else list(rfq.purchase_request.items.all())
    required_ids = {str(item.id) for item in required_items}

    if len(submitted_ids) != len(lines) or len(submitted_ids) != len(set(submitted_ids)) or set(submitted_ids) != required_ids:
        return Response(
            {
                "success": False,
                "message": "The quotation must include every RFQ item exactly once" if consolidated else "The quotation must include all Purchase Request items exactly once"
            }, status = 400
        )

    valid_items = {
        str(item.id): item
        for item in required_items
    }
    
    with transaction.atomic():

        current_year = timezone.now().year

        sequence = (
            Quotation.objects
            .filter(
                rfq__tenant=request.user.tenant,
                submitted_at__year=current_year,
            )
            .count() + 1
        )

        quotation_number = f"Q-{current_year}-{sequence:05d}"

        quotation = Quotation.objects.create(
            rfq_id = rfq_id,
            quotation_number = quotation_number,
            supplier = profile,
            total_amount = Decimal("0.00"),
            remarks = serializer.validated_data.get('remarks', ""),
            file_url = serializer.validated_data['file_url'],
            status = "SUBMITTED"
        )

        total_amount = Decimal('0.00')

        for item_data in serializer.validated_data['items']:

            source_id = str(item_data[source_key])
            requested_item = valid_items[source_id]

            quotation_item = QuotationItem.objects.create(
                quotation=quotation,
                pr_item=None if consolidated else requested_item,
                rfq_item=requested_item if consolidated else None,

                # Supplier's actual offered product
                item_name=item_data["item_name"],
                specifications=item_data["specifications"],

                # Keep these based on the original PR
                unit=requested_item.unit,
                quantity=requested_item.quantity,

                # Supplier's quoted price
                unit_price=item_data["unit_price"]
            )

            total_amount += quotation_item.line_total

        quotation.total_amount = total_amount
        quotation.save(
            update_fields=[
                "total_amount"
            ]
        )

        invitation.status = "RESPONDED"
        invitation.responded_at = timezone.now()
        invitation.save(
            update_fields=[
                "status",
                "responded_at"
            ]
        )

        create_audit_log(
            tenant = request.user.tenant,
            user = request.user,
            module = 'QUOTATION',
            action = 'SUBMITTED',
            record_id = quotation.id,
            description = f'Quotation submitted for RFQ {quotation.rfq.rfq_number}'
        )

    # Notify BAC
    bac_members = User.objects.filter(
        tenant=request.user.tenant,
        role="BAC_MEMBER",
        is_active=True,
    )

    for user in bac_members:
        notify_user(
            user=user,
            title="Quotation Submitted",
            message=f"{profile.company_name} submitted a quotation for RFQ {rfq.rfq_number}",
            notification_type="QUOTATION_SUBMITTED",
            reference_id=quotation.id,
        )

    # Notify Procurement Staff
    procurement_staff = User.objects.filter(
        tenant=request.user.tenant,
        role="PROCUREMENT_STAFF",
        is_active=True,
    )

    for user in procurement_staff:
        notify_user(
            user=user,
            title="Quotation Submitted",
            message=f"{profile.company_name} submitted a quotation for RFQ {rfq.rfq_number}",
            notification_type="QUOTATION_SUBMITTED",
            reference_id=quotation.id,
        )

    return Response({
        "success": True,
        "message": "Quotation submitted successfully.",
        "data": {
            "quotation_id": str(quotation.id),
            "quotation_number": quotation.quotation_number,
            "rfq_id": str(rfq.id),
            "rfq_number": rfq.rfq_number,
            "supplier": profile.company_name,
            "total_amount": quotation.total_amount,
            "status": quotation.status,
            "submitted_at": quotation.submitted_at,
        },
    })

@api_view(['GET'])
@permission_classes([IsSupplier])
def my_quotations(request):

    try:
        profile = SupplierProfile.objects.get(user=request.user)

    except SupplierProfile.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Supplier profile not found'
            }
        )
    
    quotations = (
        Quotation.objects.filter(supplier = profile)
        .select_related('rfq')
        .order_by('-submitted_at')
    )

    data = []

    for quotation in quotations:
        data.append({
            'id': str(quotation.id),
            'quotation_number': quotation.quotation_number,
            'rfq_id': str(quotation.rfq.id),
            'rfq_number': quotation.rfq.rfq_number,
            'title': quotation.rfq.title,
            'total_amount': quotation.total_amount,
            'status': quotation.status,
            'submitted_at': quotation.submitted_at
        })

    return Response({
        'success': True,
        'count': len(data),
        'data': data
    })

@api_view(['GET'])
@permission_classes([IsSupplier])
def supplier_quotation_details(request, quotation_id):

    try:

        profile = SupplierProfile.objects.get(user=request.user)

        quotation = (
            Quotation.objects
            .select_related(
                "rfq",
                "rfq__purchase_request",
            )
            .prefetch_related("items__pr_item",)
            .get(
                id=quotation_id,
                supplier=profile,
                rfq__tenant=request.user.tenant,
            )
        )

    except Quotation.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Quotation not found'
            }, status = 404
        )
    
    items = []

    for item in quotation.items.all():
        items.append({
            'id': str(item.id),
            'item_name': item.item_name,
            'specifications': item.specifications,
            'quantity': item.quantity,
            'unit': item.unit,
            'price': item.unit_price,
            'line_total': item.line_total
        })

    return Response({

        'success': True,
        'data': {
            'id': str(quotation.id),
            'rfq': {
                'id': str(quotation.rfq.id),
                'rfq_number': quotation.rfq.rfq_number,
                'title': quotation.rfq.title
            },
            'total_amount': quotation.total_amount,
            'remarks': quotation.remarks,
            'file_url': quotation.file_url,
            'status': quotation.status,
            'submitted_at': quotation.submitted_at,
            'items': items
        }

    })


@api_view(['GET'])
@permission_classes([IsProcurementHead])
def rfq_quotations(request, rfq_id):

    try:
        rfq = RFQ.objects.get(
            id=rfq_id,
            tenant=request.user.tenant,
        )

    except RFQ.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "RFQ not found.",
            }, status=404,
        )

    quotations = (
        Quotation.objects
        .filter(rfq_id = rfq_id)
        .select_related('supplier')
        .order_by('total_amount')
    )

    data = []

    for quotation in quotations:
        data.append({
            "quotation_id": str(quotation.id),
            "quotation_number": quotation.quotation_number,
            "supplier_id": str(quotation.supplier.id),
            "company_name": quotation.supplier.company_name,
            "contact_person": quotation.supplier.contact_person,
            "email": quotation.supplier.email,
            "total_amount": quotation.total_amount,
            "status": quotation.status,
            "submitted_at": quotation.submitted_at,
        })

    return Response({
        "success": True,
        "count": len(data),
        "rfq": {
            "id": str(rfq.id),
            "rfq_number": rfq.rfq_number,
            "status": rfq.status,
        },
        "data": data,
    })

@api_view(['GET'])
@permission_classes([CanManageRFQ])
def quotation_details_procurement(request, quotation_id):

    try:
        quotation = (
            Quotation.objects
            .select_related(
                "supplier",
                "rfq"
            )
            .get(
                id=quotation_id,
                rfq__tenant=request.user.tenant
            )
        )

    except Quotation.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Quotation not found"
            }, status = 404
        )

    items = []

    for item in quotation.items.all():

        items.append({
            "id": str(item.id),
            "item_name": item.item_name,
            "specifications": item.specifications,
            "quantity": item.quantity,
            "unit": item.unit,
            "unit_price": item.unit_price,
            "line_total": item.line_total
        })

    return Response({
        "success": True,
        "data": {
            "quotation_id": str(quotation.id),
            "quotation_number": quotation.quotation_number,
            "rfq": {
                "id": str(quotation.rfq.id),
                "rfq_number": quotation.rfq.rfq_number,
                "title": quotation.rfq.title
            },
            "supplier": {
                "id": str(quotation.supplier.id),
                "company_name": quotation.supplier.company_name,
                "contact_person": quotation.supplier.contact_person,
                "email": quotation.supplier.email,
                "phone_number": quotation.supplier.phone_number,
                "mobile_number": quotation.supplier.mobile_number,
                "address": quotation.supplier.address,
                "verification_status": quotation.supplier.verification_status
            },
            "remarks": quotation.remarks,
            "file_url": quotation.file_url,
            "total_amount": quotation.total_amount,
            "status": quotation.status,
            "submitted_at": quotation.submitted_at,
            "items": items
        }
    })



@api_view(["GET"])
@permission_classes([IsBACMember])
def evaluation_rfq_list(request):

    rfqs = (
        RFQ.objects
        .filter(tenant=request.user.tenant)
        .select_related(
            "purchase_request",
            "purchase_request__department",
            "evaluation",
            "evaluation__recommended_quotation",
            "evaluation__recommended_quotation__supplier",
            "evaluation__recommended_by",
        )
        .annotate(
            quotation_total=Count("quotations", distinct=True),
            source_pr_count=Count("purchase_request_links__purchase_request", distinct=True),
        )
        .order_by("-closing_date")
    )

    serializer = EvaluationRFQListSerializer(rfqs, many=True)
    data = serializer.data

    return Response({
        "success": True,
        "count": len(data),
        "data": data,
    })

@api_view(["GET"])
@permission_classes([IsBACMember])
def evaluation_rfq_details(request, rfq_id):

    try:
        rfq = (
            RFQ.objects
            .select_related(
                "purchase_request",
                "purchase_request__department",
                "purchase_request__procurement_activity",
                "evaluation",
                "evaluation__recommended_quotation",
                "evaluation__recommended_quotation__supplier",
                "evaluation__recommended_by",
                "evaluation__approved_by",
                "awarded_quotation",
                "awarded_quotation__supplier",
                "purchase_order",
            )
            .prefetch_related(
                "purchase_request__items",
                "purchase_request_links__purchase_request__department",
                "quotations__supplier",
                "quotations__items__pr_item",
                "quotations__items__rfq_item",
                Prefetch(
                    "items",
                    queryset=RFQItem.objects.prefetch_related(
                        Prefetch(
                            "allocations",
                            queryset=RFQItemAllocation.objects.select_related(
                                "pr_item__purchase_request__department",
                                "pr_item__ppmp_item__ppmp",
                            ).order_by("pr_item_id", "id"),
                        )
                    ),
                ),
                "suppliers",
            )
            .get(
                id=rfq_id,
                tenant=request.user.tenant,
            )
        )

    except RFQ.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "RFQ not found."
            }, status=404
        )

    serializer = EvaluationRFQDetailsSerializer(rfq)

    return Response({
        "success": True,
        "data": serializer.data
    })

@api_view(["GET"])
@permission_classes([CanManageRFQ])
def quotation_details(request, quotation_id):

    try:
        quotation = (
            Quotation.objects
            .select_related(
                "supplier",
                "rfq",
                "rfq__purchase_request",
            )
            .prefetch_related(
                "items__pr_item",
            )
            .get(
                id=quotation_id,
                rfq__tenant=request.user.tenant,
            )
        )

    except Quotation.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Quotation not found for BAC evaluation"
            }, status=404
        )

    serializer = QuotationDetailsSerializer(quotation)

    return Response({
        "success": True,
        "data": serializer.data
    })

@api_view(["GET"])
@permission_classes([IsBACMember])
def rfq_comparison(request, rfq_id):

    try:
        rfq = (
            RFQ.objects
            .filter(
                id=rfq_id,
                tenant=request.user.tenant,
            )
            # .select_related(
            #     "purchase_request",
            #     "purchase_request__department",
            # )
            .prefetch_related(
                # "purchase_request__items",
                "quotations__supplier",
                "quotations__items__pr_item",
            )
            .get(
                # id=rfq_id,
                # tenant=request.user.tenant,
            )
        )

    except RFQ.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Closed RFQ not found."
            }, status=404
        )

    serializer = RFQComparisonSerializer(rfq)

    return Response({
        "success": True,
        "data": serializer.data
    })

@api_view(["POST"])
@permission_classes([IsBACMember])
def recommend_supplier(request, rfq_id):

    serializer = RecommendSupplierSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    try:
        rfq = RFQ.objects.get(
            id=rfq_id,
            tenant=request.user.tenant,
            status="CLOSED"
        )

    except RFQ.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Closed RFQ not found."
            }, status=404
        )

    # CHECK AVAILABLE QUOTATIONS
    quotations = Quotation.objects.filter(rfq=rfq)
    if not quotations.exists():
        return Response(
            {
                "success": False,
                "message": "No supplier quotations were submitted for this RFQ."
            }, status=400
        )

    # GET SELECTED QUOTATION
    try:
        quotation = quotations.select_related(
            "supplier"
        ).get(
            id=serializer.validated_data["quotation_id"]
        )

    except Quotation.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Selected quotation was not found for this RFQ"
            }, status=404
        )

    # QUOTATION MUST BE EVALUABLE
    if quotation.status not in [
        "SUBMITTED",
        "UNDER_EVALUATION",
    ]:
        return Response(
            {
                "success": False,
                "message": "The selected quotation is not available for recommendation"
            }, status=400
        )

    # Completeness is measured against supplier-facing RFQ lines.
    if is_consolidated_rfq(rfq):
        required_ids = set(rfq.items.values_list("id", flat=True))
        quoted_ids = list(quotation.items.filter(rfq_item__isnull=False).values_list("rfq_item_id", flat=True))
        complete = len(quoted_ids) == len(required_ids) and set(quoted_ids) == required_ids
    else:
        required_ids = set(rfq.purchase_request.items.values_list("id", flat=True))
        quoted_ids = list(quotation.items.filter(pr_item__isnull=False).values_list("pr_item_id", flat=True))
        complete = len(quoted_ids) == len(required_ids) and set(quoted_ids) == required_ids

    if not complete:
        return Response(
            {
                "success": False,
                "message": "The selected quotation is incomplete. Every RFQ item must be quoted exactly once."
            }, status=400
        )

    # CHECK EXISTING EVALUATION
    evaluation = getattr(rfq, "evaluation", None)
    if evaluation and evaluation.status == "APPROVED":
        return Response(
            {
                "success": False,
                "message": "This RFQ has already been approved and awarded."
            }, status=400
        )


    with transaction.atomic():
        
        # Mark all quotations as under evaluation
        Quotation.objects.filter(
            rfq=rfq,
            status="SUBMITTED"
        ).update(
            status="UNDER_EVALUATION",
            evaluated_at=timezone.now(),
            evaluated_by=request.user,
        )

        evaluation, created = (
            QuotationEvaluation.objects.get_or_create(
                rfq=rfq,
                defaults={"tenant": request.user.tenant}
            )
        )

        evaluation.recommended_quotation = quotation
        evaluation.recommendation_remarks = serializer.validated_data.get(
            "recommendation_remarks",
            ""
        )

        evaluation.status = "RECOMMENDED"
        evaluation.recommended_by = request.user
        evaluation.recommended_at = timezone.now()
        evaluation.save()

        # SELECTED QUOTATION
        quotation.status = "RECOMMENDED"
        quotation.evaluated_at = timezone.now()
        quotation.evaluated_by = request.user
        quotation.save(
            update_fields=[
                "status",
                "evaluated_at",
                "evaluated_by",
            ]
        )

        # All other quotations are not recommended
        Quotation.objects.filter(
            rfq=rfq
        ).exclude(
            id=quotation.id
        ).update(
            status="NOT_RECOMMENDED",
            evaluated_at=timezone.now(),
            evaluated_by=request.user,
        )

        # RFQ waits for Procurement Head approval
        rfq.status = "RECOMMENDED"
        rfq.save(update_fields=["status"])

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="BAC EVALUATION",
            action="RECOMMENDED",
            record_id=evaluation.id,
            description=f"{quotation.supplier.company_name} recommended for RFQ {rfq.rfq_number}"
        )

    # NOTIFY PROCUREMENT HEAD
    procurement_heads = User.objects.filter(
        tenant=request.user.tenant,
        role="PROCUREMENT_HEAD",
        is_active=True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="Supplier Recommendation Ready",
            message=(
                f"The BAC recommended "
                f"{quotation.supplier.company_name} "
                f"for RFQ {rfq.rfq_number}. "
                "The recommendation is ready for approval."
            ),
            notification_type="QUOTATION_RECOMMENDED",
            reference_id=quotation.id,
        )

    return Response(
        {
            "success": True,
            "message": "Supplier successfully recommended.",
            "rfq_id": str(rfq.id),
            "quotation_id": str(quotation.id),
            "supplier": quotation.supplier.company_name,
            "status": "RECOMMENDED",
        }
    )


# Procurement

@api_view(["GET"])
@permission_classes([IsProcurementHead])
def procurement_head_recommendations(request):

    rfqs = (
        RFQ.objects.filter(
            tenant = request.user.tenant,
            status="RECOMMENDED",
            evaluation__status="RECOMMENDED",
        )
        .annotate(source_pr_count=Count("purchase_request_links__purchase_request", distinct=True))
        .filter(purchase_request__isnull=False, source_pr_count__lte=1)
        .select_related(
            "purchase_request",
            "purchase_request__department",
            "evaluation",
            "evaluation__recommended_quotation",
            "evaluation__recommended_quotation__supplier",
        )
        .order_by("-updated_at")
    )

    serializer = ProcurementHeadRecommendationSerializer(
        rfqs,
        many=True
    )

    return Response({
        "success": True,
        "count": rfqs.count(),
        "data": serializer.data,
    })


@api_view(["GET"])
@permission_classes([IsProcurementHead])
def procurement_head_recommendation_details(request, rfq_id):

    try:

        rfq = (
            RFQ.objects
            .select_related(
                "purchase_request",
                "purchase_request__department",
                "evaluation",
                "evaluation__recommended_quotation",
                "evaluation__recommended_quotation__supplier",
            )
            .prefetch_related(
                "purchase_request__items",
                "quotations__supplier",
                "quotations__items",
                "suppliers",
            )
            .get(
                id=rfq_id,
                tenant=request.user.tenant,
                status="RECOMMENDED",
                evaluation__status="RECOMMENDED",
            )
        )

    except RFQ.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Recommendation not found."
            }, status=404
        )

    workflow_block = _consolidated_rfq_workflow_block(rfq)
    if workflow_block:
        return workflow_block

    serializer = EvaluationRFQDetailsSerializer(rfq)

    return Response({
        "success": True,
        "data": serializer.data
    })


@api_view(["POST"])
@permission_classes([IsProcurementHead])
def approve_recommendation(request, rfq_id):

    serializer = ApproveRecommendationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    try:
        rfq = RFQ.objects.select_related(
            "evaluation",
            "evaluation__recommended_quotation",
            "evaluation__recommended_quotation__supplier",
        ).get(
            id=rfq_id,
            tenant=request.user.tenant,
            status="RECOMMENDED",
        )

    except RFQ.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Recommendation not found."
            }, status=404
        )

    if is_consolidated_rfq(rfq):
        return _approve_consolidated_recommendation(request, rfq_id, serializer)

    evaluation = getattr(rfq, "evaluation", None)

    if evaluation is None:
        return Response(
            {
                "success": False,
                "message": "Quotation evaluation not found."
            }, status=400
        )

    if evaluation.status != "RECOMMENDED":
        return Response(
            {
                "success": False,
                "message": "This quotation recommendation is not ready for approval."
            }, status=400
        )

    quotation = evaluation.recommended_quotation
    if quotation is None:
        return Response(
            {
                "success": False,
                "message": "No recommended quotation found."
            }, status=400
        )

    if quotation.rfq_id != rfq.id:
        return Response(
            {
                "success": False,
                "message": "The recommended quotation does not belong to this RFQ."
            }, status=400
        )

    if quotation.status != "RECOMMENDED":
        return Response(
            {
                "success": False,
                "message": "The selected quotation is not currently recommended."
            }, status=400
        )
    
    with transaction.atomic():

        # RFQ
        rfq.status = "AWARDED"
        rfq.awarded_supplier = quotation.supplier
        rfq.awarded_quotation = quotation
        rfq.awarded_amount = quotation.total_amount
        rfq.awarded_at = timezone.now()

        rfq.save(
            update_fields=[
                "status",
                "awarded_supplier",
                "awarded_quotation",
                "awarded_amount",
                "awarded_at",
            ]
        )

        # Evaluation
        evaluation.status = "APPROVED"
        evaluation.approved_by = request.user
        evaluation.approved_at = timezone.now()
        evaluation.approval_remarks = serializer.validated_data.get(
            "approval_remarks", ""
        )

        evaluation.save(
            update_fields=[
                "status",
                "approved_by",
                "approved_at",
                "approval_remarks",
            ]
        )

        # Quotation
        quotation.status = "AWARDED"
        quotation.save(
            update_fields=["status"]
        )

        # Procurement activity
        # The procurement activity follows the approved award so the
        # procurement lifecycle and PO stage remain synchronized.
        try:
            activity = ProcurementActivity.objects.get(
                tenant=request.user.tenant,
                purchase_request=rfq.purchase_request,
            )
        except ProcurementActivity.DoesNotExist:
            activity = None

        if activity is not None:
            activity.status = "AWARDED"
            activity.save(update_fields=["status"])

        # Audit: evaluation approved
        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="BAC EVALUATION",
            action="APPROVED",
            record_id=evaluation.id,
            description=(
                f"Procurement Head approved the BAC recommendation "
                f"of {quotation.supplier.company_name} "
                f"for RFQ {rfq.rfq_number}."
            ),
        )

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="QUOTATION",
            action="AWARDED",
            record_id=quotation.id,
            description=(
                f"Awarded quotation submitted by "
                f"{quotation.supplier.company_name} "
                f"for RFQ {quotation.rfq.rfq_number}."
            ),
        )

        notify_user(
            user=quotation.supplier.user,
            title="Quotation Awarded",
            message=(
                f"Congratulations! Your quotation for RFQ "
                f"{quotation.rfq.rfq_number} has been selected. "
                "A Purchase Order will be issued soon."
            ),
            notification_type="QUOTATION_AWARDED",
            reference_id=quotation.id,
        )

        # Remaining quotations
        other_quotations = (
            Quotation.objects
            .select_related("supplier__user")
            .filter(rfq=rfq)
            .exclude(id=quotation.id)
        )

        for other in other_quotations:

            other.status = "NOT_RECOMMENDED"
            other.evaluated_at = timezone.now()
            other.evaluated_by = request.user
            other.save(
                update_fields=[
                    "status",
                    "evaluated_at",
                    "evaluated_by",
                ]
            )

            create_audit_log(
                tenant=request.user.tenant,
                user=request.user,
                module="QUOTATION",
                action="NOT_RECOMMENDED",
                record_id=other.id,
                description=(
                    f"Quotation submitted by "
                    f"{other.supplier.company_name} "
                    f"was not selected for RFQ "
                    f"{rfq.rfq_number}."
                ),
            )

            notify_user(
                user=other.supplier.user,
                title="Quotation Not Selected",
                message=(
                    f"Thank you for participating. "
                    f"Your quotation for RFQ "
                    f"{rfq.rfq_number} "
                    "was not selected for award. "
                    "We appreciate your participation and look "
                    "forward to your participation in future procurement opportunities."

                ),
                notification_type="QUOTATION_NOT_SELECTED",
                reference_id=other.id,
            )

    return Response({
        "success": True,
        "message": "Recommendation approved successfully.",
        "rfq_id": str(rfq.id),
        "quotation_id": str(quotation.id),
        "supplier": quotation.supplier.company_name,
        "status": "AWARDED",
    })


def _approve_consolidated_recommendation(request, rfq_id, serializer):
    from purchaseorders.models import PurchaseOrder

    try:
        with transaction.atomic():
            rfq = RFQ.objects.select_for_update().get(
                id=rfq_id,
                tenant=request.user.tenant,
                status="RECOMMENDED",
            )
            if rfq.awarded_quotation_id or rfq.awarded_supplier_id or rfq.awarded_at:
                return Response({"success": False, "message": "This RFQ already has an award result."}, status=400)
            if PurchaseOrder.objects.filter(rfq=rfq).exists():
                return Response({"success": False, "message": "A Purchase Order already exists for this RFQ."}, status=400)

            evaluation = QuotationEvaluation.objects.select_for_update().filter(rfq=rfq).first()
            if evaluation is None or evaluation.status != "RECOMMENDED" or evaluation.recommended_quotation_id is None:
                return Response({"success": False, "message": "A valid quotation recommendation is required."}, status=400)
            quotation = Quotation.objects.select_for_update().select_related("supplier__user").get(
                id=evaluation.recommended_quotation_id,
                rfq=rfq,
            )
            if quotation.status != "RECOMMENDED":
                return Response({"success": False, "message": "The recommended quotation is no longer available."}, status=400)

            lock_consolidated_rfq_sources(rfq)
            RFQSupplier.objects.select_for_update().filter(
                rfq=rfq, supplier_id=quotation.supplier_id
            ).first()
            errors = validate_consolidated_award(rfq, request.user.tenant, quotation)
            if errors:
                return Response({
                    "success": False,
                    "message": "Consolidated RFQ award validation failed.",
                    "errors": errors,
                }, status=400)

            links = list(
                RFQPurchaseRequest.objects.filter(rfq=rfq)
                .select_related("purchase_request__department")
                .order_by("purchase_request_id")
            )
            activities = list(
                ProcurementActivity.objects.select_for_update()
                .filter(tenant=request.user.tenant, purchase_request_id__in=[link.purchase_request_id for link in links])
                .select_related("purchase_request")
                .order_by("purchase_request_id")
            )
            if len(activities) != len(links):
                return Response({"success": False, "message": "A participating Procurement Activity is missing."}, status=400)

            rfq.awarded_supplier = quotation.supplier
            rfq.awarded_quotation = quotation
            rfq.awarded_amount = quotation.total_amount
            rfq.awarded_at = timezone.now()
            rfq.status = "AWARDED"
            rfq.save(update_fields=["awarded_supplier", "awarded_quotation", "awarded_amount", "awarded_at", "status", "updated_at"])

            evaluation.status = "APPROVED"
            evaluation.approved_by = request.user
            evaluation.approved_at = timezone.now()
            evaluation.approval_remarks = serializer.validated_data.get("approval_remarks", "")
            evaluation.save(update_fields=["status", "approved_by", "approved_at", "approval_remarks"])

            quotation.status = "AWARDED"
            quotation.save(update_fields=["status"])
            for activity in activities:
                activity.status = "AWARDED"
                activity.save(update_fields=["status"])

            create_audit_log(
                tenant=request.user.tenant, user=request.user, module="RFQ", action="AWARDED",
                record_id=rfq.id,
                description=f"RFQ {rfq.rfq_number} awarded to {quotation.supplier.company_name} from quotation {quotation.quotation_number}.",
            )
            create_audit_log(
                tenant=request.user.tenant, user=request.user, module="BAC EVALUATION", action="APPROVED",
                record_id=evaluation.id,
                description=f"Procurement Head approved the consolidated RFQ {rfq.rfq_number} recommendation.",
            )
            create_audit_log(
                tenant=request.user.tenant, user=request.user, module="QUOTATION", action="AWARDED",
                record_id=quotation.id,
                description=f"Quotation {quotation.quotation_number} awarded for RFQ {rfq.rfq_number}.",
            )
            for link, activity in zip(links, activities):
                pr = link.purchase_request
                create_audit_log(
                    tenant=request.user.tenant, user=request.user,
                    module="PURCHASE_REQUEST", action="RFQ_AWARDED",
                    record_id=pr.id,
                    description=f"{pr.pr_number} ({pr.department.name}) awarded through RFQ {rfq.rfq_number}.",
                )
                create_audit_log(
                    tenant=request.user.tenant, user=request.user,
                    module="PROCUREMENT_ACTIVITY", action="RFQ_AWARDED",
                    record_id=activity.id,
                    description=f"Procurement Activity for {pr.pr_number} moved to AWARDED through RFQ {rfq.rfq_number}.",
                )
            notify_user(
                user=quotation.supplier.user,
                title="Quotation Awarded",
                message=f"Your quotation for RFQ {rfq.rfq_number} has been selected. A Purchase Order will be issued soon.",
                notification_type="QUOTATION_AWARDED",
                reference_id=quotation.id,
            )
            other_quotations = Quotation.objects.select_related("supplier__user").filter(rfq=rfq).exclude(id=quotation.id)
            for other in other_quotations:
                other.status = "NOT_RECOMMENDED"
                other.evaluated_at = timezone.now()
                other.evaluated_by = request.user
                other.save(update_fields=["status", "evaluated_at", "evaluated_by"])
                create_audit_log(
                    tenant=request.user.tenant, user=request.user, module="QUOTATION", action="NOT_RECOMMENDED",
                    record_id=other.id,
                    description=f"Quotation from {other.supplier.company_name} was not selected for RFQ {rfq.rfq_number}.",
                )
                notify_user(
                    user=other.supplier.user,
                    title="Quotation Not Selected",
                    message=f"Your quotation for RFQ {rfq.rfq_number} was not selected for award.",
                    notification_type="QUOTATION_NOT_SELECTED",
                    reference_id=other.id,
                )
    except RFQ.DoesNotExist:
        return Response({"success": False, "message": "Recommendation not found."}, status=404)

    return Response({
        "success": True,
        "message": "Recommendation approved successfully.",
        "rfq_id": str(rfq.id),
        "quotation_id": str(quotation.id),
        "supplier": quotation.supplier.company_name,
        "status": "AWARDED",
    })

@api_view(["GET"])
@permission_classes([IsProcurementHead])
def awarded_rfqs(request):

    rfqs = (
        RFQ.objects
        .filter(
            tenant=request.user.tenant,
            status="AWARDED",
        )
        .annotate(source_pr_count=Count("purchase_request_links__purchase_request", distinct=True))
        .filter(purchase_request__isnull=False, source_pr_count__lte=1)
        .select_related(
            "purchase_request",
            "purchase_request__department",
            "awarded_supplier",
        )
        .order_by("-awarded_at")
    )

    serializer = AwardedRFQSerializer(
        rfqs,
        many=True
    )

    return Response({
        "success": True,
        "data": serializer.data,
    })

@api_view(["GET"])
@permission_classes([IsProcurementHead])
def awarded_rfq_details(request, rfq_id):

    try:

        rfq = (
            RFQ.objects
            .select_related(
                "purchase_request",
                "purchase_request__department",
                "evaluation",
                "evaluation__approved_by",
                "awarded_supplier",
                "awarded_quotation",
                "purchase_order",
            )
            .prefetch_related(
                "purchase_request__items",
                "quotations",
                "suppliers",
            )
            .get(
                id=rfq_id,
                tenant=request.user.tenant,
                status="AWARDED",
            )
        )

    except RFQ.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Awarded RFQ not found."
            },
            status=404
        )

    workflow_block = _consolidated_rfq_workflow_block(rfq)
    if workflow_block:
        return workflow_block

    serializer = EvaluationRFQDetailsSerializer(rfq)

    return Response({
        "success": True,
        "data": serializer.data,
    })


