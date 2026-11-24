from io import BytesIO

import requests

import re

from django.http import HttpResponse
from django.utils import timezone
from django.db import transaction
from django.utils.dateparse import parse_date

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
from rfq.models import RFQ, RFQPurchaseRequest
from rfq.consolidation_service import (
    is_consolidated_rfq,
    lock_consolidated_rfq_sources,
    validate_consolidated_award,
)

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
    calculate_consolidated_budget_breakdown,
    commit_purchase_order_budget,
    create_consolidated_po_budget_allocations,
    release_purchase_order_budget,
    validate_consolidated_po_budget_allocations,
)

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Table,
    TableStyle,
    Paragraph,
    Spacer,
    Image,
    KeepTogether,
)
from reportlab.lib.utils import ImageReader

from django.db.models import Q
from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.table import WD_ROW_HEIGHT_RULE
from docx.shared import Twips

@api_view(['POST'])
@permission_classes([IsProcurementHead])
def generate_po(request, rfq_id):
    try:
        with transaction.atomic():
            rfq = RFQ.objects.select_for_update().select_related(
                "awarded_supplier", "awarded_quotation__supplier", "evaluation"
            ).get(id=rfq_id, tenant=request.user.tenant, status="AWARDED")

            if PurchaseOrder.objects.filter(rfq=rfq).exists():
                return Response({"success": False, "message": "PO already exists"}, status=400)
            if rfq.awarded_supplier is None or rfq.awarded_quotation is None:
                return Response({"success": False, "message": "The RFQ has no complete award result."}, status=400)
            evaluation = getattr(rfq, "evaluation", None)
            if evaluation is None or evaluation.status != "APPROVED":
                return Response({"success": False, "message": "The quotation evaluation must be approved before generating the Purchase Order."}, status=400)
            quotation = rfq.awarded_quotation
            if quotation.status != "AWARDED" or quotation.supplier_id != rfq.awarded_supplier_id:
                return Response({"success": False, "message": "The awarded supplier and quotation do not match."}, status=400)
            if rfq.awarded_amount is None or Decimal(rfq.awarded_amount) <= 0:
                return Response({"success": False, "message": "The RFQ has no valid awarded amount."}, status=400)

            consolidated = is_consolidated_rfq(rfq)
            if consolidated:
                lock_consolidated_rfq_sources(rfq)
                errors = validate_consolidated_award(
                    rfq, request.user.tenant, quotation,
                    expected_activity_status="AWARDED",
                    expected_quotation_status="AWARDED",
                )
                if errors:
                    return Response({"success": False, "message": "Consolidated PO validation failed.", "errors": errors}, status=400)
                if Decimal(rfq.awarded_amount).quantize(Decimal("0.01")) != Decimal(quotation.total_amount).quantize(Decimal("0.01")):
                    return Response({"success": False, "message": "Awarded amount does not match the awarded quotation."}, status=400)
                try:
                    calculate_consolidated_budget_breakdown(rfq, quotation)
                except ValueError as exc:
                    return Response({"success": False, "message": "Departmental budget allocation validation failed.", "errors": exc.args[0] if exc.args and isinstance(exc.args[0], list) else [str(exc)]}, status=400)

            sequence = PurchaseOrder.objects.filter(tenant=request.user.tenant).count() + 1
            po = PurchaseOrder.objects.create(
                tenant=request.user.tenant,
                rfq=rfq,
                supplier=rfq.awarded_supplier,
                amount=rfq.awarded_amount,
                po_number=f"PO-{timezone.now().year}-{sequence:05d}",
                created_by=request.user,
                status="DRAFT",
            )
            if consolidated:
                allocations = create_consolidated_po_budget_allocations(po, rfq, quotation)
                for allocation in allocations:
                    source = allocation.rfq_item_allocation.pr_item
                    create_audit_log(
                        tenant=request.user.tenant, user=request.user,
                        module="PO_BUDGET_ALLOCATION", action="CREATED",
                        record_id=allocation.id,
                        description=(
                            f"PO {po.po_number}: {source.purchase_request.pr_number}, "
                            f"{source.purchase_request.department.name}, budget {allocation.department_budget_id}, "
                            f"quantity {allocation.quantity}, amount {allocation.amount}."
                        ),
                    )
            create_audit_log(
                tenant=request.user.tenant,
                user=request.user,
                module="PURCHASE_ORDER",
                action="GENERATED",
                record_id=po.id,
                description=f"Purchase Order {po.po_number} generated for RFQ {rfq.rfq_number} and quotation {quotation.quotation_number}.",
            )
    except RFQ.DoesNotExist:
        return Response({"success": False, "message": "Awarded RFQ not found"}, status=404)

    serializer = PurchaseOrderDetailsSerializer(po, context={"include_internal_allocations": True})
    return Response({"success": True, "message": "Purchase Order generated successfully.", "data": serializer.data})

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
    
    serializer = PurchaseOrderDetailsSerializer(po, context={"include_internal_allocations": True})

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

    
    # Validate the PO delivery and payment details.
    delivery_term = str(
        request.data.get("delivery_term") or ""
    ).strip()

    raw_delivery_date = request.data.get("delivery_date") or None

    payment_terms = str(
        request.data.get("payment_terms") or ""
    ).strip()

    delivery_address = str(
        request.data.get("delivery_address") or ""
    ).strip()

    if not delivery_term:
        return Response({
            "success": False,
            "message": "Delivery term is required.",
        }, status=400)

    if not payment_terms:
        return Response({
            "success": False,
            "message": "Payment terms are required.",
        }, status=400)

    if not delivery_address:
        return Response({
            "success": False,
            "message": "Delivery address is required.",
        }, status=400)

    delivery_date = None

    if raw_delivery_date:
        delivery_date = parse_date(str(raw_delivery_date))

        if delivery_date is None:
            return Response({
                "success": False,
                "message": (
                    "Delivery date must be a valid date "
                    "in YYYY-MM-DD format."
                ),
            }, status=400)

        if delivery_date < timezone.localdate():
            return Response({
                "success": False,
                "message": "Delivery date cannot be in the past.",
            }, status=400)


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
        try:
            po = PurchaseOrder.objects.select_for_update(of=("self",)).get(
                id=po_id, tenant=request.user.tenant, status="DRAFT"
            )
        except PurchaseOrder.DoesNotExist:
            return Response({"success": False, "message": "Draft PO not found."}, status=404)

        if po.rfq_id:
            rfq = RFQ.objects.select_for_update().select_related(
                "awarded_supplier", "awarded_quotation__supplier", "evaluation"
            ).get(id=po.rfq_id, tenant=request.user.tenant)
            if is_consolidated_rfq(rfq):
                lock_consolidated_rfq_sources(rfq)
                errors = validate_consolidated_award(
                    rfq, request.user.tenant, rfq.awarded_quotation,
                    expected_activity_status="AWARDED",
                    expected_quotation_status="AWARDED",
                )
                evaluation = getattr(rfq, "evaluation", None)
                if (
                    rfq.status != "AWARDED"
                    or evaluation is None
                    or evaluation.status != "APPROVED"
                    or rfq.awarded_supplier_id != po.supplier_id
                    or Decimal(rfq.awarded_amount or 0) != Decimal(po.amount)
                ):
                    errors.append("The PO no longer matches the approved consolidated RFQ award.")
                if rfq.awarded_quotation_id:
                    try:
                        validate_consolidated_po_budget_allocations(po, rfq, rfq.awarded_quotation)
                    except ValueError as exc:
                        errors.append(str(exc))
                if errors:
                    return Response({"success": False, "message": "Consolidated PO issuance validation failed.", "errors": errors}, status=400)

        po.delivery_term = delivery_term
        po.delivery_date = delivery_date
        po.payment_terms = payment_terms
        po.delivery_address = delivery_address

        po.status = "ISSUED"
        po.issued_at = timezone.now()
        po.save(update_fields=[
            "delivery_term",
            "delivery_date",
            "payment_terms",
            "delivery_address",
            "status",
            "issued_at",
        ])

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

    serializer = PurchaseOrderDetailsSerializer(po, context={"include_internal_allocations": True})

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

    with transaction.atomic():
        try:
            po = PurchaseOrder.objects.select_for_update(of=("self",)).select_related(
                "rfq", "supplier", "procurement_activity"
            ).get(
                id=po_id, tenant=request.user.tenant, supplier=supplier_profile, status="ISSUED"
            )
        except PurchaseOrder.DoesNotExist:
            return Response({"success": False, "message": "Issued Purchase Order not found."}, status=404)

        activities = []
        links = []
        if po.procurement_activity_id:
            activity = ProcurementActivity.objects.select_for_update().get(id=po.procurement_activity_id)
            activities = [activity]
        elif po.rfq_id:
            rfq = RFQ.objects.select_for_update().get(id=po.rfq_id, tenant=request.user.tenant)
            if is_consolidated_rfq(rfq):
                links = list(
                    RFQPurchaseRequest.objects.filter(rfq=rfq)
                    .order_by("purchase_request_id")
                    .values_list("purchase_request_id", flat=True)
                )
                activities = list(
                    ProcurementActivity.objects.select_for_update()
                    .filter(tenant=request.user.tenant, purchase_request_id__in=links)
                    .order_by("purchase_request_id")
                )
                if len(activities) != len(links) or any(activity.status != "AWARDED" for activity in activities):
                    return Response({"success": False, "message": "All participating Procurement Activities must remain AWARDED before supplier acceptance."}, status=400)
            else:
                activity = ProcurementActivity.objects.select_for_update().filter(
                    tenant=request.user.tenant, purchase_request=rfq.purchase_request
                ).first()
                activities = [activity] if activity else []

        po.status = "ACCEPTED"
        po.accepted_at = timezone.now()

        po.save(update_fields=[
            "status",
            "accepted_at"
        ])

        for activity in activities:
            activity.status = "COMPLETED"
            activity.save(update_fields=["status"])
            if po.rfq_id and links:
                create_audit_log(
                    tenant=request.user.tenant, user=request.user,
                    module="PROCUREMENT_ACTIVITY", action="PO_ACCEPTED",
                    record_id=activity.id,
                    description=f"Procurement Activity for {activity.purchase_request.pr_number} completed after PO {po.po_number} acceptance.",
                )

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

    with transaction.atomic():
        try:
            po = PurchaseOrder.objects.select_for_update(of=("self",)).select_related(
                "rfq", "supplier", "procurement_activity"
            ).get(
                id=po_id, tenant=request.user.tenant, supplier=supplier_profile, status="ISSUED"
            )
        except PurchaseOrder.DoesNotExist:
            return Response({"success": False, "message": "Issued Purchase Order not found."}, status=404)

        activities = []
        links = []
        if po.procurement_activity_id:
            activity = ProcurementActivity.objects.select_for_update().get(id=po.procurement_activity_id)
            activities = [activity]
        elif po.rfq_id:
            rfq = RFQ.objects.select_for_update().get(id=po.rfq_id, tenant=request.user.tenant)
            if is_consolidated_rfq(rfq):
                links = list(
                    RFQPurchaseRequest.objects.filter(rfq=rfq)
                    .order_by("purchase_request_id")
                    .values_list("purchase_request_id", flat=True)
                )
                activities = list(
                    ProcurementActivity.objects.select_for_update()
                    .filter(tenant=request.user.tenant, purchase_request_id__in=links)
                    .order_by("purchase_request_id")
                )
                if len(activities) != len(links) or any(activity.status != "AWARDED" for activity in activities):
                    return Response({"success": False, "message": "All participating Procurement Activities must remain AWARDED before supplier rejection."}, status=400)
            else:
                # The single-PR workflow explicitly cancels its activity on supplier rejection.
                activity = ProcurementActivity.objects.select_for_update().filter(
                    tenant=request.user.tenant, purchase_request=rfq.purchase_request
                ).first()
                activities = [activity] if activity else []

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

        for allocation in po.budget_allocations.select_related("department_budget").all():
            create_audit_log(
                tenant=request.user.tenant, user=request.user,
                module="PO_BUDGET_ALLOCATION", action="RELEASED",
                record_id=allocation.id,
                description=f"PO {po.po_number} released {allocation.amount} from DepartmentBudget {allocation.department_budget_id} after supplier rejection.",
            )

        # Preserve the existing workflow behavior:
        # a supplier rejection cancels the activity.
        for activity in activities:
            activity.status = "CANCELLED"
            activity.remarks = remarks
            activity.save(
                update_fields=[
                    "status",
                    "remarks",
                ]
            )
            if po.rfq_id and links:
                create_audit_log(
                    tenant=request.user.tenant, user=request.user,
                    module="PROCUREMENT_ACTIVITY", action="PO_REJECTED",
                    record_id=activity.id,
                    description=f"Procurement Activity for {activity.purchase_request.pr_number} cancelled after supplier rejected PO {po.po_number}.",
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


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def download_po_pdf(request, po_id):
    """
    Export a tenant-scoped Purchase Order using the BatStateU-FO-PRO-03 (Rev. 03)
    PO form layout: Long-bond (8.5 x 13 in) portrait, Times font, one continuous bordered form.
    Supports both RFQ-based and Procurement Activity-based Purchase Orders.
    """
    from xml.sax.saxutils import escape
    from reportlab.platypus import KeepTogether

    try:
        po = (
            PurchaseOrder.objects
            .select_related(
                "tenant",
                "supplier",
                "supplier__user",
                "rfq",
                "rfq__purchase_request",
                "procurement_activity",
                "procurement_activity__purchase_request",
            )
            .get(id=po_id, tenant=request.user.tenant)
        )
    except PurchaseOrder.DoesNotExist:
        return Response(
            {"success": False, "message": "Purchase Order not found."},
            status=404,
        )

    if not (
        request.user.is_superuser
        or request.user.role in {
            "SUPER_ADMIN",
            "TENANT_ADMIN",
            "PROCUREMENT_HEAD",
            "PROCUREMENT_STAFF",
        }
    ):
        return Response(
            {"success": False, "message": "You are not authorized to export this PO."},
            status=403,
        )

    tenant = po.tenant
    supplier = po.supplier

    if po.rfq_id:
        pr = po.rfq.purchase_request
    elif po.procurement_activity_id:
        pr = po.procurement_activity.purchase_request
    else:
        pr = None

    pr_items = list(pr.items.all()) if pr else []

    # ------------------------------------------------------------------
    # Styles (the official form uses Times New Roman 10pt)
    # ------------------------------------------------------------------
    styles = getSampleStyleSheet()

    def add_style(name, parent=None, **kw):
        base = dict(
            fontName="Times-Roman", fontSize=10, leading=11.5,
            spaceBefore=0, spaceAfter=0,
        )
        base.update(kw)
        styles.add(ParagraphStyle(name=name, parent=styles[parent or "Normal"], **base))

    add_style("POCell")
    add_style("POCellCenter", alignment=TA_CENTER)
    add_style("POCellRight", alignment=TA_RIGHT)
    add_style("POCellBold", fontName="Times-Bold")
    add_style("POCellBoldCenter", fontName="Times-Bold", alignment=TA_CENTER)
    add_style("POCellBoldRight", fontName="Times-Bold", alignment=TA_RIGHT)
    add_style("POItem", fontSize=9, leading=10)
    add_style("POItemCenter", fontSize=9, leading=10, alignment=TA_CENTER)
    add_style("POItemRight", fontSize=9, leading=10, alignment=TA_RIGHT)
    add_style("PODateLabel", leftIndent=67)
    add_style("PONote", fontName="Times-Italic")
    add_style("PONoteIndent", fontName="Times-Italic", leftIndent=10)

    def para(value="", style="POCell"):
        """Escape ordinary database text before passing it to ReportLab."""
        if value is None:
            value = ""
        return Paragraph(escape(str(value)), styles[style])

    def raw(markup, style="POCell"):
        """For trusted, hard-coded markup only (never database text)."""
        return Paragraph(markup, styles[style])

    def para_with_breaks(*values, style="POCell"):
        return Paragraph("<br/>".join(escape(str(v or "")) for v in values), styles[style])

    def text_h(p, width, hpad=10.8, vpad=2):
        """Height a Paragraph needs inside a cell (so rows grow with long text)."""
        _, h = p.wrap(max(width - hpad, 10), 10000)
        return h + vpad

    def peso(value):
        try:
            amount = Decimal(str(value or 0))
        except (InvalidOperation, TypeError, ValueError):
            amount = Decimal("0")
        return f"Php {amount:,.2f}"

    def date_value(value):
        return value.strftime("%B %d, %Y") if value else ""

    def amount_in_words(value):
        """Convert a peso amount to words without requiring another package."""
        ones = [
            "zero", "one", "two", "three", "four", "five", "six", "seven",
            "eight", "nine", "ten", "eleven", "twelve", "thirteen",
            "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
        ]
        tens = [
            "", "", "twenty", "thirty", "forty", "fifty", "sixty",
            "seventy", "eighty", "ninety",
        ]

        def under_thousand(n):
            parts = []
            if n >= 100:
                parts.extend([ones[n // 100], "hundred"])
                n %= 100
            if n >= 20:
                parts.append(tens[n // 10])
                if n % 10:
                    parts.append(ones[n % 10])
            elif n:
                parts.append(ones[n])
            return " ".join(parts)

        def integer_words(n):
            if n == 0:
                return "zero"
            chunks = []
            scales = ["", "thousand", "million", "billion", "trillion"]
            scale_index = 0
            while n:
                chunk = n % 1000
                if chunk:
                    words = under_thousand(chunk)
                    scale = scales[scale_index] if scale_index < len(scales) else ""
                    chunks.append((words + (" " + scale if scale else "")).strip())
                n //= 1000
                scale_index += 1
            return " ".join(reversed(chunks))

        amount = Decimal(str(value or 0)).quantize(Decimal("0.01"))
        whole = int(abs(amount))
        cents = int((abs(amount) * 100) % 100)
        prefix = "minus " if amount < 0 else ""
        return (
            f"{prefix}{integer_words(whole).title()} Pesos "
            f"and {integer_words(cents).title()} Centavos Only"
        )

    # ------------------------------------------------------------------
    # Page geometry — copied from the official form
    #   Legal portrait (8.5 x 13 in). The form is 10,348 twips (517.4 pt)
    #   wide; every column below is the template's own width in twips / 20.
    # ------------------------------------------------------------------
    def tw(twips):
        return twips / 20.0

    W = tw(10348)
    # Philippine long bond / folio: 8.5 x 13 in (ReportLab's `legal` is 14 in tall).
    LONG_BOND = (8.5 * 72, 13 * 72)
    side_margin = (LONG_BOND[0] - W) / 2.0
    LINE = 0.75
    PAD = 5.4  # template cell side padding

    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=LONG_BOND,
        leftMargin=side_margin,
        rightMargin=side_margin,
        topMargin=34,
        bottomMargin=24,
        title=f"Purchase Order {po.po_number}",
        author=tenant.organization_name or "ProTrack",
    )

    def base_style(extra=None):
        cmds = [
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("LEFTPADDING", (0, 0), (-1, -1), PAD),
            ("RIGHTPADDING", (0, 0), (-1, -1), PAD),
            ("TOPPADDING", (0, 0), (-1, -1), 1),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
        ]
        return TableStyle(cmds + (extra or []))

    story = []

    # ------------------------------------------------------------------
    # 1. Control row: logo | Reference | Effectivity | Revision
    # ------------------------------------------------------------------
    logo_cell = para(tenant.organization_name or "", "POCellCenter")
    logo_url = str(getattr(tenant, "logo_url", None) or "").strip()
    if logo_url.startswith(("https://", "http://")):
        try:
            logo_response = requests.get(
                logo_url,
                timeout=(4, 12),
                allow_redirects=True,
                headers={"User-Agent": "Mozilla/5.0 ProTrack-PDF/1.0"},
            )
            logo_response.raise_for_status()
            logo_bytes = logo_response.content
            if not logo_bytes or len(logo_bytes) > 5_000_000:
                raise ValueError("Tenant logo is empty or exceeds the 5 MB limit.")
            logo_stream = BytesIO(logo_bytes)
            logo_stream.seek(0)
            logo_cell = Image(
                logo_stream, width=40, height=40, kind="proportional", hAlign="CENTER"
            )
        except Exception:
            # Don't break PO export if the logo URL is stale or unreachable.
            logo_cell = para(tenant.organization_name or "", "POCellCenter")

    control = Table(
        [[
            logo_cell,
            para("Reference No.:  BatStateU-FO-PRO-03"),
            para("Effectivity Date: May 18, 2022"),
            para("Revision No.: 03"),
        ]],
        colWidths=[tw(1147), tw(3688), tw(3463), tw(2050)],
        rowHeights=[46],
    )
    control.setStyle(base_style([("GRID", (0, 0), (-1, -1), LINE, colors.black)]))
    story.append(control)

    # ------------------------------------------------------------------
    # 2. Title row (grey bar, only the PURCHASE ORDER cell is shaded)
    # ------------------------------------------------------------------
    title_table = Table(
        [[para("Title:"), para("PURCHASE ORDER", "POCellBoldCenter")]],
        colWidths=[tw(1147), tw(9201)],
        rowHeights=[20],
    )
    title_table.setStyle(base_style([
        ("GRID", (0, 0), (-1, -1), LINE, colors.black),
        ("BACKGROUND", (1, 0), (1, 0), colors.Color(0.75, 0.75, 0.75)),
    ]))
    story.append(title_table)

    # ------------------------------------------------------------------
    # 3. Supplier / PO details (label cell + value cell, like the form)
    # ------------------------------------------------------------------
    supplier_address = getattr(supplier, "address", None) or ""
    supplier_phone = (
        getattr(supplier, "phone_number", None)
        or getattr(supplier, "mobile_number", None)
        or getattr(supplier, "telephone_no", None)
        or getattr(supplier, "phone", None)
        or ""
    )
    supplier_email = (
        getattr(supplier, "email", None)
        or getattr(getattr(supplier, "user", None), "email", None)
        or ""
    )

    from django.db.models import Q

    supplier_tin = (
        getattr(supplier, "tin", None)
        or getattr(supplier, "tin_number", None)
        or getattr(supplier, "tax_identification_number", None)
        or ""
    )
    if not supplier_tin:
        try:
            tin_document = (
                supplier.documents
                .filter(status="APPROVED")
                .filter(
                    Q(requirement__name__icontains="TIN")
                    | Q(document_number__startswith="TIN-")
                )
                .exclude(document_number__isnull=True)
                .exclude(document_number__exact="")
                .order_by("-uploaded_at")
                .first()
            )
            if tin_document:
                supplier_tin = tin_document.document_number
        except Exception:
            supplier_tin = ""

    # Get the Procurement Activity associated with this PO.
    activity = po.procurement_activity if po.procurement_activity_id else None

    # For RFQ-based POs, the Procurement Activity may need to be
    # retrieved through the Purchase Request.
    if not activity and po.rfq_id:
        activity = ProcurementActivity.objects.filter(
            purchase_request=po.rfq.purchase_request,
            tenant=po.tenant,
        ).first()

    procurement_method = (
        activity.procurement_method
        if activity
        else ""
    ) or ""

    print(procurement_method)

    dw = [tw(1638), tw(5130), tw(1350), tw(2230)]
    detail_rows = [
        [para("External Provider:"), para(supplier.company_name or ""),
         para("P.O. No.:"), para(po.po_number or "")],
        [para("Address:"), para(supplier_address),
         para("Date:"), para(date_value(po.issued_at or po.created_at))],
        [para("E-mail address:"), para(supplier_email),
         para("Mode of Procurement:"), para(procurement_method)],
        [para("Telephone No.:"), para(supplier_phone), "", ""],
        [para("TIN:"), para(supplier_tin), "", ""],
    ]
    min_h = [22, 22, 22, 25.2, 22.5]
    detail_heights = []
    for i, row in enumerate(detail_rows):
        h = min_h[i]
        h = max(h, text_h(row[0], dw[0]), text_h(row[2], dw[2]) if row[2] != "" else 0)
        value_w = dw[1] if row[2] != "" else dw[1] + dw[2] + dw[3]
        h = max(h, text_h(row[1], value_w))
        if row[3] != "":
            h = max(h, text_h(row[3], dw[3]))
        detail_heights.append(h)

    details_table = Table(detail_rows, colWidths=dw, rowHeights=detail_heights)
    details_table.setStyle(base_style([
        ("GRID", (0, 0), (-1, -1), LINE, colors.black),
        ("SPAN", (1, 3), (3, 3)),
        ("SPAN", (1, 4), (3, 4)),
    ]))
    story.append(details_table)

    # ------------------------------------------------------------------
    # 4. "Gentlemen:" box
    # ------------------------------------------------------------------
    gentlemen = Table(
        [[[
            para("Gentlemen:"),
            Spacer(1, 11.5),
            para("Please furnish this office the following articles subject to the "
                 "terms and conditions contained herein:"),
        ]]],
        colWidths=[W],
        rowHeights=[58],
    )
    gentlemen.setStyle(base_style([("BOX", (0, 0), (-1, -1), LINE, colors.black)]))
    story.append(gentlemen)

    # ------------------------------------------------------------------
    # 5. Delivery / payment terms
    # ------------------------------------------------------------------
    delivery_widths = [tw(1818), tw(3356), tw(1504), tw(3670)]
    delivery_rows = [
        [
            para("Place of Delivery:"),
            para(getattr(po, "delivery_address", "") or ""),
            para("Delivery Term:"),
            para(getattr(po, "delivery_term", "") or ""),
        ],
        [
            para("Date of Delivery:"),
            para(date_value(getattr(po, "delivery_date", None))),
            para("Payment Term:"),
            para(getattr(po, "payment_terms", "") or ""),
        ],
    ]

    # Allow long addresses and payment terms to wrap without clipping.
    delivery_heights = []
    for row in delivery_rows:
        height = 21.6
        for cell_para, cell_width in zip(row, delivery_widths):
            height = max(height, text_h(cell_para, cell_width, hpad=10.8, vpad=3))
        delivery_heights.append(height)

    delivery = Table(
        delivery_rows,
        colWidths=delivery_widths,
        rowHeights=delivery_heights,
    )
    delivery.setStyle(base_style([
        ("GRID", (0, 0), (-1, -1), LINE, colors.black),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    story.append(delivery)

    # ------------------------------------------------------------------
    # 6. Items table: Stock No. | Unit | Item Description | Qty. | Unit Cost | Amount
    # ------------------------------------------------------------------
    iw = [tw(738), tw(1080), tw(4590), tw(720), tw(1495), tw(1725)]
    item_rows = [[
        para("Stock No.", "POCellBoldCenter"),
        para("Unit", "POCellBoldCenter"),
        para("Item Description", "POCellBoldCenter"),
        para("Qty.", "POCellBoldCenter"),
        para("Unit Cost", "POCellBoldCenter"),
        para("Amount", "POCellBoldCenter"),
    ]]
    item_heights = [23]

    for item in pr_items:
        quantity = Decimal(str(getattr(item, "quantity", 0) or 0))
        unit_cost = Decimal(str(getattr(item, "unit_cost", 0) or 0))
        line_total = quantity * unit_cost
        description = str(getattr(item, "item_name", "") or "")
        specification = str(getattr(item, "specification", "") or "")
        desc_para = (
            para_with_breaks(description, specification, style="POItem")
            if specification else para(description, "POItem")
        )
        row = [
            para("", "POItem"),
            para(getattr(item, "unit", "") or "", "POItemCenter"),
            desc_para,
            para(f"{quantity:,.2f}", "POItemCenter"),
            para(peso(unit_cost), "POItemRight"),
            para(peso(line_total), "POItemRight"),
        ]
        item_rows.append(row)
        item_heights.append(max(12, text_h(desc_para, iw[2], hpad=4, vpad=4)))

    # The form has 13 empty rows; keep at least that many.
    while len(item_rows) < 14:
        item_rows.append([para("", "POItem") for _ in range(6)])
        item_heights.append(12)

    items_table = Table(item_rows, colWidths=iw, rowHeights=item_heights, repeatRows=1)
    items_table.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), LINE, colors.black),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 2),
        ("RIGHTPADDING", (0, 0), (-1, -1), 2),
        ("TOPPADDING", (0, 0), (-1, -1), 1),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
    ]))
    story.append(items_table)

    # ------------------------------------------------------------------
    # 7. Total amount in words (official PO amount, not the item sum)
    # ------------------------------------------------------------------
    total_amount = Decimal(str(po.amount or 0))
    total_table = Table(
        [[
            Paragraph(
                "<b>(TOTAL AMOUNT IN WORDS):</b> " + escape(amount_in_words(total_amount)),
                styles["POCell"],
            ),
            para(peso(total_amount), "POCellBoldRight"),
        ]],
        colWidths=[W - 140, 140],
        rowHeights=[46],
    )
    total_table.setStyle(base_style([
        ("BOX", (0, 0), (-1, -1), LINE, colors.black),
        ("RIGHTPADDING", (1, 0), (1, 0), 22),
    ]))

    # ------------------------------------------------------------------
    # 8. Penalty clause + signature blocks (one bordered box)
    # ------------------------------------------------------------------
    left_w = 363
    right_col = [
        Spacer(1, 7),
        raw("Very truly yours,<br/>By authority of University President"),
        Spacer(1, 26),
        para("_" * 27, "POCellCenter"),
        para("NAME", "POCellBoldCenter"),
        para("Authorized Official", "POCellCenter"),
    ]
    left_col = [
        Spacer(1, 80),
        para("Conforme:"),
        Spacer(1, 14),
        para("_" * 40),
        para("Signature over Printed Name of External Provider"),
        Spacer(1, 12),
        para("_" * 30),
        para("Date", "PODateLabel"),
    ]
    terms = Table(
        [
            [para(
                "In case of failure to make the full delivery within the time specified "
                "above, a penalty of one-tenth (1/10) of one (1) percent for every day "
                "of delay shall be imposed."
            ), ""],
            [left_col, right_col],
        ],
        colWidths=[left_w, W - left_w],
        rowHeights=[46, 166],
    )
    terms.setStyle(TableStyle([
        ("BOX", (0, 0), (-1, -1), LINE, colors.black),
        ("SPAN", (0, 0), (1, 0)),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), PAD + 2),
        ("RIGHTPADDING", (0, 0), (0, 1), 0),
        ("RIGHTPADDING", (1, 0), (1, 1), 0),
        ("LEFTPADDING", (1, 1), (1, 1), 0),
        ("TOPPADDING", (0, 0), (-1, 0), 12),
        ("TOPPADDING", (0, 1), (-1, 1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
    ]))

    # ------------------------------------------------------------------
    # 9. Accounting block: Funds Available | ALOBS No. / Amount / Fund Source
    # ------------------------------------------------------------------
    funds_left = [
        Spacer(1, 7),
        para("Funds Available:"),
        Spacer(1, 17),
        para("_" * 31, "POCellCenter"),
        para("NAME", "POCellBoldCenter"),
        para("Assistant Director, Accounting", "POCellCenter"),
    ]
    accounting = Table(
        [
            [funds_left, para("ALOBS No."+":"), para("")],
            ["", para("Amount:"), para("")],
            ["", para("Fund Source:"), para("")],
        ],
        colWidths=[tw(5174), tw(1414), tw(3760)],
        rowHeights=[26, 27, 27],
    )
    accounting.setStyle(base_style([
        ("GRID", (0, 0), (-1, -1), LINE, colors.black),
        ("SPAN", (0, 0), (0, 2)),
        ("VALIGN", (0, 0), (0, 0), "TOP"),
        ("TOPPADDING", (0, 0), (0, 0), 0),
    ]))

    # ------------------------------------------------------------------
    # 10. Footer note (outside the box)
    # ------------------------------------------------------------------
    note = Table(
        [[
            [para("Note:", "PONote"),
             para("External Provider is the same as Supplier", "PONoteIndent")],
            para("Tracking Number:" + "_" * 22, "PONote"),
        ]],
        colWidths=[W / 2, W / 2],
    )
    note.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (0, 0), 25),
        ("LEFTPADDING", (1, 0), (1, 0), 43),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
    ]))

    # Keep the lower half of the form together so it never splits mid-signature.
    story.append(KeepTogether([total_table, terms, accounting]))
    story.append(Spacer(1, 8))
    story.append(note)

    doc.build(story)
    buffer.seek(0)

    response = HttpResponse(buffer.getvalue(), content_type="application/pdf")
    response["Content-Disposition"] = f'attachment; filename="{po.po_number}.pdf"'
    return response

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def download_po_docx(request, po_id):
    """
    Export an editable Word version of the BatStateU-FO-PRO-03 (Rev. 03)
    Purchase Order form. The form is built as ONE table that uses the same
    15-column grid as the official template, so every row lines up exactly.
    Supports RFQ-based and Procurement Activity-based Purchase Orders.
    """


    try:
        po = (
            PurchaseOrder.objects
            .select_related(
                "tenant",
                "supplier",
                "supplier__user",
                "rfq",
                "rfq__purchase_request",
                "procurement_activity",
                "procurement_activity__purchase_request",
            )
            .get(id=po_id, tenant=request.user.tenant)
        )
    except PurchaseOrder.DoesNotExist:
        return Response(
            {"success": False, "message": "Purchase Order not found."},
            status=404,
        )

    if not (
        request.user.is_superuser
        or request.user.role in {
            "SUPER_ADMIN",
            "TENANT_ADMIN",
            "PROCUREMENT_HEAD",
            "PROCUREMENT_STAFF",
        }
    ):
        return Response(
            {
                "success": False,
                "message": "You are not authorized to export this PO.",
            }, status=403,
        )

    tenant = po.tenant
    supplier = po.supplier

    # Resolve the Purchase Request for both supported workflows.
    if po.rfq_id:
        pr = po.rfq.purchase_request
    elif po.procurement_activity_id:
        pr = po.procurement_activity.purchase_request
    else:
        pr = None

    pr_items = list(pr.items.all()) if pr else []

    # ---------------------------------------------------------
    # Data helpers (unchanged logic)
    # ---------------------------------------------------------
    def peso(value):
        try:
            amount = Decimal(str(value or 0))
        except (InvalidOperation, TypeError, ValueError):
            amount = Decimal("0")
        return f"Php {amount:,.2f}"

    def date_value(value):
        return value.strftime("%B %d, %Y") if value else ""

    def amount_in_words(value):
        ones = [
            "zero", "one", "two", "three", "four", "five",
            "six", "seven", "eight", "nine", "ten", "eleven",
            "twelve", "thirteen", "fourteen", "fifteen",
            "sixteen", "seventeen", "eighteen", "nineteen",
        ]
        tens = [
            "", "", "twenty", "thirty", "forty", "fifty",
            "sixty", "seventy", "eighty", "ninety",
        ]

        def under_thousand(number):
            parts = []
            if number >= 100:
                parts.extend([ones[number // 100], "hundred"])
                number %= 100
            if number >= 20:
                parts.append(tens[number // 10])
                if number % 10:
                    parts.append(ones[number % 10])
            elif number:
                parts.append(ones[number])
            return " ".join(parts)

        def integer_words(number):
            if number == 0:
                return "zero"
            chunks = []
            scales = ["", "thousand", "million", "billion", "trillion"]
            index = 0
            while number:
                chunk = number % 1000
                if chunk:
                    words = under_thousand(chunk)
                    scale = scales[index] if index < len(scales) else ""
                    chunks.append((words + (" " + scale if scale else "")).strip())
                number //= 1000
                index += 1
            return " ".join(reversed(chunks))

        amount = Decimal(str(value or 0)).quantize(Decimal("0.01"))
        whole = int(abs(amount))
        cents = int((abs(amount) * 100) % 100)
        prefix = "Minus " if amount < 0 else ""
        return (
            f"{prefix}{integer_words(whole).title()} Pesos "
            f"and {integer_words(cents).title()} Centavos Only"
        )

    supplier_address = getattr(supplier, "address", None) or ""
    supplier_phone = (
        getattr(supplier, "phone_number", None)
        or getattr(supplier, "mobile_number", None)
        or getattr(supplier, "telephone_no", None)
        or getattr(supplier, "phone", None)
        or ""
    )
    supplier_email = (
        getattr(supplier, "email", None)
        or getattr(getattr(supplier, "user", None), "email", None)
        or ""
    )
    supplier_tin = (
        getattr(supplier, "tin", None)
        or getattr(supplier, "tin_number", None)
        or getattr(supplier, "tax_identification_number", None)
        or ""
    )
    if not supplier_tin:
        try:
            tin_document = (
                supplier.documents
                .filter(status="APPROVED")
                .filter(
                    Q(requirement__name__icontains="TIN")
                    | Q(document_number__startswith="TIN-")
                )
                .exclude(document_number__isnull=True)
                .exclude(document_number__exact="")
                .order_by("-uploaded_at")
                .first()
            )
            if tin_document:
                supplier_tin = tin_document.document_number
        except Exception:
            supplier_tin = ""

    activity = po.procurement_activity
    if not activity and po.rfq_id:
        activity = ProcurementActivity.objects.filter(
            purchase_request=po.rfq.purchase_request,
            tenant=po.tenant,
        ).first()
    procurement_method = (
        getattr(activity, "procurement_method", "") if activity else ""
    ) or ""

    total_amount = Decimal(str(po.amount or 0))

    # ---------------------------------------------------------
    # Page setup: 8.5 x 13 in long bond. The form is 10,348 twips
    # wide, so side margins are (12,240 - 10,348) / 2 = 946 twips.
    # ---------------------------------------------------------
    document = Document()
    section = document.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(13)
    section.left_margin = Twips(946)
    section.right_margin = Twips(946)
    section.top_margin = Inches(0.47)
    section.bottom_margin = Inches(0.33)
    section.header_distance = Inches(0.2)
    section.footer_distance = Inches(0.2)

    FONT = "Times New Roman"
    normal_style = document.styles["Normal"]
    normal_style.font.name = FONT
    normal_style.font.size = Pt(10)
    normal_style._element.get_or_add_rPr().get_or_add_rFonts().set(qn("w:eastAsia"), FONT)
    normal_style.paragraph_format.space_before = Pt(0)
    normal_style.paragraph_format.space_after = Pt(0)
    normal_style.paragraph_format.line_spacing = 1.0

    # ---------------------------------------------------------
    # The template's 15-column grid (twips) and the column span
    # of every cell in every row.
    # ---------------------------------------------------------
    GRID = [738, 409, 491, 180, 3017, 339, 1234, 180, 90, 90, 360, 990, 180, 325, 1725]
    TOTAL_W = sum(GRID)  # 10348

    SP_CONTROL = [(0, 1), (2, 4), (5, 12), (13, 14)]
    SP_TITLE = [(0, 1), (2, 14)]
    SP_DETAIL = [(0, 2), (3, 9), (10, 11), (12, 14)]
    SP_WIDE = [(0, 2), (3, 14)]
    SP_FULL = [(0, 14)]
    SP_DELIVERY = [(0, 3), (4, 5), (6, 8), (9, 14)]
    SP_ITEMS = [(0, 0), (1, 3), (4, 6), (7, 10), (11, 13), (14, 14)]
    SP_TOTAL = [(0, 11), (12, 14)]
    SP_SIGN = [(0, 10), (11, 14)]
    SP_FUNDS = [(0, 5), (6, 7), (8, 14)]

    n_items = max(13, len(pr_items))
    R_CONTROL, R_TITLE = 0, 1
    R_DETAIL = 2                      # rows 2-4
    R_WIDE = 5                        # rows 5-6 (telephone, TIN)
    R_GENT = 7
    R_DELIV = 8                       # rows 8-9
    R_ITEMHEAD = 10
    R_ITEM0 = 11
    R_TOTAL = R_ITEM0 + n_items
    R_PENALTY = R_TOTAL + 1
    R_SIGN = R_TOTAL + 2
    R_FUNDS = R_TOTAL + 3             # rows R_FUNDS .. R_FUNDS+2
    N_ROWS = R_FUNDS + 3

    table = document.add_table(rows=N_ROWS, cols=len(GRID))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False

    # ---- low-level XML helpers --------------------------------
    TCPR_ORDER = [
        "tcW", "gridSpan", "hMerge", "vMerge", "tcBorders", "shd",
        "noWrap", "tcMar", "textDirection", "tcFitText", "vAlign", "hideMark",
    ]

    def put_tcpr(cell, element):
        """Insert a tcPr child in schema order (Word is strict about this)."""
        tc_pr = cell._tc.get_or_add_tcPr()
        name = element.tag.split("}")[1]
        for old in tc_pr.findall(qn("w:" + name)):
            tc_pr.remove(old)
        position = TCPR_ORDER.index(name)
        for child in list(tc_pr):
            child_name = child.tag.split("}")[1]
            if child_name in TCPR_ORDER and TCPR_ORDER.index(child_name) > position:
                child.addprevious(element)
                return
        tc_pr.append(element)

    def set_borders(cell, top=True, left=True, bottom=True, right=True):
        borders = OxmlElement("w:tcBorders")
        for side, enabled in (("top", top), ("left", left), ("bottom", bottom), ("right", right)):
            node = OxmlElement("w:" + side)
            if enabled:
                node.set(qn("w:val"), "single")
                node.set(qn("w:sz"), "6")
                node.set(qn("w:space"), "0")
                node.set(qn("w:color"), "000000")
            else:
                node.set(qn("w:val"), "nil")
            borders.append(node)
        put_tcpr(cell, borders)

    def set_margins(cell, top=20, left=108, bottom=20, right=108):
        margins = OxmlElement("w:tcMar")
        for side, value in (("top", top), ("left", left), ("bottom", bottom), ("right", right)):
            node = OxmlElement("w:" + side)
            node.set(qn("w:w"), str(value))
            node.set(qn("w:type"), "dxa")
            margins.append(node)
        put_tcpr(cell, margins)

    def set_shading(cell, fill="C0C0C0"):
        shading = OxmlElement("w:shd")
        shading.set(qn("w:val"), "clear")
        shading.set(qn("w:color"), "auto")
        shading.set(qn("w:fill"), fill)
        put_tcpr(cell, shading)

    def style_run(run, size=10, bold=False, italic=False):
        run.bold = bold
        run.italic = italic
        run.font.name = FONT
        run.font.size = Pt(size)
        run._element.get_or_add_rPr().get_or_add_rFonts().set(qn("w:eastAsia"), FONT)

    def write(cell, text="", size=10, bold=False, italic=False,
              align=WD_ALIGN_PARAGRAPH.LEFT, space_before=0, first=True, left_indent=None):
        """Write text into a cell. first=True reuses the empty first paragraph."""
        paragraph = cell.paragraphs[0] if first else cell.add_paragraph()
        paragraph.alignment = align
        paragraph.paragraph_format.space_before = Pt(space_before)
        paragraph.paragraph_format.space_after = Pt(0)
        paragraph.paragraph_format.line_spacing = 1.0
        if left_indent is not None:
            paragraph.paragraph_format.left_indent = Pt(left_indent)
        style_run(paragraph.add_run("" if text is None else str(text)), size, bold, italic)
        return paragraph

    # ---- fixed table geometry ----------------------------------
    tbl_pr = table._tbl.tblPr
    tbl_w = tbl_pr.find(qn("w:tblW"))
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.insert(0, tbl_w)
    tbl_w.set(qn("w:w"), str(TOTAL_W))
    tbl_w.set(qn("w:type"), "dxa")
    # Schema order inside tblPr: ... tblW, jc, ..., tblInd, ..., tblLayout, ...
    for old in tbl_pr.findall(qn("w:tblInd")):
        tbl_pr.remove(old)
    tbl_ind = OxmlElement("w:tblInd")
    tbl_ind.set(qn("w:w"), "0")
    tbl_ind.set(qn("w:type"), "dxa")
    layout = tbl_pr.find(qn("w:tblLayout"))
    if layout is not None:
        layout.addprevious(tbl_ind)
    else:
        tbl_pr.append(tbl_ind)

    # python-docx's default template omits a required attribute on <w:zoom>.
    zoom = document.settings.element.find(qn("w:zoom"))
    if zoom is not None and zoom.get(qn("w:percent")) is None:
        zoom.set(qn("w:percent"), "100")

    # python-docx writes equal grid columns; replace with the template's.
    for grid_col, width in zip(table._tbl.tblGrid.findall(qn("w:gridCol")), GRID):
        grid_col.set(qn("w:w"), str(width))

    def row_cells(r, spans):
        """Merge a row into the given column spans and return its cells."""
        cells = []
        for start, end in spans:
            if end > start:
                table.cell(r, start).merge(table.cell(r, end))
            cell = table.cell(r, start)
            cell.width = Twips(sum(GRID[start:end + 1]))
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_margins(cell)
            cells.append(cell)
        return cells

    def row_height(r, points):
        row = table.rows[r]
        row.height = Pt(points)
        row.height_rule = WD_ROW_HEIGHT_RULE.AT_LEAST

    # ---------------------------------------------------------
    # 1. Document-control row: logo | reference | effectivity | revision
    # ---------------------------------------------------------
    c = row_cells(R_CONTROL, SP_CONTROL)
    row_height(R_CONTROL, 46)
    for cell in c:
        set_borders(cell)

    logo_cell = c[0]
    org_name = tenant.organization_name or ""
    logo_url = str(getattr(tenant, "logo_url", None) or "").strip()
    logo_added = False
    if logo_url.startswith(("https://", "http://")):
        try:
            import requests

            logo_response = requests.get(
                logo_url,
                timeout=(4, 12),
                allow_redirects=True,
                headers={"User-Agent": "Mozilla/5.0 ProTrack-Word/1.0"},
            )
            logo_response.raise_for_status()
            logo_bytes = logo_response.content
            content_type = logo_response.headers.get("Content-Type", "")
            if (
                logo_bytes
                and len(logo_bytes) <= 5_000_000
                and content_type.startswith("image/")
            ):
                logo_par = logo_cell.paragraphs[0]
                logo_par.alignment = WD_ALIGN_PARAGRAPH.CENTER
                logo_par.paragraph_format.space_after = Pt(0)
                logo_par.add_run().add_picture(BytesIO(logo_bytes), width=Pt(40))
                logo_added = True
        except Exception:
            logo_added = False
    if not logo_added:
        write(logo_cell, org_name, size=8, align=WD_ALIGN_PARAGRAPH.CENTER)

    write(c[1], "Reference No.:  BatStateU-FO-PRO-03")
    write(c[2], "Effectivity Date: May 18, 2022")
    write(c[3], "Revision No.: 03")

    # ---------------------------------------------------------
    # 2. Title row (only the PURCHASE ORDER cell is grey)
    # ---------------------------------------------------------
    c = row_cells(R_TITLE, SP_TITLE)
    row_height(R_TITLE, 20)
    for cell in c:
        set_borders(cell)
    write(c[0], "Title:")
    write(c[1], "PURCHASE ORDER", bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_shading(c[1])

    # ---------------------------------------------------------
    # 3. Supplier / PO details (label cell + value cell)
    # ---------------------------------------------------------
    detail_rows = [
        ("External Provider:", getattr(supplier, "company_name", ""), "P.O. No.:", po.po_number),
        ("Address:", supplier_address, "Date:", date_value(po.issued_at or po.created_at)),
        ("E-mail address:", supplier_email, "Mode of Procurement:", procurement_method),
    ]
    for offset, (l1, v1, l2, v2) in enumerate(detail_rows):
        r = R_DETAIL + offset
        c = row_cells(r, SP_DETAIL)
        row_height(r, 22)
        for cell in c:
            set_borders(cell)
        write(c[0], l1)
        write(c[1], v1)
        write(c[2], l2)
        write(c[3], v2)

    for offset, (label, value, height) in enumerate(
        [("Telephone No.:", supplier_phone, 25.2), ("TIN:", supplier_tin, 22.5)]
    ):
        r = R_WIDE + offset
        c = row_cells(r, SP_WIDE)
        row_height(r, height)
        for cell in c:
            set_borders(cell)
        write(c[0], label)
        write(c[1], value)

    # ---------------------------------------------------------
    # 4. "Gentlemen:" box
    # ---------------------------------------------------------
    c = row_cells(R_GENT, SP_FULL)
    row_height(R_GENT, 58)
    set_borders(c[0])
    write(c[0], "Gentlemen:")
    write(
        c[0],
        "Please furnish this office the following articles subject to the "
        "terms and conditions contained herein:",
        space_before=11.5,
        first=False,
    )

    # ---------------------------------------------------------
    # 5. Delivery / payment terms
    # ---------------------------------------------------------
    delivery_rows = [
        (
            "Place of Delivery:",
            getattr(po, "delivery_address", "") or "",
            "Delivery Term:",
            getattr(po, "delivery_term", "") or "",
        ),
        (
            "Date of Delivery:",
            date_value(getattr(po, "delivery_date", None)),
            "Payment Term:",
            getattr(po, "payment_terms", "") or "",
        ),
    ]

    for offset, (l1, v1, l2, v2) in enumerate(delivery_rows):
        r = R_DELIV + offset
        c = row_cells(r, SP_DELIVERY)
        # AT_LEAST allows Word to expand rows when long terms or addresses wrap.
        row_height(r, 21.6)
        for cell in c:
            set_borders(cell)
        write(c[0], l1)
        write(c[1], v1)
        write(c[2], l2)
        write(c[3], v2)

    # ---------------------------------------------------------
    # 6. Items table
    # ---------------------------------------------------------
    c = row_cells(R_ITEMHEAD, SP_ITEMS)
    row_height(R_ITEMHEAD, 23)
    for cell, header in zip(c, ["Stock No.", "Unit", "Item Description", "Qty.", "Unit Cost", "Amount"]):
        set_borders(cell)
        write(cell, header, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)

    for index in range(n_items):
        r = R_ITEM0 + index
        c = row_cells(r, SP_ITEMS)
        row_height(r, 12)
        for cell in c:
            set_borders(cell)
            set_margins(cell, top=10, left=40, bottom=10, right=40)

        if index >= len(pr_items):
            continue  # keep the form's blank rows

        item = pr_items[index]
        quantity = Decimal(str(getattr(item, "quantity", 0) or 0))
        unit_cost = Decimal(str(getattr(item, "unit_cost", 0) or 0))
        line_total = quantity * unit_cost
        description = str(getattr(item, "item_name", "") or "")
        specification = str(getattr(item, "specification", "") or "")
        if specification:
            description = f"{description}\n{specification}"

        values = [
            ("", WD_ALIGN_PARAGRAPH.LEFT),
            (getattr(item, "unit", "") or "", WD_ALIGN_PARAGRAPH.CENTER),
            (description, WD_ALIGN_PARAGRAPH.LEFT),
            (f"{quantity:,.2f}", WD_ALIGN_PARAGRAPH.CENTER),
            (peso(unit_cost), WD_ALIGN_PARAGRAPH.RIGHT),
            (peso(line_total), WD_ALIGN_PARAGRAPH.RIGHT),
        ]
        for cell, (value, align) in zip(c, values):
            write(cell, value, size=9, align=align)

    # ---------------------------------------------------------
    # 7. Total amount in words (official PO amount)
    # ---------------------------------------------------------
    c = row_cells(R_TOTAL, SP_TOTAL)
    row_height(R_TOTAL, 46)
    set_borders(c[0], right=False)
    set_borders(c[1], left=False)
    set_margins(c[1], right=440)
    words_par = write(c[0], "(TOTAL AMOUNT IN WORDS): ", bold=True)
    style_run(words_par.add_run(amount_in_words(total_amount)))
    write(c[1], peso(total_amount), bold=True, align=WD_ALIGN_PARAGRAPH.RIGHT)

    # ---------------------------------------------------------
    # 8. Penalty clause and signature blocks (one open box)
    # ---------------------------------------------------------
    c = row_cells(R_PENALTY, SP_FULL)
    row_height(R_PENALTY, 46)
    set_borders(c[0], top=False, bottom=False)
    c[0].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
    set_margins(c[0], top=240, left=150)
    write(
        c[0],
        "In case of failure to make the full delivery within the time specified "
        "above, a penalty of one-tenth (1/10) of one (1) percent for every day "
        "of delay shall be imposed.",
    )

    c = row_cells(R_SIGN, SP_SIGN)
    row_height(R_SIGN, 166)
    left, right = c
    set_borders(left, top=False, right=False)
    set_borders(right, top=False, left=False)
    for cell in (left, right):
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
        set_margins(cell, top=0, left=150, bottom=0, right=0)

    write(left, "Conforme:", space_before=80)
    write(left, "_" * 40, space_before=14, first=False)
    write(left, "Signature over Printed Name of External Provider", first=False)
    write(left, "_" * 30, space_before=12, first=False)
    write(left, "Date", first=False, left_indent=67)

    write(right, "Very truly yours,", space_before=7)
    write(right, "By authority of University President", first=False)
    write(right, "_" * 27, space_before=26, first=False, align=WD_ALIGN_PARAGRAPH.CENTER)
    write(right, "NAME", bold=True, first=False, align=WD_ALIGN_PARAGRAPH.CENTER)
    write(right, "Authorized Official", first=False, align=WD_ALIGN_PARAGRAPH.CENTER)
    set_margins(right, top=0, left=0, bottom=0, right=0)

    # ---------------------------------------------------------
    # 9. Accounting block
    # ---------------------------------------------------------
    for offset in range(3):
        c = row_cells(R_FUNDS + offset, SP_FUNDS)
        row_height(R_FUNDS + offset, [26, 27, 27][offset])
        for cell in c:
            set_borders(cell)

    funds = table.cell(R_FUNDS, 0).merge(table.cell(R_FUNDS + 2, 0))
    funds.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
    set_borders(funds)
    set_margins(funds, top=0)
    write(funds, "Funds Available:", space_before=7)
    write(funds, "_" * 31, space_before=17, first=False, align=WD_ALIGN_PARAGRAPH.CENTER)
    write(funds, "NAME", bold=True, first=False, align=WD_ALIGN_PARAGRAPH.CENTER)
    write(funds, "Assistant Director, Accounting", first=False, align=WD_ALIGN_PARAGRAPH.CENTER)

    for offset, label in enumerate(["ALOBS No.:", "Amount:", "Fund Source:"]):
        write(table.cell(R_FUNDS + offset, 6), label)

    # ---------------------------------------------------------
    # 10. Footer note (outside the box)
    # ---------------------------------------------------------
    note1 = document.add_paragraph()
    note1.paragraph_format.space_before = Pt(8)
    note1.paragraph_format.space_after = Pt(0)
    note1.paragraph_format.left_indent = Pt(25)
    note1.paragraph_format.tab_stops.add_tab_stop(Pt(302))
    style_run(note1.add_run("Note:\tTracking Number:" + "_" * 22), italic=True)

    note2 = document.add_paragraph()
    note2.paragraph_format.space_before = Pt(0)
    note2.paragraph_format.space_after = Pt(0)
    note2.paragraph_format.left_indent = Pt(35)
    style_run(note2.add_run("External Provider is the same as Supplier"), italic=True)

    # ---------------------------------------------------------
    # Return editable Word document
    # ---------------------------------------------------------
    buffer = BytesIO()
    document.save(buffer)
    buffer.seek(0)

    response = HttpResponse(
        buffer.getvalue(),
        content_type=(
            "application/vnd.openxmlformats-officedocument."
            "wordprocessingml.document"
        ),
    )
    response["Content-Disposition"] = f'attachment; filename="{po.po_number}.docx"'
    return response

