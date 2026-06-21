from datetime import timedelta
from django.utils import timezone

from auditlogs.utils import create_audit_log

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.response import Response

from procurement.models import PurchaseRequest

from suppliers.models import SupplierProfile

from .models import RFQ, RFQSupplier, Quotation

from .serializers import (
    RFQSerializer,
    InviteSuppliersSerializer,
    SupplierRFQSerializer,
    SubmitQuotationSerializer
)

from .permissions import IsProcurementHead, IsSupplier, IsBACMember


@api_view(['POST'])
@permission_classes([IsProcurementHead])
def create_rfq(request, pr_id):

    try:

        pr = PurchaseRequest.objects.get(
            id = pr_id,
            status = 'BAC_RECOMMENDED',
            tenant = request.user.tenant
        )

    except PurchaseRequest.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'BAC Recommended PR not found'
            }, status = 404  
        )
    
    if RFQ.objects.filter(purchase_request = pr).exists():

        return Response(
            {
                'success': False,
                'message': 'RFQ already exists'
            }, status = 400
        )
    
    sequence = (

        RFQ.objects.filter(
            tenant = request.user.tenant
        ).count() + 1

    )

    rfq = RFQ.objects.create(

        tenant = request.user.tenant,
        purchase_request = pr,
        rfq_number = f"RFQ-{timezone.now().year}-{sequence:05d}",

        title = f"RQF for {pr.pr_number}",

        description = pr.purpose,

        closing_date = timezone.now() + timedelta(days=7),

        created_by = request.user
        
    )

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'RFQ',
        action = 'CREATED',
        record_id = rfq.id,
        description = f'RFQ {rfq.rfq_number} created'
    )

    serializer = RFQSerializer(rfq)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def publish_rfq(request, rfq_id):
    
    try:

        rfq = RFQ.objects.get(
            id = rfq_id,
            tenant = request.user.tenant,
            status = 'DRAFT'
        )

    except RFQ.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'RFQ not found'
            }, status = 404
        )
    
    rfq.status = 'PUBLISHED'
    rfq.published_at = timezone.now()
    rfq.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'RFQ',
        action = 'PUBLISHED',
        record_id = rfq.id,
        description = f'RFQ {rfq.rfq_number} published'
    )

    return Response({
        'success': True,
        'message': 'RFQ published'
    })
    
@api_view(['GET'])
@permission_classes([IsProcurementHead])
def list_rfqs(request):

    rfqs = RFQ.objects.filter(
        tenant = request.user.tenant
    )

    serializer = RFQSerializer(
        rfqs,
        many = True
    )

    return Response({
        'success': True,
        'count': rfqs.count(),
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsProcurementHead])
def verified_suppliers(request):

    suppliers = SupplierProfile.objects.filter(

        tenant = request.user.tenant,

        verification_status = 'VERIFIED'
    )

    data = []

    for supplier in suppliers:

        data.append({
            'id': str(supplier.id),
            'company_name': supplier.company_name,
            'contact_person':supplier.contact_person,
            'email': supplier.email
        })

    return Response({
        'success': True,
        'count': len(data),
        'data': data
    })

@api_view(['POST'])
@permission_classes([IsProcurementHead])
def invite_suppliers(request, rfq_id):

    serializer = InviteSuppliersSerializer(
        data = request.data
    )

    serializer.is_valid(raise_exception=True)

    try:

        rfq = RFQ.objects.get(
            id = rfq_id,
            tenant = request.user.tenant,
            status = 'PUBLISHED'
        )

    except RFQ.DoesNotExist:

        return Response(
            {
                'succes': False,
                'message': 'Published RFQ not found'
            }, status = 404
        )
    
    invited = []

    suppliers = SupplierProfile.objects.filter(

        id__in = serializer.validated_data['supplier_ids'],

        tenant = request.user.tenant,

        verification_status = 'VERIFIED'

    )

    for supplier in suppliers:

        invitation, created = (
            RFQSupplier.objects.get_or_create(
                rfq = rfq,
                supplier = supplier
            )
        )

        if created:
            invited.append(supplier.company_name)

            create_audit_log(
                tenant = request.user.tenant,
                user = request.user,
                module = 'RFQ',
                action = 'SUPPLIER_INVITED',
                record_id = rfq.id,
                description = f'{supplier.company_name} invited to RFQ {rfq.rfq_number}'
            )

    return Response({
        'success': True,
        'invited_count': len(invited),
        'invited_suppliers': invited
    })

@api_view(['GET'])
@permission_classes([IsSupplier])
def my_rfqs(request):

    try:

        profile = SupplierProfile.objects.get(user = request.user)

    except SupplierProfile.DoesNotExist:

        return Response(
            {
                'succes': False,
                'message': 'Supplier profile not found'
            }, status = 404
        )
    
    invitations = (
        RFQSupplier.objects.filter(supplier = profile)
        .select_related('rfq')
        .order_by('-invited_at')
    )

    serializer = SupplierRFQSerializer(invitations, many=True)

    return Response({
        'success': True,
        'count': invitations.count(),
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsSupplier])
def rfq_details(request, rfq_id):

    try:

        profile = SupplierProfile.objects.get(user = request.user)

        invitation = RFQSupplier.objects.select_related('rfq').get(
            rfq_id = rfq_id,
            supplier = profile
        )

    except RFQSupplier.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'RFQ not found'
            }, status = 404 
        )
    
    rfq = invitation.rfq

    return Response({
        'success': True,
        'data': {
            'id': str(rfq.id),
            'rfq_number': rfq.rfq_number,
            'title': rfq.title,
            'description': rfq.description,
            'closing_date': rfq.closing_date,
            'status': rfq.status
        }
    })

@api_view(['POST'])
@permission_classes([IsSupplier])
def submit_quotation(request, rfq_id):

    serializer = SubmitQuotationSerializer(
        data = request.data
    )

    serializer.is_valid(raise_exception=True)

    try:

        profile = SupplierProfile.objects.get(
            user = request.user
        )

        invitation = RFQSupplier.objects.get(
            rfq_id = rfq_id,
            supplier = profile
        )

    except RFQSupplier.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'You are not invited'
            }, status = 403
        )
    
    if invitation.has_responded:

        return Response(
            {
                'success': False,
                'message': 'Quoation already submitted'
            }, status = 400
        )
    
    quotation = Quotation.objects.create(

        rfq_id = rfq_id,
        
        supplier = profile,

        amount = serializer.validated_data['amount'],

        remarks = serializer.validated_data.get('remarks'),

        file_url = serializer.validated_data['file_url'],

    )

    invitation.has_responded = True
    invitation.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'QUOTATION',
        action = 'SUBMITTED',
        record_id = quotation.id,
        description = f'Quotation submitted for RFQ {quotation.rfq.rfq_number}'
    )

    return Response({
        'success': True,
        'quotation_id': str(quotation.id)
    })

@api_view(['GET'])
@permission_classes([IsProcurementHead])
def rfq_quotations(request, rfq_id):

    quotations = (
        Quotation.objects.filter(
            rfq_id = rfq_id
        ).select_related('supplier')
        .order_by('amount')
    )

    data = []

    for quotation in quotations:

        data.append({

            'quotation_id': str(quotation.id),

            'supplier': quotation.supplier.company_name,

            'amount': quotation.amount,

            'status': quotation.status,

            'submitted_at': quotation.submitted_at

        })

    return Response({
        'success': True,
        'count': len(data),
        'data': data
    })

# Action by BAC Member
@api_view(['PATCH'])
@permission_classes([IsBACMember])
def recommend_quotation(request, quotation_id):

    try:
        quotation = Quotation.objects.get(id = quotation_id)

    except Quotation.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Quotation not found'
            }, status = 404
        )

    quotation.status = 'RECOMMENDED'
    quotation.evaluated_by = request.user
    quotation.evaluated_at = timezone.now()
    quotation.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'QUOTATION',
        action = 'RECOMMENDED',
        record_id = quotation.id,
        description = f'Quotation recommended from {quotation.supplier.company_name}'
    )

    return Response({
        'success': True,
        'message': 'Quotation recommended'
    })

@api_view(['PATCH'])
@permission_classes([IsBACMember])
def reject_quotation(request, quotation_id):

    try:
        quotation = Quotation.objects.get(id = quotation_id)

    except Quotation.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Quotation not found'
            }, status = 404
        )

    quotation.status = 'NOT_RECOMMENDED'
    quotation.evaluated_at = timezone.now()
    quotation.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'QUOTATION',
        action = 'REJECTED',
        record_id = quotation.id,
        description = f'Quotation rejected from {quotation.supplier.company_name}'
    )

    return Response({
        'success': True,
        'message': 'Quotation rejected'
    })


@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def award_supplier(request, quotation_id):

    try:
        quotation = (
            Quotation.objects.select_related(
                'rfq',
                'supplier'
            )
            .get(
                id = quotation_id,
                status = 'RECOMMENDED'
            )
        )

    except Quotation.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Recommended quotation not found'
            }, status = 404  
        )
    
    rfq = quotation.rfq
    rfq.status = 'AWARDED'
    rfq.awarded_supplier = (quotation.supplier)
    rfq.awarded_quotation = (quotation)
    rfq.awarded_amount = (quotation.amount)
    rfq.awarded_at = timezone.now()
    rfq.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'RFQ',
        action = 'AWARDED',
        record_id = rfq.id,
        description = f'RFQ awarded to {quotation.supplier.company_name}'
    )

    quotation.status = 'AWARDED'
    quotation.save()

    return Response({
        'success': True,
        'message': 'Supplier awarded',
        'supplier': quotation.supplier.company_name,
        'amount': quotation.amount
    })


