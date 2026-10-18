import re

from django.utils import timezone
from django.db import transaction

from decimal import Decimal, InvalidOperation

from auditlogs.utils import create_audit_log

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.permissions import IsAuthenticated

from rest_framework.response import Response

from notifications.services import notify_user

from users.models import User
from rfq.models import RFQ

from suppliers.models import SupplierProfile
from procurement.models import ProcurementActivity

from .models import PurchaseOrder, PurchaseOrderDocument

from .serializers import (
    PurchaseOrderSerializer,
    RejectPurchaseOrderSerializer,
    PurchaseOrderListSerializer,
    PurchaseOrderDetailsSerializer,
    PurchaseOrderDocumentSerializer,
    UploadPODocumentSerializer
)

from .permissions import (
    IsProcurementStaff,
    IsProcurementHead,
    IsProcurementOfficer,
    IsSupplier,
    IsDepartmentHead
)

from .budget_service import (
    commit_purchase_order_budget,
    release_purchase_order_budget
)

@api_view(['POST'])
@permission_classes([IsProcurementHead])
def generate_po(request, rfq_id):

    try:
       rfq = (
            RFQ.objects
            .select_related(
                "awarded_supplier",
                "awarded_quotation",
                "evaluation",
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
                'success': False,
                'message': 'Awarded RFQ not found'
            }, status = 404
        )

    # Validate award

    if rfq.awarded_supplier is None:
        return Response(
            {
                "success": False,
                "message": "The RFQ has no awarded supplier"
            }, status = 400
        )

    if rfq.awarded_quotation is None:
        return Response(
            {
                "success": False,
                "message": "The RFQ has no awarded quotation"
            }, status = 400
        )

    evaluation = getattr(rfq, "evaluation", None)

    if evaluation is None:
        return Response(
            {
                "success": False,
                "message": "Quotation evaluation not found"
            }, status = 400
        )

    if evaluation.status != "APPROVED":
        return Response(
            {
                "success": False,
                "message": "The quotation evaluation must be approved before generating the Purchase Order"
            }, status = 400
        )

    # Actual Quotation status
    if rfq.awarded_quotation.status != "AWARDED":
        return Response(
            {
                "success": False,
                "message": "The awarded quotation is not in AWARDED status",
            },
            status=400,
        )

    if rfq.awarded_quotation.supplier_id != rfq.awarded_supplier_id:
        return Response(
            {
                "success": False,
                "message": "The awarded supplier does not match the awarded quotation.",
            }, status=400,
        )

    if rfq.awarded_amount is None or rfq.awarded_amount <= 0:
        return Response(
            {
                "success": False,
                "message": "The RFQ has no valid awarded amount.",
            }, status=400,
        )
    
    # One PO per RFQ
    if PurchaseOrder.objects.filter(rfq = rfq).exists():
        return Response(
            {
                'success': False,
                'message': 'PO already exists'
            }, status = 400
        )
    
    sequence = (
        PurchaseOrder.objects.filter(
            tenant = request.user.tenant
        ).count() + 1
    )

    with transaction.atomic():

        po = PurchaseOrder.objects.create(
            tenant = request.user.tenant,
            rfq = rfq,
            supplier = rfq.awarded_supplier,
            amount = rfq.awarded_amount,
            po_number = f"PO-{timezone.now().year}-{sequence:05d}",
            created_by = request.user,
            status = "DRAFT"
        )

        create_audit_log(
            tenant = request.user.tenant,
            user = request.user,
            module = 'PURCHASE_ORDER',
            action = 'GENERATED',
            record_id = po.id,
            description = f'Purchase Order {po.po_number} generated for RFQ {rfq.rfq_number}'
        )

    serializer = PurchaseOrderDetailsSerializer(po)

    return Response({
        "success": True,
        "message": "Purchase Order generated successfully.",
        "data": serializer.data
    })

#
@api_view(["POST"])
@permission_classes([IsProcurementHead])
def generate_direct_acquisition_po(request, activity_id):
    """
    Generate a DRAFT Purchase Order for Direct Acquisition.

    Expected request body:
    {
        "supplier_id": "supplier UUID",
        "agreed_amount": "15000.00",
        "supplier_selection_basis": "Documented reason for selection"
    }
    """

    supplier_id = request.data.get("supplier_id")
    raw_amount = request.data.get("agreed_amount")
    selection_basis = str(
        request.data.get("supplier_selection_basis") or ""
    ).strip()

    if not supplier_id:
        return Response({
            "success": False,
            "message": "Supplier is required.",
        }, status=400)

    if raw_amount is None:
        return Response({
            "success": False,
            "message": "Agreed purchase amount is required.",
        }, status=400)

    if not selection_basis:
        return Response({
            "success": False,
            "message": "Supplier selection basis is required.",
        }, status=400)

    try:
        agreed_amount = Decimal(str(raw_amount))
    except (InvalidOperation, TypeError, ValueError):
        return Response({
            "success": False,
            "message": "Agreed amount must be a valid number.",
        }, status=400)

    if not agreed_amount.is_finite() or agreed_amount <= 0:
        return Response({
            "success": False,
            "message": "Agreed amount must be greater than zero.",
        }, status=400)

    try:
        with transaction.atomic():
            # Lock the activity to prevent concurrent PO creation.
            activity = (
                ProcurementActivity.objects
                .select_for_update()
                .select_related("purchase_request", "tenant")
                .get(
                    id=activity_id,
                    tenant=request.user.tenant,
                )
            )

            method = str(activity.procurement_method or "")
            method = method.strip().upper().replace(" ", "_")

            if method != "DIRECT_ACQUISITION":
                return Response(
                    {
                        "success": False,
                        "message": f"This Procurement Activity is not using Direct Acquisition. Current method: {activity.procurement_method!r}",
                    }, status=400,
                )
            
            if activity.status != "IN_PROGRESS":
                return Response({
                    "success": False,
                    "message": (
                        "Direct Acquisition must be in progress "
                        "before generating a Purchase Order."
                    ),
                    "status": activity.status,
                }, status=400)

            pr = activity.purchase_request

            if pr.status != "APPROVED":
                return Response({
                    "success": False,
                    "message": (
                        "The associated Purchase Request "
                        "must be approved."
                    ),
                }, status=400)

            if (
                pr.total_amount is None
                or pr.total_amount <= 0
            ):
                return Response({
                    "success": False,
                    "message": (
                        "The Purchase Request has no valid "
                        "approved budget amount."
                    ),
                }, status=400)

            if agreed_amount > pr.total_amount:
                return Response({
                    "success": False,
                    "message": (
                        "The agreed amount cannot exceed "
                        "the Purchase Request budget."
                    ),
                    "budget_amount": str(pr.total_amount),
                    "agreed_amount": str(agreed_amount),
                }, status=400)

            # One PO per Procurement Activity.
            if PurchaseOrder.objects.filter(
                tenant=request.user.tenant,
                procurement_activity=activity,
            ).exists():
                return Response({
                    "success": False,
                    "message": (
                        "A Purchase Order already exists "
                        "for this Procurement Activity."
                    ),
                }, status=400)

            try:
                supplier = SupplierProfile.objects.get(
                    id=supplier_id,
                    tenant=request.user.tenant,
                    verification_status="VERIFIED",
                )
            except SupplierProfile.DoesNotExist:
                return Response({
                    "success": False,
                    "message": (
                        "Verified supplier not found "
                        "for this institution."
                    ),
                }, status=400)

            sequence = (
                PurchaseOrder.objects
                .filter(tenant=request.user.tenant)
                .count() + 1
            )

            po = PurchaseOrder.objects.create(
                tenant=request.user.tenant,
                procurement_activity=activity,
                rfq=None,
                supplier=supplier,
                supplier_selection_basis=selection_basis,
                amount=agreed_amount,
                po_number=(
                    f"PO-{timezone.now().year}-{sequence:05d}"
                ),
                created_by=request.user,
                status="DRAFT",
            )

            create_audit_log(
                tenant=request.user.tenant,
                user=request.user,
                module="PURCHASE_ORDER",
                action="DIRECT_ACQUISITION_PO_GENERATED",
                record_id=po.id,
                description=(
                    f"Draft Purchase Order {po.po_number} "
                    f"generated for Direct Acquisition "
                    f"under PR {pr.pr_number}."
                ),
            )

    except ProcurementActivity.DoesNotExist:
        return Response({
            "success": False,
            "message": "Procurement Activity not found.",
        }, status=404)

    serializer = PurchaseOrderDetailsSerializer(po)

    return Response({
        "success": True,
        "message": "Direct Acquisition draft Purchase Order generated successfully.",
        "data": serializer.data,
    })

@api_view(["POST"])
@permission_classes([IsProcurementHead])
def generate_direct_procurement_sti_po(request, activity_id):
    """
    Generate a DRAFT Purchase Order for Direct Procurement for Science, Technology and Innovation.

    Expected request body:
    {
        "supplier_id": "supplier UUID",
        "agreed_amount": "15000.00",
        "supplier_selection_basis": "Documented reason for selection"
    }
    """

    supplier_id = request.data.get("supplier_id")
    raw_amount = request.data.get("agreed_amount")
    selection_basis = str(
        request.data.get("supplier_selection_basis") or ""
    ).strip()

    if not supplier_id:
        return Response({
            "success": False,
            "message": "Supplier is required.",
        }, status=400)

    if raw_amount is None:
        return Response({
            "success": False,
            "message": "Agreed purchase amount is required.",
        }, status=400)

    if not selection_basis:
        return Response({
            "success": False,
            "message": "Supplier selection basis is required.",
        }, status=400)

    try:
        agreed_amount = Decimal(str(raw_amount))
    except (InvalidOperation, TypeError, ValueError):
        return Response({
            "success": False,
            "message": "Agreed amount must be a valid number.",
        }, status=400)

    if not agreed_amount.is_finite() or agreed_amount <= 0:
        return Response({
            "success": False,
            "message": "Agreed amount must be greater than zero.",
        }, status=400)

    try:
        with transaction.atomic():
            # Lock the activity to prevent concurrent PO creation.
            activity = (
                ProcurementActivity.objects
                .select_for_update()
                .select_related("purchase_request", "tenant")
                .get(
                    id=activity_id,
                    tenant=request.user.tenant,
                )
            )

            # Accept either the internal code or the human-readable method
            # label stored by existing ProcurementActivity records.
            method = re.sub(
                r"[^A-Z0-9]+",
                "_",
                str(activity.procurement_method or "").strip().upper(),
            ).strip("_")

            if method not in {
                "DIRECT_PROCUREMENT_STI",
                "DIRECT_PROCUREMENT_FOR_SCIENCE_TECHNOLOGY_AND_INNOVATION",
            }:
                return Response(
                    {
                        "success": False,
                        "message": f"This Procurement Activity is not using Direct Procurement for STI. Current method: {activity.procurement_method!r}",
                    }, status=400,
                )
            
            # STI activities may still be marked BAC_IN_PROGRESS while the
            # Procurement Head records the selected supplier and generates
            # the draft PO after BAC processing has begun.
            if activity.status not in {"IN_PROGRESS", "BAC_IN_PROGRESS"}:
                return Response({
                    "success": False,
                    "message": (
                        "Direct Procurement for STI must be in progress "
                        "or in BAC processing before generating a Purchase Order."
                    ),
                    "status": activity.status,
                }, status=400)

            pr = activity.purchase_request

            if pr.status != "APPROVED":
                return Response({
                    "success": False,
                    "message": (
                        "The associated Purchase Request "
                        "must be approved."
                    ),
                }, status=400)

            if (
                pr.total_amount is None
                or pr.total_amount <= 0
            ):
                return Response({
                    "success": False,
                    "message": (
                        "The Purchase Request has no valid "
                        "approved budget amount."
                    ),
                }, status=400)

            if agreed_amount > pr.total_amount:
                return Response({
                    "success": False,
                    "message": (
                        "The agreed amount cannot exceed "
                        "the Purchase Request budget."
                    ),
                    "budget_amount": str(pr.total_amount),
                    "agreed_amount": str(agreed_amount),
                }, status=400)

            # One PO per Procurement Activity.
            if PurchaseOrder.objects.filter(
                tenant=request.user.tenant,
                procurement_activity=activity,
            ).exists():
                return Response({
                    "success": False,
                    "message": (
                        "A Purchase Order already exists "
                        "for this Procurement Activity."
                    ),
                }, status=400)

            try:
                supplier = SupplierProfile.objects.get(
                    id=supplier_id,
                    tenant=request.user.tenant,
                    verification_status="VERIFIED",
                )
            except SupplierProfile.DoesNotExist:
                return Response({
                    "success": False,
                    "message": (
                        "Verified supplier not found "
                        "for this institution."
                    ),
                }, status=400)

            sequence = (
                PurchaseOrder.objects
                .filter(tenant=request.user.tenant)
                .count() + 1
            )

            po = PurchaseOrder.objects.create(
                tenant=request.user.tenant,
                procurement_activity=activity,
                rfq=None,
                supplier=supplier,
                supplier_selection_basis=selection_basis,
                amount=agreed_amount,
                po_number=(
                    f"PO-{timezone.now().year}-{sequence:05d}"
                ),
                created_by=request.user,
                status="DRAFT",
            )

            create_audit_log(
                tenant=request.user.tenant,
                user=request.user,
                module="PURCHASE_ORDER",
                action="DIRECT_PROCUREMENT_STI_PO_GENERATED",
                record_id=po.id,
                description=(
                    f"Draft Purchase Order {po.po_number} "
                    f"generated for Direct Procurement for STI "
                    f"under PR {pr.pr_number}."
                ),
            )

    except ProcurementActivity.DoesNotExist:
        return Response({
            "success": False,
            "message": "Procurement Activity not found.",
        }, status=404)

    serializer = PurchaseOrderDetailsSerializer(po)

    return Response({
        "success": True,
        "message": "Direct Procurement for Science, Technology and Innovation draft Purchase Order generated successfully.",
        "data": serializer.data,
    })

@api_view(["POST"])
@permission_classes([IsProcurementHead])
def generate_direct_sales_po(request, activity_id):
    """
    Generate a DRAFT Purchase Order for Direct Sales.

    Expected request body:
    {
        "supplier_id": "supplier UUID",
        "agreed_amount": "15000.00",
        "supplier_selection_basis": "Documented reason for selection"
    }
    """

    supplier_id = request.data.get("supplier_id")
    raw_amount = request.data.get("agreed_amount")
    selection_basis = str(
        request.data.get("supplier_selection_basis") or ""
    ).strip()

    if not supplier_id:
        return Response({
            "success": False,
            "message": "Supplier is required.",
        }, status=400)

    if raw_amount is None:
        return Response({
            "success": False,
            "message": "Agreed purchase amount is required.",
        }, status=400)

    if not selection_basis:
        return Response({
            "success": False,
            "message": "Supplier selection basis is required.",
        }, status=400)

    try:
        agreed_amount = Decimal(str(raw_amount))
    except (InvalidOperation, TypeError, ValueError):
        return Response({
            "success": False,
            "message": "Agreed amount must be a valid number.",
        }, status=400)

    if not agreed_amount.is_finite() or agreed_amount <= 0:
        return Response({
            "success": False,
            "message": "Agreed amount must be greater than zero.",
        }, status=400)

    try:
        with transaction.atomic():
            # Lock the activity to prevent concurrent PO creation.
            activity = (
                ProcurementActivity.objects
                .select_for_update()
                .select_related("purchase_request", "tenant")
                .get(
                    id=activity_id,
                    tenant=request.user.tenant,
                )
            )

            method = str(activity.procurement_method or "")
            method = method.strip().upper().replace(" ", "_")

            if method != "DIRECT_SALES":
                return Response(
                    {
                        "success": False,
                        "message": f"This Procurement Activity is not using Direct Sales. Current method: {activity.procurement_method!r}",
                    }, status=400,
                )
            
            if activity.status != "IN_PROGRESS":
                return Response({
                    "success": False,
                    "message": (
                        "Direct Sales must be in progress "
                        "before generating a Purchase Order."
                    ),
                    "status": activity.status,
                }, status=400)

            pr = activity.purchase_request

            if pr.status != "APPROVED":
                return Response({
                    "success": False,
                    "message": (
                        "The associated Purchase Request "
                        "must be approved."
                    ),
                }, status=400)

            if (
                pr.total_amount is None
                or pr.total_amount <= 0
            ):
                return Response({
                    "success": False,
                    "message": (
                        "The Purchase Request has no valid "
                        "approved budget amount."
                    ),
                }, status=400)

            if agreed_amount > pr.total_amount:
                return Response({
                    "success": False,
                    "message": (
                        "The agreed amount cannot exceed "
                        "the Purchase Request budget."
                    ),
                    "budget_amount": str(pr.total_amount),
                    "agreed_amount": str(agreed_amount),
                }, status=400)

            # One PO per Procurement Activity.
            if PurchaseOrder.objects.filter(
                tenant=request.user.tenant,
                procurement_activity=activity,
            ).exists():
                return Response({
                    "success": False,
                    "message": (
                        "A Purchase Order already exists "
                        "for this Procurement Activity."
                    ),
                }, status=400)

            try:
                supplier = SupplierProfile.objects.get(
                    id=supplier_id,
                    tenant=request.user.tenant,
                    verification_status="VERIFIED",
                )
            except SupplierProfile.DoesNotExist:
                return Response({
                    "success": False,
                    "message": (
                        "Verified supplier not found "
                        "for this institution."
                    ),
                }, status=400)

            sequence = (
                PurchaseOrder.objects
                .filter(tenant=request.user.tenant)
                .count() + 1
            )

            po = PurchaseOrder.objects.create(
                tenant=request.user.tenant,
                procurement_activity=activity,
                rfq=None,
                supplier=supplier,
                supplier_selection_basis=selection_basis,
                amount=agreed_amount,
                po_number=(
                    f"PO-{timezone.now().year}-{sequence:05d}"
                ),
                created_by=request.user,
                status="DRAFT",
            )

            create_audit_log(
                tenant=request.user.tenant,
                user=request.user,
                module="PURCHASE_ORDER",
                action="DIRECT_SALES_PO_GENERATED",
                record_id=po.id,
                description=(
                    f"Draft Purchase Order {po.po_number} "
                    f"generated for Direct Sales "
                    f"under PR {pr.pr_number}."
                ),
            )

    except ProcurementActivity.DoesNotExist:
        return Response({
            "success": False,
            "message": "Procurement Activity not found.",
        }, status=404)

    serializer = PurchaseOrderDetailsSerializer(po)

    return Response({
        "success": True,
        "message": "Direct Sales draft Purchase Order generated successfully.",
        "data": serializer.data,
    })

@api_view(["POST"])
@permission_classes([IsProcurementHead])
def generate_negotiated_procurement_po(request, activity_id):
    """Create a draft PO from an approved Negotiated Procurement award."""
    try:
        activity = ProcurementActivity.objects.select_related(
            "purchase_request",
            "negotiated_procurement_supplier",
        ).get(
            id=activity_id,
            tenant=request.user.tenant,
        )
    except ProcurementActivity.DoesNotExist:
        return Response(
            {"success": False, "message": "Procurement activity not found."},
            status=404,
        )

    method = (activity.procurement_method or "").strip().upper().replace(" ", "_")
    if method != "NEGOTIATED_PROCUREMENT":
        return Response(
            {"success": False, "message": "This endpoint is only for Negotiated Procurement."},
            status=400,
        )
    if activity.status != "AWARDED":
        return Response(
            {"success": False, "message": "The Negotiated Procurement award must be approved before generating the PO."},
            status=400,
        )
    if activity.purchase_request.status != "APPROVED":
        return Response(
            {"success": False, "message": "The Purchase Request must remain approved."},
            status=400,
        )
    if not activity.negotiated_procurement_supplier_id or not activity.negotiated_procurement_offer_amount:
        return Response(
            {"success": False, "message": "The approved supplier and negotiated amount are missing."},
            status=400,
        )

    existing_po = PurchaseOrder.objects.filter(
        procurement_activity=activity
    ).first()
    if existing_po:
        return Response(
            {"success": False, "message": "A Purchase Order already exists for this procurement activity.", "data": {"purchase_order_id": str(existing_po.id)}},
            status=409,
        )

    amount = Decimal(str(activity.negotiated_procurement_offer_amount))
    pr_amount = Decimal(str(activity.purchase_request.total_amount or 0))
    if amount <= 0 or amount > pr_amount:
        return Response(
            {"success": False, "message": "The negotiated amount must be positive and must not exceed the Purchase Request amount."},
            status=400,
        )

    sequence = PurchaseOrder.objects.filter(tenant=request.user.tenant).count() + 1
    po_number = f"PO-{timezone.now().year}-{sequence:05d}"
    po = PurchaseOrder.objects.create(
        tenant=request.user.tenant,
        rfq=None,
        procurement_activity=activity,
        supplier=activity.negotiated_procurement_supplier,
        supplier_selection_basis=activity.negotiated_procurement_supplier_basis,
        po_number=po_number,
        amount=amount,
        status="DRAFT",
        created_by=request.user,
    )

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="PURCHASE_ORDER",
        action="NEGOTIATED_PROCUREMENT_PO_GENERATED",
        record_id=po.id,
        description=f"Draft PO {po.po_number} generated for Negotiated Procurement PR {activity.purchase_request.pr_number}.",
    )

    return Response({
        "success": True,
        "message": "Draft Purchase Order generated successfully.",
        "data": {
            "id": str(po.id),
            "po_number": po.po_number,
            "status": po.status,
            "amount": str(po.amount),
            "supplier_id": str(po.supplier_id),
            "procurement_activity_id": str(activity.id),
        },
    })


@api_view(["POST"])
@permission_classes([IsProcurementHead])
def generate_unsolicited_offer_po(request, activity_id):
    """Generate a draft PO from the approved Unsolicited Offer with Bid Matching award."""
    try:
        with transaction.atomic():
            activity = (
                ProcurementActivity.objects
                .select_for_update()
                .select_related("purchase_request")
                .get(
                    id=activity_id,
                    tenant=request.user.tenant,
                )
            )

            method = (activity.procurement_method or "").strip().upper().replace(" ", "_").replace("-", "_")
            if method not in {"UNSOLICITED_OFFER_WITH_BID_MATCHING", "UNSOLICITED_OFFER_BID_MATCHING"}:
                return Response({"success": False, "message": "This endpoint is only for Unsolicited Offer with Bid Matching."}, status=400)
            if activity.status != "AWARDED":
                return Response({"success": False, "message": "The award must be approved before generating a PO."}, status=400)
            if activity.purchase_request.status != "APPROVED":
                return Response({"success": False, "message": "The Purchase Request must remain approved."}, status=400)
            if not activity.unsolicited_award_supplier_id or not activity.unsolicited_award_amount or activity.unsolicited_matching_decision not in {"MATCHED", "DECLINED"}:
                return Response({"success": False, "message": "The approved matching outcome and award details are incomplete."}, status=400)
            if PurchaseOrder.objects.filter(procurement_activity=activity).exists():
                return Response({"success": False, "message": "A Purchase Order already exists for this procurement activity."}, status=409)
            
            amount = Decimal(str(activity.unsolicited_award_amount))
            budget = Decimal(str(activity.purchase_request.total_amount or 0))
            if amount <= 0 or amount > budget:
                return Response({"success": False, "message": "The award amount must be positive and must not exceed the PR amount."}, status=400)
            
            sequence = PurchaseOrder.objects.filter(tenant=request.user.tenant).count() + 1
            po = PurchaseOrder.objects.create(
                tenant=request.user.tenant, rfq=None, procurement_activity=activity,
                supplier=activity.unsolicited_award_supplier,
                supplier_selection_basis=(f"Unsolicited Offer with Bid Matching; outcome: {activity.unsolicited_matching_decision}. " f"{activity.unsolicited_award_basis or ''}").strip(),
                amount=amount, po_number=f"PO-{timezone.now().year}-{sequence:05d}", created_by=request.user, status="DRAFT"
            )
            create_audit_log(tenant=request.user.tenant, user=request.user, module="PURCHASE_ORDER", action="UNSOLICITED_OFFER_PO_GENERATED", record_id=po.id, description=f"Draft PO {po.po_number} generated for Unsolicited Offer with Bid Matching PR {activity.purchase_request.pr_number}.")
    except ProcurementActivity.DoesNotExist:
        return Response(
            {
                "success": False, 
                "message": "Procurement activity not found."
            }, status=404
        )
    serializer = PurchaseOrderDetailsSerializer(po)
    return Response({
        "success": True,
        "message": "Unsolicited Offer draft Purchase Order generated successfully.",
        "data": serializer.data
    })


@api_view(["POST"])
@permission_classes([IsProcurementHead])
def generate_repeat_order_po(request, activity_id):
    """Generate a draft PO from an approved Repeat Order recommendation."""
    try:
        with transaction.atomic():
            activity = (
                ProcurementActivity.objects
                .select_for_update()
                .select_related("purchase_request")
                .get(
                    id=activity_id,
                    tenant=request.user.tenant,
                )
            )
            method = (activity.procurement_method or "").strip().upper().replace(" ", "_")
            if method != "REPEAT_ORDER":
                return Response({"success": False, "message": "This endpoint is only for Repeat Order."}, status=400)
            if activity.status != "AWARDED":
                return Response({"success": False, "message": "The Repeat Order recommendation must be approved before generating a PO."}, status=400)
            if activity.purchase_request.status != "APPROVED":
                return Response({"success": False, "message": "The Purchase Request must remain approved."}, status=400)
            if not activity.repeat_order_supplier_id or not activity.repeat_order_amount or not activity.repeat_order_previous_po_number:
                return Response({"success": False, "message": "The approved Repeat Order details are incomplete."}, status=400)
            if PurchaseOrder.objects.filter(procurement_activity=activity).exists():
                return Response({"success": False, "message": "A Purchase Order already exists for this procurement activity."}, status=409)
            amount = Decimal(str(activity.repeat_order_amount))
            budget = Decimal(str(activity.purchase_request.total_amount or 0))
            if amount <= 0 or amount > budget:
                return Response({"success": False, "message": "The Repeat Order amount must be positive and must not exceed the PR amount."}, status=400)
            sequence = PurchaseOrder.objects.filter(tenant=request.user.tenant).count() + 1
            po = PurchaseOrder.objects.create(tenant=request.user.tenant, rfq=None, procurement_activity=activity,
                supplier=activity.repeat_order_supplier, supplier_selection_basis=(
                    f"Repeat Order reference: {activity.repeat_order_previous_po_number}. "
                    f"{activity.repeat_order_supplier_basis or ''}"
                ).strip(), amount=amount, po_number=f"PO-{timezone.now().year}-{sequence:05d}",
                created_by=request.user, status="DRAFT")
            create_audit_log(tenant=request.user.tenant, user=request.user, module="PURCHASE_ORDER",
                action="REPEAT_ORDER_PO_GENERATED", record_id=po.id,
                description=f"Draft PO {po.po_number} generated for Repeat Order PR {activity.purchase_request.pr_number}.")
    except ProcurementActivity.DoesNotExist:
        return Response({"success": False, "message": "Procurement activity not found."}, status=404)
    serializer = PurchaseOrderDetailsSerializer(po)
    return Response({"success": True, "message": "Repeat Order draft Purchase Order generated successfully.", "data": serializer.data})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def po_documents(request, po_id):

    documents = (
        PurchaseOrderDocument.objects.filter(
            purchase_order_id = po_id
        ).order_by('-uploaded_at')
    )

    serializer = PurchaseOrderDocumentSerializer(
        documents,
        many = True
    )

    return Response({
        'success': True,
        'count': documents.count(),
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsProcurementHead])
def get_po(request, po_id):

    try:
        po = (
            PurchaseOrder.objects
            .select_related(
                "rfq",
                "rfq__purchase_request",
                "rfq__purchase_request__department",
                "rfq__awarded_quotation",
                "procurement_activity",
                "procurement_activity__purchase_request",
                "procurement_activity__purchase_request__department",
                "supplier",
                "supplier__user",
            )
            .prefetch_related(
                "documents",
                "rfq__awarded_quotation__items__pr_item",
                "rfq__purchase_request__items",
                "procurement_activity__purchase_request__items",
            )
            .get(
                id=po_id,
                tenant=request.user.tenant
            )
        )

    except PurchaseOrder.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Purchase Order not found'
            }, status = 404
        )
    
    serializer = PurchaseOrderDetailsSerializer(po)

    return Response({
        'success': True,
        'data': serializer.data,
    })

@api_view(["GET"])
@permission_classes([IsProcurementHead])
def purchase_order_list(request):

    purchase_orders = (
        PurchaseOrder.objects
        .filter(tenant=request.user.tenant)
        .select_related(
            "rfq",
            "rfq__purchase_request",
            "rfq__purchase_request__department",
            "procurement_activity",
            "procurement_activity__purchase_request",
            "procurement_activity__purchase_request__department",
            "supplier",
        )
        .order_by("-created_at")
    )

    serializer = PurchaseOrderListSerializer(
        purchase_orders,
        many=True
    )

    return Response({
        "success": True,
        "count": purchase_orders.count(),
        "data": serializer.data,
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def issue_po(request, po_id):
    try:
        po = (
            PurchaseOrder.objects
            .select_related(
                "rfq",
                "rfq__evaluation",
                "rfq__awarded_quotation",
                "procurement_activity",
                "procurement_activity__purchase_request",
                "supplier",
                "supplier__user",
            )
            .get(
                id=po_id,
                tenant=request.user.tenant,
                status="DRAFT",
            )
        )
    except PurchaseOrder.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Draft PO not found",
            },
            status=404,
        )

    # Validate the appropriate procurement workflow.
    if po.rfq_id:
        # RFQ-based workflow.
        rfq = po.rfq

        if rfq.status != "AWARDED":
            return Response(
                {
                    "success": False,
                    "message": (
                        "The Purchase Order can only be issued "
                        "for an awarded RFQ."
                    ),
                },
                status=400,
            )

        evaluation = getattr(rfq, "evaluation", None)

        if evaluation is None or evaluation.status != "APPROVED":
            return Response(
                {
                    "success": False,
                    "message": (
                        "The RFQ award must have an approved "
                        "quotation evaluation."
                    ),
                },
                status=400,
            )

        if rfq.awarded_supplier_id != po.supplier_id:
            return Response(
                {
                    "success": False,
                    "message": (
                        "The Purchase Order supplier does not "
                        "match the awarded supplier."
                    ),
                },
                status=400,
            )

    elif po.procurement_activity_id:
        activity = po.procurement_activity

        # Normalize method names, including spaces and punctuation.
        import re

        method = str(activity.procurement_method or "").strip().upper()
        method = re.sub(r"[^A-Z0-9]+", "_", method).strip("_")

        sti_methods = {
            "DIRECT_PROCUREMENT_STI",
            "DIRECT_PROCUREMENT_FOR_SCIENCE_TECHNOLOGY_AND_INNOVATION",
        }

        allowed_methods = {
            "DIRECT_ACQUISITION",
            "DIRECT_SALES",
            "NEGOTIATED_PROCUREMENT",
            "REPEAT_ORDER",
            "UNSOLICITED_OFFER_WITH_BID_MATCHING",
            "UNSOLICITED_OFFER_BID_MATCHING",
            *sti_methods,
        }

        if method not in allowed_methods:
            return Response(
                {
                    "success": False,
                    "message": (
                        "This Purchase Order is not associated with "
                        "a supported direct procurement method."
                    ),
                    "current_method": activity.procurement_method,
                    "normalized_method": method,
                },
                status=400,
            )

        # Validate activity status exactly once.
        if method in sti_methods:
            # STI can be processed by the BAC when the PO is issued.
            allowed_statuses = {"IN_PROGRESS", "BAC_IN_PROGRESS"}

            if activity.status not in allowed_statuses:
                return Response(
                    {
                        "success": False,
                        "message": (
                            "Direct Procurement for STI must be in progress "
                            "or in BAC processing before the Purchase Order "
                            "can be issued."
                        ),
                        "activity_status": activity.status,
                    },
                    status=400,
                )
        else:
            expected_activity_status = (
                "AWARDED"
                if method in {
                    "NEGOTIATED_PROCUREMENT",
                    "REPEAT_ORDER",
                    "UNSOLICITED_OFFER_WITH_BID_MATCHING",
                    "UNSOLICITED_OFFER_BID_MATCHING",
                }
                else "IN_PROGRESS"
            )

            if activity.status != expected_activity_status:
                return Response(
                    {
                        "success": False,
                        "message": (
                            f"{activity.procurement_method} must be in "
                            f"{expected_activity_status.replace('_', ' ').lower()} "
                            "status before the Purchase Order can be issued."
                        ),
                        "activity_status": activity.status,
                    },
                    status=400,
                )

        # Preserve Repeat Order award validation.
        if method == "REPEAT_ORDER":
            if (
                activity.repeat_order_supplier_id != po.supplier_id
                or Decimal(
                    str(activity.repeat_order_amount or 0)
                ) != Decimal(str(po.amount))
            ):
                return Response(
                    {
                        "success": False,
                        "message": (
                            "The Purchase Order supplier and amount must "
                            "match the approved Repeat Order recommendation."
                        ),
                    },
                    status=400,
                )

        # Preserve Negotiated Procurement award validation.
        if method == "NEGOTIATED_PROCUREMENT":
            if (
                activity.negotiated_procurement_supplier_id != po.supplier_id
                or Decimal(
                    str(activity.negotiated_procurement_offer_amount or 0)
                ) != Decimal(str(po.amount))
            ):
                return Response(
                    {
                        "success": False,
                        "message": (
                            "The Purchase Order supplier and amount must "
                            "match the approved Negotiated Procurement award."
                        ),
                    },
                    status=400,
                )

        # Preserve Unsolicited Offer with Bid Matching award validation.
        if method in {
            "UNSOLICITED_OFFER_WITH_BID_MATCHING",
            "UNSOLICITED_OFFER_BID_MATCHING",
        }:
            if (
                activity.unsolicited_award_supplier_id != po.supplier_id
                or Decimal(
                    str(activity.unsolicited_award_amount or 0)
                ) != Decimal(str(po.amount))
                or activity.unsolicited_matching_decision
                not in {"MATCHED", "DECLINED"}
            ):
                return Response(
                    {
                        "success": False,
                        "message": (
                            "The Purchase Order supplier and amount must match "
                            "the approved Unsolicited Offer matching outcome."
                        ),
                    }, status=400,
                )

            if activity.status != "AWARDED":
                return Response(
                    {
                        "success": False,
                        "message": (
                            "The Unsolicited Offer award must be approved "
                            "before the Purchase Order can be issued."
                        ),
                        "activity_status": activity.status,
                    }, status=400,
                )

        if activity.purchase_request.status != "APPROVED":
            return Response(
                {
                    "success": False,
                    "message": (
                        "The associated Purchase Request must be approved."
                    ),
                },
                status=400,
            )

    else:
        return Response(
            {
                "success": False,
                "message": (
                    "The Purchase Order must be linked to an "
                    "RFQ or Procurement Activity."
                ),
            },
            status=400,
        )

    # Issue the PO only after all validations pass.
    with transaction.atomic():
        po.status = "ISSUED"
        po.issued_at = timezone.now()
        po.save(update_fields=["status", "issued_at"])

        # The PO is now an active procurement commitment.
        commit_purchase_order_budget(po)

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PURCHASE_ORDER",
            action="ISSUED",
            record_id=po.id,
            description=(
                f"Purchase Order {po.po_number} issued to "
                f"{po.supplier.company_name}"
            ),
        )

        notify_user(
            user=po.supplier.user,
            title="Purchase Order Issued",
            message=(
                f"Your Purchase Order {po.po_number} "
                "has been issued. Please review and respond."
            ),
            notification_type="PO_ISSUED",
            reference_id=po.id,
        )

    serializer = PurchaseOrderDetailsSerializer(po)

    return Response(
        {
            "success": True,
            "message": "Purchase Order issued successfully",
            "data": serializer.data,
        }
    )

@api_view(['PATCH'])
@permission_classes([IsSupplier])
def accept_po(request, po_id):

    try:
        supplier_profile = SupplierProfile.objects.get(
            user=request.user,
            tenant=request.user.tenant,
        )

    except SupplierProfile.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Supplier profile not found.",
            }, status=404,
        )

    try:
        po = (
            PurchaseOrder.objects
            .select_related("rfq", "supplier", "procurement_activity", "supplier")
            .get(
                id=po_id,
                tenant=request.user.tenant,
                supplier=supplier_profile,
                status="ISSUED",
            )
        )

    except PurchaseOrder.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Issued Purchase Order not found'
            }, status = 404
        )
    
    supplier_profile = request.user.supplier_profile

    # Resolve the associated Procurement Activity.
    if po.procurement_activity_id:
        activity = po.procurement_activity
    elif po.rfq_id:
        activity = ProcurementActivity.objects.filter(
            tenant=request.user.tenant,
            purchase_request=po.rfq.purchase_request,
        ).first()
    else:
        activity = None

    with transaction.atomic():

        po.status = "ACCEPTED"
        po.accepted_at = timezone.now()

        po.save(update_fields=[
            "status",
            "accepted_at"
        ])

        if activity is not None:
            activity.status = "COMPLETED"
            activity.save(update_fields=["status"])

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PURCHASE_ORDER",
            action="ACCEPTED",
            record_id=po.id,
            description=f"Purchase Order {po.po_number} accepted by {supplier_profile.company_name}"
        )

    procurement_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="Purchase Order Accepted",
            message=(f"Purchase Order {po.po_number} has been accepted by the supplier."),
            notification_type="PO_ACCEPTED",
            reference_id=po.id,
        )

    return Response({
        "success": True,
        "message": "Purchase Order accepted successfully.",
        "data": {
            "po_id": str(po.id),
            "po_number": po.po_number,
            "status": po.status,
            "accepted_at": po.accepted_at,
        },
    })

@api_view(['PATCH'])
@permission_classes([IsSupplier])
def reject_po(request, po_id):

    serializer = RejectPurchaseOrderSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    try:
        supplier_profile = SupplierProfile.objects.get(
            user=request.user,
            tenant=request.user.tenant,
        )

    except SupplierProfile.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Supplier profile not found.",
            }, status=404,
        )

    try:
        po = (
            PurchaseOrder.objects
            .select_related("rfq", "supplier", "procurement_activity", "supplier")
            .get(
                id=po_id,
                tenant=request.user.tenant,
                supplier=supplier_profile,
                status="ISSUED",
            )
        )

    except PurchaseOrder.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Issued Purchase Order not found'
            }, status = 404
        )

    remarks = serializer.validated_data["remarks"]

    # Resolve the associated Procurement Activity.
    if po.procurement_activity_id:
        activity = po.procurement_activity
    elif po.rfq_id:
        # A supplier rejection terminates this procurement activity in the
        # current workflow. Any future re-award/recovery flow can be added
        # separately without changing the existing PO response contract.
        activity = ProcurementActivity.objects.filter(
            tenant=request.user.tenant,
            purchase_request=po.rfq.purchase_request,
        ).first()
    else:
        activity = None

    with transaction.atomic():
        po.status = "REJECTED"
        po.rejected_at = timezone.now()
        po.rejection_remarks = remarks
        po.save(
            update_fields=[
                "status",
                "rejected_at",
                "rejection_remarks",
            ]
        )

        # Release the PO amount because the supplier rejected the PO.
        release_purchase_order_budget(po)

        # Preserve the existing workflow behavior:
        # a supplier rejection cancels the activity.
        if activity is not None:
            activity.status = "CANCELLED"
            activity.remarks = remarks
            activity.save(
                update_fields=[
                    "status",
                    "remarks",
                ]
            )

        create_audit_log(
            tenant = request.user.tenant,
            user = request.user,
            module = 'PURCHASE_ORDER',
            action = 'REJECTED',
            record_id = po.id,
            description = f'Purchase Order {po.po_number} rejected by {supplier_profile.company_name}. Remarks: {remarks}'
        )

    procurement_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="Purchase Order Rejected",
            message=f"Purchase Order {po.po_number} has been rejected by the supplier.",
            notification_type="PO_REJECTED",
            reference_id=po.id,
        )

    return Response({
        "success": True,
        "message": "Purchase Order rejected successfully.",
        "data": {
            "po_id": str(po.id),
            "po_number": po.po_number,
            "status": po.status,
            "rejected_at": po.rejected_at,
            "rejection_remarks": po.rejection_remarks,
        },
    })

@api_view(['GET'])
@permission_classes([IsSupplier])
def my_purchase_orders(request):

    try:
        profile = SupplierProfile.objects.get(
            user = request.user,
            tenant = request.user.tenant
        )

    except SupplierProfile.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Supplier profile not found'
            }, status = 404
        )

    purchase_orders = (
        PurchaseOrder.objects.filter(
            tenant=request.user.tenant,
            supplier=profile,
            status__in=[
                "ISSUED",
                "ACCEPTED",
                "REJECTED",
                "CANCELLED",
            ],
        )
        .select_related(
            "rfq",
            "rfq__purchase_request",
            "procurement_activity",
            "procurement_activity__purchase_request",
        )
        .order_by("-created_at")
    )

    data = []

    for po in purchase_orders:
        # RFQ-based Purchase Order.
        if po.rfq_id:
            rfq_number = po.rfq.rfq_number
            pr = po.rfq.purchase_request

        # Direct Acquisition Purchase Order.
        elif po.procurement_activity_id:
            rfq_number = None
            pr = po.procurement_activity.purchase_request

        else:
            rfq_number = None
            pr = None

        data.append({
            "id": str(po.id),
            "po_number": po.po_number,
            "rfq_number": rfq_number,
            "pr_number": pr.pr_number if pr else None,
            "amount": po.amount,
            "status": po.status,
            "created_at": po.created_at,
            "issued_at": po.issued_at,
            "accepted_at": po.accepted_at,
            "rejected_at": po.rejected_at,
        })

    return Response({
        'success': True,
        'count': len(data),
        'data': data
    })

@api_view(['GET'])
@permission_classes([IsSupplier])
def purchase_order_details(request, po_id):

    try:
        profile = SupplierProfile.objects.get(
            user=request.user,
            tenant=request.user.tenant,
        )

    except SupplierProfile.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Supplier profile not found.",
            }, status=404,
        )

    try:
        po = (
            PurchaseOrder.objects
            .select_related(
                "rfq",
                "rfq__purchase_request",
                "rfq__awarded_quotation",
                "procurement_activity",
                "procurement_activity__purchase_request",
                "procurement_activity__purchase_request__department",
                "supplier",
                "supplier__user",
            )
            .prefetch_related(
                "documents",
                "rfq__awarded_quotation__items__pr_item",
                "rfq__purchase_request__items",
                "procurement_activity__purchase_request__items",
            )
            .get(
                id=po_id,
                tenant=request.user.tenant,
                supplier=profile,
            )
        )

    except PurchaseOrder.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Purchase Order not found'
            }, status = 404
        )
        
    serializer = PurchaseOrderDetailsSerializer(po)

    return Response({
        "success": True,
        "data": serializer.data
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_po_document(request, po_id):

    serializer = UploadPODocumentSerializer(data = request.data)
    serializer.is_valid(raise_exception=True)
    
    try:
        po = PurchaseOrder.objects.get(
            id=po_id,
            tenant=request.user.tenant
        )
    except PurchaseOrder.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Purchase Order not found'
            }, status = 404
        )

    document_type=serializer.validated_data["document_type"]
    reference_number=serializer.validated_data.get("reference_number", "")

    if (
        document_type in [
            "DELIVERY_RECEIPT",
            "INVOICE",
            "OFFICIAL_RECEIPT",
        ]
        and not reference_number
    ):
        return Response(
            {
                "success": False,
                "message": "Reference number is required."
            }, status=400
        )
    
    with transaction.atomic():

        document = PurchaseOrderDocument.objects.create(
            purchase_order=po,
            document_type=document_type,
            reference_number=reference_number,
            file_url=serializer.validated_data["file_url"],
            remarks=serializer.validated_data["remarks"],
            uploaded_by=request.user
        )

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PURCHASE_ORDER",
            action="DOCUMENT_UPLOADED",
            record_id=po.id,
            description=f"{serializer.validated_data['document_type']} uploaded for {po.po_number}"
        )

    return Response({
        'success': True,
        'message': 'Document uploaded successfully',
        'document_id': str(document.id)
    })
