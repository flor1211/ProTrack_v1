from django.urls import path

from .views import (
    create_tenant,
    list_tenants
)

urlpatterns = [
    path('tenants/', list_tenants),
    path('tenants/create/', create_tenant)
]