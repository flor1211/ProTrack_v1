from rest_framework.permissions import BasePermission

class IsAuditLogViewer(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in [
                'TENANT_ADMIN',
                'PROCUREMENT_HEAD',
                'PROCUREMENT_STAFF',
                'BAC_MEMBER',
                'DEPARTMENT_HEAD',
                'SUPER_ADMIN',
            ]
        )
