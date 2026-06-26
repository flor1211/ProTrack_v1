from django.urls import path

from .views import (
    create_rfq,
    publish_rfq,
    list_rfqs,
    invite_suppliers,
    verified_suppliers,
    my_rfqs,
    rfq_details,
    submit_quotation,
    my_quotations,
    rfq_quotations,
    recommend_quotation,
    reject_quotation,
    award_supplier
)

urlpatterns = [
    path('', list_rfqs),
    path('create/<uuid:pr_id>/', create_rfq),
    path('<uuid:rfq_id>/publish/', publish_rfq),

    path('verified-suppliers/', verified_suppliers),
    path('<uuid:rfq_id>/invite-suppliers/', invite_suppliers),

    path('my-rfqs/', my_rfqs),
    path('<uuid:rfq_id>/details/', rfq_details),
    
    path('<uuid:rfq_id>/submit-quotation/', submit_quotation),
    path('supplier/quotations/', my_quotations),

    path('<uuid:rfq_id>/quotations/', rfq_quotations),

    path('quotations/<uuid:quotation_id>/recommend/', recommend_quotation),
    path('quotations/<uuid:quotation_id>/reject/', reject_quotation),
    path('quotations/<uuid:quotation_id>/award/', award_supplier),


]