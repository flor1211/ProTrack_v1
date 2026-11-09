import uuid
import logging

from django.utils import timezone
from datetime import timedelta
from django.db.models import Avg
from django.db.models import Count
from django.db import transaction
from django.utils.html import escape
from django.core.mail import EmailMultiAlternatives


from auditlogs.utils import create_audit_log

from notifications.services import notify_user

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from users.models import User

from rest_framework.response import Response
from rest_framework.permissions import AllowAny

from purchaseorders.models import PurchaseOrder
from rfq.models import RFQ, RFQSupplier, Quotation
from notifications.models import Notification

from .models import (
    SupplierProfile,
    SupplierDocumentRequirement,
    SupplierDocument,
)

from .serializers import (
    InviteSupplierSerializer,
    SupplierProfileSerializer,
    UpdateSupplierProfileSerializer,
    SupplierDocumentRequirementSerializer,
    SupplierDocumentSerializer,
    UploadSupplierDocumentSerializer,
    UpdateSupplierDocumentSerializer,
    SupplierDashboardSerializer,
)

from .permissions import (
    IsTenantAdmin,
    IsSupplier,
    CanManageSuppliers,
)

from .services import (
    update_supplier_verification
)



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
        SupplierDocumentRequirement.objects
        .filter(
            tenant=request.user.tenant,
            is_active=True
        )
        .order_by('name')
    )

    serializer = SupplierDocumentRequirementSerializer(
        requirements,
        many=True
    )

    return Response({
        'success': True,
        'count': requirements.count(),
        'data': serializer.data
    })

@api_view(['GET'])
def manage_list_requirements(request):

    requirements = (
        SupplierDocumentRequirement.objects
        .filter(
            tenant=request.user.tenant,
        )
        .order_by('name')
    )

    serializer = SupplierDocumentRequirementSerializer(
        requirements,
        many=True
    )

    return Response({
        'success': True,
        'count': requirements.count(),
        'data': serializer.data
    })


@api_view(['PATCH'])
@permission_classes([IsTenantAdmin])
def update_requirement(request, requirement_id):

    try:
        requirement = SupplierDocumentRequirement.objects.get(
            id=requirement_id,
            tenant=request.user.tenant
        )
    except SupplierDocumentRequirement.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Document requirement not found.'
            }, status=404
        )

    serializer = SupplierDocumentRequirementSerializer(
        requirement,
        data=request.data,
        partial=True
    )

    serializer.is_valid(raise_exception=True)
    serializer.save()

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['PATCH'])
@permission_classes([IsTenantAdmin])
def deactivate_requirement(request, requirement_id):

    try:
        requirement = SupplierDocumentRequirement.objects.get(
            id=requirement_id,
            tenant=request.user.tenant
        )
    except SupplierDocumentRequirement.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Document requirement not found.'
            }, status=404
        )

    requirement.is_active = False
    requirement.save(update_fields=['is_active'])

    return Response({
        'success': True,
        'message': 'Document requirement disabled successfully.'
    })

@api_view(['GET'])
@permission_classes([IsSupplier])
def supplier_dashboard(request):

    try:
        profile = SupplierProfile.objects.get(user = request.user)

    except SupplierProfile.DoesNotExist:
        return Response(
            {'success': False,
             'message': 'Supplier profile not found'
            }, status = 404
        )

    now = timezone.now()
    closing_soon_limit = now + timedelta(days=3)
    
    supplier_data = SupplierDashboardSerializer(profile).data
       
    # RFQs
    invitations = (
        RFQSupplier.objects
        .filter(
            supplier=profile,
            rfq__tenant=request.user.tenant
        )
        .select_related('rfq')
        .order_by('-invited_at')
    )

    # Open RFQs = published RFQs that have not yet closed
    open_rfqs = invitations.filter(
        rfq__status='PUBLISHED',
        rfq__closing_date__gt=now
    )

    # Closing soon = published RFQs closing within 3 days
    closing_soon = open_rfqs.filter(
        rfq__closing_date__lte=closing_soon_limit
    )

    # Awarded RFQs = RFQs where this supplier was awarded
    awarded_rfqs = RFQ.objects.filter(
        tenant=request.user.tenant,
        awarded_supplier=profile,
        status='AWARDED'
    )

    # Recent RFQs
    recent_rfq_data = []
    for invitation in invitations[:5]:
        rfq = invitation.rfq
        has_submitted = Quotation.objects.filter(
            rfq=rfq,
            supplier=profile
        ).exists()

        recent_rfq_data.append({
            'id': str(rfq.id),
            'rfq_number': rfq.rfq_number,
            'title': rfq.title,
            'closing_date': rfq.closing_date,
            'status': rfq.status,
            'supplier_status': invitation.status,
            'has_submitted': has_submitted,
        })

    # QUOTATIONS
    quotations = (
        Quotation.objects
        .filter(
            supplier=profile,
            rfq__tenant=request.user.tenant
        )
        .select_related('rfq')
        .order_by('-submitted_at')
    )

    # Recent quotations
    recent_quotation_data = []
    for quotation in quotations[:5]:
        recent_quotation_data.append({
            'id': str(quotation.id),
            'quotation_number': quotation.quotation_number,
            'rfq_id': str(quotation.rfq.id),
            'rfq_number': quotation.rfq.rfq_number,
            'title': quotation.rfq.title,
            'total_amount': quotation.total_amount,
            'status': quotation.status,
            'submitted_at': quotation.submitted_at,
        })

    # PURCHASE ORDERS
    purchase_orders = (
        PurchaseOrder.objects
        .filter(
            supplier=profile,
            tenant=request.user.tenant
        )
        .select_related('rfq')
        .order_by('-created_at')
    )

    recent_purchase_order_data = []
    for po in purchase_orders[:5]:
        recent_purchase_order_data.append({
            'id': str(po.id),
            'po_number': po.po_number,
            # RFQs may be deleted while their purchase orders are retained
            # (PurchaseOrder.rfq uses SET_NULL).
            'rfq_number': po.rfq.rfq_number if po.rfq else None,
            'amount': po.amount,
            'status': po.status,
            'issued_at': po.issued_at,
            'created_at': po.created_at,
        }) 

    # Notifs
    notifications = (
        Notification.objects
        .filter(
            recipient=request.user
        )
        .order_by('-created_at')
    )

    recent_activity_data = []
    for notification in notifications[:10]:
        recent_activity_data.append({
            'id': str(notification.id),
            'title': notification.title,
            'message': notification.message,
            'notification_type': notification.notification_type,
            'reference_id': (
                str(notification.reference_id)
                if notification.reference_id else None
            ),
            'is_read': notification.is_read,
            'created_at': notification.created_at,
        })


    return Response({
        'success': True,
        'data': {
            'supplier': supplier_data,
            'summary': {
                'open_rfqs': open_rfqs.count(),
                'closing_soon': closing_soon.count(),
                'submitted_quotations': quotations.count(),
                'awarded_rfqs': awarded_rfqs.count(),
                'purchase_orders': purchase_orders.count(),
            },
            'recent_rfqs': recent_rfq_data,
            'recent_quotations': recent_quotation_data,
            'recent_purchase_orders': recent_purchase_order_data,
            'recent_activity': recent_activity_data,
        }
    })

@api_view(['POST'])
@permission_classes([CanManageSuppliers])
def invite_supplier(request):
    serializer = InviteSupplierSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    data = serializer.validated_data
    tenant = request.user.tenant

    if not tenant:
        return Response({
            "success": False,
            "message": "Your account is not associated with an institution."
        }, status=400)

    existing_user = User.objects.filter(
        email__iexact=data["email"]
    ).first()

    now = timezone.now()

    # Allow re-invitation only for an expired, inactive supplier account.
    if existing_user:
        can_reinvite = (
            existing_user.tenant_id == tenant.id
            and existing_user.role == "SUPPLIER"
            and existing_user.is_invited
            and not existing_user.is_active
            and (
                not existing_user.invitation_token
                or not existing_user.invitation_expires_at
                or now >= existing_user.invitation_expires_at
            )
        )

        if not can_reinvite:
            return Response({
                "success": False,
                "message": "A user account is already associated with this email address."
            }, status=400)

    try:
        with transaction.atomic():
            if existing_user:
                user = existing_user
                user.username = data["email"]
                user.email = data["email"]
                user.first_name = data["first_name"]
                user.last_name = data["last_name"]
                user.invitation_token = uuid.uuid4()
                user.invitation_expires_at = now + timedelta(hours=24)

                user.save(update_fields=[
                    "username",
                    "email",
                    "first_name",
                    "last_name",
                    "invitation_token",
                    "invitation_expires_at",
                ])

                profile, _ = SupplierProfile.objects.get_or_create(
                    tenant=tenant,
                    user=user,
                    defaults={
                        "company_name": data["company_name"],
                        "contact_person": (
                            f"{data['first_name']} {data['last_name']}"
                        ).strip(),
                        "email": data["email"],
                    },
                )

                profile.company_name = data["company_name"]
                profile.contact_person = (
                    f"{data['first_name']} {data['last_name']}"
                ).strip()
                profile.email = data["email"]
                profile.save(update_fields=[
                    "company_name",
                    "contact_person",
                    "email",
                ])

            else:
                user = User.objects.create(
                    tenant=tenant,
                    username=data["email"],
                    email=data["email"],
                    role="SUPPLIER",
                    first_name=data["first_name"],
                    last_name=data["last_name"],
                    is_invited=True,
                    is_verified=False,
                    is_active=False,
                    invitation_expires_at=now + timedelta(hours=24),
                )

                profile = SupplierProfile.objects.create(
                    tenant=tenant,
                    user=user,
                    company_name=data["company_name"],
                    contact_person=(
                        f"{data['first_name']} {data['last_name']}"
                    ).strip(),
                    email=data["email"],
                )

            invitation_link = (
                f"https://{tenant.subdomain}"
                f".pro-track.tech/supplier/activate/"
                f"{user.invitation_token}"
            )

            safe_tenant_name = escape(tenant.organization_name)
            safe_invitation_link = escape(invitation_link)

            email = EmailMultiAlternatives(
                subject="Supplier Invitation - ProTrack",
                body=(
                    f"You have been invited as a supplier for "
                    f"{tenant.organization_name}.\n\n"
                    "This invitation link expires in 24 hours.\n\n"
                    f"Activate your account: {invitation_link}\n\n"
                    "Once activated, you can create your password "
                    "and complete your supplier accreditation."
                ),
                from_email=None,
                to=[user.email],
            )

            email.attach_alternative(
                f"""
                <div style="font-family: Arial, sans-serif; max-width: 600px;
                            margin: auto; color: #333;">
                    <h2 style="color: #7a1620;">Welcome to ProTrack</h2>

                    <p>
                        You have been invited as a supplier for
                        <strong>{safe_tenant_name}</strong>.
                    </p>

                    <p>
                        Click the button below to activate your account
                        and create your password. This invitation link
                        expires in <strong>24 hours</strong>.
                    </p>

                    <p style="text-align: center; margin: 28px 0;">
                        <a href="{safe_invitation_link}"
                           style="background: #7a1620; color: #fff;
                                  padding: 12px 22px; text-decoration: none;
                                  border-radius: 6px; display: inline-block;">
                            Activate Account
                        </a>
                    </p>

                    <p>
                        If the button doesn't work, copy and paste this
                        link into your browser:
                    </p>

                    <p style="word-break: break-all;">
                        {safe_invitation_link}
                    </p>

                    <p>
                        Once activated, you can complete your supplier
                        accreditation.
                    </p>

                    <p>Regards,<br />ProTrack Team</p>
                </div>
                """,
                "text/html",
            )

            sent_count = email.send(fail_silently=False)

            if sent_count != 1:
                raise RuntimeError(
                    "Supplier invitation email was not accepted "
                    "by the email backend."
                )

    except Exception:
        logging.getLogger(__name__).exception(
            "Failed to create supplier invitation or send invitation email."
        )

        return Response({
            "success": False,
            "message": (
                "The supplier invitation email could not be sent. "
                "Please try again later."
            ),
        }, status=503)

    return Response({
        "success": True,
        "message": "Supplier invitation sent successfully.",
        "user_id": str(user.id),
        "supplier_profile_id": str(profile.id),
        "invitation_link": invitation_link,
    })

@api_view(['GET'])
@permission_classes([AllowAny])
def invitation_details(request, token):
    try:
        user = User.objects.select_related(
            "supplier_profile",
            "tenant",
        ).get(
            invitation_token=token,
            is_invited=True,
            role="SUPPLIER",
        )

    except User.DoesNotExist:
        return Response({
            "success": False,
            "message": "Invalid or already used invitation link.",
        }, status=404)

    # Check whether the invitation has expired.
    if (
        not user.invitation_expires_at
        or timezone.now() >= user.invitation_expires_at
    ):
        user.invitation_token = None
        user.invitation_expires_at = None

        user.save(update_fields=[
            "invitation_token",
            "invitation_expires_at",
        ])

        return Response({
            "success": False,
            "message": (
                "This invitation link has expired. "
                "Please contact the institution to request a new invitation."
            ),
        }, status=400)

    profile = user.supplier_profile

    return Response({
        "success": True,
        "data": {
            "company_name": profile.company_name,
            "contact_person": profile.contact_person,
            "email": profile.email,
            "organization_name": (
                user.tenant.organization_name if user.tenant else None
            ),
        },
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
            'company_name': supplier.company_name,
            'contact_person': supplier.contact_person,
            'email': supplier.email,
            'is_active': user.is_active,
            'verification_status': supplier.verification_status,
            'profile_completion_percentage': supplier.profile_completion_percentage,
            'document_completion_percentage': supplier.document_completion_percentage,
            'created_at': supplier.created_at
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

        return Response (
            {
                "success": False,
                "message": 'Profile already exists',
                "error": 'Profile already exists'
            }, status = 400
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
            'company_name': supplier.company_name,
            'logo_url': supplier.logo_url,
            'contact_person':supplier.contact_person,
            'email': supplier.email,
            'phone_number': supplier.phone_number,
            'mobile_number': supplier.mobile_number,
            'business_type': supplier.business_type,
            'address': supplier.address,
            'verification_status': supplier.verification_status,
            'is_active': user.is_active,
            'profile_completion_percentage': supplier.profile_completion_percentage,
            'document_completion_percentage': supplier.document_completion_percentage,
            'uploaded_documents_count': supplier.uploaded_documents_count,
            'required_documents_count': supplier.required_documents_count,
            'created_at': supplier.created_at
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
            'expiration_date': document.expiration_date,
            'is_expired': document.is_expired,
            'is_expiring_soon': document.is_expiring_soon,
            'days_until_expiration': document.days_until_expiration,
            'uploaded_at': document.uploaded_at,
            'reviewed_at': document.reviewed_at,
            'reviewed_by': (
                document.reviewed_by.username
                if document.reviewed_by else None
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
            'expiration_date': document.expiration_date,
            'is_expired': document.is_expired,
            'is_expiring_soon': document.is_expiring_soon,
            'days_until_expiration': document.days_until_expiration,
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
        profile = SupplierProfile.objects.get(user=request.user)
    except SupplierProfile.DoesNotExist:
        return Response(
            {'error': 'Profile not found'},
            status=404
        )

    serializer = SupplierProfileSerializer(profile)

    data = serializer.data
    data['first_name'] = request.user.first_name
    data['last_name'] = request.user.last_name

    return Response({
        'success': True,
        'data': data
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

    user = request.user
    profile = request.user.supplier_profile

    with transaction.atomic():

        user.first_name = serializer.validated_data.get('first_name','')
        user.last_name = serializer.validated_data.get('last_name','')
        user.save(
            update_fields=[
                'first_name',
                'last_name'
            ]
        )

        profile.company_name = serializer.validated_data['company_name']
        profile.contact_person = (f"{user.first_name} {user.last_name}").strip()
        profile.phone_number = serializer.validated_data.get('phone_number','')
        profile.mobile_number = serializer.validated_data.get('mobile_number','')
        profile.business_type = serializer.validated_data.get('business_type','')
        profile.address = serializer.validated_data.get('address','')
        profile.save()

    return Response({
        'success': True,
        'message': 'Profile updated successfully'
    })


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
            f'Status reset to PENDING for re-review.'
        )
    )

    return Response({
        'success': True,
        'message': 'Document updated successfully',
        'data': {
            'id': str(document.id),
            'document_number': document.document_number,
            'expiration_date': document.expiration_date,
            'file_url': document.file_url,
            'status': document.status,
            'remarks': document.remarks,
            'reviewed_at': document.reviewed_at,
            'reviewed_by': (
                str(document.reviewed_by)
                if document.reviewed_by else None
            )
        }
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
            'requirement_name': document.requirement.name,
            'document_number': document.document_number,
            'expiration_date': document.expiration_date,
            'is_expired': document.is_expired,
            'is_expiring_soon': document.is_expiring_soon,
            'days_until_expiration': document.days_until_expiration,
            'file_url': document.file_url,
            'remarks': document.remarks,
            'status': document.status,
            'uploaded_at': document.uploaded_at,
            'reviewed_at': document.reviewed_at,
            'reviewed_by': (
                f"{document.reviewed_by.first_name} "
                f"{document.reviewed_by.last_name}"
                if document.reviewed_by else None
            )
        }
    })



# Action by PROCUREMENT
@api_view(['PATCH'])
@permission_classes([CanManageSuppliers])
def approve_document(request, document_id):
    today = timezone.localdate()

    try:
        document = (
            SupplierDocument.objects
            .select_related("supplier", "requirement")
            .get(
                id=document_id,
                supplier__tenant=request.user.tenant,
            )
        )

    except SupplierDocument.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Document not found'
            }, status = 404
        )

        # Prevent approval of an expired document.
    if (
        document.expiration_date
        and document.expiration_date < today
    ):
        document.status = "EXPIRED"
        document.save(update_fields=["status"])

        update_supplier_verification(document.supplier)

        return Response(
            {
                "success": False,
                "message": (
                    "This document has expired and cannot be approved. "
                    "Please request an updated document from the supplier."
                ),
                "status": "EXPIRED",
            }, status=400,
        )

    document.status = 'APPROVED'
    document.reviewed_at = timezone.now()
    document.reviewed_by = request.user
    document.remarks = None
    document.save()

    update_supplier_verification(document.supplier)

    notify_user(
        user=document.supplier.user,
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

    notify_user(
        user=document.supplier.user,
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
