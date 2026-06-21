from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes

from users.permissions import IsTenantAdmin

from .serializers import BrandingSerializer

@api_view(['GET'])
def test_tenant(request):
    return Response({
        'message': 'ProTrack Multi-Tenant API Working',
        'tenant': request.tenant.organization_name if request.tenant else None,
        'subdomain': request.tenant.subdomain if request.tenant else None,
        'storage_strategy': 'Supabase Storage + URL Metadata'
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