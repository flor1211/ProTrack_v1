from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from django.http import HttpResponse

from users.permissions import IsTenantAdmin

from users.models import User
from departments.models import Department
from core.storage.service import StorageError, StorageInvalidFileError
from .logo_service import (
    TenantLogoUpdateError,
    clear_tenant_logo,
    private_logo_path,
    private_tenant_logo_response,
    replace_tenant_logo,
)
from .models import Tenant

from .serializers import (
    BrandingSerializer,
    UserSerializer,
    DepartmentSerializer,
    UpdateProfileSerializer
)

def _frontend_logo_url(tenant):
    """Return legacy URLs unchanged and never serialize a private object path."""
    value = tenant.logo_url
    if not value:
        return None
    if value.startswith(("https://", "http://")):
        return value
    if not private_logo_path(value, tenant.id):
        return None
    # Relative URLs keep <img> requests on the tenant host even when API calls
    # use a shared backend hostname.
    return "/api/tenant/branding/logo/"


def _host_resolved_tenant(request):
    """Resolve this public asset strictly from the request host, never X-Tenant."""
    host = request.get_host().split(":", 1)[0].lower()
    if host in {"127.0.0.1", "localhost", "admin"}:
        return None
    labels = host.split(".")
    if len(labels) <= 2 or not labels[0]:
        return None
    return Tenant.objects.filter(subdomain=labels[0], is_active=True).first()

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
    data = dict(serializer.data)
    data["logo_url"] = _frontend_logo_url(tenant)

    return Response({
        'success': True,
        'data': data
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
    data = dict(serializer.data)
    data["logo_url"] = _frontend_logo_url(tenant)

    return Response({
        'success': True,
        'data': data
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def public_tenant_logo(request):
    """Serve only the resolved tenant's private logo; legacy URLs stay direct."""
    tenant = _host_resolved_tenant(request)
    if tenant is None:
        response = HttpResponse(status=404)
        response["Cache-Control"] = "no-store"
        response["X-Content-Type-Options"] = "nosniff"
        return response
    return private_tenant_logo_response(tenant)


@api_view(["POST"])
@permission_classes([IsTenantAdmin])
def upload_tenant_logo(request):
    tenant = request.user.tenant
    if tenant is None:
        return Response({"success": False, "message": "A tenant assignment is required."}, status=403)
    file_obj = request.FILES.get("file")
    if file_obj is None:
        return Response({"success": False, "message": "A logo file is required."}, status=400)

    try:
        new_path = replace_tenant_logo(tenant, file_obj)
    except StorageInvalidFileError as exc:
        return Response({"success": False, "message": str(exc)}, status=400)
    except TenantLogoUpdateError:
        return Response({"success": False, "message": "Logo could not be saved."}, status=500)
    except StorageError:
        return Response({"success": False, "message": "Logo upload failed."}, status=503)
    except Exception:
        return Response({"success": False, "message": "Logo upload failed."}, status=503)

    return Response({
        "success": True,
        "data": {"logo_url": _frontend_logo_url(tenant)},
    }, status=201)


@api_view(["DELETE"])
@permission_classes([IsTenantAdmin])
def delete_tenant_logo(request):
    tenant = request.user.tenant
    if tenant is None:
        return Response({"success": False, "message": "A tenant assignment is required."}, status=403)
    try:
        clear_tenant_logo(tenant)
    except TenantLogoUpdateError:
        return Response({"success": False, "message": "Logo could not be removed."}, status=500)

    return Response({"success": True, "data": {"logo_url": None}})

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

    data = dict(serializer.data)
    data["logo_url"] = _frontend_logo_url(tenant)

    return Response({
        'success': True,
        'data': data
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

