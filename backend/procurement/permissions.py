from rest_framework.permissions import BasePermission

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
    
class IsBACMember(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'BAC_MEMBER'
        )
    
class CanManagePR(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in [
                'PROCUREMENT_STAFF',
                'PROCUREMENT_HEAD',
                'BAC_MEMBER'
            ]
        )