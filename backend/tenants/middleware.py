from .models import Tenant

class TenantMiddleware:

    def __init__(self, get_response):
        self.get_response = get_response
        
    def __call__(self, request):

        print("TENANT HEADER: ", request.headers.get("X-Tenant"))

        request.tenant = None

        # Header-based tenant resolution
        tenant_code = request.headers.get('X-Tenant')

        if tenant_code:

            try:

                request.tenant = Tenant.objects.get(
                    subdomain = tenant_code,
                    is_active = True
                )

                return self.get_response(request)
            
            except Tenant.DoesNotExist:
                pass


        # Subdomain-based tenant resolution
        host = request.get_host().split(':')[0]

        excluded_hosts = [
            '127.0.0.1',
            'localhost',
            'admin'
        ]

        if host not in excluded_hosts:

            parts = host.split('.')

            if len(parts) > 2:

                subdomain = parts[0]

                try:

                    request.tenant = Tenant.objects.get(
                        subdomain = subdomain,
                        is_active = True
                    )

                except Tenant.DoesNotExist:
                    pass

        response = self.get_response(request)

        return response
