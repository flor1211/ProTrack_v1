from django.db import transaction
from users.models import User

from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes

from .permissions import IsSuperAdmin

from tenants.models import Tenant
from .serializers import TenantSerializer, CreateTenantSerializer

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
            subdomain = data['subdomain']
        )

        tenant_admin = User.objects.create(
            tenant=tenant,
            username=data['admin_username'],
            email=data['admin_email'],
            first_name=data['admin_first_name'],
            last_name=data['admin_last_name'],
            role='TENANT_ADMIN',
            is_invited=True
        )

        return Response({
            'success': True,

            'tenant': {
                'id': str(tenant.id),
                'organization_name': tenant.organization_name
            },

            'tenant_admin': {
                'id': str(tenant_admin.id),
                'email': tenant_admin.email,
                'invitation_token': str(
                    tenant_admin.invitation_token
                )
            }
        })


@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def list_tenants(request):

    tenants = Tenant.objects.order_by(
        '-created_at'
    )

    serializer = TenantSerializer(
        tenants,
        many = True
    )

    return Response({
        'success': True,
        'count': tenants.count(),
        'data': serializer.data
    })


