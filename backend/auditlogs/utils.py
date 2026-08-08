from .models import AuditLog

def create_audit_log(
    
    tenant,
    user = None,
    module = '',
    action = '',
    record_id = '',
    description = None

):
    AuditLog.objects.create(
        tenant = tenant,
        user = user,
        module = module,
        action = action,
        record_id = str(record_id),
        description = description
    )

from django.db.models import Q, CharField
from django.db.models.functions import Cast

from planning.models import PPMP, APP
from procurement.models import PurchaseRequest
from rfq.models import RFQ, Quotation
from purchaseorders.models import PurchaseOrder
from compliance.models import ItemCategorization


def get_audit_logs_for_user(user, logs):

    # =========================================================
    # TENANT ADMIN
    # =========================================================

    if user.role == 'TENANT_ADMIN':
        return logs


    # =========================================================
    # PROCUREMENT / BAC ROLES
    # =========================================================

    if user.role in [
        'PROCUREMENT_HEAD',
        'PROCUREMENT_STAFF',
        'BAC_MEMBER',
    ]:
        return logs


    # =========================================================
    # DEPARTMENT HEAD
    # =========================================================

    if user.role == 'DEPARTMENT_HEAD':

        # Safety check
        if not user.department:
            return logs.filter(
                user=user
            )

        department = user.department


        # =====================================================
        # PPMP IDs
        # =====================================================

        ppmp_ids = PPMP.objects.filter(
            department=department
        ).annotate(
            id_str=Cast('id', CharField())
        ).values_list(
            'id_str',
            flat=True
        )

        # =====================================================
        # APP IDs
        #
        # APP → PPMP → Department
        # =====================================================

        app_ids = APP.objects.filter(
            ppmps__department=department
        ).annotate(
            id_str=Cast('id', CharField())
        ).values_list(
            'id_str',
            flat=True
        )


        # =====================================================
        # PURCHASE REQUEST IDs
        # =====================================================

        pr_ids = PurchaseRequest.objects.filter(
            department=department
        ).annotate(
            id_str=Cast('id', CharField())
        ).values_list(
            'id_str',
            flat=True
        )


        # =====================================================
        # RFQ IDs
        #
        # RFQ → Purchase Request → Department
        # =====================================================

        rfq_ids = RFQ.objects.filter(
            purchase_request__department=department
        ).annotate(
            id_str=Cast('id', CharField())
        ).values_list(
            'id_str',
            flat=True
        )

        # =====================================================
        # QUOTATION IDs
        #
        # Quotation → RFQ → Purchase Request → Department
        # =====================================================

        quotation_ids = Quotation.objects.filter(
            rfq__purchase_request__department=department
        ).annotate(
            id_str=Cast('id', CharField())
        ).values_list(
            'id_str',
            flat=True
        )


        # =====================================================
        # PURCHASE ORDER IDs
        #
        # PO → RFQ → Purchase Request → Department
        # =====================================================

        po_ids = PurchaseOrder.objects.filter(
            rfq__purchase_request__department=department
        ).annotate(
            id_str=Cast('id', CharField())
        ).values_list(
            'id_str',
            flat=True
        )


        # =====================================================
        # COMPLIANCE CATEGORIZATION IDs
        #
        # ItemCategorization
        #     ↓
        # PPMPItem
        #     ↓
        # PPMP
        #     ↓
        # Department
        # =====================================================

        categorization_ids = ItemCategorization.objects.filter(
            ppmp_item__ppmp__department=department
        ).annotate(
            id_str=Cast('id', CharField())
        ).values_list(
            'id_str',
            flat=True
        )


        # =====================================================
        # BUILD VISIBILITY QUERY
        # =====================================================

        department_logs = Q(
            user=user
        )


        # -----------------------------------------------------
        # PPMP
        # -----------------------------------------------------

        department_logs |= Q(
            module__iexact='PPMP',
            record_id__in=ppmp_ids
        )


        # -----------------------------------------------------
        # APP
        # -----------------------------------------------------

        department_logs |= Q(
            module__iexact='APP',
            record_id__in=app_ids
        )


        # -----------------------------------------------------
        # PURCHASE REQUEST
        # -----------------------------------------------------

        department_logs |= Q(
            module__in=[
                'PR',
                'PURCHASE_REQUEST'
            ],
            record_id__in=pr_ids
        )


        # -----------------------------------------------------
        # BAC
        # -----------------------------------------------------

        department_logs |= Q(
            module='BAC',
            record_id__in=pr_ids
        )


        # -----------------------------------------------------
        # RFQ
        # -----------------------------------------------------

        department_logs |= Q(
            module='RFQ',
            record_id__in=rfq_ids
        )


        # -----------------------------------------------------
        # QUOTATION
        # -----------------------------------------------------

        department_logs |= Q(
            module='QUOTATION',
            record_id__in=quotation_ids
        )


        # -----------------------------------------------------
        # PURCHASE ORDER
        # -----------------------------------------------------

        department_logs |= Q(
            module='PURCHASE_ORDER',
            record_id__in=po_ids
        )


        # -----------------------------------------------------
        # COMPLIANCE
        #
        # ITEM_CATEGORIZED
        # ITEM_REANALYZED
        # -----------------------------------------------------

        department_logs |= Q(
            module='COMPLIANCE',
            action__in=[
                'ITEM_CATEGORIZED',
                'ITEM_REANALYZED',
            ],
            record_id__in=categorization_ids
        )


        # -----------------------------------------------------
        # COMPLIANCE
        #
        # BAC_DECISION_SUPPORT_VIEWED
        # -----------------------------------------------------

        department_logs |= Q(
            module='COMPLIANCE',
            action='BAC_DECISION_SUPPORT_VIEWED',
            record_id__in=pr_ids
        )


        return logs.filter(
            department_logs
        )


    # =========================================================
    # FALLBACK
    # =========================================================

    return logs.none()