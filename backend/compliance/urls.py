from django.urls import path

from .views import (

    # Tenant Configuration
    list_procurement_categories,
    create_procurement_category,
    update_procurement_category,

    list_item_categories,
    create_item_category,
    update_item_category,

    list_standardized_items,
    create_standardized_item,
    update_standardized_item,

    list_budget_objects,
    create_budget_object,
    update_budget_object,

    list_procurement_rules,
    create_procurement_rule,
    update_procurement_rule,

    # AI Knowledge Base
    list_procurement_knowledge,
    create_procurement_knowledge,
    update_procurement_knowledge,

    # Compliance
    # classification_history,
    # item_categorization_history,
    # compliance_dashboard,
    # recommend_method,
    # compliance_report,

    # pr_compliance_assessment,

    # AI
    test_gemini_categorization,

    analyze_ppmp_item,
    analyze_all_ppmp_items,
    ppmp_item_analysis, # get only
    list_uacs_object_codes,


    # Chatbot
    ai_chat,
    ai_chat_history,
    clear_ai_chat,
    
)

urlpatterns = [

    path("uacs-object-codes/", list_uacs_object_codes, name="uacs-object-code-list"),

    # AI Knowledge Base

    path("knowledge-base/", list_procurement_knowledge),
    path("knowledge-base/create/", create_procurement_knowledge),
    path("knowledge-base/<uuid:knowledge_id>/update/", update_procurement_knowledge),

    path("procurement-categories/", list_procurement_categories),
    path("procurement-categories/create/", create_procurement_category),
    path("procurement-categories/<uuid:category_id>/update/", update_procurement_category),

    path("item-categories/", list_item_categories),
    path("item-categories/create/", create_item_category),
    path("item-categories/<uuid:item_category_id>/update/", update_item_category),

    path("standardized-items/", list_standardized_items),
    path("standardized-items/create/", create_standardized_item),
    path("standardized-items/<uuid:standardized_item_id>/update/", update_standardized_item),

    path("budget-objects/", list_budget_objects),
    path("budget-objects/create/", create_budget_object),
    path("budget-objects/<uuid:budget_object_id>/update/", update_budget_object),

    path("procurement-rules/", list_procurement_rules),
    path("procurement-rules/create/", create_procurement_rule),
    path("procurement-rules/<uuid:rule_id>/update/", update_procurement_rule),

    # path('classifications/<uuid:pr_id>/', classification_history),
    # path('item-history/<uuid:item_id>/', item_categorization_history),
    # path('dashboard/', compliance_dashboard),
    # path('recommend-method/<uuid:pr_id>/', recommend_method),
    # path('report/<uuid:pr_id>/', compliance_report),

    # AI
    path('ppmp-item/<uuid:item_id>/analyze/', analyze_ppmp_item),
    path('ppmp/<uuid:ppmp_id>/analyze-all/', analyze_all_ppmp_items),

    # AI Results and Validation
    path('ppmp-item/<uuid:item_id>/analysis/', ppmp_item_analysis),
    # path('pr-assessment/<uuid:pr_id>/', pr_compliance_assessment),

    path('test-gemini/', test_gemini_categorization),


    # Chatbot
    path('ai/chat/', ai_chat),
    path('ai/chat/history/', ai_chat_history),
    path('ai/chat/clear/', clear_ai_chat),      
    
]
