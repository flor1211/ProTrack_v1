from django.urls import path

from .views import (
    dashboard,

    create_tenant,
    list_tenants,
    tenant_detail,
    upload_tenant_logo,
    tenant_logo_preview,
    update_tenant,
    update_tenant_status,

    list_users,
    list_departments,

    update_user,
    update_user_status,
)

urlpatterns = [
    path('dashboard/', dashboard),

    path('tenants/create/', create_tenant),

    path('tenants/', list_tenants),
    path('tenants/<uuid:tenant_id>/', tenant_detail),
    path('tenants/<uuid:tenant_id>/logo/upload/', upload_tenant_logo, name='superadmin-tenant-logo-upload'),
    path('tenants/<uuid:tenant_id>/logo/preview/', tenant_logo_preview, name='superadmin-tenant-logo-preview'),
    path('tenants/<uuid:tenant_id>/update/', update_tenant),
    path('tenants/<uuid:tenant_id>/status/', update_tenant_status),

    path('users/', list_users),
    path('tenants/<uuid:tenant_id>/departments/', list_departments),

    path('users/<uuid:user_id>/update/', update_user),
    path('users/<uuid:user_id>/status/', update_user_status),

]
