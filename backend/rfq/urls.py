from django.urls import path

from .views import (
    create_rfq,
    publish_rfq,
    close_rfq,


    list_rfqs,
    rfq_details_procurement,
    invite_suppliers,
    verified_suppliers,
    
    rfq_suppliers,

    my_rfqs,
    rfq_details,
    submit_quotation,
    my_quotations,
    quotation_details,

    rfq_quotations,
    quotation_details_procurement,
    recommend_quotation,
    reject_quotation,
    award_supplier
)

urlpatterns = [

    # RFQ Management
    path('', list_rfqs),
    path('<uuid:rfq_id>/', rfq_details_procurement),
    path('create/<uuid:pr_id>/', create_rfq),
    path('<uuid:rfq_id>/publish/', publish_rfq),
    path("<uuid:rfq_id>/close/", close_rfq),

    # Supplier Invitation
    path('verified-suppliers/', verified_suppliers),
    path('<uuid:rfq_id>/invite-suppliers/', invite_suppliers),

    # RFQ Supplier Management
    path("<uuid:rfq_id>/suppliers/", rfq_suppliers),

    # Supplier RFQ
    path('my-rfqs/', my_rfqs),
    path('<uuid:rfq_id>/details/', rfq_details),
    path('<uuid:rfq_id>/submit-quotation/', submit_quotation),

    # Supplier Quotations
    path('supplier/quotations/', my_quotations),
    path('supplier/quotations/<uuid:quotation_id>/', quotation_details),

    # Procurement and BAC Evaluation
    path('<uuid:rfq_id>/quotations/', rfq_quotations),
    path('quotations/<uuid:quotation_id>/', quotation_details_procurement),
    path('quotations/<uuid:quotation_id>/recommend/', recommend_quotation),
    path('quotations/<uuid:quotation_id>/reject/', reject_quotation),
    path('quotations/<uuid:quotation_id>/award/', award_supplier),


]