from rest_framework.permissions import BasePermission

class IsTenantAdmin(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'TENANT_ADMIN'
        )
    
class IsProcurementHead(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'PROCUREMENT_HEAD'
        )
    


  
