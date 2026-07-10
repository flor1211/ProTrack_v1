from rest_framework.permissions import BasePermission

class IsTenantAdmin(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'TENANT_ADMIN'
        )
    
class IsSupplier(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'SUPPLIER'
        )
    
class CanManageSuppliers(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in [
                'PROCUREMENT_HEAD',
                'PROCUREMENT_STAFF'
            ]
        )
