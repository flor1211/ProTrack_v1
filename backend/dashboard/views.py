from django.db.models import Sum

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.response import Response

from users.permissions import (
    IsTenantAdmin
)

from planning.models import (
    PPMP,
    APP
)

from planning.models import PPMP, APP

from procurement.models import PurchaseRequest

from rfq.models import RFQ

from purchaseorders.models import PurchaseOrder

from suppliers.models import SupplierProfile

from auditlogs.models import AuditLog

#

from openpyxl import Workbook
from django.http import HttpResponse

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def dashboard_summary(request):

    tenant = request.user.tenant
    
    total_ppmps = PPMP.objects.filter(
        tenant = tenant
    ).count()

    total_apps = APP.objects.filter(
        tenant = tenant
    ).count()

    total_prs = PurchaseRequest.objects.filter(
        tenant = tenant
    ).count()

    total_rfqs = RFQ.objects.filter(
        tenant = tenant
    ).count()

    total_po = PurchaseOrder.objects.filter(
        tenant = tenant
    ).count()

    total_suppliers = SupplierProfile.objects.filter(
        tenant = tenant
    ).count()

    completed_procurements = PurchaseOrder.objects.filter(
        tenant = tenant,
        status = 'COMPLETED'
    ).count()

    total_procurement_value = (
        PurchaseOrder.objects.filter(
            tenant = tenant
        ).aggregate(
            total = Sum('amount')
        )['total']

        or 0
    )

    return Response({

        'success': True,
        'data': {
            'total_ppmps': total_ppmps,
            'total_apps': total_apps,
            'total_prs': total_prs,
            'total_rfqs': total_rfqs,
            'total_po': total_po,
            'total_suppliers': total_suppliers,
            'completed_procurements': completed_procurements,
            'total_procurement_value': total_procurement_value
        }

    })

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def procurement_status(request):

    tenant = request.user.tenant

    prs = PurchaseRequest.objects.filter(
        tenant = tenant
    )

    return Response({
        'success': True,
        'data': {
            'draft': prs.filter(status = 'DRAFT').count(),
            'submitted': prs.filter(status = 'SUBMITTED').count(),
            'under_review': prs.filter(status = 'UNDER_REVIEW').count(),
            'approved': prs.filter(status = 'APPROVED').count(),
            'rejected': prs.filter(status = 'REJECTED').count(),
            'bac_recommended': prs.filter(status = 'BAC_RECOMMENDED').count()
        }
    })

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def po_status(request):

    tenant = request.user.tenant

    pos = PurchaseOrder.objects.filter(
        tenant = tenant
    )

    return Response({
        'success': True,
        'data': {
            'draft': pos.filter(status = 'DRAFT').count(),
            'issued': pos.filter(status = 'ISSUED').count(),
            'accepted': pos.filter(status = 'ACCEPTED').count(),
            'delivered': pos.filter(status = 'DELIVERED').count(),
            'received': pos.filter(status = 'RECEIVED').count(),
            'completed': pos.filter(status = 'COMPLETED').count(),
            'cancelled': pos.filter(status = 'CANCELLED').count()
        }
    })

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def suppplier_stats(request):

    tenant = request.user.tenant

    suppliers = SupplierProfile.objects.filter(
        tenant = tenant
    )

    return Response({
        'success': True,
        'data': {
            'verified': suppliers.filter(verification_status = 'VERIFIED').count(),
            'pending': suppliers.filter(verification_status = 'PENDING').count(),
            'rejected': suppliers.filter(verification_status = 'REJECTED').count(),
        }
    })

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def procurement_value(request):

    tenant = request.user.tenant

    total = PurchaseOrder.objects.filter(
        tenant = tenant
    ).aggregate(
        total = Sum('amount')
    )['total'] or 0

    completed = PurchaseOrder.objects.filter(
        tenant = tenant,
        status = 'COMPLETED'
    ).aggregate(
        total = Sum('amount')
    )['total'] or 0

    return Response({
        'success': True,
        'data': {
            'total_procurement_value': total,
            'completed_procurement_value': completed
        }
    })

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def procurement_summary_report(request):

    tenant = request.user.tenant

    return Response({

        'success': True,
        'data': {
            'ppmps': PPMP.objects.filter(tenant = tenant).count(),
            'apps': APP.objects.filter(tenant = tenant).count(),
            'purchase_request': PurchaseRequest.objects.filter(tenant = tenant).count(),
            'rfqs': RFQ.objects.filter(tenant = tenant).count(),
            'purchase_orders': PurchaseOrder.objects.filter(tenant = tenant).count(),
            'completed_purchase_orders': PurchaseOrder.objects.filter(tenant = tenant, status = 'COMPLETED').count(),
            'total_procurement_value': PurchaseOrder.objects.filter(tenant = tenant).aggregate(
                total = Sum('amount')
            )['total'] or 0
        }
    })

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def supplier_report(request):

    suppliers = SupplierProfile.objects.filter(
        tenant = request.user.tenant
    )

    data = []

    for supplier in suppliers:

        data.append({
            'company_name': supplier.company_name,
            'verification_status': supplier.verification_status,
            'email': supplier.email,
            'uploaded_documents': supplier.uploaded_documents_count
        })

    return Response({
        'success': True,
        'count': len(data),
        'data': data
    })

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def purchase_order_report(request):
    
    purchase_orders = PurchaseOrder.objects.filter(
        tenant = request.user.tenant
    )

    data = []

    for po in purchase_orders:

        data.append({
            'po_number': po.po_number,
            'status': po.status,
            'amount': po.amount,
            'supplier': po.supplier.company_name,
            'issued_at': po.issued_at,
            'completed_at': po.completed_at
        })

    return Response({
        'success': True,
        'count': len(data),
        'data': data
    })

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def audit_report(request):

    logs = AuditLog.objects.filter(
        tenant = request.user.tenant
    )[:100]

    data = []

    for log in logs:

        data.append({
            'module': log.module,
            'action': log.action,
            'record_id': log.record_id,
            'description': log.description,
            'created_at': log.created_at
        })

    return Response({
        'success': True,
        'count': len(data),
        'data': data
    })

  
@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def export_purchase_orders_excel(request):

    workbook = Workbook()
    
    worksheet = workbook.active

    worksheet.title = 'Purchase Orders'

    headers = [
        'PO Number',
        'Supplier',
        'Amount',
        'Status',
        'Issued At',
        'Completed At'
    ]

    worksheet.append(headers)

    purchase_orders = PurchaseOrder.objects.filter(
        tenant = request.user.tenant
    )

    for po in purchase_orders:

        worksheet.append([
            po.po_number,
            po.supplier.company_name,
            float(po.amount),
            po.status,
            str(po.issued_at)
            if po.issued_at else '',

            str(po.completed_at)
            if po.completed_at else ''
        ])

    response = HttpResponse(
        content_type = 'application/vnd.openxmlformats-officedocument,speadsheetml.sheet'
    )

    response[
        'Content-Disposition'
    ] = (
        'attachment; '
        'filename=purchase_orders.xlsx'
    )

    workbook.save(response)

    return response

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def export_supplier_excel(request):

    workbook = Workbook()
    worksheet = workbook.active
    worksheet.title = "Suppliers"
    worksheet.append([
        'Company',
        'Email',
        'Verification Status'
    ])

    suppliers = SupplierProfile.objects.filter(
        tenant = request.user.tenant
    )

    for supplier in suppliers:

        worksheet.append([
            supplier.company_name,
            supplier.email,
            supplier.verification_status
        ])

    response = HttpResponse(
        content_type = 
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )

    response['Content-Disposition'] = (
        'attachment; ' 
        'filename=suppliers.xlsx'
    )

    workbook.save(response)

    return response

@api_view(['GET'])
@permission_classes([IsTenantAdmin])
def export_audit_logs_excel(request):

    workbook = Workbook()
    worksheet = workbook.active
    worksheet.title = 'Audit Logs'
    worksheet.append([
        'Module',
        'Action',
        'Description',
        'Created At'
    ])

    logs = AuditLog.objects.filter(
        tenant = request.user.tenant
    )

    for log in logs:

        worksheet.append([

            log.module,
            log.action,
            log.description,
            str(log.created_at)

        ])

    response = HttpResponse(
        content_type=
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )

    response['Content-Disposition'] = (
        'attachment; '
        'filename=audit_logs.xlsx'
    )

    workbook.save(response)

    return response