from rest_framework.permissions import BasePermission

class IsTenantAdmin(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'TENANT_ADMIN'
        )

class IsDepartmentHead(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'DEPARTMENT_HEAD'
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
    
class CanManagePPMP(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in [
                'PROCUREMENT_HEAD',
                'PROCUREMENT_STAFF',
                'DEPARTMENT_HEAD'
            ]
        )
    
    
class CanManageAPP(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in [
                'PROCUREMENT_HEAD',
                'PROCUREMENT_STAFF'
            ]
        )