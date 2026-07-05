from django.urls import path

from .views import (
    list_purchase_requests,
    get_purchase_request,

    # create_pr,
    # add_pr_items,
    # submit_pr,

    create_submit_pr,

    all_purchase_requests,
    get_purchase_request_details,

    review_pr,
    approve_pr,
    reject_pr,
    resubmit_pr,
    send_to_bac,
    recommend_pr, 
    return_pr,
    reject_pr_bac,
    # app_budget_summary
)

urlpatterns = [
    path("", list_purchase_requests),
    path("<uuid:pr_id>/", get_purchase_request),

    # path('create/', create_pr),
    # path('<uuid:pr_id>/items/', add_pr_items),
    # path('<uuid:pr_id>/submit/', submit_pr),

    # New endpoint
    path('create-submit/', create_submit_pr),

    path('pr/', all_purchase_requests),
    path('pr/<uuid:pr_id>/', get_purchase_request_details),

    path('<uuid:pr_id>/review/', review_pr),
    path('<uuid:pr_id>/approve/', approve_pr),
    path('<uuid:pr_id>/reject/', reject_pr),
    path('<uuid:pr_id>/resubmit/', resubmit_pr),

    path('pr/<uuid:pr_id>/send-to-bac/', send_to_bac),
    path('pr/<uuid:pr_id>/recommend/', recommend_pr),
    path('pr/<uuid:pr_id>/return/', return_pr),
    path('pr/<uuid:pr_id>/bac-reject/', reject_pr_bac),

    # path('app-budget/<uuid:app_id>', app_budget_summary),

]