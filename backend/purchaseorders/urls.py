from django.urls import path

from .views import (
    generate_po,
    get_po,
    purchase_order_list,
    delivery_list,
    issue_po,
    accept_po,
    reject_po,
    my_purchase_orders,
    purchase_order_details,
    start_delivery,
    deliver_purchase_order,
    delivery_details,

    delivery_confirmation_list,
    delivery_confirmation_details,

    receive_delivery,
    confirm_delivery,
    complete_po,

    upload_po_document,
    po_documents,
)

urlpatterns = [

    path('generate/<uuid:rfq_id>/', generate_po),
    path('', purchase_order_list),

    path('<uuid:po_id>/', get_po),
    path('<uuid:po_id>/issue/', issue_po),

    path('<uuid:po_id>/accept/', accept_po),
    path('<uuid:po_id>/reject/', reject_po),

    path('my-purchase-orders/', my_purchase_orders),
    path('my-purchase-orders/<uuid:po_id>/', purchase_order_details),

    path('deliveries/', delivery_list),
    path('<uuid:po_id>/start-delivery/', start_delivery),
    path('<uuid:po_id>/deliver/', deliver_purchase_order),
    path('deliveries/<uuid:po_id>/', delivery_details),

    path('delivery-confirmations/', delivery_confirmation_list),
    path('delivery-confirmations/<uuid:po_id>/', delivery_confirmation_details),
    path('deliveries/<uuid:po_id>/receive/', receive_delivery),

    path('delivery-confirmations/<uuid:po_id>/confirm/', confirm_delivery),
    path('<uuid:po_id>/complete/', complete_po),

    path('<uuid:po_id>/documents/upload/', upload_po_document),
    path('<uuid:po_id>/documents/', po_documents),

    
]