from django.urls import path

from .views import (
    register_device_token,
    my_notifications,
    mark_notification_read,
    mark_all_notifications_read,
    unread_notification_count
)

urlpatterns = [
    path("", my_notifications),
    path("device-token/", register_device_token),
    path("<int:notification_id>/read/", mark_notification_read),
    path("read-all/", mark_all_notifications_read),
    path("unread-count/", unread_notification_count),
]