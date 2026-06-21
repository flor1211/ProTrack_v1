from .models import Tenant

class TenantMiddleware:

    def __init__(self, get_response):
        self.get_response = get_response
        
    def __call__(self, request):
        host = request.get_host().split(':')[0]

        subdomain = host.split('.')[0]

        request.tenant = None

        excluded_subdomains = [
            '127',
            'localholst',
            'admin'
        ]

        if subdomain not in excluded_subdomains:
            try:
                tenant = Tenant.objects.get(
                    subdomain=subdomain,
                    is_active=True
                )

                request.tenant = tenant
            
            except Tenant.DoesNotExist:
                request.tenant = None
        
        response = self.get_response(request)

        return response
