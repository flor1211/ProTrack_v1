from django.contrib.auth import authenticate

from rest_framework.decorators import api_view
from rest_framework.response import Response

from rest_framework_simplejwt.tokens import RefreshToken
 
# -- 

from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import permission_classes

# -- Activate Account

from django.utils import timezone

from .models import User
from .serializers import ActivateAccountSerializer

# -- Invite User after Account Creation

from departments.models import Department
from .serializers import InviteUserSerializer
from .permissions import IsTenantAdmin

# -- Deactivate Account
from django.contrib.auth import get_user_model

User = get_user_model()

@api_view(['POST'])
def login_view(request):

    username = request.data.get('username')
    password = request.data.get('password')

    try:

        account = User.objects.get(
            username = username
        )

        if not account.is_active:
            return Response(
                {
                    'success': False,
                    'message': 'Account has been deactivated'
                }, status = 400  
            )
        
    except User.DoesNotExist:
        pass

    
    user = authenticate(
        username = username,
        password = password
    )

    if not user:
        return Response(
            {
                'success': False,
                'message': 'Invalid username or password'
            }, status = 400
        )
    
    if user.is_invited:
        return Response(
            {
                'success': False,
                'message': 'Account not activated'
            }, status = 400
        )

    refresh = RefreshToken.for_user(user)

    return Response({
        'success': True,
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': {
            'id': str(user.id),
            'username': user.username,
            'email': user.email,
            'role': user.role,
            'tenant_id': str(user.tenant_id) if user.tenant else None,
            'tenant_subdomain': (user.tenant.subdomain if user.tenant else None)
        }

    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):

    user = request.user

    return Response({
        'success': True,

        'user': {
            'id': str(user.id),

            'username': user.username,

            'email': user.email,

            'first_name': user.first_name,
            'last_name': user.last_name,

            'role': user.role,

            'tenant_id': (
                str(user.tenant.id)
                if user.tenant
                else None
            ),

            'tenant_subdomain': (
                user.tenant.subdomain
                if user.tenant
                else None
            ),

            'department': (
                user.department.name
                if user.department
                else None
            )
        }
    })

@api_view(['POST'])
def activate_account(request):

    serializer = ActivateAccountSerializer(
        data = request.data
    )

    serializer.is_valid(
        raise_exception = True
    )

    token = serializer.validated_data['token']
    password = serializer.validated_data['password']

    try:

        user = User.objects.get(
            invitation_token = token,
            is_invited = True
        )
    
    except User.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'Invalid invitation token'
            },
            status = 404
        )
    
    user.set_password(password)

    user.is_invited = False
    user.is_verified = True
    user.activated_at = timezone.now()

    user.save()

    return Response({
        'success': True,
        'message': 'Account activated successfully'
    })

@api_view(['POST'])
@permission_classes([IsTenantAdmin])
def invite_user(request):

    serializer = InviteUserSerializer(
        data = request.data
    )

    serializer.is_valid(
        raise_exception = True
    )

    data = serializer.validated_data

    department = None

    if data.get('department_id'):

        department = Department.objects.get(
            id = data['department_id'],
            tenant = request.user.tenant
        )

    user = User.objects.create(
        
        tenant = request.user.tenant,
        department = department,

        first_name = data ['first_name'],
        last_name = data['last_name'],

        email = data['email'],
        username = data['username'],

        role = data['role'],

        is_invited = True,
        is_verified = False
    )

    invitation_link = (
        f"https://{request.user.tenant.subdomain}"
        f".protrack.vercel.app/activate/"
        f"{user.invitation_token}"
    )

    return Response({
        "success": True,
        "user_id": str(user.id),
        "invitation_token": str(user.invitation_token),
        "invitation_link": invitation_link
    })

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def list_users(request):
    
    users = User.objects.filter(
        tenant = request.user.tenant).order_by('-created_at')
    
    data = []

    for user in users:

        data.append({
            'id': str(user.id),
            'username': user.username,
            'email': user.email,

            'first_name': user.first_name,
            'last_name': user.last_name,

            'role': user.role,

            'is_invited': user.is_invited,
            'is_verified': user.is_verified,

            'department': (
                user.department.name
                if user.department 
                else None
            )

        })
    
    return Response({
        'success': True,
        'count': len(data),
        'data': data
    })

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def dashboard_stats(request):

    tenant = request.user.tenant

    return Response({

        'departments': tenant.departments.count(),
        'users': User.objects.filter(tenant=tenant).count(),
        'procurement_heads': User.objects.filter(tenant=tenant, role='PROCUREMENT_HEAD').count(),
        'procurement_staff': User.objects.filter(tenant=tenant, role='PROCUREMENT_STAFF').count(),
        'department_heads': User.objects.filter(tenant=tenant, role='DEPARTMENT_HEAD').count(),
        'pending_invitations': User.objects.filter(tenant=tenant, is_invited=True).count()

    })

@api_view(['PATCH'])
@permission_classes([IsTenantAdmin])
def activate_user(request, user_id):

    try:

        user = User.objects.get(
            id = user_id,
            tenant = request.user.tenant
        )
    
    except User.DoesNotExist:

        return Response(
            {'error': 'User not found'},
            status = 404 
        )

    user.is_active = True
    user.save()

    return Response({
        'success': True
    })

@api_view(['PATCH'])
@permission_classes([IsTenantAdmin])
def deactivate_user(request, user_id):

    try:

        user = User.objects.get(
            id = user_id,
            tenant = request.user.tenant
        )
    
    except User.DoesNotExist:

        return Response(
            {'error': 'User not found'},
            status = 404 
        )

    user.is_active = False
    user.save()

    return Response({
        'success': True
    })

