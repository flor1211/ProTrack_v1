from django.urls import path

from .views import (
    create_fiscal_year,
    list_fiscal_years,
    get_fiscal_year,
    fiscal_year_details,
    update_fiscal_year,
    activate_fiscal_year,
    get_active_fiscal_year,

    create_department_budget,
    list_department_budgets,
    my_department_budget,
    get_department_budget,
    update_department_budget,
    approve_department_budget,
    close_department_budget,

    create_ppmp,
    list_ppmps,
    ppmp_detail,
    set_ppmp_proposed_classification,
    analyze_ppmp_procurement_classification,
    review_ppmp_procurement_classification,
    procurement_list_ppmps,
    procurement_ppmp_detail,
    procurement_items_for_review,
    procurement_ppmp_item_review_detail,
    analyze_ppmp_item_ai,
    approve_ppmp_item_ai,
    reject_ppmp_item_ai,

    standardized_item_list,
    assign_standardized_item,

    add_ppmp_items,
    update_ppmp_item,
    delete_ppmp_item,

    create_app,
    list_app,
    get_current_approved_app,
    app_detail,
    attach_ppmps_to_app,
    submit_app,
    approve_app,
    reject_app,
    resubmit_app
)

urlpatterns = [

    # Fiscal Year
    path("fiscal-years/create/", create_fiscal_year),
    path("fiscal-years/", list_fiscal_years),
    path("fiscal-years/<uuid:fiscal_year_id>/", fiscal_year_details),
    path("fiscal-years/active/", get_active_fiscal_year),
    path("fiscal-years/<uuid:fiscal_year_id>/update/", update_fiscal_year),
    path("fiscal-years/<uuid:fiscal_year_id>/activate/", activate_fiscal_year),

    # Department Budget
    path("department-budgets/create/", create_department_budget),
    path("department-budgets/all", list_department_budgets),
    path("department-budgets/", my_department_budget),
    path("department-budgets/<uuid:budget_id>/", get_department_budget),
    path("department-budgets/<uuid:budget_id>/update/", update_department_budget),
    path("department-budgets/<uuid:budget_id>/approve/", approve_department_budget),
    path("department-budgets/<uuid:budget_id>/close/", close_department_budget),


    path('', list_ppmps),
    path('all/', procurement_list_ppmps),
    path('ppmps/<uuid:ppmp_id>/', procurement_ppmp_detail),
    path('create/', create_ppmp),
    path('<uuid:ppmp_id>/', ppmp_detail),
    path('<uuid:ppmp_id>/procurement-classification/proposed/', set_ppmp_proposed_classification),
    path('<uuid:ppmp_id>/procurement-classification/analyze/', analyze_ppmp_procurement_classification),
    path('<uuid:ppmp_id>/procurement-classification/review/', review_ppmp_procurement_classification),


    path('<uuid:ppmp_id>/items/', add_ppmp_items),

    path('items/for-review/', procurement_items_for_review),
    path('items/for-review/<uuid:item_id>/', procurement_ppmp_item_review_detail),
    path('items/for-review/<uuid:item_id>/analyze/', analyze_ppmp_item_ai),
    path('items/for-review/<uuid:item_id>/approve/', approve_ppmp_item_ai),
    path('items/for-review/<uuid:item_id>/reject/', reject_ppmp_item_ai),

    path('standardized-items/', standardized_item_list),
    path('<uuid:item_id>/assign-standardized-item/', assign_standardized_item),
    
    path('items/<uuid:item_id>/update/', update_ppmp_item),
    path('items/<uuid:item_id>/delete/', delete_ppmp_item),

    path('apps/', list_app),
    path('apps/current-approved/', get_current_approved_app),
    path('apps/create/', create_app),
    path('apps/<uuid:app_id>/', app_detail),
    path('apps/<uuid:app_id>/attach-ppmps/', attach_ppmps_to_app),
    path('apps/<uuid:app_id>/submit/', submit_app),
    path('apps/<uuid:app_id>/approve/', approve_app),
    path('apps/<uuid:ppmp_id>/reject/', reject_app),
    path('apps/<uuid:ppmp_id>/resubmit/', resubmit_app),
      
]
