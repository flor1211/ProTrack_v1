from datetime import datetime
from django.utils import timezone
from .utils import (
    get_remaining_app_budget
)

from auditlogs.utils import create_audit_log

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.response import Response

from users.models import User
from notifications.services import notify_user

from planning.models import APP, PPMP

from .models import (
    PurchaseRequest,
    PurchaseRequestItem
)

from .serializers import (
    PurchaseRequestSerializer,
    PurchaseRequestDetailsSerializer,
    PurchaseRequestItemSerializer,
    PurchaseRequestListSerializer,
    CreatePRItemSerializer
)

from .services import create_and_submit_pr

from .permissions import (
    IsDepartmentHead,
    IsProcurementStaff,
    IsProcurementHead,
    IsBACMember,
    CanManagePR
)
from compliance.analysis_service import (
    analyze_item_categorization
)

from compliance.models import ItemCategorization


# @api_view(['GET'])
# @permission_classes([IsDepartmentHead])
# def app_budget_summary(request, app_id):

#     try: 

#         app = APP.objects.get(
#             id = app_id,
#             tenant = request.user.tenant
#         )

#     except APP.DoesNotExist:

#         return Response(
#             {'error': 'APP not found'}, status = 404
#         )
    
#     budget = get_remaining_app_budget(app)

#     return Response({
#         'success': True,
#         **budget
#     })

@api_view(["GET"])
@permission_classes([IsDepartmentHead])
def list_purchase_requests(request):

    purchase_requests = (
        PurchaseRequest.objects
        .filter(
            tenant=request.user.tenant,
            department=request.user.department,
        )
        .select_related(
            "department",
            "created_by",
            "approved_by",
            "rejected_by",
            "app",
        )
        .order_by("-created_at")
    )

    serializer = PurchaseRequestListSerializer(
        purchase_requests,
        many=True
    )

    return Response({
        "success": True,
        "count": purchase_requests.count(),
        "data": serializer.data,
    })

# @api_view(['POST'])
# @permission_classes([IsDepartmentHead])
# def create_pr(request):

#     app_id = request.data.get('app_id')

#     purpose = request.data.get('purpose')

#     try:

#         app = APP.objects.get(
#             id = app_id,
#             tenant = request.user.tenant,
#             status = 'APPROVED'
#         )

#     except APP.DoesNotExist:

#         return Response(
#             {'error': 'Approved APP not found'}, status = 404
#         )
    
#     pr = PurchaseRequest.objects.create(
#         tenant = request.user.tenant,
#         department = request.user.department,
#         app = app,
#         created_by = request.user,
#         pr_number = generate_pr_number(),
#         purpose = purpose
#     )

#     create_audit_log(
#         tenant = request.user.tenant,
#         user = request.user,
#         module = 'PURCHASE_REQUEST',
#         action = 'CREATED',
#         record_id = pr.id,
#         description = f'Purchase Request {pr.pr_number} created'
#     )

#     return Response({
#         'success': True,
#         'data': PurchaseRequestSerializer(pr).data
#     })

# @api_view(['POST'])
# @permission_classes([IsDepartmentHead])
# def add_pr_items(request, pr_id):

#     try:

#         pr = PurchaseRequest.objects.get(
#             id = pr_id,
#             created_by = request.user
#         )

#     except PurchaseRequest.DoesNotExist:

#         return Response(
#             {'error': 'PR not found'}, status = 404
#         )

#     serializer = CreatePRItemSerializer(
#         data = request.data,
#         context = {
#             'purchase_request': pr
#         }
#     )

#     serializer.is_valid(raise_exception = True)

#     item  = serializer.save(purchase_request = pr)

#     # AI Categorization
#     try:
#         categorize_purchase_request_item(item, request.user)
#     except Exception as e:
#         print(f"Auto categorization failed: {e}")


#     total_amount = sum(
#         (i.quantity * i.unit_cost)
#         for i in pr.items.all()
#     )

#     pr.total_amount = total_amount
#     pr.save()

#     return Response({
#         'success': True,
#         'item': PurchaseRequestItemSerializer(item).data,
#         'total_amount': pr.total_amount
#     })

# @api_view(['PATCH'])
# @permission_classes([IsDepartmentHead])
# def submit_pr(request, pr_id):

#     try:

#         pr = PurchaseRequest.objects.get(
#             id = pr_id,
#             created_by = request.user
#         )

#     except PurchaseRequest.DoesNotExist:

#         return Response(
#             {'error': 'PR not found'}, status = 404
#         )
    
#     if pr.status != 'DRAFT':

#         return Response(
#             {'error': 'Only draft PR can be submitted'}, status = 400
#         )
    
#     if pr.items.count() == 0:

#         return Response(
#             {'error': 'PR must contain items'}, status = 400
#         )
    
#     if pr.app.status != 'APPROVED':

#         return Response(
#             {'error': 'Purchase Request must be linked to an approved APP.'}, status = 400
#         )
    
#     if pr.total_amount <= 0:

#         return Response(
#             {'error': 'PR total amount must be greater than zero.'}, status = 400
#         )
    
#     for item in pr.items.all():

#         categorized = (
#             ItemCategorization.objects.filter(
#                 purchase_request_item = item
#             ).exists()
#         )

#         if not categorized:

#             return Response(
#                 {
#                     'error': (
#                         f'Item "{item.item_name}" '
#                         f'has not been categorized.'
#                     )
#                 }, status = 400
#             )
        
#     pr.status = 'SUBMITTED'
#     pr.submitted_at = timezone.now()
#     pr.save()

#     create_audit_log(
#         tenant = request.user.tenant,
#         user = request.user,
#         module = 'PR',
#         action = 'SUBMITTED_PR',
#         record_id = pr_id,
#         description = f'Submitted {pr.pr_number}'
#     )

#     return Response({
#         'success': True,
#         'status': pr.status
#     })

@api_view(["POST"])
@permission_classes([IsDepartmentHead])
def create_submit_pr(request):
    try:

        pr = create_and_submit_pr(
            user=request.user,
            app_id=request.data["app_id"],
            purpose=request.data["purpose"],
            items=request.data["items"],
        )

        return Response({
            "success": True,
            "data": PurchaseRequestSerializer(pr).data
        })

    except Exception as e:

        return Response(
            {"error": str(e)},
            status=400
        )

@api_view(["GET"])
@permission_classes([IsDepartmentHead])
def get_purchase_request(request, pr_id):

    try:

        purchase_request = (
            PurchaseRequest.objects
            .select_related(
                "tenant",
                "department",
                "app",
                "created_by",
                "approved_by",
                "rejected_by",
            )
            .prefetch_related(
                "items",
            )
            .get(
                id=pr_id,
                tenant=request.user.tenant,
                department=request.user.department,
            )
        )

    except PurchaseRequest.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Purchase Request not found."
            },
            status=404
        )

    serializer = PurchaseRequestDetailsSerializer(
        purchase_request
    )

    return Response({
        "success": True,
        "data": serializer.data,
    })



# Procurement

@api_view(["GET"])
@permission_classes([CanManagePR])
def all_purchase_requests(request):

    purchase_requests = (
        PurchaseRequest.objects
        .filter(
            tenant=request.user.tenant,
        )
        .order_by("-created_at")
    )

    serializer = PurchaseRequestListSerializer(
        purchase_requests,
        many=True
    )

    return Response({
        "success": True,
        "count": purchase_requests.count(),
        "data": serializer.data,
    })

@api_view(["GET"])
@permission_classes([CanManagePR])
def get_purchase_request_details(request, pr_id):

    try:

        purchase_request = (
            PurchaseRequest.objects
            .select_related(
                "tenant",
                "department",
                "app",
                "created_by",
                "approved_by",
                "rejected_by",
            )
            .prefetch_related(
                "items",
            )
            .get(
                id=pr_id,
                tenant=request.user.tenant,
            )
        )

    except PurchaseRequest.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Purchase Request not found."
            },
            status=404
        )

    serializer = PurchaseRequestDetailsSerializer(
        purchase_request
    )

    return Response({
        "success": True,
        "data": serializer.data,
    })



@api_view(['PATCH'])
@permission_classes([IsProcurementStaff])
def review_pr(request, pr_id):

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            status = 'SUBMITTED'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {'error': 'PR not found'}, status = 404
        )
    
    pr.status = 'UNDER_REVIEW'
    pr.reviewed_at = timezone.now()
    pr.reviewed_by = request.user
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PR',
        action = 'REVIEWED_PR',
        record_id = pr.id,
        description = f'Reviewed {pr.pr_number}'
    )

    procurement_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="PR Ready for Approval",
            message=(
                f"Purchase Request {pr.pr_number} has been reviewed and is ready for approval."
            ),
            notification_type="PR_REVIEWED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'status': pr.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def approve_pr(request, pr_id):

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            status = 'UNDER_REVIEW'
        )

    except PurchaseRequest.DoesNotExist:
    
        return Response(
            {'error': 'PR not found'}, status = 404
        )

    try:
        ppmp = pr.app.ppmps.get(
            department=pr.department
        )
    except PPMP.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Department PPMP not found in APP."
            },
            status=400
        )
    
    pr.status = 'APPROVED'
    pr.approved_at = timezone.now()
    pr.approved_by = request.user
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PR',
        action = 'APPROVED_PR',
        record_id = pr.id,
        description = f'Approved {pr.pr_number}'
    )

    department_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "DEPARTMENT_HEAD",
        department = pr.department,
        is_active = True,
    )

    for user in department_heads:
        notify_user(
            user=user,
            title="Purchase Request Approved",
            message=(
                f"Purchase Request {pr.pr_number} has been approved"
            ),
            notification_type="PR_APPROVED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'status': pr.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def reject_pr(request, pr_id):

    remarks = request.data.get('remarks', '')

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            status = 'UNDER_REVIEW'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {'error': 'PR not found'}, status = 404
        )
    
    pr.status = 'REJECTED'
    pr.rejected_at = timezone.now()
    pr.rejected_by = request.user
    pr.remarks = remarks
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PR',
        action = 'REJECTED_PR',
        record_id = pr.id,
        description = remarks
    )

    department_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "DEPARTMENT_HEAD",
        department = pr.department,
        is_active = True,
    )

    for user in department_heads:
        notify_user(
            user=user,
            title="Purchase Request Rejected",
            message=(
                f"Purchase Request {pr.pr_number} has been rejected. Please review the remarks."
            ),
            notification_type="PR_REJECTED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'status': pr.status
    })

@api_view(['PATCH'])
@permission_classes([IsDepartmentHead])
def resubmit_pr(request, pr_id):

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            created_by = request.user,
            status = 'REJECTED'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                'error': 'Rejected PR not found'
            },
            status=404
        )
    
    if pr.items.count() == 0:
        return Response(
            {'error': 'PR must contain at least one item'}, status = 400
        )

    pr.status = 'SUBMITTED'
    pr.remarks = None
    pr.rejected_at = None
    pr.rejected_by = None
    pr.reviewed_at = None
    pr.reviewed_by = None
    pr.approved_at = None
    pr.approved_by = None

    pr.save()

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module='PR',
        action='RESUBMITTED_PR',
        record_id=pr.id,
        description = f'Resubmitted {pr.pr_number}'
    )

    
    procurement_staff = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_STAFF",
        is_active = True,
    )

    for user in procurement_staff:
        notify_user(
            user=user,
            title="Purchase Request Resubmitted",
            message=(
                f"Purchase Request {pr.pr_number} has been resubmitted for review"
            ),
            notification_type="PR_RESUBMITTED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'status': pr.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def send_to_bac(request, pr_id):

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            status = 'APPROVED'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Approved PR not found'
            }, status = 404
        )
    
    pr.status = 'BAC_REVIEW'
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PR',
        action = 'SENT_TO_BAC',
        record_id = pr.id,
        description = f'{pr.pr_number} sent to BAC'
    )

    bac_member = User.objects.filter(
        tenant = request.user.tenant,
        role = "BAC_MEMBER",
        is_active = True,
    )

    for user in bac_member:
        notify_user(
            user=user,
            title="PR Sent to BAC",
            message=(
                f"Purchase Request {pr.pr_number} has been sent to the BAC for review"
            ),
            notification_type="PR_SENT_TO_BAC",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'message': 'PR sent to BAC'
    })

# Action of BAC Member
@api_view(['PATCH'])
@permission_classes([IsBACMember])
def recommend_pr(request, pr_id):

    recommendation = request.data.get('recommendation', '')

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            status = 'BAC_REVIEW'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'PR not under BAC review'
            }, status = 404
        )
    
    pr.status = 'BAC_RECOMMENDED'
    pr.bac_reviewed_at = timezone.now()
    pr.bac_reviewed_by = request.user
    pr.bac_recommendation = recommendation
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'BAC',
        action = 'RECOMMENDED_PR',
        record_id = pr.id,
        description = recommendation
    )

    procurement_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="PR Recommended by BAC",
            message=(
                f"Purchase Request {pr.pr_number} has been recommended by the BAC"
            ),
            notification_type="PR_BAC_RECOMMENDED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'message': 'PR recommended by BAC'
    })

@api_view(['PATCH'])
@permission_classes([IsBACMember])
def return_pr(request, pr_id):

    remarks = request.data.get('remarks', '')

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            status = 'BAC_REVIEW'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'PR not under BAC review'
            }, status = 404
        )
    
    pr.status = 'BAC_RETURNED'
    pr.bac_remarks = remarks
    pr.bac_reviewed_by = request.user
    pr.bac_reviewed_at = timezone.now()
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'BAC',
        action = 'RETURNED_PR',
        record_id = pr_id,
        description = remarks
    )

    procurement_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="PR Returned by BAC",
            message=(
                f"Purchase Request {pr.pr_number} has been return by the BAC for review "
            ),
            notification_type="PR_BAC_RETURNED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'message': 'PR returned by BAC'
    })

@api_view(['PATCH'])
@permission_classes([IsBACMember])
def reject_pr_bac(request, pr_id):

    remarks = request.data.get('remarks', '')

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            status = 'BAC_REVIEW'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'PR not under BAC review'
            }, status = 404
        )
    
    pr.status = 'REJECTED'
    pr.bac_reviewed_at = timezone.now()
    pr.bac_reviewed_by = request.user
    pr.bac_remarks = remarks
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'BAC',
        action = 'REJECTED_PR',
        record_id = pr_id,
        description = remarks
    )

    procurement_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="PR Rejected by BAC",
            message=(
                f"Purchase Request {pr.pr_number} has been rejected by the BAC"
            ),
            notification_type="PR_BAC_REJECTED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'message': 'PR rejected by BAC'
    })
