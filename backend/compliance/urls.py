from django.urls import path

from .views import (

    list_procurement_categories,
    create_procurement_category,
    update_procurement_category,

    list_budget_objects,
    create_budget_object,
    update_budget_object,

    list_procurement_rules,
    create_procurement_rule,
    update_procurement_rule,


    classify_purchase_request,
    classification_history,
    # categorize_pr_items,

    item_categorization_history,
    compliance_dashboard,

    # AI
    test_gemini_categorization,

    analyze_ppmp_item,
    analyze_all_ppmp_items,
    ppmp_item_analysis, # get only

    recommend_method,
    compliance_report,

    pr_compliance_assessment,

    # Chatbot
    ai_chat,
    ai_chat_history,
    clear_ai_chat,
    
)

urlpatterns = [

    path("procurement-categories/", list_procurement_categories),
    path("procurement-categories/create/", create_procurement_category),
    path("procurement-categories/<uuid:category_id>/update/", update_procurement_category),

    path("budget-objects/", list_budget_objects),
    path("budget-objects/create/", create_budget_object),
    path("budget-objects/<uuid:budget_object_id>/update/", update_budget_object),

    path("procurement-rules/", list_procurement_rules),
    path("procurement-rules/create/", create_procurement_rule),
    path("procurement-rules/<uuid:rule_id>/update/", update_procurement_rule),


    path('classify-pr/<uuid:pr_id>/', classify_purchase_request),
    path('classifications/<uuid:pr_id>/', classification_history),
    # path('categorize-item/<uuid:item_id>/', categorize_pr_items),

    path('ppmp-item/<uuid:item_id>/analyze/', analyze_ppmp_item),
    path('ppmp/<uuid:ppmp_id>/analyze-all/', analyze_all_ppmp_items),
    path('ppmp-item/<uuid:item_id>/analysis/', ppmp_item_analysis),

    path('item-history/<uuid:item_id>/', item_categorization_history),
    path('dashboard/', compliance_dashboard),

    path('test-gemini/', test_gemini_categorization),

    path('recommend-method/<uuid:pr_id>/', recommend_method),
    path('report/<uuid:pr_id>/', compliance_report),

    path('pr-assessment/<uuid:pr_id>/', pr_compliance_assessment),


    # Chatbot
    path('ai/chat/', ai_chat),
    path('ai/chat/history/', ai_chat_history),
    path('ai/chat/clear/', clear_ai_chat),      
    
]