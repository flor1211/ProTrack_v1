from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.response import Response

from .models import AuditLog

from users.permissions import IsTenantAdmin

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def audit_log_list(request):

    logs = AuditLog.objects.filter(
        tenant = request.user.tenant
    )

    data = []

    for log in logs:

        data.append({
            'id': str(log.id),

            'module': log.module,
            'action': log.action,

            'record_id': log.record_id,

            'description': log.description,

            'user': (
                f"{log.user.first_name} "
                f"{log.user.last_name}"
                if log.user else None
            ),

            'created_at': log.created_at.isoformat()
        })

    return Response({
        'success': True,
        'count': len(data),
        'data': data
    })