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

from .models import PurchaseOrder, PurchaseOrderDocument

from .serializers import (
    PurchaseOrderSerializer,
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


@api_view(['POST'])
@permission_classes([IsProcurementHead])
def generate_po(request, rfq_id):

    try:

        rfq = RFQ.objects.get(
            id = rfq_id,
            status = 'AWARDED',
            tenant = request.user.tenant
        )

    except RFQ.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Awarded RFQ not found'
            }, status = 404
        )
    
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
            created_by = request.user
        )

        create_audit_log(
            tenant = request.user.tenant,
            user = request.user,
            module = 'PURCHASE_ORDER',
            action = 'GENERATED',
            record_id = po.id,
            description = f'Purchase Order {po.po_number} generated'
        )

    serializer = PurchaseOrderSerializer(po)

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
@permission_classes([IsAuthenticated])
def get_po(request, po_id):

    try:
        po = (
            PurchaseOrder.objects
            .select_related(
                "rfq",
                "rfq__purchase_request",
                "rfq__purchase_request__department",
                "supplier",
                "supplier__user",
            )
            .prefetch_related(
                "documents",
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

        po = PurchaseOrder.objects.get(
            id = po_id,
            tenant = request.user.tenant,
            status = 'DRAFT'
        )

    except PurchaseOrder.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Draft PO not found'
            }, status = 404
        )
    
    with transaction.atomic():
        po.status = 'ISSUED'
        po.issued_at = timezone.now()
        po.save(update_fields=[
            "status",
            "issued_at"
        ])

        create_audit_log(
            tenant = request.user.tenant,
            user = request.user,
            module = 'PURCHASE_ORDER',
            action = 'ISSUED',
            record_id = po.id,
            description = f'Purchase Order {po.po_number} issued'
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
        'message': 'PO issued successfully',
        'data': serializer.data
    })


@api_view(['PATCH'])
@permission_classes([IsSupplier])
def accept_po(request, po_id):

    try:

        po = PurchaseOrder.objects.get(
            id = po_id,
            tenant = request.user.tenant,
            supplier = request.user.supplier_profile,
            status = 'ISSUED'
        )

    except PurchaseOrder.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Issued PO not found'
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
        'success': True,
        'message': 'Purchase Order accepted'
    })

@api_view(['PATCH'])
@permission_classes([IsSupplier])
def reject_po(request, po_id):

    remarks = request.data.get(
        'remarks',
        ''
    )

    try:

        po = PurchaseOrder.objects.get(
            id = po_id,
            tenant = request.user.tenant,
            supplier = request.user.supplier_profile,
            status = 'ISSUED'
        )

    except PurchaseOrder.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Issued PO not found'
            }, status = 404
        )

    with transaction.atomic():

        po.status = "REJECTED"
        po.save(update_fields=[
            "status"
        ])

        create_audit_log(
            tenant = request.user.tenant,
            user = request.user,
            module = 'PURCHASE_ORDER',
            action = 'REJECTED',
            record_id = po.id,
            description = f'Purchase Order {po.po_number} rejected. {remarks}'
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
                message=(
                    f"Purchase Order {po.po_number} has been rejected by the supplier."
                ),
                notification_type="PO_REJECTED",
                reference_id=po.id,
            )

    return Response({
        'success': True,
        'message': 'Purchase Order rejected'
    })


@api_view(['GET'])
@permission_classes([IsSupplier])
def my_purchase_orders(request):

    try:

        profile = SupplierProfile.objects.get(user = request.user)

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
            supplier=profile
        )
        .select_related('rfq')
        .order_by('-created_at')
    )

    data = []

    for po in purchase_orders:

        data.append({
            'id': str(po.id),
            'po_number': po.po_number,
            'rfq_number': po.rfq.rfq_number,
            'amount': po.amount,
            'status': po.status,
            'issued_at': po.issued_at,
            'accepted_at': po.accepted_at,
            'created_at': po.created_at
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

        profile = SupplierProfile.objects.get(user = request.user)

        po = (
            PurchaseOrder.objects
            .select_related(
                "rfq",
                "rfq__purchase_request",
            )
            .prefetch_related(
                "rfq__purchase_request__items",
            )
            .get(
                id=po_id,
                tenant=request.user.tenant,
                supplier=profile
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
