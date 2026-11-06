import uuid
from threading import Thread

from django.utils import timezone
from datetime import timedelta
from django.db.models import F

from django.conf import settings
from django.db import transaction
from legal.models import LegalAcceptance

from django.contrib.auth import authenticate
from django.contrib.auth.hashers import (make_password, check_password)

from rest_framework.decorators import api_view
from rest_framework.response import Response

from rest_framework_simplejwt.tokens import RefreshToken
 
# -- 
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import permission_classes


# -- Activate Account
from .models import User
from .serializers import (
    ActivateAccountSerializer,
    ForgotPasswordSerializer,
    ResetPasswordSerializer,
    ChangePasswordSerializer,
)

# -- Invite User after Account Creation
from departments.models import Department
from .serializers import (
    InviteUserSerializer,
    UpdateProfileSerializer
)
from .permissions import IsTenantAdmin

# -- Deactivate Account
from django.contrib.auth import get_user_model

# -- Forgot Pass
# from .resend_service import send_password_reset_email # resend
# from .brevo_service import send_password_reset_email # brevo
from .utils import generate_password_reset_code 
from .utils import send_password_reset_email
from .utils import send_user_invitation_email

# -- Google Auth
from google.oauth2 import id_token
from google.auth.transport import requests

from django.conf import settings

from .serializers import GoogleLoginSerializer

User = get_user_model()

from suppliers.models import SupplierProfile

MAX_PASSWORD_RESET_ATTEMPTS = 3

@api_view(['POST'])
def google_login(request):

    serializer = GoogleLoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    token = serializer.validated_data["id_token"]

    try:
        id_info = id_token.verify_oauth2_token(
            token,
            requests.Request(),
            settings.GOOGLE_WEB_CLIENT_ID
)

    except ValueError:
        return Response(
            {
                "success": False,
                "message": "Invalid Google token"
            }, status = 400
        )
    
    email = id_info.get("email")

    if not email:
        return Response(
            {
                "success": False,
                "message": "Google account has no email"
            }, status = 400
        )
    
    try:
        user = User.objects.get(
            email__iexact = email
        )
    
    except User.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "No account is associated with this Google account."
            }, status = 401
        )
    
    if user.role != "SUPPLIER":
        return Response(
            {
                'success': False,
                'message': 'Invalid supplier account'
            }, status = 400
        )
    
    refresh = RefreshToken.for_user(user)

    return Response(
        {
            "success": True,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            'user': {
                'id': str(user.id),
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'role': user.role,
                'tenant_id': str(user.tenant_id) if user.tenant else None,
                'tenant_subdomain': (user.tenant.subdomain if user.tenant else None)
            }
        }
    )


@api_view(['POST'])
def login_view(request):

    username = request.data.get('username')
    password = request.data.get('password')

    try:

        account = User.objects.get(
            username=username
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

    if user.role != "SUPER_ADMIN":
        if not request.tenant :
            return Response(
                {
                    "success": False,
                    "message": 'Tenant could not be identified'
                }, status = 400
            )

        if user.tenant_id != request.tenant.id:
            return Response(
                {
                    "success": False,
                    "message": 'This account does not belong to this institution'
                }, status = 403
            )
    
    if user.role == "SUPPLIER":
        return Response(
            {
                'success': False,
                'message': "Invalid username and password"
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
            'first_name': user.first_name,
            'last_name': user.last_name,
            'role': user.role,
            'tenant_id': str(user.tenant_id) if user.tenant else None,
            'tenant_subdomain': (user.tenant.subdomain if user.tenant else None)
        }

    })

@api_view(['POST'])
def supplier_login_view(request):

    username = request.data.get('username')
    password = request.data.get('password')

    try:

        account = User.objects.get(
            username = username
        )

        if not account.is_verified:
            return Response(
                {
                    'success': False,
                    'message': 'Account is not activated'
                }, status = 400  
            )


        if not account.is_active:
            return Response(
                {
                    'success': False,
                    'message': 'Account is deactivated'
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
    
    if user.role != "SUPPLIER":
        return Response(
            {
                'success': False,
                'message': 'Invalid supplier account'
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

    profile = SupplierProfile.objects.get(user=user)

    return Response({
        'success': True,
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': {
            # 'id': str(user.id),
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'role': user.role,
            'company_name': profile.company_name,
            # 'tenant_id': str(user.tenant_id) if user.tenant else None,
            'tenant_subdomain': (user.tenant.subdomain if user.tenant else None)
        }

    })

@api_view(['POST']) # old?
def super_login(request):

    username = request.data.get('username')
    password = request.data.get('password')

    try:

        account = User.objects.get(username = username)

        if not account.is_active:
            return Response(
                {
                    'success': False,
                    'message': 'Account is deactivated'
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
    
    if user.role != "SUPER_ADMIN":
        return Response(
            {
                'success': False,
                'message': 'Invalid account'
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
            'first_name': user.first_name,
            'last_name': user.last_name,
            'role': user.role
        }

    })

@api_view(['POST'])
@permission_classes([AllowAny])
def forgot_password(request):

    serializer = ForgotPasswordSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    email = serializer.validated_data['email']
    user = User.objects.filter(email__iexact=email).first()

    # Use a generic response when the account doesn't exist or
    # is not eligible for this password-reset flow.
    generic_response = {
        'success': True,
        'message': (
            'If an eligible account exists for this email, '
            'password-reset instructions will be sent.'
        )
    }

    if not user or user.role == "SUPPLIER":
        return Response(generic_response, status=200)

    code = generate_password_reset_code(user)

    try:
        send_password_reset_email(user, code)
    except Exception:
        # Do not expose SMTP credentials or internal error details.
        # Log the failure server-side for debugging.
        import logging
        logging.getLogger(__name__).exception(
            "Failed to send password-reset email."
        )

        return Response(
            {
                'success': False,
                'message': 'Unable to send password-reset instructions right now. Please try again later.'
            }, status=503
        )

    return Response(generic_response, status=200)

@api_view(['POST'])
@permission_classes([AllowAny])
def resend_reset_code(request):
    serializer = ForgotPasswordSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    email = serializer.validated_data['email']
    user = User.objects.filter(email__iexact=email).first()

    generic_response = {
        'success': True,
        'message': (
            'If an eligible account exists for this email, '
            'a new verification code will be sent.'
        )
    }

    if not user or user.role == "SUPPLIER":
        return Response(generic_response, status=200)

    code = generate_password_reset_code(user)

    try:
        send_password_reset_email(user, code)
    except Exception:
        import logging
        logging.getLogger(__name__).exception(
            "Failed to resend password-reset email."
        )

        return Response(
            {
                'success': False,
                'message': 'Unable to send a new verification code right now. Please try again later.'
            }, status=503
        )

    return Response(generic_response, status=200)

@api_view(['POST'])
@permission_classes([AllowAny])
def verify_reset_code(request):

    serializer = ForgotPasswordSerializer(data = request.data)
    serializer.is_valid(raise_exception=True)

    email = serializer.validated_data['email']
    code = request.data.get('code')

    if not isinstance(code, str) or len(code) != 6 or not code.isdigit():
        return Response(
            {
                'success': False,
                'message': 'Invalid or expired verification code.'
            }, status=400
        )

    try:
        user = User.objects.get(email__iexact=email)
    except User.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Invalid or expired verification code.'
            }, status=400
        )

    if user.password_reset_attempts >= MAX_PASSWORD_RESET_ATTEMPTS:
        return Response(
            {
                'success': False,
                'message': 'Too many attempts. Request a new verification code.'
            }, status=429
        )    
    
    if (
        not user.password_reset_code
        or not user.password_reset_code_expires_at
        or user.password_reset_code_expires_at <= timezone.now()
    ):
        return Response(
            {
                'success': False,
                'message': 'Invalid or expired verification code.'
            }, status=400
        )
        
    if not check_password(request.data['code'], user.password_reset_code):
       
        User.objects.filter(pk=user.pk).update(
            password_reset_attempts=F('password_reset_attempts') + 1
        )

        return Response(
            {
                'success': False,
                'message': 'Invalid or expired verification code.'
            }, status=400
        )
    
    return Response({
        'success': True,
        'message': 'Code verified'
    })

@api_view(['POST'])
@permission_classes([AllowAny])
def supplier_forgot_password(request):
    serializer = ForgotPasswordSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    email = serializer.validated_data['email']
    user = User.objects.filter(email__iexact=email).first()

    generic_response = {
        'success': True,
        'message': (
            'If an eligible supplier account exists for this email, '
            'password-reset instructions will be sent.'
        )
    }

    if not user or user.role != "SUPPLIER":
        return Response(generic_response, status=200)

    code = generate_password_reset_code(user)

    try:
        send_password_reset_email(user, code)
    except Exception:
        import logging
        logging.getLogger(__name__).exception(
            "Failed to send supplier password-reset email."
        )

        return Response(
            {
                'success': False,
                'message': (
                    'Unable to send password-reset instructions right now. '
                    'Please try again later.'
                )
            }, status=503
        )

    return Response(generic_response, status=200)


@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password(request):

    serializer = ResetPasswordSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    email = serializer.validated_data['email']
    code = serializer.validated_data['code']
    password = serializer.validated_data['password']

    try:
        user = User.objects.get(email__iexact=email)

    except User.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Invalid or expired verification code.'
            }, status=400
        )

    if user.password_reset_attempts >= MAX_PASSWORD_RESET_ATTEMPTS:
        return Response(
            {
                'success': False,
                'message': 'Too many attempts. Request a new verification code.'
            }, status=429
        )
        
    if (
        not user.password_reset_code
        or not user.password_reset_code_expires_at
        or user.password_reset_code_expires_at <= timezone.now()
        or not check_password(code, user.password_reset_code)
    ):
        return Response(
            {
                "success": False,
                "message": "Invalid or expired verification code."
            }, status=400
        )

    if not check_password(code, user.password_reset_code):
        User.objects.filter(pk=user.pk).update(
            password_reset_attempts=F('password_reset_attempts') + 1
        )

        return Response(
            {
                'success': False,
                'message': 'Invalid or expired verification code.'
            }, status=400
        )

    user.set_password(password)
    user.password_reset_code = None
    user.password_reset_code_expires_at = None
    user.password_reset_attempts = 0

    user.password_reset_token = None
    user.password_reset_expires_at = None

    user.save(update_fields=[
        'password',
        'password_reset_code',
        'password_reset_code_expires_at',
        'password_reset_attempts',
        'password_reset_token',
        'password_reset_expires_at',
    ])

    return Response({
        'success': True,
        'message': 'Password reset successfully.'
    })


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def change_password(request):
    serializer = ChangePasswordSerializer(
        data=request.data,
        context={"request": request}
    )

    if not serializer.is_valid():
        errors = serializer.errors

        # Handle incorrect current password
        if "current_password" in errors:
            return Response(
                {
                    "success": False,
                    "message": errors["current_password"][0],
                }, status= 400,
            )

        # Handle validation errors (weak password, same password, etc.)
        if "new_password" in errors:
            return Response(
                {
                    "success": False,
                    "message": errors["new_password"][0],
                }, status=400
            )

        # Handle non-field validation errors
        if "non_field_errors" in errors:
            return Response(
                {
                    "success": False,
                    "message": errors["non_field_errors"][0],
                }, status=400
            )

        return Response(
            {
                "success": False,
                "message": "Validation failed.",
                "errors": errors,
            }, status=400
        )

    user = request.user
    user.set_password(serializer.validated_data["new_password"])
    user.save()

    return Response(
        {
            "success": True,
            "message": "Password changed successfully.",
        }, status=200
    )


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
            'last_login': user.last_login,
            'tenant_id': (
                str(user.tenant.id)
                if user.tenant else None
            ),
            'tenant_subdomain': (
                user.tenant.subdomain
                if user.tenant else None
            ),
            'department': (
                user.department.name
                if user.department else None
            )
        }
    })

@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def update_profile(request):

    serializer = UpdateProfileSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = request.user
    email = serializer.validated_data["email"]

    # Prevent duplicate email addresses
    if User.objects.filter(
        email__iexact=email
    ).exclude(
        id=user.id
    ).exists():

        return Response(
            {
                "success": False,
                "message": "Email address is already in use."
            }, status=400
        )

    user.first_name = (serializer.validated_data["first_name"])
    user.last_name = (serializer.validated_data["last_name"])
    user.email = email
    user.save()

    return Response(
        {
            "success": True,
            "message": "Profile updated successfully.",
            "user": {
                "id": str(user.id),
                "username": user.username,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "role": user.role,
                "tenant_id": (
                    str(user.tenant.id)
                    if user.tenant
                    else None
                ),
                "tenant_subdomain": (
                    user.tenant.subdomain
                    if user.tenant
                    else None
                ),
                "department": (
                    user.department.name
                    if user.department
                    else None
                )
            }
        },
        status=200
    )

@api_view(['POST'])
@permission_classes([AllowAny])
def activate_account(request):

    serializer = ActivateAccountSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    token = serializer.validated_data['token']
    password = serializer.validated_data['password']

    try:
        user = User.objects.get(
            invitation_token=token,
            is_invited=True,
            is_active=False
        )

    except User.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Invalid invitation token'
            }, status=404
        )

    # Check whether the invitation has expired.
    if (
        not user.invitation_expires_at
        or timezone.now() >= user.invitation_expires_at
    ):
        user.invitation_token = None
        user.invitation_expires_at = None

        user.save(update_fields=[
            'invitation_token',
            'invitation_expires_at'
        ])

        return Response(
            {
                'success': False,
                'message': (
                    'This invitation link has expired. '
                    'Please ask your Tenant Admin to send a new invitation.'
                )
            },
            status=400
        )

    # Activate account and record legal acceptance together.
    with transaction.atomic():

        user.set_password(password)
        user.is_invited = False
        user.is_verified = True
        user.is_active = True
        user.activated_at = timezone.now()

        # Invalidate invitation after successful activation.
        user.invitation_token = None
        user.invitation_expires_at = None

        user.save()

        policy_versions = settings.PROTRACK_LEGAL_POLICY_VERSIONS

        LegalAcceptance.objects.get_or_create(
            user=user,
            tenant=user.tenant,
            document_type='TERMS',
            version=policy_versions['TERMS'],
            defaults={
                'action': 'ACCEPTED'
            }
        )

        LegalAcceptance.objects.get_or_create(
            user=user,
            tenant=user.tenant,
            document_type='PRIVACY',
            version=policy_versions['PRIVACY'],
            defaults={
                'action': 'ACKNOWLEDGED'
            }
        )

    return Response({
        'success': True,
        'message': 'Account activated successfully'
    })

@api_view(['POST'])
@permission_classes([IsTenantAdmin])
def invite_user(request):

    serializer = InviteUserSerializer(data = request.data)
    serializer.is_valid(raise_exception = True)

    data = serializer.validated_data
    tenant = request.user.tenant

    if not tenant:
        return Response(
            {
                "success": False,
                "message": "Your account is not associated with a tenant."
            }, status=400
        )

    # Prevent duplicate usernames and email addresses.
    if User.objects.filter(username__iexact=data["username"]).exists():
        return Response(
            {
                "success": False,
                "message": "This username is already in use."
            }, status=400
        )

    if User.objects.filter(email__iexact=data["email"]).exists():
        return Response(
            {
                "success": False,
                "message": "This email address is already associated with an account."
            }, status=400
        )

    department = None

    if data.get("department_id"):
        try:
            department = Department.objects.get(
                id=data["department_id"],
                tenant=tenant
            )
        except Department.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "message": "The selected department was not found in your institution."
                }, status=400
            )

    # Department Heads must have a department.
    if data["role"] == "DEPARTMENT_HEAD" and not department:
        return Response(
            {
                "success": False,
                "message": "Please select a department for the Department Head."
            }, status=400
        )

    user = User.objects.create(
        tenant = tenant,
        department = department,

        first_name = data ['first_name'],
        last_name = data['last_name'],

        email = data['email'],
        username = data['username'],

        role = data['role'],
    
        is_invited = True,
        is_verified = False,
        is_active = False,

        invitation_expires_at=timezone.now() + timedelta(hours=24),
    )

    invitation_link = (
        f"https://{tenant.subdomain}"
        f".pro-track.tech/activate/"
        f"{user.invitation_token}"
    )

    try:
        send_user_invitation_email(
            user=user,
            invitation_link=invitation_link,
            tenant_name=tenant.organization_name,
        )
    except Exception:
        import logging

        logging.getLogger(__name__).exception(
            "Failed to send user invitation email."
        )

        # Don't leave an unusable pending account when email delivery fails
        user.delete()

        return Response(
            {
                "success": False,
                "message": "The invitation email could not be sent. Please try again later."
            }, status=503
        )


    return Response({
        "success": True,
        "user_id": str(user.id),
        "message": "User invitation sent successfully.",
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

import socket

@api_view(["GET"])
def smtp_test(request):
    try:
        sock = socket.create_connection(
            ("smtp.gmail.com", 587),
            timeout=10,
        )
        sock.close()

        return Response({
            "success": True,
            "message": "Successfully connected to Gmail SMTP."
        })

    except Exception as e:
        return Response({
            "success": False,
            "error": str(e)
        }, status=500)