
from decimal import Decimal
from datetime import timedelta
from django.utils import timezone
from django.db import transaction
from django.utils.dateparse import parse_datetime

from auditlogs.utils import create_audit_log
from users.models import User
from notifications.services import notify_user

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.response import Response

from procurement.models import PurchaseRequest

from suppliers.models import SupplierProfile

from .models import RFQ, RFQSupplier, Quotation, QuotationItem, QuotationEvaluation

from .serializers import (
    RFQSerializer,
    RFQListSerializer,

    AvailablePurchaseRequestSerializer,

    RFQItemSerializer,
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

from .permissions import IsProcurementHead, IsSupplier, IsBACMember, CanManageRFQ


@api_view(["GET"])
@permission_classes([IsProcurementHead])
def rfq_preview(request, pr_id):

    try:
        pr = PurchaseRequest.objects.get(
            id=pr_id,
            tenant=request.user.tenant,
            status="BAC_RECOMMENDED",
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Purchase Request not found."
            },
            status=404,
        )

    if RFQ.objects.filter(purchase_request=pr).exists():
        return Response(
            {
                "success": False,
                "message": "RFQ already exists for this Purchase Request."
            },
            status=400,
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
            "suggested_closing_date": (
                timezone.now() + timedelta(days=7)
            ).date(),

            "pr_number": pr.pr_number,
            "department_name": pr.department.name,
            "purpose": pr.purpose,
            "total_amount": pr.total_amount,
            "item_count": pr.items.count(),
        }
    })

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
    
    title = f"RFQ - {pr.pr_number}"

    sequence = (
        RFQ.objects.filter(
            tenant = request.user.tenant
        ).count() + 1
    )

    closing_date = request.data.get("closing_date")

    if not closing_date:
        return Response(
            {
                "success": False,
                "message": "Closing date is required."
            },
            status=400
        )
    
    closing_date = parse_datetime(closing_date)

    if closing_date is None:
        return Response(
            {
                "success": False,
                "message": "Invalid closing date."
            },
            status=400
        )

    rfq = RFQ.objects.create(

        tenant = request.user.tenant,
        purchase_request = pr,
        rfq_number = f"RFQ-{timezone.now().year}-{sequence:05d}",

        title = title,

        description = pr.purpose,

        closing_date = closing_date,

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

@api_view(["GET"])
@permission_classes([IsProcurementHead])
def available_prs(request):

    purchase_requests = (
        PurchaseRequest.objects
        .filter(
            tenant=request.user.tenant,
            status="BAC_RECOMMENDED",
        )
        .filter(rfq__isnull=True)
        .select_related("department")
        .prefetch_related("items")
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
                'message': 'Draft RFQ not found or has already been published'
            }, status = 404
        )
    
    rfq.status = 'PUBLISHED'
    rfq.published_at = timezone.now()
    rfq.save(
        update_fields=[
            'status',
            'published_at'
        ]
    )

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
        'message': 'RFQ published successfully',
        'status': rfq.status,
        'published_at': rfq.published_at
    })
    
@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def close_rfq(request, rfq_id):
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
            }, status=404
        )
    
    if rfq.status != "PUBLISHED":

        return Response(
            {
                "success": False,
                "message": "Only published RFQs can be closed."
            }, status=400
        )
    
    if timezone.now() < rfq.closing_date:

        return Response(
            {
                "success": False,
                "message": "Closing date has not yet been reached."
            }, status=400
        )
    
    rfq.status = "UNDER_EVALUATION"
    rfq.save(
        update_fields=[
            "status",
            "updated_at"
        ]
    )

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="RFQ",
        action="CLOSED",
        record_id=rfq.id,
        description=(
            f"RFQ {rfq.rfq_number} "
            "closed for quotation evaluation."
        )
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
        "message": "RFQ is now under evaluation."
    })
    


@api_view(['GET'])
@permission_classes([CanManageRFQ])
def list_rfqs(request):

    rfqs = RFQ.objects.filter(
        tenant = request.user.tenant
    )

    serializer = RFQListSerializer(
        rfqs,
        many = True
    )

    return Response({
        'success': True,
        'count': rfqs.count(),
        'data': serializer.data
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
                "created_by",
            )
            .prefetch_related(
                "purchase_request__items",
                "suppliers__supplier",
                "quotations__supplier",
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
    
    items = RFQItemSerializer(
        rfq.purchase_request.items.all(),
        many=True
    ).data

    suppliers = RFQSupplierStatusSerializer(
        RFQSupplier.objects.filter(rfq=rfq),
        many=True
    ).data

    invited_suppliers = RFQSupplier.objects.filter(rfq=rfq).count()
    responded_suppliers = RFQSupplier.objects.filter(
        rfq = rfq,
        status = "RESPONDED"
    ).count()

    quotation_count = Quotation.objects.filter(rfq=rfq).count()
    
    quotations = RFQQuotationSerializer(
        Quotation.objects.filter(rfq=rfq),
        many=True
    ).data

    return Response({

        "success": True,
        "data": {
            "id": str(rfq.id),
            "rfq_number": rfq.rfq_number,
            "title": rfq.title,
            "description": rfq.description,
            "status": rfq.status,
            "closing_date": rfq.closing_date,
            "published_at": rfq.published_at,
            "created_at": rfq.created_at,
            "purchase_request": {
                "id": str(rfq.purchase_request.id),
                "pr_number": rfq.purchase_request.pr_number,
                "department": rfq.purchase_request.department.name,
                "purpose": rfq.purchase_request.purpose,
                "total_amount": rfq.purchase_request.total_amount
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
@permission_classes([IsProcurementHead])
def verified_suppliers(request, rfq_id):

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

    invited_supplier_ids = RFQSupplier.objects.filter(
        rfq=rfq
    ).values_list("supplier_id", flat=True)

    suppliers = SupplierProfile.objects.filter(
        tenant=request.user.tenant,
        verification_status="VERIFIED",
    ).exclude(
        id__in=invited_supplier_ids
    )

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
                'success': False,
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
                tenant=request.user.tenant,
                user=request.user,
                module="RFQ",
                action="SUPPLIER_INVITED",
                record_id=rfq.id,
                description=f"{supplier.company_name} invited to RFQ {rfq.rfq_number}",
            )

            notify_user(
                user=supplier.user,
                title="New RFQ Invitation",
                message=(
                    f"You have been invited to submit a quotation for "
                    f"{rfq.rfq_number}."
                ),
                notification_type="RFQ_INVITATION",
                reference_id=rfq.id,
            )

    return Response({
        'success': True,
        "message": f"{len(invited)} supplier(s) invited successfully.",
        'invited_count': len(invited),
        'invited_suppliers': invited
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
    
    suppliers = (
        RFQSupplier.objects
            .filter(rfq=rfq)
            .select_related("supplier")
            .order_by("supplier__company_name")
    )
    
    serializer = RFQSupplierStatusSerializer(suppliers, many=True)

    return Response({
        "success": True,
        "count": suppliers.count(),
        "data": serializer.data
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
            "rfq__purchase_request"
        ).get(
            rfq_id = rfq_id,
            supplier=profile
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
        invitation.save(
            update_fields=[
                "status",
                "viewed_at"
            ]
        )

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
    
    pr_items = rfq.purchase_request.items.all()

    items = []

    for item in pr_items:

        items.append({
            'id': str(item.id),
            'item_name': item.item_name,
            'description': item.specification,
            'quantity': item.quantity,
            'unit': item.unit,
            'estimated_unit_cost': item.unit_cost
        })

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

@api_view(['POST'])
@permission_classes([IsSupplier])
def submit_quotation(request, rfq_id):

    serializer = SubmitQuotationSerializer(data = request.data)

    serializer.is_valid(raise_exception=True)

    try:
        profile = SupplierProfile.objects.get(user = request.user)
    except SupplierProfile.DoesNotExist:
        return Response(
        {
            'success': False,
            'message': "Supplier profile not found"
        }, status = 404
    )
    

    try:
        invitation = RFQSupplier.objects.select_related(
            "rfq"
        ).get(
            rfq_id=rfq_id,
            supplier=profile
        )
    except RFQSupplier.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'You are not invited to this RFQ'
            }, status = 403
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

    if Quotation.objects.filter(
        rfq = rfq,
        supplier = profile
    ).exists():
        
        return Response(
            {
                "success": False,
                "message": "Quotation already submitted"
            }, status = 400
        )
    
    submitted_ids = {
        str(item["pr_item_id"])
        for item in serializer.validated_data["items"]
    }

    required_ids = {
        str(item.id)
        for item in rfq.purchase_request.items.all()
    }

    if submitted_ids != required_ids:
        return Response(
            {
                "success": False,
                "message": "Please provide prices for all requested items"
            }, status = 400
        )
    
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
            remarks = serializer.validated_data.get('remarks'),
            file_url = serializer.validated_data['file_url'],
        )

        total_amount = Decimal('0.00')

        valid_items = {
            str(item.id): item
            for item in invitation.rfq.purchase_request.items.all()
        }

        for item_data in serializer.validated_data['items']:
            pr_item_id = str(item_data['pr_item_id'])
            if pr_item_id not in valid_items:
                quotation.delete()
                return Response(
                    {
                        'success': False,
                        'message': 'Invalid PR item'
                    }, status = 400
                )
            
            pr_item = valid_items[pr_item_id]
            quotation_item = QuotationItem.objects.create(
                quotation = quotation,
                pr_item = pr_item,
                item_name = pr_item.item_name,
                unit = pr_item.unit,
                specifications = pr_item.specification,
                quantity = pr_item.quantity,
                unit_price = item_data['unit_price']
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

    return Response({
        'success': True,
        'quotation_id': str(quotation.id),
        'message': "Quotation submitted successfully",
        'status': quotation.status,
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
            Quotation.objects.select_related('rfq')
            .get(
                id = quotation_id,
                supplier = profile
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

    quotations = (
        Quotation.objects.filter(
            rfq_id = rfq_id
        ).select_related('supplier')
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
            "submitted_at": quotation.submitted_at
        })

    return Response({
        'success': True,
        'count': len(data),
        'data': data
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


# Action by Procurement Head
@api_view(["PATCH"])
@permission_classes([IsProcurementHead])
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
            },
            status=404
        )
    
    if timezone.now() < rfq.closing_date:
        return Response(
            {
                "success": False,
                "message": "The RFQ cannot be closed before its closing date."
            },
            status=400
        )

    rfq.status = "CLOSED"
    rfq.save(update_fields=["status"])

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="RFQ",
        action="CLOSED",
        record_id=rfq.id,
        description=f"RFQ {rfq.rfq_number} closed."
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


@api_view(["GET"])
@permission_classes([IsBACMember])
def evaluation_rfq_list(request):

    rfqs = (
        RFQ.objects
        .select_related(
            "purchase_request",
            "purchase_request__department"
        )
        .filter(
            tenant=request.user.tenant,
            status__in=["CLOSED", "AWARDED"]
        )
        .order_by("-closing_date")
    )

    serializer = EvaluationRFQListSerializer(
        rfqs,
        many=True
    )

    return Response({
        "success": True,
        "count": len(serializer.data),
        "data": serializer.data,
    })

@api_view(["GET"])
@permission_classes([IsBACMember])
def evaluation_rfq_details(request, rfq_id):

    try:

        rfq = (
            RFQ.objects
            .select_related(
                "purchase_request",
                "purchase_request__department"
            )
            .prefetch_related(
                "purchase_request__items",
                "quotations",
                "suppliers",
            )
            .get(
                id=rfq_id,
                tenant=request.user.tenant,
                status__in=["CLOSED", "AWARDED"]
            )
        )

    except RFQ.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "RFQ not found."
            },
            status=404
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
                "rfq"
            )
            .prefetch_related(
                "items"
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
                "message": "Quotation not found."
            },
            status=404
        )

    serializer = QuotationDetailsSerializer(quotation)

    return Response({
        "success": True,
        "data": serializer.data
    })

@api_view(["GET"])
@permission_classes([CanManageRFQ])
def rfq_comparison(request, rfq_id):

    try:

        rfq = (
            RFQ.objects
            .select_related()
            .prefetch_related(
                "quotations__supplier",
                "quotations__items",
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
            },
            status=404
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
                "message": "RFQ not found."
            }, status=404
        )

    try:
        quotation = Quotation.objects.get(
            id=serializer.validated_data["quotation_id"],
            rfq=rfq
        )

    except Quotation.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Quotation not found."
            }, status=404
        )

    with transaction.atomic():
        
        evaluation, created = QuotationEvaluation.objects.get_or_create(
            rfq=rfq,
            defaults={"tenant": request.user.tenant}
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

        # Reset all quotations first
        Quotation.objects.filter(
            rfq=rfq
        ).update(
            status="NOT_RECOMMENDED"
        )

        # Mark only the selected quotation as recommended
        quotation.status = "RECOMMENDED"
        quotation.save(update_fields=["status"])

        # RFQ is now awaiting Procurement Head approval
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

        return Response({
            "success": True,
            "message": "Supplier successfully recommended."
        })


# Procurement

@api_view(["GET"])
@permission_classes([IsProcurementHead])
def procurement_head_recommendations(request):
    rfqs = (
        RFQ.objects.filter(
            tenant = request.user.tenant,
            status="RECOMMENDED",
        )
        .select_related(
            "purchase_request",
            "purchase_request__department",
            "evaluation",
            "evaluation__recommended_quotation",
            "evaluation__recommended_quotation__supplier",
        )
        .order_by("-updated_at")
    )

    print("Request tenant:", request.tenant)

    print(
        RFQ.objects.filter(status="RECOMMENDED").count()
    )

    print(
        RFQ.objects.filter(
            tenant=request.tenant,
            status="RECOMMENDED"
        ).count()
    )

    serializer = ProcurementHeadRecommendationSerializer(
        rfqs,
        many=True
    )

    return Response ({
        "success": True,
        "data": serializer.data
    })


@api_view(["GET"])
@permission_classes([IsProcurementHead])
def procurement_head_recommendation_details(request, rfq_id):

    try:

        rfq = (
            RFQ.objects
            .select_related(
                "purchase_request",
                "purchase_request__department"
            )
            .prefetch_related(
                "purchase_request__items",
                "quotations",
                "suppliers",
            )
            .get(
                id=rfq_id,
                tenant=request.user.tenant,
                status="RECOMMENDED"
            )
        )

    except RFQ.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Recommendation not found."
            },
            status=404
        )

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

    evaluation = rfq.evaluation

    if evaluation is None:
        return Response(
            {
                "success": False,
                "message": "Quotation evaluation not found."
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
            "approval_remarks",
            ""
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
            update_fields=[
                "status",
            ]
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

            other.status = "NOT_AWARDED"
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
                action="NOT_AWARDED",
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
                reference_id=quotation.id,
            )


    return Response({
        "success": True,
        "message": "Recommendation approved successfully."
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
                "purchaseorder",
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

    serializer = EvaluationRFQDetailsSerializer(rfq)

    return Response({
        "success": True,
        "data": serializer.data,
    })

# Action by BAC Member
@api_view(['PATCH'])
@permission_classes([IsBACMember])
def recommend_quotation(request, quotation_id):

    try:
        quotation = Quotation.objects.get(
            id = quotation_id,
            rfq__tenant = request.user.tenant
        )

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
        description = f'Quotation from {quotation.supplier.company_name} recommended by {request.user.role}'
    )

    procurement_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="Quotation Recommended",
            message=(
                f"The quotation from {quotation.supplier.company_name} for RFQ {quotation.rfq.rfq_number} has been recommended by the BAC"
            ),
            notification_type="QUOTATION_RECOMMENDED",
            reference_id=quotation.id,
        )


    return Response({
        'success': True,
        'message': 'Quotation recommended'
    })

@api_view(['PATCH'])
@permission_classes([IsBACMember])
def reject_quotation(request, quotation_id):

    try:
        quotation = Quotation.objects.get(
            id = quotation_id,
            rfq__tenant = request.user.tenant
        )

    except Quotation.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Quotation not found'
            }, status = 404
        )

    quotation.status = 'NOT_RECOMMENDED'
    quotation.evaluated_at = timezone.now()
    quotation.evaluated_by = request.user
    quotation.save(
        update_fields=[
            "status",
            "evaluated_at",
            "evaluated_by"
        ]
    )

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'QUOTATION',
        action = 'REJECTED',
        record_id = quotation.id,
        description = f'Quotation rejected from {quotation.supplier.company_name}'
    )

    procurement_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="Quotation Rejected",
            message=(
                f"The quotation from {quotation.supplier.company_name} for RFQ {quotation.rfq.rfq_number} has been rejected by the BAC"
            ),
            notification_type="QUOTATION_REJECTED",
            reference_id=quotation.id,
        )
    

    return Response({
        'success': True,
        'message': 'Quotation rejected'
    })

# Action by Procurement Head after BAC Recommendation // not being used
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
                rfq__tenant = request.user.tenant,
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
    
    with transaction.atomic():

        rfq = quotation.rfq
        rfq.status = 'AWARDED'
        rfq.awarded_supplier = (quotation.supplier)
        rfq.awarded_quotation = (quotation)
        rfq.awarded_amount = (quotation.total_amount)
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

        Quotation.objects.filter(
            rfq = rfq
        ).exclude(
            id = quotation_id
        ).update(
            status = "not hello",
            evaluated_at = timezone.now(),
            evaluated_by = request.user
        )

    return Response({
        'success': True,
        'message': 'Supplier awarded',
        'supplier': quotation.supplier.company_name,
        'amount': quotation.total_amount
    })


