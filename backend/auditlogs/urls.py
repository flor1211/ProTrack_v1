from django.urls import path

from .views import (
    audit_log_list,
    audit_log_summary,
    audit_log_filters,
)

urlpatterns = [
    path('', audit_log_list),
    path('summary/', audit_log_summary),
    path('filters/', audit_log_filters)
]