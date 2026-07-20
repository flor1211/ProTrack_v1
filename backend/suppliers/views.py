from django.utils import timezone
from django.db.models import Avg
from django.db.models import Count

from auditlogs.utils import create_audit_log

from notifications.services import notify_supplier

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from users.models import User

from rest_framework.response import Response

from purchaseorders.models import PurchaseOrder

from .models import (
    SupplierProfile,
    SupplierDocumentRequirement,
    SupplierDocument,

)

from purchaseorders.models import SupplierPerformance

from .serializers import (
    InviteSupplierSerializer,
    SupplierProfileSerializer,
    UpdateSupplierProfileSerializer,
    SupplierDocumentRequirementSerializer,
    SupplierDocumentSerializer,
    UploadSupplierDocumentSerializer,
    UpdateSupplierDocumentSerializer,
    SupplierDashboardSerializer,
    EvaluateSupplierSerializer
)

from .permissions import (
    IsTenantAdmin,
    IsSupplier,
    CanManageSuppliers,
)

from .services import (
    update_supplier_verification,
    calculate_rating
)

from django.core.mail import EmailMultiAlternatives

@api_view(['POST'])
@permission_classes([IsTenantAdmin])
def create_requirement(request):

    serializer = (
        SupplierDocumentRequirementSerializer(
            data = request.data
        )
    )

    serializer.is_valid(raise_exception=True)

    serializer.save(tenant = request.user.tenant)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['GET'])
def list_requirements(request):

    requirements = (
        SupplierDocumentRequirement.objects.filter(
            tenant = request.user.tenant,
            is_active = True
        )
    )

    serializer = (
        SupplierDocumentRequirementSerializer(
            requirements,
            many = True
        )
    )

    return Response({
        'success': True,
        'count': requirements.count(),
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsSupplier])
def supplier_dashboard(request):

    try:

        profile = SupplierProfile.objects.get(
            user = request.user
        )

    except SupplierProfile.DoesNotExist:

        return Response(
            {'success': False,
             'message': 'Supplier profile not found'
            }, status = 404
        )
    
    serializer = SupplierDashboardSerializer(profile)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['POST'])
@permission_classes([CanManageSuppliers])
def invite_supplier(request):

    serializer = InviteSupplierSerializer(
        data = request.data
    )

    serializer.is_valid(raise_exception=True)

    data = serializer.validated_data

    if User.objects.filter(email = data['email']).exists():
        
        return Response(
            {'success': False,
             'message': 'Supplier already exists'}
            , status = 400 
        )

    user = User.objects.create(

        tenant = request.user.tenant,
        username = data['email'],
        email = data['email'],
        role = 'SUPPLIER',

        is_invited = True,
        is_verified = False,
        is_active = False

    )

    profile = SupplierProfile.objects.create(

        tenant = request.user.tenant,
        user = user,
        company_name = data['company_name'],
        contact_person = data.get('contact_person',''),
        email = data['email']

    )

    invitation_link = (
        f"https://{request.user.tenant.subdomain}"
        f".protrack.vercel.app/supplier/activate/"
        f"{user.invitation_token}"
    )

    email = EmailMultiAlternatives(

        subject='Supplier Invitation - ProTrack',
        body=(
            f'You have been invited as a supplier.\n\n'
            f'Activate your account:\n'
            f'{invitation_link}'
        ),
        from_email=None,
        to=[user.email]

    )

    email.attach_alternative(

        f"""
        <h2>Welcome to ProTrack</h2>

        <p>
            You have been invited as a supplier for
            <strong>{request.user.tenant.organization_name}</strong>.
        </p>

        <p>
            Click the button below to activate your account.
        </p>

        <p>
            <a href="{invitation_link}">
                Activate Account
            </a>
        </p>

        <p>
            Or copy the link below:
        </p>

        <p>
            {invitation_link}
        </p>

        <p>
            Once activated, you can create your password
            and complete your supplier accreditation.
        </p>
        """,

        "text/html"

    )

    email.send()

    return Response({
        'success': True,
        "user_id": str(user.id),
        "supplier_profile_id": str(profile.id),
        "invitation_token": str(user.invitation_token),
        "invitation_link": invitation_link
    })

@api_view(['GET'])
def invitation_details(request, token):

    try:

        user = User.objects.select_related(
            'supplier_profile',
            'tenant'
        ).get(
            invitation_token = token,
            is_invited = True
        )

    except User.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Invalid invitation link'
            }, status = 404
        )
    
    profile = user.supplier_profile

    return Response({
        "success": True,
        "data": {
            "company_name": profile.company_name,
            "contact_person": profile.contact_person,
            "email": profile.email,
            "organization_name": user.tenant.organization_name
        }
    })

@api_view(['GET'])
@permission_classes([CanManageSuppliers])
def supplier_list(request):

    suppliers = SupplierProfile.objects.filter(
        tenant=request.user.tenant
    ).select_related('user')


    data = []

    for supplier in suppliers:

        user = User.objects.get(
            tenant = request.user.tenant,
            id = supplier.user_id
        )

        data.append({

            'id': str(supplier.id),

            'company_name':
                supplier.company_name,

            'contact_person':
                supplier.contact_person,

            'email':
                supplier.email,

            'is_active':
                user.is_active,

            'verification_status':
                supplier.verification_status,

            'profile_completion_percentage':
                supplier.profile_completion_percentage,

            'document_completion_percentage':
                supplier.document_completion_percentage,

            'created_at':
                supplier.created_at
        })

    return Response({

        'success': True,

        'count': len(data),

        'data': data

    })

@api_view(['POST'])
@permission_classes([IsSupplier])
def create_supplier_profile(request):

    if hasattr(request.user, 'supplier_profile'):

        return Response(
            {'error': 'Profile already exists'}, status = 400
        )
    
    profile = SupplierProfile.objects.create(

        tenant = request.user.tenant,
        user = request.user,
        company_name = request.data.get('company_name'),
        contact_person = request.data.get('contact_person'),
        email = request.data.get('email'),
        phone_number = request.data.get('phone_number'),
        address = request.data.get('address')

    )

    serializer = SupplierProfileSerializer(profile)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([CanManageSuppliers])
def supplier_details(request, supplier_id):

    try:


        supplier = SupplierProfile.objects.get(
            tenant = request.user.tenant,
            id = supplier_id
        )

        user = User.objects.get(
            tenant = request.user.tenant,
            id = supplier.user_id
        )

    except SupplierProfile.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Supplier not found'
            }, status=404
        )

    return Response({

        'success': True,
        'data': {

            'id': str(supplier.id),

            'company_name':
                supplier.company_name,
            'logo_url': 
                supplier.logo_url,
            'contact_person':
                supplier.contact_person,

            'email':
                supplier.email,

            'phone_number':
                supplier.phone_number,

            'mobile_number':
                supplier.mobile_number,

            'business_type':
                supplier.business_type,

            'address':
                supplier.address,

            'verification_status':
                supplier.verification_status,

            'is_active': user.is_active,

            'profile_completion_percentage':
                supplier.profile_completion_percentage,

            'document_completion_percentage':
                supplier.document_completion_percentage,

            'uploaded_documents_count':
                supplier.uploaded_documents_count,

            'required_documents_count':
                supplier.required_documents_count,

            'created_at':
                supplier.created_at
        }
    })

@api_view(['GET'])
@permission_classes([CanManageSuppliers])
def supplier_documents(request, supplier_id):

    try :

        supplier = SupplierProfile.objects.get(
            tenant = request.user.tenant,
            id = supplier_id
        )
    
    except SupplierProfile.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Supplier not found'
            }, status = 404
        )
    
    documents = (
        SupplierDocument.objects
        .filter(supplier = supplier)
        .select_related('requirement', 'reviewed_by')
        .order_by('-uploaded_at')
    )

    data = []

    for document in documents:

        data.append({

            'id': str(document.id),

            'requirement_name': document.requirement.name,

            'document_number': document.document_number,

            'file_url': document.file_url,

            'status': document.status,

            'remarks': document.remarks,

            'uploaded_at': document.uploaded_at,

            'reviewed_at': document.reviewed_at,

            'reviewed_by': (
                document.reviewed_by.username
                if document.reviewed_by
                else None
            )
        })

    return Response({
        'success': True,
        'count': len(data),
        'data': data
    })

@api_view(['GET'])
@permission_classes([CanManageSuppliers])
def supplier_document_details(request, supplier_id, document_id):

    try:
        document = (
            SupplierDocument.objects
            .select_related(
                'supplier',
                'requirement',
                'reviewed_by'
            )
            .get(
                id = document_id,
                supplier__tenant = request.user.tenant
            )
        )
    except SupplierDocument.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Document not found'
            }, status = 404
        )
    
    return Response({
        'success': True,
        'data': {
            'id': str(document.id),
            'supplier_id': str(document.supplier_id),
            'supplier_name': document.supplier.company_name,
            'requirement_name': document.requirement.name,
            'document_number': document.document_number,
            'verification_status': document.supplier.verification_status,
            'file_url': document.file_url,
            'status': document.status,
            'remarks': document.remarks,
            'uploaded_at': document.uploaded_at,
            'reviewed_at': document.reviewed_at,
            'reviewed_by': (
                f"{document.reviewed_by.first_name} "
                f"{document.reviewed_by.last_name}"

                if document.reviewed_by else None
            )
        }
    })


@api_view(['GET'])
@permission_classes([IsSupplier])
def my_profile(request):

    try:

        profile = SupplierProfile.objects.get(
            user = request.user
        )

    except SupplierProfile.DoesNotExist:

        return Response(
            {'error': 'Profile not found'}, status = 404
        )
    
    serializer = SupplierProfileSerializer(profile)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['PATCH'])
@permission_classes([IsSupplier])
def update_profile(request):

    serializer = (
        UpdateSupplierProfileSerializer(
            data=request.data
        )
    )

    serializer.is_valid(raise_exception=True)

    profile = (request.user.supplier_profile)

    profile.company_name = (
        serializer.validated_data['company_name']
    )

    profile.contact_person = (
        serializer.validated_data.get('contact_person','')
    )

    profile.phone_number = (
        serializer.validated_data.get('phone_number','')
    )

    profile.mobile_number = (
        serializer.validated_data.get('mobile_number','')
    )

    profile.business_type = (
        serializer.validated_data.get('business_type','')
    )

    profile.address = (
        serializer.validated_data.get('address','')
    )

    profile.save()

    return Response({
        'success': True,
        'message': 'Profile updated successfully'
    })

# @api_view(['PATCH'])
# @permission_classes([IsSupplier])
# def update_profile(request):

#     try:

#         profile = SupplierProfile.objects.get(
#             user = request.user
#         )

#     except SupplierProfile.DoesNotExist:

#         return Response(
#             {'error': 'Profile not found'}, status = 404
#         )
    
#     serializer = SupplierProfileSerializer(
#         profile,
#         data = request.data,
#         partial = True
#     )

#     serializer.is_valid(raise_exception = True)

#     serializer.save()

#     return Response({
#         'success': True,
#         'data': serializer.data
#     })


@api_view(['PATCH'])
@permission_classes([IsSupplier])
def update_logo(request):

    logo_url = request.data.get('logo_url')

    if not logo_url:

        return Response(
            {
                'success': False,
                'message': 'Logo URL is required'
            }, status = 400
        )
    
    profile = (request.user.supplier_profile)

    profile.logo_url = logo_url
    profile.save()

    return Response({
        'success': True,
        'message': 'Logo updated successfully'
    })

@api_view(['POST'])
@permission_classes([IsSupplier])
def upload_document(request):

    serializer = UploadSupplierDocumentSerializer(
        data = request.data
    )

    serializer.is_valid(raise_exception=True)

    try:

        profile = SupplierProfile.objects.get(
            user = request.user
        )

    except SupplierProfile.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Supplier profile not found'
            }, status = 404
        )
    
    try:

        requirement = (
            SupplierDocumentRequirement.objects.get(
                id = serializer.validated_data['requirement_id'],
                tenant = request.user.tenant,
                is_active = True
            )
        )

    except SupplierDocumentRequirement.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Requirement not found'
            }, status = 404
        )
    
    existing = SupplierDocument.objects.filter(
        supplier = profile,
        requirement = requirement
    ).first()

    if existing:

        existing.document_number = serializer.validated_data.get(
            'document_number'
        )

        existing.expiration_date = serializer.validated_data.get(
            'expiration_date'
        )

        existing.file_url = serializer.validated_data['file_url']

        existing.status = 'PENDING'
        existing.reviewed_at = None
        existing.reviewed_by = None
        existing.remarks = None

        existing.save()

        return Response({
            'success': True,
            'message': 'Document updated',
            'document_id': str(existing.id)
        })

    document = SupplierDocument.objects.create(

        supplier=profile,
        requirement=requirement,

        document_number=serializer.validated_data.get(
            'document_number'
        ),

        expiration_date=serializer.validated_data.get(
            'expiration_date'
        ),

        file_url=serializer.validated_data['file_url']

    )

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module='SUPPLIER_DOCUMENT',
        action='UPLOADED',
        record_id=document.id,
        description=(
            f'Uploaded document '
            f'{document.requirement.name}'
        )
    )

    return Response({
        'success': True,
        'message': 'Document uploaded',
        'document_id': str(document.id),
    })

@api_view(['PATCH'])
@permission_classes([IsSupplier])
def update_document(request, document_id):

    serializer = UpdateSupplierDocumentSerializer(data=request.data)

    serializer.is_valid(raise_exception=True)

    try:

        profile = SupplierProfile.objects.get(user=request.user)

        document = SupplierDocument.objects.get(id=document_id,supplier=profile)

    except SupplierDocument.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Document not found'
            },status=404
        )

    document.document_number = serializer.validated_data.get(
        'document_number',
        document.document_number
    )

    document.expiration_date = serializer.validated_data.get(
        'expiration_date',
        document.expiration_date
    )

    document.file_url = serializer.validated_data.get(
        'file_url',
        document.file_url
    )

    # Reset review process
    document.status = 'PENDING'
    document.reviewed_at = None
    document.reviewed_by = None
    document.remarks = None
    document.save()

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module='SUPPLIER_DOCUMENT',
        action='UPDATED',
        record_id=document.id,
        description=(
            f'Updated document '
            f'{document.requirement.name}'
        )
    )

    return Response({
        'success': True,
        'message': 'Document updated successfully'
    })


@api_view(['GET'])
@permission_classes([IsSupplier])
def my_documents(request):

    profile = SupplierProfile.objects.get(
        user=request.user
    )

    documents = (
        SupplierDocument.objects.filter(
            supplier=profile
        ).select_related('requirement')
    )

    serializer = (
        SupplierDocumentSerializer(
            documents,
            many=True
        )
    )

    return Response({
        'success': True,
        'count': documents.count(),
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsSupplier])
def document_details(request, document_id):

    try:

        profile = SupplierProfile.objects.get(
            user=request.user
        )

        document = SupplierDocument.objects.select_related(
            'requirement',
            'reviewed_by'
        ).get(
            id=document_id,
            supplier=profile
        )

    except SupplierDocument.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Document not found'
            },
            status=404
        )

    return Response({

        'success': True,
        'data': {

            'id': str(document.id),

            'requirement_name':
                document.requirement.name,

            'document_number':
                document.document_number,
            'file_url':
                document.file_url,

            'remarks':
                document.remarks,

            'status':
                document.status,

            'uploaded_at':
                document.uploaded_at,

            'reviewed_at':
                document.reviewed_at,

            'reviewed_by': (

                f"{document.reviewed_by.first_name} "
                f"{document.reviewed_by.last_name}"

                if document.reviewed_by
                else None
            )

        }
    })



# Action by PROCUREMENT
@api_view(['PATCH'])
@permission_classes([CanManageSuppliers])
def approve_document(request, document_id):

    try:

        document = (
            SupplierDocument.objects.select_related('supplier')
            .get(id = document_id)
        )

    except SupplierDocument.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Document not found'
            }, status = 404
        )

    document.status = 'APPROVED'
    document.reviewed_at = timezone.now()
    document.reviewed_by = request.user
    document.remarks = None
    document.save()

    update_supplier_verification(document.supplier)

    notify_supplier(
        supplier=document.supplier.user,
        title="Document Approved",
        message=(
            f"Your {document.requirement.name.replace('_', ' ').title()} "
            "has been approved."
        ),
        notification_type="DOCUMENT_APPROVED",
        reference_id=document.id,
    )


    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="SUPPLIER_DOCUMENT",
        action="APPROVED",
        record_id=document.id,
        description=(
            f"Approved supplier document "
            f"'{document.requirement.name}' "
            f"submitted by {document.supplier.company_name}."
        ),
    )

    return Response({
        "success": True,
        "message": "Document approved"
    })

@api_view(['PATCH'])
@permission_classes([CanManageSuppliers])
def reject_document(request, document_id):

    remarks = request.data.get('remarks', '')

    try:

        document = (
            SupplierDocument.objects.select_related('supplier')
            .get(id = document_id)
        )

    except SupplierDocument.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Document not found'
            }, status = 404
        )
    
    document.status = 'REJECTED'
    document.reviewed_at = timezone.now()
    document.reviewed_by = request.user
    document.remarks = remarks
    document.save()

    update_supplier_verification(document.supplier)

    notify_supplier(
        supplier=document.supplier.user,
        title="Document Rejected",
        message=(
            f"Your {document.requirement.name.replace('_', ' ').title()} "
            f"was rejected.\nReason: {remarks}"
        ),
        notification_type="DOCUMENT_REJECTED",
        reference_id=document.id,
    )

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="SUPPLIER_DOCUMENT",
        action="REJECTED",
        record_id=document.id,
        description=(
            f"Rejected supplier document "
            f"'{document.requirement.name}' "
            f"submitted by {document.supplier.company_name}. "
            f"Remarks: {remarks}"
        ),
    )

    return Response({
        'success': True,
        'message': 'Document rejected'
    })

@api_view(['GET'])
@permission_classes([CanManageSuppliers])
def pending_documents(request):

    documents = (
        SupplierDocument.objects.filter(
            supplier__tenant = request.user.tenant,
            status = 'PENDING'
        )
        .select_related(
            'supplier',
            'requirement'
        )
    )

    serializer = SupplierDocumentSerializer(
        documents,
        many=True
    )

    return Response({
        'success': True,
        'count': documents.count(),
        'data': serializer.data
    })


@api_view(['GET'])
@permission_classes([CanManageSuppliers])
def supplier_performance_summary(request, supplier_id):

    try:

        supplier = SupplierProfile.objects.get(id = supplier_id)
    
    except SupplierProfile.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Supplier not found'
            }, status = 404
        )
    
    evaluations = (
        SupplierPerformance.objects.filter(supplier = supplier)
    )

    total_evaluations = (evaluations.count())

    if total_evaluations == 0:

        return Response(
            {
                'success': True,
                'supplier': supplier.company_name,
                'total_evaluations': 0,
                'average_score': 0,
                'rating': 'NO DATA'
            }
        )
    
    average_score = (
        evaluations.aggregate(
            Avg('overall_score')
        )['overall_score__avg']
    )

    rating = calculate_rating(average_score)

    completed_pos = (
        PurchaseOrder.objects.filter(
            supplier = supplier,
            status = 'COMPLETED'
        ).count()
    )

    return Response({
        'success': True,
        'supplier': supplier.company_name,
        'total_evaluations': total_evaluations,
        'completed_pos': completed_pos,
        'average_score': round(float(average_score), 2),
        'rating': rating
    })

@api_view(['POST'])
@permission_classes([CanManageSuppliers])
def evaluate_supplier(request, po_id):

    try:

        po = PurchaseOrder.objects.get(id = po_id)

    except PurchaseOrder.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Purchase Order not found'
            }, status = 404
        )
    
    if po.status != 'COMPLETED':

        return Response(
            {
                'success': False,
                'message': 'Purchase Order is not yet completed'
            }, status = 400
        )
    
    if po.evaluation_status:

        return Response(
            {
                'success': False,
                'message': 'Supplier already evaluated'
            }, status = 400
        )
    
    serializer = EvaluateSupplierSerializer(data = request.data)

    serializer.is_valid(raise_exception=True)

    delivery_score = (serializer.validated_data['delivery_score'])
    quality_score = (serializer.validated_data['quality_score'])
    compliance_score = (serializer.validated_data['compliance_score'])
    overall_score = round(
        (
            float(delivery_score) + 
            float(quality_score) +
            float(compliance_score)
        ) / 3, 2
    )

    rating = calculate_rating(overall_score)

    performance = (
        SupplierPerformance.objects.create(
            supplier = po.supplier,
            purchase_order = po,
            delivery_score = delivery_score,
            quality_score = quality_score,
            compliance_score = compliance_score,
            overall_score = overall_score,
            rating = rating,
            remarks = serializer.validated_data.get('remarks'),
            evaluated_by = request.user
        )
    )

    po.evaluation_status = True
    po.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'SUPPLIERS',
        action = 'SUPPLIER_EVALUATED',
        record_id = performance.id,
        description = (
            f'Supplier '
            f'"{po.supplier.company_name}" '
            f'evaluated with rating '
            f'"{rating}" '
            f'for Purchase Order '
            f'{po.po_number}'
        )
    )

    return Response(
        {
            'success': True,
            'evaluation_id': str(performance.id),

            'supplier': po.supplier.company_name,
            'overall_score': overall_score,
            'rating': rating
        }
    )
    
@api_view(['GET'])
@permission_classes([CanManageSuppliers])
def supplier_rankings(request):

    suppliers = (
        SupplierProfile.objects.filter(
            tenant = request.user.tenant
        )
    )

    rankings = []

    for supplier in suppliers:

        evaluations = (
            SupplierPerformance.objects.filter(supplier=supplier)
        )

        total_evaluations = (evaluations.count())

        if total_evaluations == 0:
            continue

        average_score = (
            evaluations.aggregate(
                Avg('overall_score')
            )['overall_score__avg']
        )

        rating = calculate_rating(average_score)

        rankings.append({
            'supplier_id': str(supplier.id),
            'supplier': supplier.company_name,
            'average_score': round(float(average_score), 2),
            'rating': rating,
            'total_evaluations': total_evaluations
        })
    
    rankings.sort(
        key = lambda x: x['average_score'], reverse = True
    )

    return Response(
        {
            'succes': True,
            'count': len(rankings),
            'rankings': rankings
        }
    )
