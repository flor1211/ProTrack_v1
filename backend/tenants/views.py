from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny

from users.permissions import IsTenantAdmin

from users.models import User
from departments.models import Department

from .serializers import (
    BrandingSerializer,
    UserSerializer,
    DepartmentSerializer,
    UpdateProfileSerializer
)

@api_view(['GET'])
def test_tenant(request):
    return Response({
        'message': 'ProTrack Multi-Tenant API Working',
        'tenant': request.tenant.organization_name if request.tenant else None,
        'subdomain': request.tenant.subdomain if request.tenant else None,
        'storage_strategy': 'Supabase Storage + URL Metadata'
    })
    
@api_view(["PATCH"])
@permission_classes([IsTenantAdmin])
def update_my_profile(request):

    user = request.user

    serializer = UpdateProfileSerializer(
        user,
        data=request.data,
        partial=True
    )

    serializer.is_valid(raise_exception=True)
    serializer.save()

    return Response({
        "success": True,
        "message": "Profile updated successfully.",
        "data": serializer.data
    })


@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def branding_settings(request):

    tenant = request.user.tenant

    serializer = BrandingSerializer(tenant)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([AllowAny])
def public_branding(request):
    tenant = request.tenant

    if not tenant:
        return Response({
            'success': False,
            'message': 'Tenant could not be identified.'
        }, status=404)

    serializer = BrandingSerializer(tenant)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['PATCH'])
@permission_classes([IsTenantAdmin])
def update_branding(request):

    tenant = request.user.tenant

    serializer = BrandingSerializer(
        tenant,
        data = request.data,
        partial = True
    )

    serializer.is_valid(raise_exception=True)

    serializer.save()

    return Response({
        'success': True,
        'data': serializer.data
    })


@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def list_users(request):

    users = User.objects.exclude(role="SUPER_ADMIN"
        ).select_related("tenant", "department"
        ).filter(tenant = request.user.tenant
        ).order_by("-created_at")

    serializer = UserSerializer(users, many=True)

    return Response({
        "success": True,
        "count": users.count(),
        "data": serializer.data
    })

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def list_departments(request):

    departments = Department.objects.filter(
        tenant_id= request.user.tenant,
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

