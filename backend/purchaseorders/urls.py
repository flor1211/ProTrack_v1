from django.urls import path

from .views import (
    generate_po,
    generate_direct_acquisition_po,
    generate_direct_procurement_sti_po,
    generate_direct_sales_po,
    generate_negotiated_procurement_po,
    generate_repeat_order_po,
    generate_unsolicited_offer_po,
    get_po,
    purchase_order_list,
    issue_po,
    accept_po,
    reject_po,
    my_purchase_orders,
    purchase_order_details,
    upload_po_document,
    po_documents,

    download_po_pdf,
    download_po_docx,
)

urlpatterns = [
    path('generate/<uuid:rfq_id>/', generate_po),
    path('generate-direct-acquisition/<uuid:activity_id>/', generate_direct_acquisition_po),
    path('generate-direct-procurement-sti/<uuid:activity_id>/', generate_direct_procurement_sti_po),
    path('generate-direct-sales/<uuid:activity_id>/', generate_direct_sales_po),
    path('generate-negotiated-procurement/<uuid:activity_id>/', generate_negotiated_procurement_po),
    path('generate-repeat-order/<uuid:activity_id>/', generate_repeat_order_po),
    path('generate-unsolicited-offer/<uuid:activity_id>/', generate_unsolicited_offer_po),

    path('', purchase_order_list),

    path('<uuid:po_id>/', get_po),
    path('<uuid:po_id>/issue/', issue_po),

    path('<uuid:po_id>/accept/', accept_po),
    path('<uuid:po_id>/reject/', reject_po),

    path('my-purchase-orders/', my_purchase_orders),
    path('my-purchase-orders/<uuid:po_id>/', purchase_order_details),

    path('<uuid:po_id>/documents/upload/', upload_po_document),
    path('<uuid:po_id>/documents/', po_documents),

    path('<uuid:po_id>/download-pdf/', download_po_pdf),
    path('<uuid:po_id>/download-docx/', download_po_docx),
]