from django.urls import path

from .views import (
    create_department,
    list_departments,
    department_details,

)

urlpatterns = [
    path('', list_departments),
    path('create/', create_department),
    path("<uuid:department_id>/", department_details),

]

