from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.response import Response

from .models import Department
from .serializers import DepartmentSerializer
from .permissions import IsTenantAdmin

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
@permission_classes([IsTenantAdmin])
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