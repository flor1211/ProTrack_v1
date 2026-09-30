from rest_framework.permissions import BasePermission
       
class IsProcurementHead(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'PROCUREMENT_HEAD'
        )

class IsProcurementStaff(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'PROCUREMENT_STAFF'
        )
    
class IsSupplier(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'SUPPLIER'
        )

class IsBACMember(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'BAC_MEMBER'
        )
    
class CanManageRFQ(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in [
                'PROCUREMENT_HEAD',
                'PROCUREMENT_STAFF',
                'BAC_MEMBER'
            ]
        )

