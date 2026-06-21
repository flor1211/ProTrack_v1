from django.urls import path

from .views import (
    create_ppmp,
    list_ppmps,
    ppmp_detail,
    add_ppmp_items,
    submit_ppmp,
    review_ppmp,
    approve_ppmp,
    reject_ppmp,
    resubmit_ppmp,
    create_app,
    list_app,
    app_detail,
    attach_ppmps_to_app,
    submit_app,
    approve_app,
    reject_app,
    resubmit_app
)

urlpatterns = [
    path('', list_ppmps),
    path('create/', create_ppmp),
    path('<uuid:ppmp_id>/', ppmp_detail),
    path('<uuid:ppmp_id>/items/', add_ppmp_items),
    path('<uuid:ppmp_id>/submit/', submit_ppmp),
    path('<uuid:ppmp_id>/review/', review_ppmp),
    path('<uuid:ppmp_id>/approve/', approve_ppmp),
    path('<uuid:ppmp_id>/reject/', reject_ppmp),
    path('<uuid:ppmp_id>/resubmit/', resubmit_ppmp),
    path('apps/', list_app),
    path('apps/create/', create_app),
    path('apps/<uuid:app_id>/', app_detail),
    path('apps/<uuid:app_id>/attach-ppmps/', attach_ppmps_to_app),
    path('apps/<uuid:app_id>/submit/', submit_app),
    path('apps/<uuid:app_id>/approve/', approve_app),
    path('<uuid:ppmp_id>/reject/', reject_app),
    path('<uuid:ppmp_id>/resubmit/', resubmit_app),
      
]