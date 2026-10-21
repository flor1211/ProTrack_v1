from django.urls import path

from .views import (

    create_product_request,
    product_requests,

    list_purchase_requests,
    get_purchase_request,
    analyze_product_request_api,
    product_request_categorization,

    approve_product_categorization,

    create_product_from_categorization,

    pending_products,
    approve_product,
    reject_product,
    edit_product,
    product_edit_options,

    product_list,

    # create_pr,
    # add_pr_items,
    # submit_pr,

    create_submit_pr,

    all_purchase_requests,
    get_purchase_request_details,


    review_pr,
    approve_pr,

    procurement_method_candidates,
    recommend_procurement_activity_method,
    approve_procurement_activity_method,

    get_procurement_activity_workflow,

    start_bac_procurement_activity,
    bac_procurement_activities,

    reject_pr,
    resubmit_pr,

    record_negotiated_procurement_justification,
    record_negotiated_procurement_offer,
    approve_negotiated_procurement_award,
    record_repeat_order,
    approve_repeat_order,
    record_unsolicited_original_offer,
    record_unsolicited_competing_offer,
    record_unsolicited_matching_outcome,
    approve_unsolicited_offer_award,

    download_purchase_request_pdf,
    download_purchase_request_docx,

)

urlpatterns = [

    path("product-requests/create/", create_product_request),
    path("product-requests/", product_requests),
    path("product-requests/<uuid:request_id>/analyze/", analyze_product_request_api),
    path('product-requests/<uuid:request_id>/categorization/', product_request_categorization),

    path('product-categorization/<uuid:categorization_id>/approve/', approve_product_categorization),

    path('product-categorization/<uuid:categorization_id>/create/', create_product_from_categorization),

    path('products/', product_list),
    path('products/pending/', pending_products),
    path('products/<uuid:product_id>/approve/', approve_product),
    path('products/<uuid:product_id>/reject/', reject_product),
    path('products/<uuid:product_id>/edit/', edit_product),
    path('products/edit-options/', product_edit_options),

    
    path("", list_purchase_requests),
    path("<uuid:pr_id>/", get_purchase_request),

    # New endpoint
    path('create-submit/', create_submit_pr),

    path('pr/', all_purchase_requests),
    path('pr/<uuid:pr_id>/', get_purchase_request_details),

    path('<uuid:pr_id>/review/', review_pr),
    path('<uuid:pr_id>/approve/', approve_pr),
    path("<uuid:pr_id>/procurement-method-candidates/", procurement_method_candidates),
    path('<uuid:pr_id>/procurement-activity/recommend-method/', recommend_procurement_activity_method),
    path('<uuid:pr_id>/procurement-activity/approve-method/', approve_procurement_activity_method),
    path('<uuid:pr_id>/procurement-activity/workflow/', get_procurement_activity_workflow),
    
    path('<uuid:pr_id>/procurement-activity/bac/start/', start_bac_procurement_activity),
    path('procurement-activity/bac/', bac_procurement_activities),
    
    path('<uuid:pr_id>/reject/', reject_pr),
    path('<uuid:pr_id>/resubmit/', resubmit_pr),

    path('<uuid:pr_id>/procurement-activity/negotiated-justification/', record_negotiated_procurement_justification),
    path('<uuid:pr_id>/procurement-activity/negotiated-offer/', record_negotiated_procurement_offer),
    path('<uuid:pr_id>/procurement-activity/negotiated-award/approve/', approve_negotiated_procurement_award),
    
    path('<uuid:pr_id>/procurement-activity/repeat-order/', record_repeat_order),
    path('<uuid:pr_id>/procurement-activity/repeat-order/approve/', approve_repeat_order),

    path('<uuid:pr_id>/procurement-activity/unsolicited-offer/original/', record_unsolicited_original_offer),
    path('<uuid:pr_id>/procurement-activity/unsolicited-offer/competing/', record_unsolicited_competing_offer),
    path('<uuid:pr_id>/procurement-activity/unsolicited-offer/matching/', record_unsolicited_matching_outcome),
    path('<uuid:pr_id>/procurement-activity/unsolicited-offer/award/approve/', approve_unsolicited_offer_award),

    path("pr/<uuid:pr_id>/download-pdf/", download_purchase_request_pdf),
    path("pr/<uuid:pr_id>/download-docx/", download_purchase_request_docx),
]