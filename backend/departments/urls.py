from django.urls import path

from .views import (
    create_department,
    list_departments
)

urlpatterns = [
    path('', list_departments),
    path('create/', create_department),
]