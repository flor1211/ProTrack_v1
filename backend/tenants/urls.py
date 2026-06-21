from django.urls import path
from .views import (
    test_tenant,
    branding_settings,
    update_branding
)

urlpatterns = [
    path('test/', test_tenant),
    path('branding/', branding_settings),
    path('branding/update/', update_branding),
]