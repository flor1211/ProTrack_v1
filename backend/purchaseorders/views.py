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
    UploadPODocumentSerializer,
    # UploadDeliveryReceiptSerializer,
    DeliverPurchaseOrderSerializer,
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
                message=(
                    f"Purchase Order {po.po_number} has been by the supplier."
                ),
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
            'issued_at': po.issued_at,
            'amount': po.amount,
            'status': po.status,
            'issued_at': po.issued_at,
            'accepted_at': po.accepted_at,
            'received_at': po.received_at,
            'delivered_at': po.delivered_at,
            'completed_at': po.completed_at,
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


@api_view(["PATCH"])
@permission_classes([IsSupplier])
def start_delivery(request, po_id):

    try:
        po = PurchaseOrder.objects.get(
            id=po_id,
            tenant=request.user.tenant,
            supplier=request.user.supplier_profile,
        )

    except PurchaseOrder.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Purchase Order not found."
            }, status=404
        )

    if po.status != "ACCEPTED":
        return Response(
            {
                "success": False,
                "message": "Only accepted purchase orders can start delivery."
            }, status=400
        )

    with transaction.atomic():
        po.status = "DELIVERY_IN_PROGRESS"
        po.delivery_started_at = timezone.now()
        po.save()

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PURCHASE_ORDER",
            action="DELIVERY_STARTED",
            record_id=po.id,
            description=f"Supplier started delivery for {po.po_number}"
        )

    procurement_staff = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_STAFF",
        is_active = True,
    )

    for user in procurement_staff:
        notify_user(
            user=user,
            title="Delivery Started",
            message=(
                f"Supplier has started delivery for Purchase Order {po.po_number}"
            ),
            notification_type="DELIVERY_STARTED",
            reference_id=po.id,
        )

    return Response(
        {
            "success": True,
            "message": "Delivery has been started.",
            "data": {
                "status": po.status,
                "delivery_started_at": po.delivery_started_at,
            }
        }
    )

@api_view(["GET"])
@permission_classes([IsProcurementStaff])
def delivery_list(request):

    purchase_orders = (
        PurchaseOrder.objects
        .filter(
            tenant = request.user.tenant,
            status__in = [
                "DELIVERY_IN_PROGRESS",
                "DELIVERED",
                "RECEIVED",
                "COMPLETED",
            ]
        )
        .select_related(
            "rfq",
            "rfq__purchase_request",
            "rfq__purchase_request__department",
            "supplier"
        )
        .order_by("-delivered_at", "-delivery_started_at")
    )

    serializer = PurchaseOrderListSerializer(
        purchase_orders,
        many=True
    )

    summary = {
        "total": purchase_orders.count(),
        "delivery_in_progress": purchase_orders.filter(
            status="DELIVERY_IN_PROGRESS"
        ).count(),
        "delivered": purchase_orders.filter(
            status="DELIVERED"
        ).count(),
        "received": purchase_orders.filter(
            status="RECEIVED"
        ).count(),
    }

    return Response({
        "success": True,
        "summary": summary,
        "count": purchase_orders.count(),
        "data": serializer.data,
    })


@api_view(["PATCH"])
@permission_classes([IsSupplier])
def deliver_purchase_order(request, po_id):

    serializer = DeliverPurchaseOrderSerializer(
        data=request.data
    )

    serializer.is_valid(raise_exception=True)

    try:

        po = PurchaseOrder.objects.get(
            id=po_id,
            tenant=request.user.tenant,
            supplier=request.user.supplier_profile
        )

    except PurchaseOrder.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Purchase Order not found."
            }, status=404
        )

    if po.status != "DELIVERY_IN_PROGRESS":
        return Response(
            {
                "success": False,
                "message": "Only purchase orders that are currently in delivery can be marked as delivered."
            }, status=400
        )

    with transaction.atomic():

        delivery_receipt = PurchaseOrderDocument.objects.create(
            purchase_order=po,
            document_type="DELIVERY_RECEIPT",
            reference_number=serializer.validated_data["delivery_receipt_number"],
            file_url=serializer.validated_data["delivery_receipt_url"],
            remarks=serializer.validated_data["remarks"],
            uploaded_by=request.user,
        )

        po.status = "DELIVERED"
        po.delivered_at = timezone.now()
        po.save()

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PURCHASE_ORDER",
            action="DELIVERED",
            record_id=po.id,
            description=f"Supplier completed delivery for Purchase Order {po.po_number}"
        )

        procurement_staff = User.objects.filter(
            tenant = request.user.tenant,
            role = "PROCUREMENT_STAFF",
            is_active = True,
        )

        for user in procurement_staff:
            notify_user(
                user = user,
                title = "Delivery Completed",
                message = (
                    f"Supplier has completed delivery for "
                    f"Purchase Order {po.po_number}"
                ),
                notification_type="DELIVERY_COMPLETED",
                reference_id=po.id,
            )

    return Response(
        {
            "success": True,
            "message": "Delivery completed successfully.",
            "data": {
                "purchase_order_id": str(po.id),
                "status": po.status,
                "delivery_receipt_number": delivery_receipt.reference_number,
                "delivery_receipt_file": delivery_receipt.file_url,
                "delivered_at": po.delivered_at,
            }
        }
    )

@api_view(["GET"])
@permission_classes([IsProcurementStaff])
def delivery_details(request, po_id):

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
                tenant=request.user.tenant,
                status__in=[
                    "DELIVERY_IN_PROGRESS",
                    "DELIVERED",
                    "RECEIVED",
                ]
            )
        )

    except PurchaseOrder.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Delivery not found."
            }, status=404
        )

    serializer = PurchaseOrderDetailsSerializer(po)

    return Response({
        "success": True,
        "data": serializer.data
    })

# @api_view(['PATCH'])
# @permission_classes([IsProcurementHead])
# def mark_delivered(request, po_id):

#     try:

#         po = PurchaseOrder.objects.get(
#             id = po_id,
#             status = 'ACCEPTED'
#         )
    
#     except PurchaseOrder.DoesNotExist:

#         return Response(
#             {
#                 'success': False,
#                 'message': 'Accepted PO not found'
#             }, status = 404
#         )
    
#     po.status = 'DELIVERED'
#     po.delivered_at = timezone.now()
#     po.save()

#     create_audit_log(

#         tenant = request.user.tenant,
#         user = request.user,
#         module = 'PURCHASE_ORDER',
#         action = 'DELIVERED',
#         record_id = po.id,
#         description = f'Purchase Order {po.po_number} marked delivered'
#     )

#     return Response({
#         'success': True,
#         'message': 'PO marked as delivered'
#     })


@api_view(['PATCH'])
@permission_classes([IsProcurementStaff])
def receive_delivery(request, po_id):

    try:

        po = PurchaseOrder.objects.get(
            id = po_id,
            tenant = request.user.tenant,
            status = 'DELIVERED'
        )

    except PurchaseOrder.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Delivered PO not found'
            }, status = 404
        )
    
    delivery_receipt_exists = (
        PurchaseOrderDocument.objects.filter(
            purchase_order = po,
            document_type = 'DELIVERY_RECEIPT'
        ).exists()
    )
    
    if not delivery_receipt_exists:

        return Response(
            {
                'success': False,
                'message': 'Delivery Receipt is required'
            }, status = 400
        )

    with transaction.atomic():

        po.status = "RECEIVED"
        po.received_at = timezone.now()
        po.received_by = request.user
        remarks = request.data.get("remarks", "")
        po.receiving_remarks = remarks

        po.save(update_fields=[
            "status",
            "received_at",
            "received_by",
            "receiving_remarks",
        ])

        create_audit_log(
            tenant = request.user.tenant,
            user = request.user,
            module = 'PURCHASE_ORDER',
            action = 'RECEIVED',
            record_id = po.id,
            description=(
                f"Delivery received for Purchase Order "
                f"{po.po_number}"
            )
        )

        notify_user(
            user=po.supplier.user,
            title="Delivery Received",
            message=(
                f"Your delivery for Purchase Order "
                f"{po.po_number} has been received."
            ),
            notification_type="DELIVERY_RECEIVED",
            reference_id=po.id,
        )

    return Response({
        "success": True,
        "message": "Delivery received successfully.",
        "data": {
            "po_id": str(po.id),
            "status": po.status,
            "received_at": po.received_at,
        }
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
@permission_classes([IsDepartmentHead])
def delivery_confirmation_list(request):

    purchase_orders = (
        PurchaseOrder.objects
        .filter(
            tenant=request.user.tenant,
            rfq__purchase_request__department=request.user.department,
            status__in=["RECEIVED", "COMPLETED"]
        )
        .select_related(
            "rfq",
            "rfq__purchase_request",
            "rfq__purchase_request__department",
            "supplier",
        )
        .order_by("-received_at")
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

@api_view(["GET"])
@permission_classes([IsDepartmentHead])
def delivery_confirmation_details(request, po_id):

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
                tenant=request.user.tenant,
                status__in=["RECEIVED", "COMPLETED"]
            )
        )

    except PurchaseOrder.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Delivery confirmation not found."
            }, status=404
        )

    serializer = PurchaseOrderDetailsSerializer(po)

    return Response({
        "success": True,
        "data": serializer.data
    })


@api_view(["PATCH"])
@permission_classes([IsDepartmentHead])
def confirm_delivery(request, po_id):

    remarks = request.data.get("remarks", "")

    try:

        po = PurchaseOrder.objects.get(
            id=po_id,
            tenant=request.user.tenant,
            status="RECEIVED"
        )

    except PurchaseOrder.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Delivery confirmation not found."
            },
            status=404
        )

    inspection_report_exists = (
        PurchaseOrderDocument.objects.filter(
            purchase_order=po,
            document_type="INSPECTION_REPORT"
        ).exists()
    )

    if not inspection_report_exists:
        return Response(
            {
                "success": False,
                "message": "Inspection Report is required."
            }, status=400
        )

    with transaction.atomic():

        po.status = "COMPLETED"
        po.completed_at = timezone.now()
        po.completed_by = request.user
        po.completion_remarks = remarks

        po.save(update_fields=[
            "status",
            "completed_at",
            "completed_by",
            "completion_remarks",
        ])

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PURCHASE_ORDER",
            action="COMPLETED",
            record_id=po.id,
            description=(
                f"Department Head confirmed delivery "
                f"for Purchase Order {po.po_number}"
            )
        )

        notify_user(
            user=po.supplier.user,
            title="Delivery Confirmed",
            message=(
                f"Your delivery for Purchase Order {po.po_number} has been confirmed."
            ),
            notification_type="DELIVERY_CONFIRMED",
            reference_id=po.id,
        )
    
    return Response({
        "success": True,
        "message": "Delivery confirmed successfully.",
        "data": {
            "po_id": str(po.id),
            "status": po.status,
            "completed_at": po.completed_at,
        }
    })


@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def complete_po(request, po_id):

    try:
        po = PurchaseOrder.objects.get(
            id = po_id,
            tenant = request.user.tenant,
            status = 'RECEIVED'
        )

    except PurchaseOrder.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Received PO not found'
            }, status = 404
        )
    
    inspection_report_exists = (
        PurchaseOrderDocument.objects.filter(
            purchase_order = po,
            document_type = 'INSPECTION_REPORT'
        ).exists()
    )

    if not inspection_report_exists:

        return Response(
            {
                'success': False,
                'message': 'Inspection Report is required'
            }, status = 400
        )
    
    with transaction.atomic():

        po.status = "COMPLETED"
        po.completed_at = timezone.now()
        po.completed_by = request.user

        po.save(update_fields=[
            "status",
            "completed_at",
            "completed_by"
        ])

        create_audit_log(
            tenant = request.user.tenant,
            user = request.user,
            module = 'PURCHASE_ORDER',
            action = 'COMPLETED',
            record_id = po.id,
            description = f'Procurement completed for Purchase Order {po.po_number}'
        )

    return Response({
        'success': True,
        'message': 'Procurement completed'
    })


