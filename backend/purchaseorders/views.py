from django.utils import timezone
from django.db import transaction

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
                "supplier",
                "supplier__user",
            )
            .prefetch_related(
                "documents",
                "rfq__awarded_quotation__items__pr_item",
                "rfq__purchase_request__items",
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
        .filter(
            tenant=request.user.tenant
        )
        .select_related(
            "rfq",
            "rfq__purchase_request",
            "rfq__purchase_request__department",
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
                'success': False,
                'message': 'Draft PO not found'
            }, status = 404
        )

    if po.rfq.status != "AWARDED":
        return Response(
            {
                "success": False,
                "message": "The Purchase Order can only be issued for an awarded RFQ",
            }, status=400,
        )

    evaluation = getattr(po.rfq, "evaluation", None)

    if evaluation is None or evaluation.status != "APPROVED":
        return Response(
            {
                "success": False,
                "message": "The RFQ award must have an approved quotation evaluation.",
            }, status=400,
        )

    
    if po.rfq.awarded_supplier_id != po.supplier_id:
        return Response(
            {
                "success": False,
                "message": "The Purchase Order supplier does not match the awarded supplier",
            }, status=400,
        )

    
    with transaction.atomic():
        po.status = 'ISSUED'
        po.issued_at = timezone.now()
        po.save(update_fields=[
            "status",
            "issued_at"
        ])

        # The PO is now an active procurement commitment.
        commit_purchase_order_budget(po)

        create_audit_log(
            tenant = request.user.tenant,
            user = request.user,
            module = 'PURCHASE_ORDER',
            action = 'ISSUED',
            record_id = po.id,
            description = f'Purchase Order {po.po_number} issued to {po.supplier.company_name}'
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

    return Response({
        'success': True,
        'message': 'Purchase Order issued successfully',
        'data': serializer.data
    })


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
            .select_related("rfq", "supplier")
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

        po.status = "ACCEPTED"
        po.accepted_at = timezone.now()

        po.save(update_fields=[
            "status",
            "accepted_at"
        ])

        # Supplier acceptance is the end of the current ProTrack workflow.
        activity = ProcurementActivity.objects.filter(
            tenant=request.user.tenant,
            purchase_request=po.rfq.purchase_request,
        ).first()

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
            .select_related("rfq", "supplier")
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

        # A supplier rejection terminates this procurement activity in the
        # current workflow. Any future re-award/recovery flow can be added
        # separately without changing the existing PO response contract.
        activity = ProcurementActivity.objects.filter(
            tenant=request.user.tenant,
            purchase_request=po.rfq.purchase_request,
        ).first()

        if activity is not None:
            activity.status = "CANCELLED"
            activity.remarks = remarks
            activity.save(update_fields=["status", "remarks"])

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
        )
        .order_by("-created_at")
    )

    data = []

    for po in purchase_orders:
        data.append({
            "id": str(po.id),
            "po_number": po.po_number,
            "rfq_number": po.rfq.rfq_number,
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

        po = (
            PurchaseOrder.objects
            .select_related(
                "rfq",
                "rfq__purchase_request",
                "rfq__awarded_quotation",
                "supplier",
                "supplier__user",
            )
            .prefetch_related(
                "documents",
                "rfq__awarded_quotation__items__pr_item",
                "rfq__purchase_request__items",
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
