from rest_framework.permissions import BasePermission

class IsProcurementOfficer(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and
            request.user.role in [
                "PROCUREMENT_HEAD",
                "PROCUREMENT_STAFF"
            ]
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
    
class IsSupplier(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'SUPPLIER'
        )
    
class IsDepartmentHead(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'DEPARTMENT_HEAD'
        )
