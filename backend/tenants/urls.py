from django.urls import path
from .views import (
    test_tenant,
    branding_settings,
    update_branding,

    list_users,
    list_departments
)

urlpatterns = [
    path('test/', test_tenant),
    path('branding/', branding_settings),
    path('branding/update/', update_branding),

    path('users/', list_users),
    path('departments/', list_departments),
]