from django.db.models import Count, Sum
from django.db.models.functions import TruncMonth

from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Department
from users.models import User
from planning.models import FiscalYear, DepartmentBudget, PPMP
from procurement.models import PurchaseRequest

from .serializers import DepartmentSerializer
from .permissions import IsTenantAdmin, IsDepartmentHead

from .serializers import (
    DepartmentDetailsSerializer
)

@api_view(['POST'])
@permission_classes([IsTenantAdmin])
def create_department(request):

    serializer = DepartmentSerializer(
        data = request.data
    )

    if serializer.is_valid():

        serializer.save(
            tenant = request.user.tenant
        )

        return Response({
            'success': True,
            'data': serializer.data
        })
    
    return Response(
        serializer.errors,
        status = 400
    )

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