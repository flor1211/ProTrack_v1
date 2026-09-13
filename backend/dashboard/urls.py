from django.urls import path

from .views import (
    # dashboard_summary,
    # procurement_status,
    # po_status,
    # suppplier_stats,
    # procurement_value,
    # procurement_summary_report,
    # supplier_report,
    # purchase_order_report,
    # audit_report,

    # export_purchase_orders_excel,
    # export_supplier_excel,
    # export_audit_logs_excel

    department_dashboard,
    procurement_staff_dashboard,
    procurement_head_dashboard,
    bac_dashboard,
    tenant_admin_dashboard
)

urlpatterns = [
    # path('summary/', dashboard_summary),
    # path('procurement-status/', procurement_status),
    # path('po-status/', po_status),
    # path('supplier-stats/', suppplier_stats),
    # path('procurement-value/', procurement_value),
    # path('reports/procurement-summary/', procurement_summary_report),
    # path('reports/suppliers/', supplier_report),
    # path('reports/purchase-orders/', purchase_order_report),
    # path('reports/audit-trail/', audit_report),

    # path('export/purchase-orders/', export_purchase_orders_excel),
    # path('export/suppliers/', export_supplier_excel),
    # path('export/audit-logs/', export_audit_logs_excel)
    path('department/', department_dashboard),
    path('staff/', procurement_staff_dashboard),
    path('head/', procurement_head_dashboard),
    path('bac/', bac_dashboard),
    path('tenant/', tenant_admin_dashboard),

]