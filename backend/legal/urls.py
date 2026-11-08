from django.urls import path

from .views import (
    legal_status,
    legal_accept,
)

urlpatterns = [
    path("status/", legal_status),
    path("accept/", legal_accept),
]