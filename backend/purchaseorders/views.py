from django.utils import timezone

from auditlogs.utils import create_audit_log

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.permissions import IsAuthenticated

from rest_framework.response import Response

from rfq.models import RFQ

from .models import PurchaseOrder, PurchaseOrderDocument

from .serializers import (
    PurchaseOrderSerializer,
    PurchaseOrderDocumentSerializer,
    UploadPODocumentSerializer
)

from .permissions import (
    IsProcurementHead,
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
        'success': True,
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_po(request, po_id):

    try:

        po = PurchaseOrder.objects.get(
            id = po_id,
            tenant = request.user.tenant
        )

    except PurchaseOrder.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Purchase Order not found'
            }, status = 404
        )
    
    serializer = PurchaseOrderSerializer(po)

    return Response({
        'success': True,
        'data': serializer.data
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
    
    po.status = 'ISSUED'
    po.issued_at = timezone.now()
    po.save()

    create_audit_log(

        tenant = request.user.tenant,
        user = request.user,
        module = 'PURCHASE_ORDER',
        action = 'ISSUED',
        record_id = po.id,
        description = f'Purchase Order {po.po_number} issued'
    )

    return Response({
        'success': True,
        'message': 'PO issued successfully'
    })


@api_view(['PATCH'])
@permission_classes([IsSupplier])
def accept_po(request, po_id):

    try:

        po = PurchaseOrder.objects.get(
            id = po_id,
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

    if po.supplier != supplier_profile:

        return Response(
            {
                'success': False,
                'message': 'Unauthorized'
            }, status = 403
        )

    po.status = 'ACCEPTED'
    po.accepted_at = timezone.now()
    po.save()

    create_audit_log(

        tenant = request.user.tenant,
        user = request.user,
        module = 'PURCHASE_ORDER',
        action = 'ACCEPTED',
        record_id = po.id,
        description = f'Purchase Order {po.po_number} accepted'
    )

    return Response({
        'success': True,
        'message': 'Purchase Order accepted'
    })

@api_view(['GET'])
@permission_classes([IsSupplier])
def my_purchase_orders(request):

    supplier_profile = request.user.supplier_profile

    purchase_orders = PurchaseOrder.objects.filter(
        supplier = supplier_profile
    )

    serializer = PurchaseOrderSerializer(
        purchase_orders,
        many = True
    )

    return Response({
        'success': True,
        'count': purchase_orders.count(),
        'data': serializer.data
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def mark_delivered(request, po_id):

    try:

        po = PurchaseOrder.objects.get(
            id = po_id,
            status = 'ACCEPTED'
        )
    
    except PurchaseOrder.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Accepted PO not found'
            }, status = 404
        )
    
    po.status = 'DELIVERED'
    po.delivered_at = timezone.now()
    po.save()

    create_audit_log(

        tenant = request.user.tenant,
        user = request.user,
        module = 'PURCHASE_ORDER',
        action = 'DELIVERED',
        record_id = po.id,
        description = f'Purchase Order {po.po_number} marked delivered'
    )

    return Response({
        'success': True,
        'message': 'PO marked as delivered'
    })

@api_view(['POST'])
@permission_classes([IsProcurementHead])
def upload_po_document(request, po_id):

    serializer = UploadPODocumentSerializer(data = request.data)

    serializer.is_valid(raise_exception=True)

    try:

        po = PurchaseOrder.objects.get(id = po_id)

    except PurchaseOrder.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Purchase Order not found'
            }, status = 404
        )
    
    document = PurchaseOrderDocument.objects.create(

        purchase_order = po,

        document_type = serializer.validated_data['document_type'],

        file_url = serializer.validated_data['file_url'],

        remarks = serializer.validated_data['remarks'],

        uploaded_by = request.user

    )

    return Response({
        'success': True,
        'document_id': str(document.id)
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


@api_view(['PATCH'])
@permission_classes([IsDepartmentHead])
def receive_po(request, po_id):

    try:

        po = PurchaseOrder.objects.get(
            id = po_id,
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

    po.status = 'RECEIVED'
    po.received_at = timezone.now()
    po.received_by = request.user
    po.save()

    create_audit_log(

        tenant = request.user.tenant,
        user = request.user,
        module = 'PURCHASE_ORDER',
        action = 'RECEIVED',
        record_id = po.id,
        description = f'Purchase Order {po.po_number} received'
    )

    return Response({
        'success': True,
        'message': 'PO received successfully'
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def complete_po(request, po_id):

    try:

        po = PurchaseOrder.objects.get(
            id = po_id,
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
    
    po.status = 'COMPLETED'
    po.completed_at = timezone.now()
    po.completed_by = request.user
    po.save()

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


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def po_detail(request, po_id):

    try:

        po = PurchaseOrder.objects.get(id = po_id)

    except PurchaseOrder.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'PO not found'
            }, status = 404
        )
    
    po_serializer = PurchaseOrderSerializer(po)

    documents = PurchaseOrderDocument.objects.filter(purchase_order = po)

    docs_serializer = (
        PurchaseOrderDocumentSerializer(
            documents,
            many = True
        )
    )


    return Response({
        'success': True,
        'purchase_order': po_serializer.data,
        'documents': docs_serializer.data
    })