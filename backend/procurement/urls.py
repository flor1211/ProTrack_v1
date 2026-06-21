from django.urls import path

from .views import (
    create_pr,
    add_pr_items,
    submit_pr,
    review_pr,
    approve_pr,
    reject_pr,
    resubmit_pr,
    send_to_bac,
    recommend_pr, 
    return_pr,
    reject_pr_bac,
    app_budget_summary
)

urlpatterns = [
    path('create/', create_pr),
    path('<uuid:pr_id>/items/', add_pr_items),
    path('<uuid:pr_id>/submit/', submit_pr),
    path('<uuid:pr_id>/review/', review_pr),
    path('<uuid:pr_id>/approve/', approve_pr),
    path('<uuid:pr_id>/reject/', reject_pr),
    path('<uuid:pr_id>/resubmit/', resubmit_pr),

    path('pr/<uuid:pr_id>/send-to-bac/', send_to_bac),
    path('pr/<uuid:pr_id>/recommend/', recommend_pr),
    path('pr/<uuid:pr_id>/return/', return_pr),
    path('pr/<uuid:pr_id>/bac-reject/', reject_pr_bac),

    path('app-budget/<uuid:app_id>', app_budget_summary),

]