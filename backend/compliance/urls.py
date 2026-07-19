from django.urls import path

from .views import (
    classify_purchase_request,
    classification_history,
    categorize_pr_items,

    item_categorization_history,
    compliance_dashboard,

    # AI
    test_gemini_categorization,

    recommend_method,
    compliance_report,

    pr_compliance_assessment,

    # Chatbot
    ai_chat,
    ai_chat_history,
    clear_ai_chat,
    
)

urlpatterns = [
    path('classify-pr/<uuid:pr_id>/', classify_purchase_request),
    path('classifications/<uuid:pr_id>/', classification_history),
    path('categorize-item/<uuid:item_id>/', categorize_pr_items),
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