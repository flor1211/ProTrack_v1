from django.urls import path

from .views import (
    login_view,
    me_view,
    activate_account,
    invite_user,
    list_users,
    dashboard_stats,
    activate_user,
    deactivate_user,

    forgot_password,
    reset_password,

)

urlpatterns = [
    path('login/', login_view),
    path('me/', me_view),
    path('activate/', activate_account),
    path('invite/', invite_user),
    path('users/', list_users),
    path('users/dashboard/', dashboard_stats),
    path('users/<uuid:user_id>/activate/', activate_user),
    path('users/<uuid:user_id>/deactivate/', deactivate_user),

    path('forgot-password/', forgot_password),
    path('reset-password/', reset_password),
]