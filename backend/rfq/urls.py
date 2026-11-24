from django.urls import path

from .views import (
    rfq_preview,
    create_rfq,

    available_prs,
    consolidation_eligible_prs,
    validate_consolidation,
    preview_consolidation,
    create_consolidated_rfq,

    publish_rfq,
    close_rfq,

    list_rfqs,
    rfq_details_procurement,
    invite_suppliers,
    verified_suppliers,
    direct_acquisition_suppliers,
    
    rfq_suppliers,

    my_rfqs,
    rfq_details,
    decline_rfq,
    submit_quotation,
    my_quotations,
    supplier_quotation_details,

    evaluation_rfq_list,
    evaluation_rfq_details,
    quotation_details,
    rfq_comparison,
    recommend_supplier,

    procurement_head_recommendations,
    procurement_head_recommendation_details,

    approve_recommendation,

    awarded_rfqs,
    awarded_rfq_details,


    rfq_quotations,
    quotation_details_procurement,
)

urlpatterns = [

    # RFQ Management
    path('', list_rfqs),
    path('<uuid:rfq_id>/', rfq_details_procurement),
    path('preview/<uuid:pr_id>/', rfq_preview),
    path('create/<uuid:pr_id>/', create_rfq),

    path('available-prs/', available_prs),

    # Multi-PR consolidation preparation and draft creation
    path('consolidation/eligible-prs/', consolidation_eligible_prs),
    path('consolidation/validate/', validate_consolidation),
    path('consolidation/preview/', preview_consolidation),
    path('consolidation/create/', create_consolidated_rfq),

    path('<uuid:rfq_id>/publish/', publish_rfq),

    # Supplier Invitation
    path('<uuid:rfq_id>/verified-suppliers/', verified_suppliers),
    path('direct-acquisition/suppliers/', direct_acquisition_suppliers),
    path('<uuid:rfq_id>/invite-suppliers/', invite_suppliers),

    # RFQ Supplier Management
    path("<uuid:rfq_id>/suppliers/", rfq_suppliers),

    # Supplier RFQ
    path('my-rfqs/', my_rfqs),
    path('<uuid:rfq_id>/details/', rfq_details),
    path("<uuid:rfq_id>/decline/", decline_rfq),
    path('<uuid:rfq_id>/submit-quotation/', submit_quotation),

    # Supplier Quotations
    path('supplier/quotations/', my_quotations),
    path('supplier/quotations/<uuid:quotation_id>/', supplier_quotation_details),

    # Procurement and BAC Evaluation
    path('<uuid:rfq_id>/close/', close_rfq),

    path('evaluation/', evaluation_rfq_list),
    path('evaluation/<uuid:rfq_id>/', evaluation_rfq_details),
    path('evaluation/quotation/<uuid:quotation_id>/', quotation_details),
    path('evaluation/<uuid:rfq_id>/comparison/', rfq_comparison),

    path('evaluation/<uuid:rfq_id>/recommend/', recommend_supplier ),

    path('recommendations/', procurement_head_recommendations),
    path('recommendations/<uuid:rfq_id>/', procurement_head_recommendation_details),

    path('<uuid:rfq_id>/approve/', approve_recommendation),

    path('awarded/', awarded_rfqs),
    path('awarded/<uuid:rfq_id>/', awarded_rfq_details),

    path('<uuid:rfq_id>/quotations/', rfq_quotations),
    path('quotations/<uuid:quotation_id>/', quotation_details_procurement),
    

]
