from django.urls import path

from .views import (
    create_requirement,
    list_requirements,
    manage_list_requirements,
    update_requirement,
    deactivate_requirement,
    
    invite_supplier,
    invitation_details,
    supplier_list,
    supplier_details,
    supplier_documents,
    supplier_document_details,
    create_supplier_profile,

    my_profile,
    update_profile,
    update_logo,
    upload_document,
    update_document,
    my_documents,
    document_details,
    supplier_dashboard,

    approve_document,
    reject_document,
    pending_documents,

)

urlpatterns = [
    path('dashboard/', supplier_dashboard),

    path('requirements/', list_requirements),
    path('requirements/list/', manage_list_requirements),
    path('requirements/create/', create_requirement),
    path('requirements/<uuid:requirement_id>/update/', update_requirement),
    path('requirements/<uuid:requirement_id>/deactivate/', deactivate_requirement),

    path('invite/', invite_supplier),
    path('invitation/<uuid:token>/', invitation_details),

    path('list/', supplier_list),
    path('<uuid:supplier_id>/', supplier_details),
    path('<uuid:supplier_id>/documents/', supplier_documents),
    path('<uuid:supplier_id>/documents/<uuid:document_id>/', supplier_document_details),
    path('profile/create/', create_supplier_profile),
    path('profile/me/', my_profile),
    path('profile/me/update/', update_profile),
    path('profile/logo/', update_logo),

    path('documents/upload/', upload_document),
    path('documents/<uuid:document_id>/update/', update_document),
    path('documents/me/', my_documents),
    path('documents/<uuid:document_id>/', document_details),
    path('documents/<uuid:document_id>/approve/', approve_document),
    path('documents/<uuid:document_id>/reject/', reject_document),
    path('documents/pending/', pending_documents),

]