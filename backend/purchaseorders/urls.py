from django.urls import path

from .views import (
    generate_po,
    get_po,
    issue_po,
    accept_po,
    my_purchase_orders,
    mark_delivered,
    receive_po,
    complete_po,

    upload_po_document,
    po_documents,

    po_detail
)

urlpatterns = [

    path('generate/<uuid:rfq_id>/', generate_po),
    path('<uuid:po_id>/', get_po),
    path('<uuid:po_id>/issue/', issue_po),

    path('<uuid:po_id>/accept/', accept_po),
    path('my-purchase-orders/', my_purchase_orders),

    path('<uuid:po_id>/deliver/', mark_delivered),

    path('<uuid:po_id>/receive/', receive_po),

    path('<uuid:po_id>/complete/', complete_po),

    path('<uuid:po_id>/documents/upload/', upload_po_document),
    path('<uuid:po_id>/documents/', po_documents),

    path('<uuid:po_id>/', po_detail)
    
]