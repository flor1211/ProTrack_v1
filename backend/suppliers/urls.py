from django.urls import path

from .views import (
    create_requirement,
    list_requirements,
    invite_supplier,
    create_supplier_profile,
    my_profile,
    update_profile,
    upload_document,
    my_documents,
    supplier_dashboard,
    approve_document,
    reject_document,
    pending_documents,

    supplier_rankings,
    supplier_performance_summary,
    evaluate_supplier,

)

urlpatterns = [
    path('dashboard/', supplier_dashboard),

    path('requirements/', list_requirements),
    path('requirements/create/', create_requirement),
    path('invite/', invite_supplier),
    path('profile/create/', create_supplier_profile),
    path('profile/me/', my_profile),
    path('profile/update/', update_profile),

    path('documents/upload/', upload_document),
    path('documents/me/', my_documents),
    path('documents/<uuid:document_id>/approve/', approve_document),
    path('documents/<uuid:document_id>/reject/', reject_document),
    path('documents/pending/', pending_documents),

    path('rankings/', supplier_rankings),
    path('performance/<uuid:supplier_id>/', supplier_performance_summary),
    path('evaluate/<uuid:po_id>/', evaluate_supplier)

]