from django.utils import timezone

from auditlogs.utils import create_audit_log

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.response import Response

from .models import PPMP, PPMPItem, APP
from .serializers import PPMPSerializer, PPMPItemSerializer, APPSerializer

from .permissions import IsDepartmentHead, IsProcurementStaff, IsProcurementHead

# Action by DEPARTMENT HEAD

@api_view(['POST'])
@permission_classes([IsDepartmentHead])
def create_ppmp(request):

    fiscal_year = request.data.get('fiscal_year')

    ppmp = PPMP.objects.create(
        
        tenant = request.user.tenant,
        department = request.user.department,
        created_by = request.user,
        fiscal_year = fiscal_year

    )

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'ppmp',
        action = 'CREATED',
        record_id = ppmp.id,
        description = f'PPMP created for FY {ppmp.fiscal_year}'
    )


    serializer = PPMPSerializer(ppmp)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsDepartmentHead])
def list_ppmps(request):

    ppmps = PPMP.objects.filter(created_by = request.user).order_by('-created_at')

    serializer = PPMPSerializer(ppmps, many=True)

    return Response({
        'success': True,
        'count': ppmps.count(),
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsDepartmentHead])
def ppmp_detail(request, ppmp_id):

    try:

        ppmp = PPMP.objects.get(
            id = ppmp_id,
            created_by = request.user
        )

    except PPMP.DoesNotExist:

        return Response(
            {'error': 'PPMP not found'},
            status = 404
        )

    serializer = PPMPSerializer(ppmp)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['POST'])
@permission_classes([IsDepartmentHead])
def add_ppmp_items(request, ppmp_id):

    try:

        ppmp = PPMP.objects.get(
            id = ppmp_id,
            created_by = request.user
        )

    except PPMP.DoesNotExist:

        return Response(
            {'error': 'PPMP not found'}, status = 404
        )
    
    serializer = PPMPItemSerializer(data = request.data)

    serializer.is_valid(raise_exception=True)

    item = serializer.save(ppmp=ppmp)

    total_budget = sum(
        (
            i.quantity * i.estimated_cost
        )
        for i in ppmp.items.all()
    )

    ppmp.total_budget = total_budget
    ppmp.save()

    return Response({
        'success': True,
        'item': PPMPItemSerializer(item).data,
        'total_budget': ppmp.total_budget
    })

@api_view(['PATCH'])
@permission_classes([IsDepartmentHead])
def submit_ppmp(request, ppmp_id):

    try:
        ppmp = PPMP.objects.get(
            id = ppmp_id,
            created_by = request.user
        )

    except PPMP.DoesNotExist:

        return Response(
            {'error': 'PPMP not found'}, status = 404
        )
    
    if ppmp.status != 'DRAFT':

        return Response(
            {'error': 'Only draft PPMP can be submitted'}, status = 400
        )
    
    if ppmp.items.count() == 0:

        return Response(
            {'error': 'PPMP must contain at least one item'}, status = 400
        )
    
    ppmp.status = 'SUBMITTED'
    ppmp.submitted_at = timezone.now()
    ppmp.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PPMP',
        action = 'SUBMITTED_PPMP',
        record_id = ppmp_id,
        description = f"PPMP {ppmp_id} submitted"
    )

    return Response({
        'success': True,
        'status': ppmp.status
    })

# Action by PROCUREMENT STAFF

@api_view(['PATCH'])
@permission_classes([IsProcurementStaff])
def review_ppmp(request, ppmp_id):

    try:

        ppmp = PPMP.objects.get(
            id = ppmp_id,
            status = 'SUBMITTED'
        )

    except PPMP.DoesNotExist:

        return Response(
            {'error': 'PPMP not found'}, status = 404
        )
    
    ppmp.status = 'UNDER_REVIEW'
    ppmp.reviewed_at = timezone.now()
    ppmp.reviewed_by = request.user
    ppmp.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PPMP',
        action = 'REVIEWED_PPMP',
        record_id = ppmp_id,
        description = f"PPMP {ppmp_id} reviewed"
    )

    return Response({
        'success': True,
        'status': ppmp.status
    })

# Action by PROCUREMENT HEAD

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def approve_ppmp(request, ppmp_id):

    try:

        ppmp = PPMP.objects.get(
            id = ppmp_id,
            status = 'UNDER_REVIEW'
        )

    except PPMP.DoesNotExist:
        
        return Response(
            {'error': 'PPMP not found'}, status = 404
        )
    
    ppmp.status = 'APPROVED'
    ppmp.approved_at = timezone.now()
    ppmp.approved_by = request.user
    ppmp.save()

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module='PPMP',
        action='APPROVED_PPMP',
        record_id=ppmp.id,
        description=f"PPMP {ppmp.id} approved"
    )

    return Response({
        'success': True,
        'status': ppmp.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def reject_ppmp(request, ppmp_id):

    remarks = request.data.get(
        'remarks', ''
    )

    try: 

        ppmp = PPMP.objects.get(
            id = ppmp_id,
            status = 'UNDER_REVIEW'
        )

    except PPMP.DoesNotExist:
        
        return Response(
            {'error': 'PPMP not found'}, status = 404
        )
    
    ppmp.status = 'REJECTED'
    ppmp.rejected_at = timezone.now()
    ppmp.rejected_by = request.user
    ppmp.remarks = remarks

    ppmp.save()

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module='PPMP',
        action='REJECTED_PPMP',
        record_id=ppmp.id,
        description=remarks
    )

    return Response({
        'success': True,
        'status': ppmp.status
    })

# Action  by DEPARTMENT HEAD
@api_view(['PATCH'])
@permission_classes([IsDepartmentHead])
def resubmit_ppmp(request, ppmp_id):

    try:

        ppmp = PPMP.objects.get(
            id = ppmp_id,
            created_by = request.user,
            status = 'REJECTED'
        )

    except PPMP.DoesNotExist:

        return Response(
            {'error': 'Rejected PPMP not found'}, status = 404
        )
    
    ppmp.status = 'SUBMITTED'
    ppmp.rejected_at = None
    ppmp.rejected_by = None
    ppmp.remarks = None
    ppmp.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PPMP',
        action = 'RESUBMITTED_PPMP',
        record_id = ppmp_id,
        description = f'PPMP {ppmp.id} resubmitted'
    )

    return Response({
        'success': True,
        'status': ppmp.status
    })

# Action by PROCUREMENT STAFF
@api_view(['POST'])
@permission_classes([IsProcurementStaff])
def create_app(request):

    fiscal_year = request.data.get('fiscal_year')

    app = APP.objects.create(

        tenant = request.user.tenant,

        fiscal_year = fiscal_year,

        generated_by = request.user

    )

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'APP',
        action = 'GENERATED',
        record_id = app.id,
        description = f'APP generated for FY {app.fiscal_year}'
    )

    serializer = APPSerializer(app)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsProcurementStaff])
def list_app(request):

    apps = APP.objectesfilter(tenant = request.user.tenant).order_by('-created_at')

    serializer = APPSerializer(
        apps,
        many = True
    )

    return Response({
        'success': True,
        'count': apps.count(),
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsProcurementStaff])
def app_detail(request, app_id):

    try:

        app = APP.objects.get(
            id = app_id,
            tenant = request.user.tenant
        )

    except APP.DoesNotExist:

        return Response(
            {'error': 'APP not found'}, status = 404
        )
    
    serializer = APPSerializer(app)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementStaff])
def attach_ppmps_to_app(request, app_id):

    try:

        app = APP.objects.get(
            id = app_id,
            tenant = request.user.tenant
        )

    except APP.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'APP not found'
            }, status = 404
        )
    
    fiscal_year = app.fiscal_year

    approved_ppmp = PPMP.objects.filter(
        tenant = request.user.tenant,
        fiscal_year = fiscal_year,
        status = 'APPROVED'
    )

    app.ppmps.set(approved_ppmp)

    total_budget = sum(
        ppmp.total_budget
        for ppmp in approved_ppmp
    )

    app.total_budget = total_budget
    app.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'APP',
        action = 'ATTACHED_PPMPS',
        record_id = app.id,
        description = f"Attached {approved_ppmp.count()} PPMP(s) to APP"
    )

    return Response({
        'success': True,
        'attached_ppmps': approved_ppmp.count(),
        'total_budget': app.total_budget
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementStaff])
def submit_app(request, app_id):

    try:

        app = APP.objects.get(
            id = app_id,
            tenant = request.user.tenant
        )

    except APP.DoesNotExist:

        return Response(
            {'error': 'APP not found'}, status = 404
        )
    
    if app.status != 'DRAFT':

        return Response(
            {'error': 'Only draft APP cna be submitted'}, status = 400
        )
    
    app.status = 'SUBMITTED'
    app.submitted_at = timezone.now()
    app.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'APP',
        action = 'SUMITTED_APP',
        record_id = app.id,
        description = f'Submitted APP {app.fiscal_year}'
    )

    return Response({
        'success': True,
        'status': app.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def approve_app(request, app_id):

    try:
        
        app = APP.objects.get(
            id = app_id,
            status = 'SUBMITTED'
        )
    
    except APP.DoesNotExist:

        return Response(
            {'error': 'APP not found'}, status = 404
        )
    
    app.status = 'APPROVED'
    app.approved_at = timezone.now()
    app.approved_by = request.user
    app.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'APP',
        action = 'APPROVED_APP',
        record_id = app.id,
        description = f'Approved APP {app.fiscal_year}'
    )

    return Response({
        'success': True,
        'status': app.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def reject_app(request, app_id):

    remarks = request.data.get('remarks', '')

    try:
        
        app = APP.objects.get(
            id = app_id,
            status = 'SUBMITTED'
        )
    
    except APP.DoesNotExist:

        return Response(
            {'error': 'APP not found'}, status = 404
        )
    
    app.status = 'REJECTED'
    app.rejected_by = request.user
    app.rejected_at = timezone.now()
    app.remarks = remarks
    app.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'APP',
        action = 'REJECTED_APP',
        record_id = app.id,
        description = remarks
    )

    return Response({
        'success': True,
        'status': app.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementStaff])
def resubmit_app(request, app_id):

    try:

        app = APP.objects.get(
            id=app_id,
            created_by=request.user,
            status='REJECTED'
        )

    except APP.DoesNotExist:

        return Response(
            {
                'error': 'Rejected APP not found'
            },
            status=404
        )

    app.status = 'SUBMITTED'

    app.rejected_at = None
    app.rejected_by = None
    app.remarks = None

    app.save()

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module='APP',
        action='RESUBMITTED_APP',
        record_id=app.id,
        description = f'Resubmitted APP {app.fiscal_year}'
    )

    return Response({
        'success': True,
        'status': app.status
    })




