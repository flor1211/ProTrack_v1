from rest_framework.permissions import BasePermission


class IsSuperAdmin(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'SUPER_ADMIN'
        )
    
class IsTenantAdmin(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'TENANT_ADMIN'
        )
    
class IsProcurementStaff(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'PROCUREMENT_STAFF'
        )
    
        
class IsProcurementHead(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'PROCUREMENT_HEAD'
        )
    
class CanManagePR(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in [
                'PROCUREMENT_HEAD',
                'PROCUREMENT_STAFF',
                'BAC_MEMBER'
            ]
        )

    
class IsDepartmentHead(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'DEPARTMENT_HEAD'
        )


class IsSupplier(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'SUPPLIER'
        )