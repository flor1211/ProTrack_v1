import logging

from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes

from .permissions import IsSuperAdmin, CanManageUser

from .utils import (
    send_tenant_admin_invitation_email,
    send_user_status_email
)

from tenants.models import Tenant
from tenants.logo_service import (
    TenantLogoUpdateError,
    private_tenant_logo_response,
    replace_tenant_logo,
)
from core.storage.service import StorageError, StorageInvalidFileError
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

    serializer = CreateTenantSerializer(data = request.data)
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
    
    try:
        with transaction.atomic():

            tenant = Tenant.objects.create(
                organization_name = data['organization_name'],
                subdomain = data['subdomain'],
                address = data['address'],
                # Logo uploads happen after creation, once the tenant UUID exists.
                logo_url = None,
                primary_color = data.get('primary_color', '#0d6efd'),
                secondary_color = data.get('secondary_color', '#FFFFFF')
            )

            user = User.objects.create(
                tenant=tenant,
                username=data['admin_username'],
                email=data['admin_email'],
                first_name=data['admin_first_name'],
                last_name=data['admin_last_name'],
                role='TENANT_ADMIN',
                is_invited= True,
                is_active= False,
                is_verified= False,
                invitation_expires_at=timezone.now() + timedelta(hours=24)
            )

            invitation_link = (
                f"https://{tenant.subdomain}"
                f".pro-track.tech/activate/"
                f"{user.invitation_token}"
            )

            send_tenant_admin_invitation_email(
                user=user,
                tenant=tenant,
                invitation_link=invitation_link,
            )
            
            return Response({
                'success': True,
                'message': 'Tenant created successfully. The Tenant Admin invitation email was sent.',
                'data': {
                    'tenant': {
                        'id': str(tenant.id),
                        'organization_name': tenant.organization_name,
                        'subdomain': tenant.subdomain,
                        'address': tenant.address,
                    },
                    'admin': {
                        'id': str(user.id),
                        'email': user.email,
                    }             
                }

            })
    
    except Exception:

        # Log the full exception server-side if logging is configured.
        import logging
        logging.getLogger(__name__).exception(
            "Failed to create tenant or send Tenant Admin invitation."
        )

        return Response({
            'success': False,
            'message': (
                'Tenant creation failed because the invitation '
                'could not be completed. Please try again.'
            )
        }, status=500)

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


@api_view(['POST'])
@permission_classes([IsSuperAdmin])
def upload_tenant_logo(request, tenant_id):
    tenant = get_object_or_404(Tenant, id=tenant_id)
    file_obj = request.FILES.get('file')
    if file_obj is None:
        return Response({
            'success': False,
            'message': 'A logo file is required.'
        }, status=400)
    try:
        replace_tenant_logo(tenant, file_obj)
    except StorageInvalidFileError as exc:
        return Response({'success': False, 'message': str(exc)}, status=400)
    except TenantLogoUpdateError:
        return Response({'success': False, 'message': 'Logo could not be saved.'}, status=500)
    except StorageError:
        return Response({'success': False, 'message': 'Logo upload failed.'}, status=503)

    logo_url = TenantSerializer(tenant).data['logo_url']
    return Response({
        'success': True,
        'data': {'logo_url': logo_url},
    }, status=201)


@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def tenant_logo_preview(request, tenant_id):
    tenant = get_object_or_404(Tenant, id=tenant_id)
    return private_tenant_logo_response(tenant)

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

    logger = logging.getLogger(__name__)

    try:
        user = User.objects.select_related("tenant").get(id=user_id)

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

    activated = user.is_active
    notification_sent = False

    # Notify the user after the status change has been saved.
    try:
        send_user_status_email(
            user=user,
            activated=activated,
            actor_role=request.user.role,
        )
        notification_sent = True

    except Exception:
        logger.exception(
            "Failed to send account status email to user %s.",
            user.id,
        )

    if activated:
        message = "User activated successfully."
    else:
        message = "User deactivated successfully."

    if not notification_sent:
        message += (
            " However, the email notification could not be sent."
        )
        
    return Response({
        "success": True,
        "message": message,
        "data": {
            "id": str(user.id),
            "is_active": user.is_active,
        },
        "notification_sent": notification_sent,
    })

# from django.db.models import Count
# from django.utils import timezone
# from dateutil.relativedelta import relativedelta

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

