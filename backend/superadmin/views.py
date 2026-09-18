from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes

from .permissions import IsSuperAdmin, CanManageUser

from tenants.models import Tenant
from users.models import User
from departments.models import Department
from auditlogs.models import AuditLog

from auditlogs.utils import create_audit_log

from .serializers import (
    TenantSerializer,
    CreateTenantSerializer,
    UpdateTenantSerializer,

    UserSerializer,
    DepartmentSerializer,

    UpdateUserSerializer,
)

@api_view(['POST'])
@permission_classes([IsSuperAdmin])
def create_tenant(request):

    serializer = CreateTenantSerializer(
        data = request.data
    )

    serializer.is_valid(raise_exception=True)

    data = serializer.validated_data

    if Tenant.objects.filter(subdomain=data['subdomain']).exists():
        return Response({
            'success': False,
            'message': 'Subdomain already exists'
        }, status = 400)
    
    if User.objects.filter(username=data['admin_username']).exists():
        return Response({
            'success': False,
            'message': 'Username already exists'
        }, status = 400)
    
    if User.objects.filter(email=data['admin_email']).exists():
        return Response({
            'success': False,
            'message': 'Email already exists'
        }, status = 400)
    

    with transaction.atomic():

        tenant = Tenant.objects.create(
            organization_name = data['organization_name'],
            subdomain = data['subdomain'],
            address = data['address'],
            logo_url = data.get('logo_url'),
            primary_color = data.get('primary_color', '#0d6efd'),
            secondary_color = data.get('secondary_color', '#FFFFFF')
        )

        tenant_admin = User.objects.create(
            tenant=tenant,
            username=data['admin_username'],
            email=data['admin_email'],
            first_name=data['admin_first_name'],
            last_name=data['admin_last_name'],
            role='TENANT_ADMIN',
            is_invited= True
        )

        return Response({
            'success': True,
            'message': 'Tenant created successfully',
            'data': {
                'tenant': {
                    'id': str(tenant.id),
                    'organization_name': tenant.organization_name,
                    'subdomain': tenant.subdomain,
                    'address': tenant.address,
                },
                'admin': {
                    'id': str(tenant_admin.id),
                    'email': tenant_admin.email,
                    'invitation_token': str(
                        tenant_admin.invitation_token
                    )
                }                
            }

        })


@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def list_tenants(request):

    tenants = Tenant.objects.order_by('-created_at')
    serializer = TenantSerializer(tenants, many = True)

    return Response({
        'success': True,
        'count': tenants.count(),
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def tenant_detail(request, tenant_id):

    tenant = get_object_or_404(Tenant,id=tenant_id)
    serializer = TenantSerializer(tenant)
    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['PATCH'])
@permission_classes([IsSuperAdmin])
def update_tenant(request, tenant_id):

    tenant = get_object_or_404(Tenant, id=tenant_id)

    serializer = UpdateTenantSerializer(
        tenant,
        data=request.data,
        partial=True
    )

    serializer.is_valid(raise_exception=True)
    serializer.save()

    return Response({
        'success': True,
        'message': 'Tenant updated successfully.',
        'data': TenantSerializer(tenant).data
    })

@api_view(['PATCH'])
@permission_classes([IsSuperAdmin])
def update_tenant_status(request, tenant_id):

    tenant = get_object_or_404(
        Tenant,
        id=tenant_id
    )

    is_active = request.data.get('is_active')

    if is_active is None:
        return Response({
            'success': False,
            'message': 'is_active is required.'
        }, status=400)

    tenant.is_active = bool(is_active)
    tenant.save(update_fields=['is_active'])

    serializer = TenantSerializer(tenant)

    return Response({
        'success': True,
        'message': (
            'Tenant activated successfully.'
            if tenant.is_active
            else 'Tenant deactivated successfully.'
        ),
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def list_users(request):

    users = User.objects.exclude(role="SUPER_ADMIN"
        ).select_related("tenant", "department"
        ).order_by("-created_at")

    serializer = UserSerializer(users, many=True)

    return Response({
        "success": True,
        "count": users.count(),
        "data": serializer.data
    })

@api_view(['GET'])
@permission_classes([CanManageUser])
def list_departments(request, tenant_id):

    departments = Department.objects.filter(
        tenant_id=tenant_id,
        is_active=True
    ).order_by('name')

    serializer = DepartmentSerializer(
        departments,
        many=True
    )

    return Response({
        "success": True,
        "data": serializer.data
    })

@api_view(['PUT'])
@permission_classes([CanManageUser])
def update_user(request, user_id):

    try:
        user = User.objects.select_related(
            "tenant",
            "department"
        ).get(id=user_id)

    except User.DoesNotExist:
        return Response({
            "success": False,
            "message": "User not found."
        }, status=404)


    # Filter SuperAdmin
    if user.role == "SUPER_ADMIN":
        return Response({
            "success": False,
            "message": "SuperAdmin accounts cannot be edited here."
        }, status=403)


    serializer = UpdateUserSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    data = serializer.validated_data

    # Department validation
    department_id = data.get("department_id")

    department = None
    if department_id:
        try:
            department = Department.objects.get(
                id=department_id,
                tenant=user.tenant,
                is_active=True
            )
        except Department.DoesNotExist:
            return Response({
                "success": False,
                "message": "Invalid department for this tenant."
            }, status=400)


    if data["role"] == "DEPARTMENT_HEAD":
        department_id = data.get("department_id")
        if not department_id:
            return Response({
                "success": False,
                "message": "Department is required for Department Head."
            }, status=400)

        try:
            department = Department.objects.get(
                id=department_id,
                tenant=user.tenant,
                is_active=True
            )

        except Department.DoesNotExist:
            return Response({
                "success": False,
                "message": "Invalid department for this tenant."
            }, status=400)

    else:
        department = None

    user.first_name = data["first_name"]
    user.last_name = data["last_name"]
    user.email = data['email']
    user.role = data["role"]
    user.department = department
    user.save()
    
    create_audit_log(
        tenant = user.tenant,
        user = request.user,
        module = 'USER',
        action = 'UPDATE',
        record_id = user.id,
        description = f'User {user.id} information is updated'
    )

    return Response({
        "success": True,
        "message": "User updated successfully.",
        "data": UserSerializer(user).data
    })

@api_view(['PATCH'])
@permission_classes([CanManageUser])
def update_user_status(request, user_id):

    try:
        user = User.objects.get(id=user_id)

    except User.DoesNotExist:
        return Response({
            "success": False,
            "message": "User not found."
        }, status=404)

    # Filter SuperAdmin
    if user.role == "SUPER_ADMIN":
        return Response({
            "success": False,
            "message": "SuperAdmin accounts cannot be modified here."
        }, status=403)

    user.is_active = not user.is_active
    user.save(update_fields=["is_active"])

    return Response({
        "success": True,
        "message": (
            "User activated successfully."
            if user.is_active
            else "User deactivated successfully."
        ),
        "data": {
            "id": str(user.id),
            "is_active": user.is_active,
        }
    })

from django.db.models import Count
from django.utils import timezone
from dateutil.relativedelta import relativedelta

@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def dashboard(request):

    # Tenant Stats
    total_tenants = Tenant.objects.count()
    active_tenants = Tenant.objects.filter(is_active=True).count()
    inactive_tenants = Tenant.objects.filter(is_active=False).count()

    # User Stats
    total_users = User.objects.exclude(role='SUPER_ADMIN').count()

    # Tenant Overview
    tenant_data = []
    for tenant in Tenant.objects.order_by('-created_at'):
        user_count = User.objects.filter(tenant=tenant).count()
        tenant_data.append({
            'id': str(tenant.id),
            'organization_name': tenant.organization_name,
            'subdomain': tenant.subdomain,
            'is_active': tenant.is_active,
            'created_at': tenant.created_at,
            'user_count': user_count,
        })  

    # Recent Logs
    recent_logs = (
        AuditLog.objects
        .select_related(
            'user',
            'tenant'
        )
        .order_by('-created_at')[:5]
    )
    activity_data = []
    for log in recent_logs:
        activity_data.append({
            'id': str(log.id),
            'tenant': (
                log.tenant.organization_name
                if log.tenant else None
            ),
            'module': log.module,
            'action': log.action,
            'record_id': (
                str(log.record_id)
                if log.record_id else None
            ),
            'description': log.description,
            'user': (
                log.user.get_full_name()
                if log.user else None
            ),
            'role': log.user.role,
            'created_at': log.created_at,
        })


    return Response({
        'success': True,
        'stats': {
            'total_tenants': total_tenants,
            'active_tenants': active_tenants,
            'inactive_tenants': inactive_tenants,
            'total_users': total_users,
        },
        'tenants': tenant_data, 
        'recent_activities': activity_data,
    })

