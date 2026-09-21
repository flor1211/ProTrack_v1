from django.urls import path
from .views import (
    test_tenant,
    branding_settings,
    public_branding,
    update_branding,

    update_my_profile,

    list_users,
    list_departments
)

urlpatterns = [
    path('test/', test_tenant),
    path('branding/', branding_settings),
    path('branding/public/', public_branding),
    path('branding/update/', update_branding),

    path('profile/update/', update_my_profile),

    path('users/', list_users),
    path('departments/', list_departments),
]