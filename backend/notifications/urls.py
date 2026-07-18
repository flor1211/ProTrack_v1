from django.urls import path

from .views import (
    register_device_token,
    my_notifications,
)

urlpatterns = [
    path("", my_notifications),
    path("device-token/", register_device_token),
]