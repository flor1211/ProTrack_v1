from django.urls import path

from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    google_login,

    login_view,
    supplier_login_view,
    super_login,

    me_view,
    update_profile,
    activate_account,
    invite_user,
    list_users,
    dashboard_stats,
    activate_user,
    deactivate_user,
    change_password,

    forgot_password,
    resend_reset_code,
    verify_reset_code,
    supplier_forgot_password,
    reset_password,

    smtp_test,

)

urlpatterns = [

    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    path("google-login/", google_login),

    path('login/', login_view),
    path('supplier/login/', supplier_login_view),
    path('super/login/', super_login),

    path('me/', me_view),
    path('me/update/', update_profile),
    path("change-password/", change_password),
    path('activate/', activate_account),
    path('invite/', invite_user),
    path('users/', list_users),
    path('users/dashboard/', dashboard_stats),
    path('users/<uuid:user_id>/activate/', activate_user),
    path('users/<uuid:user_id>/deactivate/', deactivate_user),

    path('forgot-password/', forgot_password),
    path('resend-reset-code/', resend_reset_code),
    path('verify-reset-code/', verify_reset_code),
    path('supplier/forgot-password/', supplier_forgot_password),
    path('reset-password/', reset_password),

    path("smtp-test/", smtp_test),
]