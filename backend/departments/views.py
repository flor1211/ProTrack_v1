from django.db import transaction

from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Department
from users.models import User

from .serializers import DepartmentSerializer, CreateDepartmentSerializer
from .permissions import IsTenantAdmin

from .serializers import (
    DepartmentDetailsSerializer
)

@api_view(['POST'])
@permission_classes([IsTenantAdmin])
def create_department(request):

    serializer = CreateDepartmentSerializer(data = request.data)
    serializer.is_valid(raise_exception=True)

    department_data = serializer.validated_data['department']
    head_data = serializer.validated_data['department_head']

    tenant = request.user.tenant

    if User.objects.filter(username = head_data['username']).exists():
        return Response(
            {
                'success': False,
                'message': "Username already exists"
            }, status = 400
        )

    if User.objects.filter(email = head_data['email']).exists():
        return Response(
            {
                'success': False,
                'message': 'Email already exists'
            }, status = 400
        )

    with transaction.atomic():

        # Create Department
        department = Department.objects.create(
            tenant = tenant,
            **department_data
        )

        # Create Department Head
        user = User.objects.create(
            tenant = tenant,
            department = department,

            first_name = head_data['first_name'],
            last_name = head_data['last_name'],

            email = head_data['email'],
            username = head_data['username'],

            role = 'DEPARTMENT_HEAD',

            is_invited=True,
            is_verified=False,
            is_active=False,
        )

        # Invitation

        invitation_link = (
            f"https://{tenant.subdomain}"
            f".protrack.vercel.app/activate/"
            f"{user.invitation_token}"
        )

    return Response({
        'success': True,
        'message': 'Department and Department Head created successfully.',
        'data': {
            'department': {
                'id': str(department.id),
                'name': department.name,
            },
            'department_head': {
                'id': str(user.id),
                'first_name': user.first_name,
                'last_name': user.last_name,
                'email': user.email,
                'username': user.username,
                'role': user.role,
            },
            'invitation_link': invitation_link,
        }
    }, status=201)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_departments(request):

    departments = Department.objects.filter(
        tenant = request.user.tenant,
        is_active = True
    )

    serializer = DepartmentSerializer(
        departments,
        many = True
    )

    return Response({
        'success': True,
        'count': departments.count(),
        'data': serializer.data
    })

@api_view(["GET"])
@permission_classes([IsTenantAdmin])
def department_details(request, department_id):

    try:
        department = Department.objects.get(
            id=department_id,
            tenant=request.user.tenant
        )

    except Department.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Department not found."
            }, status=404
        )

    serializer = DepartmentDetailsSerializer(
        department
    )

    return Response({
        "success": True,
        "data": serializer.data
    })