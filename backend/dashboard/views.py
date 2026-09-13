from django.db.models import Count, Sum
from django.db.models.functions import TruncMonth

from rest_framework.decorators import (
    api_view,
    permission_classes
)
from rest_framework.response import Response
from .permissions import (
    IsDepartmentHead,
    IsProcurementStaff,
    IsProcurementHead,
    IsBACMember,
    IsTenantAdmin
)

from planning.models import FiscalYear, DepartmentBudget, PPMP
from users.models import User
from departments.models import Department
from procurement.models import PurchaseRequest
from rfq.models import RFQ, Quotation
from purchaseorders.models import PurchaseOrder

from auditlogs.models import AuditLog

@api_view(["GET"])
@permission_classes([IsDepartmentHead])
def department_dashboard(request):

    tenant = request.user.tenant
    department = request.user.department

    if not department:
        return Response(
            {
                "success": False,
                "message": "You are not assigned to a department."
            },
            status=400
        )

    fiscal_year_param = request.query_params.get("fiscal_year")

    if fiscal_year_param:
        fiscal_year = (
            FiscalYear.objects
            .filter(
                tenant=tenant,
                year=fiscal_year_param
            )
            .first()
        )
    else:
        fiscal_year = (
            FiscalYear.objects
            .filter(
                tenant=tenant,
                is_active=True
            )
            .first()
        )
        
    if not fiscal_year:
        return Response(
            {
                "success": False,
                "message": "No active fiscal year found."
            },
            status=404
        )

    department_data = {
        "id": str(department.id),
        "name": department.name,
        "description": department.description,
        "is_active": department.is_active,
    }

    department_head = (
        User.objects
        .filter(
            tenant=tenant,
            department=department,
            role="DEPARTMENT_HEAD",
            is_active=True
        )
        .first()
    )

    department_head_data = None

    if department_head:
        department_head_data = {
            "id": str(department_head.id),
            "name": department_head.get_full_name(),
            "email": department_head.email,
        }

    users = User.objects.filter(
        tenant=tenant,
        department=department
    )

    total_users = users.count()
    active_users = users.filter(is_active=True).count()


    budget = (
        DepartmentBudget.objects
        .select_related("fiscal_year")
        .filter(
            tenant=tenant,
            department=department,
            fiscal_year=fiscal_year
        )
        .first()
    )

    if budget:
        allocated_budget = budget.allocated_budget or 0
        committed_budget = budget.committed_budget or 0
        utilized_budget = budget.utilized_budget or 0
        remaining_budget = budget.remaining_budget or 0

        # Percentage of budget committed
        if allocated_budget > 0:
            commitment_percentage = (
                committed_budget / allocated_budget
            ) * 100
        else:
            commitment_percentage = 0

        # Percentage of budget actually utilized
        if allocated_budget > 0:
            utilization_percentage = (
                utilized_budget / allocated_budget
            ) * 100
        else:
            utilization_percentage = 0

        budget_data = {
            "id": str(budget.id),
            "status": budget.status,
            "allocated": allocated_budget,
            "committed": committed_budget,
            "utilized": utilized_budget,
            "remaining": remaining_budget,
            "commitment_percentage": round(
                float(commitment_percentage), 2
            ),
            "utilization_percentage": round(
                float(utilization_percentage), 2
            ),
        }

    else:
        budget_data = {
            "id": None,
            "status": None,
            "allocated": 0,
            "committed": 0,
            "utilized": 0,
            "remaining": 0,
            "commitment_percentage": 0,
            "utilization_percentage": 0,
        }

    ppmps = PPMP.objects.filter(
        tenant=tenant,
        department=department,
        fiscal_year=fiscal_year.year
    )

    total_ppmps = ppmps.count()

    ppmp_statuses = (
        ppmps
        .values("status")
        .annotate(count=Count("id"))
        .order_by("status")
    )

    ppmp_status_data = {
        item["status"]: item["count"]
        for item in ppmp_statuses
    }

    pending_ppmps = ppmps.filter(
        status__in=[
            "SUBMITTED",
            "UNDER_REVIEW"
        ]
    ).count()

    approved_ppmps = ppmps.filter(
        status="APPROVED"
    ).count()

    rejected_ppmps = ppmps.filter(
        status="REJECTED"
    ).count()

    ppmp_budget_by_status = (
        ppmps
        .values("status")
        .annotate(
            total_budget=Sum("total_budget")
        )
        .order_by("status")
    )

    ppmp_budget_data = [
        {
            "status": item["status"],
            "total_budget": item["total_budget"] or 0
        }
        for item in ppmp_budget_by_status
    ]

    purchase_requests = PurchaseRequest.objects.filter(
        tenant=tenant,
        department=department,
        app__fiscal_year=fiscal_year.year
    )

    total_purchase_requests = purchase_requests.count()

    pr_statuses = (
        purchase_requests
        .values("status")
        .annotate(count=Count("id"))
        .order_by("status")
    )

    pr_status_data = {
        item["status"]: item["count"]
        for item in pr_statuses
    }

    pending_purchase_requests = purchase_requests.filter(
        status__in=[
            "SUBMITTED",
            "UNDER_REVIEW",
            "BAC_REVIEW",
            "BAC_RETURNED"
        ]
    ).count()

    approved_purchase_requests = purchase_requests.filter(
        status="APPROVED"
    ).count()

    rejected_purchase_requests = purchase_requests.filter(
        status="REJECTED"
    ).count()


    monthly_prs = (
        purchase_requests
        .annotate(month=TruncMonth("created_at"))
        .values("month")
        .annotate(count=Count("id"))
        .order_by("month")
    )

    monthly_pr_lookup = {
        item["month"].strftime("%Y-%m"): item["count"]
        for item in monthly_prs
    }

    monthly_pr_data = []

    for month in range(1, 13):
        month_key = f"{fiscal_year.year}-{month:02d}"

        monthly_pr_data.append(
            {
                "month": month_key,
                "count": monthly_pr_lookup.get(month_key, 0)
            }
        )

    recent_purchase_requests = (
        purchase_requests
        .select_related("created_by")
        .order_by("-created_at")[:5]
    )

    recent_pr_data = [
        {
            "id": str(pr.id),
            "pr_number": pr.pr_number,
            "purpose": pr.purpose,
            "status": pr.status,
            "total_amount": pr.total_amount,
            "created_at": pr.created_at,
            "created_by": (
                pr.created_by.get_full_name()
                if pr.created_by
                else None
            ),
        }
        for pr in recent_purchase_requests
    ]

    recent_ppmps = (
        ppmps
        .order_by("-created_at")[:5]
    )

    recent_ppmp_data = [
        {
            "id": str(ppmp.id),
            "fiscal_year": ppmp.fiscal_year,
            "status": ppmp.status,
            "total_budget": ppmp.total_budget,
            "created_at": ppmp.created_at,
        }
        for ppmp in recent_ppmps
    ]

    return Response(
        {
            "success": True,
            "data": {
                "department": {
                    **department_data,
                    "department_head": department_head_data,
                    "total_users": total_users,
                    "active_users": active_users,
                },
                "fiscal_year": {
                    "id": str(fiscal_year.id),
                    "year": fiscal_year.year,
                    "start_date": fiscal_year.start_date,
                    "end_date": fiscal_year.end_date,
                    "is_active": fiscal_year.is_active,
                    "is_closed": fiscal_year.is_closed,
                },
                "budget": budget_data,
                "ppmp": {
                    "total": total_ppmps,
                    "pending_review": pending_ppmps,
                    "approved": approved_ppmps,
                    "rejected": rejected_ppmps,
                    "by_status": ppmp_status_data,
                    "budget_by_status": ppmp_budget_data,
                },
                "purchase_requests": {
                    "total": total_purchase_requests,
                    "pending": pending_purchase_requests,
                    "approved": approved_purchase_requests,
                    "rejected": rejected_purchase_requests,
                    "by_status": pr_status_data,
                    "monthly_trend": monthly_pr_data,
                },
                "recent": {
                    "ppmps": recent_ppmp_data,
                    "purchase_requests": recent_pr_data,
                },
            }
        }
    )

@api_view(["GET"])
@permission_classes([IsProcurementStaff])
def procurement_staff_dashboard(request):

    tenant = request.user.tenant

    ppmp_qs = PPMP.objects.filter(tenant=tenant)
    
    ppmp_status = {
        "draft": ppmp_qs.filter(
            status="DRAFT"
        ).count(),

        "submitted": ppmp_qs.filter(
            status="SUBMITTED"
        ).count(),

        "under_review": ppmp_qs.filter(
            status="UNDER_REVIEW"
        ).count(),

        "approved": ppmp_qs.filter(
            status="APPROVED"
        ).count(),

        "rejected": ppmp_qs.filter(
            status="REJECTED"
        ).count(),
    }

    pr_qs = PurchaseRequest.objects.filter(
        tenant=tenant
    )

    purchase_request_status = {
        "submitted": pr_qs.filter(
            status="SUBMITTED"
        ).count(),

        "under_review": pr_qs.filter(
            status="UNDER_REVIEW"
        ).count(),

        "approved": pr_qs.filter(
            status="APPROVED"
        ).count(),

        "rejected": pr_qs.filter(
            status="REJECTED"
        ).count(),

        "bac_review": pr_qs.filter(
            status="BAC_REVIEW"
        ).count(),

        "bac_recommended": pr_qs.filter(
            status="BAC_RECOMMENDED"
        ).count(),

        "bac_returned": pr_qs.filter(
            status="BAC_RETURNED"
        ).count(),
    }

    rfq_qs = RFQ.objects.filter(
        tenant=tenant
    )

    rfq_status = {
        "draft": rfq_qs.filter(
            status="DRAFT"
        ).count(),

        "published": rfq_qs.filter(
            status="PUBLISHED"
        ).count(),

        "closed": rfq_qs.filter(
            status="CLOSED"
        ).count(),

        "recommended": rfq_qs.filter(
            status="RECOMMENDED"
        ).count(),

        "awarded": rfq_qs.filter(
            status="AWARDED"
        ).count(),

        "cancelled": rfq_qs.filter(
            status="CANCELLED"
        ).count(),
    }

    quotation_qs = Quotation.objects.filter(
        rfq__tenant = tenant
    )

    quotation_status = {
        "submitted": quotation_qs.filter(
            status="SUBMITTED"
        ).count(),

        "under_evaluation": quotation_qs.filter(
            status="UNDER_EVALUATION"
        ).count(),

        "recommended": quotation_qs.filter(
            status="RECOMMENDED"
        ).count(),

        "not_recommended": quotation_qs.filter(
            status="NOT_RECOMMENDED"
        ).count(),

        "awarded": quotation_qs.filter(
            status="AWARDED"
        ).count(),

        "cancelled": quotation_qs.filter(
            status="CANCELLED"
        ).count(),
    }

    po_qs = PurchaseOrder.objects.filter(
        tenant=tenant
    )

    po_status = {
        "draft": po_qs.filter(
            status="DRAFT"
        ).count(),

        "issued": po_qs.filter(
            status="ISSUED"
        ).count(),

        "accepted": po_qs.filter(
            status="ACCEPTED"
        ).count(),

        "delivery_in_progress": po_qs.filter(
            status="DELIVERY_IN_PROGRESS"
        ).count(),

        "delivered": po_qs.filter(
            status="DELIVERED"
        ).count(),

        "received": po_qs.filter(
            status="RECEIVED"
        ).count(),

        "completed": po_qs.filter(
            status="COMPLETED"
        ).count(),

        "rejected": po_qs.filter(
            status="REJECTED"
        ).count(),
    }

    ppmp_chart = [
        {
            "status": "Submitted",
            "count": ppmp_status["submitted"],
        },
        {
            "status": "Under Review",
            "count": ppmp_status["under_review"],
        },
        {
            "status": "Approved",
            "count": ppmp_status["approved"],
        },
        {
            "status": "Rejected",
            "count": ppmp_status["rejected"],
        },
    ]

    purchase_request_chart = [
        {
            "status": "Submitted",
            "count": purchase_request_status["submitted"],
        },
        {
            "status": "Under Review",
            "count": purchase_request_status["under_review"],
        },
        {
            "status": "Approved",
            "count": purchase_request_status["approved"],
        },
        {
            "status": "Rejected",
            "count": purchase_request_status["rejected"],
        },
        {
            "status": "BAC Review",
            "count": purchase_request_status["bac_review"],
        },
        {
            "status": "BAC Recommended",
            "count": purchase_request_status["bac_recommended"],
        },
        {
            "status": "BAC Returned",
            "count": purchase_request_status["bac_returned"],
        },
    ]

    rfq_chart = [
        {
            "status": "Draft",
            "count": rfq_status["draft"],
        },
        {
            "status": "Published",
            "count": rfq_status["published"],
        },
        {
            "status": "Closed",
            "count": rfq_status["closed"],
        },
        {
            "status": "Recommended",
            "count": rfq_status["recommended"],
        },
        {
            "status": "Awarded",
            "count": rfq_status["awarded"],
        },
        {
            "status": "Cancelled",
            "count": rfq_status["cancelled"],
        },
    ]

    quotation_chart = [
        {
            "status": "Submitted",
            "count": quotation_status["submitted"],
        },
        {
            "status": "Under Evaluation",
            "count": quotation_status["under_evaluation"],
        },
        {
            "status": "Recommended",
            "count": quotation_status["recommended"],
        },
        {
            "status": "Not Recommended",
            "count": quotation_status["not_recommended"],
        },
        {
            "status": "Awarded",
            "count": quotation_status["awarded"],
        },
        {
            "status": "Cancelled",
            "count": quotation_status["cancelled"],
        },
    ]

    purchase_order_chart = [
        {
            "status": "Draft",
            "count": po_status["draft"],
        },
        {
            "status": "Issued",
            "count": po_status["issued"],
        },
        {
            "status": "Accepted",
            "count": po_status["accepted"],
        },
        {
            "status": "Delivery In Progress",
            "count": po_status["delivery_in_progress"],
        },
        {
            "status": "Delivered",
            "count": po_status["delivered"],
        },
        {
            "status": "Received",
            "count": po_status["received"],
        },
        {
            "status": "Completed",
            "count": po_status["completed"],
        },
        {
            "status": "Rejected",
            "count": po_status["rejected"],
        },
    ]

    departments = Department.objects.filter(tenant=tenant)

    department_activity = []
    for department in departments:
        ppmp_count = PPMP.objects.filter(
            tenant=tenant,
            department=department
        ).count()
        pr_count = PurchaseRequest.objects.filter(
            tenant=tenant,
            department=department
        ).count()
        department_activity.append({
            "department": department.name,
            "ppmp_count": ppmp_count,
            "purchase_request_count": pr_count,
            "total": ppmp_count + pr_count,
        })

    recent_activity = AuditLog.objects.filter(
        tenant=tenant
    ).exclude(module = "NOTIFICATIONS"
    ).select_related("user"
    ).order_by("-created_at"
    )[:10]

    activity_data = []
    for activity in recent_activity:
        activity_data.append({
            "id": str(activity.id),
            "module": activity.module,
            "action": activity.action,
            "description": activity.description,
            "record_id": activity.record_id,
            "user": (
                activity.user.get_full_name()
                if activity.user else None
            ),
            "created_at": activity.created_at,
        })

    return Response({
        "success": True,
        "data": {
            "summary": {
                "ppmp_for_review": ppmp_status["submitted"],
                "purchase_requests_for_review": purchase_request_status["submitted"],
                "active_rfqs": rfq_status["published"],
                "pending_quotations": quotation_status["submitted"],
                "purchase_orders": po_qs.count(),
            },
            "ppmp": ppmp_status,
            "purchase_requests": purchase_request_status,
            "rfqs": rfq_status,
            "quotations": quotation_status,
            "purchase_orders": po_status,
            "recent_activity": activity_data,
            "charts": {
                "ppmp_status": ppmp_chart,
                "purchase_request_status": purchase_request_chart,
                "rfq_status": rfq_chart,
                "quotation_status": quotation_chart,
                "purchase_order_status": purchase_order_chart,
                "department_activity": department_activity,
            },
        }
    })

@api_view(["GET"])
@permission_classes([IsProcurementHead])
def procurement_head_dashboard(request):

    tenant = request.user.tenant

    ppmp_qs = PPMP.objects.filter(tenant=tenant)

    ppmp_status = {
        "draft": ppmp_qs.filter(
            status="DRAFT"
        ).count(),

        "submitted": ppmp_qs.filter(
            status="SUBMITTED"
        ).count(),

        "under_review": ppmp_qs.filter(
            status="UNDER_REVIEW"
        ).count(),

        "approved": ppmp_qs.filter(
            status="APPROVED"
        ).count(),

        "rejected": ppmp_qs.filter(
            status="REJECTED"
        ).count(),
    }

    pr_qs = PurchaseRequest.objects.filter(tenant=tenant)

    purchase_request_status = {
        "submitted": pr_qs.filter(
            status="SUBMITTED"
        ).count(),

        "under_review": pr_qs.filter(
            status="UNDER_REVIEW"
        ).count(),

        "approved": pr_qs.filter(
            status="APPROVED"
        ).count(),

        "rejected": pr_qs.filter(
            status="REJECTED"
        ).count(),

        "bac_review": pr_qs.filter(
            status="BAC_REVIEW"
        ).count(),

        "bac_recommended": pr_qs.filter(
            status="BAC_RECOMMENDED"
        ).count(),

        "bac_returned": pr_qs.filter(
            status="BAC_RETURNED"
        ).count(),
    }

    rfq_qs = RFQ.objects.filter(tenant=tenant)

    rfq_status = {
        "draft": rfq_qs.filter(
            status="DRAFT"
        ).count(),

        "published": rfq_qs.filter(
            status="PUBLISHED"
        ).count(),

        "closed": rfq_qs.filter(
            status="CLOSED"
        ).count(),

        "recommended": rfq_qs.filter(
            status="RECOMMENDED"
        ).count(),

        "awarded": rfq_qs.filter(
            status="AWARDED"
        ).count(),

        "cancelled": rfq_qs.filter(
            status="CANCELLED"
        ).count(),
    }

    quotation_qs = Quotation.objects.filter(
        rfq__tenant=tenant
    )

    quotation_status = {
        "submitted": quotation_qs.filter(
            status="SUBMITTED"
        ).count(),

        "under_evaluation": quotation_qs.filter(
            status="UNDER_EVALUATION"
        ).count(),

        "recommended": quotation_qs.filter(
            status="RECOMMENDED"
        ).count(),

        "not_recommended": quotation_qs.filter(
            status="NOT_RECOMMENDED"
        ).count(),

        "awarded": quotation_qs.filter(
            status="AWARDED"
        ).count(),

        "cancelled": quotation_qs.filter(
            status="CANCELLED"
        ).count(),
    }

    po_qs = PurchaseOrder.objects.filter(
        tenant=tenant
    )

    purchase_order_status = {
        "draft": po_qs.filter(
            status="DRAFT"
        ).count(),

        "issued": po_qs.filter(
            status="ISSUED"
        ).count(),

        "accepted": po_qs.filter(
            status="ACCEPTED"
        ).count(),

        "delivery_in_progress": po_qs.filter(
            status="DELIVERY_IN_PROGRESS"
        ).count(),

        "delivered": po_qs.filter(
            status="DELIVERED"
        ).count(),

        "received": po_qs.filter(
            status="RECEIVED"
        ).count(),

        "completed": po_qs.filter(
            status="COMPLETED"
        ).count(),

        "rejected": po_qs.filter(
            status="REJECTED"
        ).count(),
    }

    summary = {
        "ppmp_for_approval": ppmp_status["submitted"],

        "purchase_requests_for_approval":
            purchase_request_status["submitted"],

        "active_rfqs":
            rfq_status["published"],

        "pending_quotations":
            quotation_status["submitted"],

        "purchase_orders":
            po_qs.count(),
    }

    ppmp_chart = [
        {
            "status": "Submitted",
            "count": ppmp_status["submitted"],
        },
        {
            "status": "Under Review",
            "count": ppmp_status["under_review"],
        },
        {
            "status": "Approved",
            "count": ppmp_status["approved"],
        },
        {
            "status": "Rejected",
            "count": ppmp_status["rejected"],
        },
    ]

    purchase_request_chart = [
        {
            "status": "Submitted",
            "count": purchase_request_status["submitted"],
        },
        {
            "status": "Under Review",
            "count": purchase_request_status["under_review"],
        },
        {
            "status": "Approved",
            "count": purchase_request_status["approved"],
        },
        {
            "status": "Rejected",
            "count": purchase_request_status["rejected"],
        },
        {
            "status": "BAC Review",
            "count": purchase_request_status["bac_review"],
        },
        {
            "status": "BAC Recommended",
            "count": purchase_request_status["bac_recommended"],
        },
        {
            "status": "BAC Returned",
            "count": purchase_request_status["bac_returned"],
        },
    ]

    rfq_chart = [
        {
            "status": "Draft",
            "count": rfq_status["draft"],
        },
        {
            "status": "Published",
            "count": rfq_status["published"],
        },
        {
            "status": "Closed",
            "count": rfq_status["closed"],
        },
        {
            "status": "Recommended",
            "count": rfq_status["recommended"],
        },
        {
            "status": "Awarded",
            "count": rfq_status["awarded"],
        },
        {
            "status": "Cancelled",
            "count": rfq_status["cancelled"],
        },
    ]

    quotation_chart = [
        {
            "status": "Submitted",
            "count": quotation_status["submitted"],
        },
        {
            "status": "Under Evaluation",
            "count": quotation_status["under_evaluation"],
        },
        {
            "status": "Recommended",
            "count": quotation_status["recommended"],
        },
        {
            "status": "Not Recommended",
            "count": quotation_status["not_recommended"],
        },
        {
            "status": "Awarded",
            "count": quotation_status["awarded"],
        },
        {
            "status": "Cancelled",
            "count": quotation_status["cancelled"],
        },
    ]

    purchase_order_chart = [
        {
            "status": "Draft",
            "count": purchase_order_status["draft"],
        },
        {
            "status": "Issued",
            "count": purchase_order_status["issued"],
        },
        {
            "status": "Accepted",
            "count": purchase_order_status["accepted"],
        },
        {
            "status": "Delivery In Progress",
            "count": purchase_order_status[
                "delivery_in_progress"
            ],
        },
        {
            "status": "Delivered",
            "count": purchase_order_status["delivered"],
        },
        {
            "status": "Received",
            "count": purchase_order_status["received"],
        },
        {
            "status": "Completed",
            "count": purchase_order_status["completed"],
        },
        {
            "status": "Rejected",
            "count": purchase_order_status["rejected"],
        },
    ]

    recent_activity = AuditLog.objects.filter(
        tenant=tenant
    ).exclude(module = "NOTIFICATIONS"
    ).select_related(
        "user"
    ).order_by(
        "-created_at"
    )[:10]

    activity_data = []
    for activity in recent_activity:

        activity_data.append({
            "id": str(activity.id),
            "module": activity.module,
            "action": activity.action,
            "description": activity.description,
            "record_id": activity.record_id,
            "user": (
                activity.user.get_full_name()
                if activity.user else None
            ),
            "created_at": activity.created_at,
        })

    return Response({
        "success": True,
        "data": {
            "summary": summary,
            "ppmp": ppmp_status,
            "purchase_requests": purchase_request_status,
            "rfqs": rfq_status,
            "quotations": quotation_status,
            "purchase_orders": purchase_order_status,
            "recent_activity": activity_data,
            "charts": {
                "ppmp_status": ppmp_chart,
                "purchase_request_status": purchase_request_chart,
                "rfq_status": rfq_chart,
                "quotation_status": quotation_chart,
                "purchase_order_status": purchase_order_chart,
            },
        },
    })

@api_view(["GET"])
@permission_classes([IsBACMember])
def bac_dashboard(request):

    tenant = request.user.tenant

    pr_qs = PurchaseRequest.objects.filter(tenant=tenant)

    purchase_request_status = {
        "bac_review": pr_qs.filter(
            status="BAC_REVIEW"
        ).count(),

        "bac_recommended": pr_qs.filter(
            status="BAC_RECOMMENDED"
        ).count(),

        "bac_returned": pr_qs.filter(
            status="BAC_RETURNED"
        ).count(),

        "rejected": pr_qs.filter(
            status="REJECTED"
        ).count(),
    }

    quotation_qs = Quotation.objects.filter(
        rfq__tenant=tenant
    )

    quotation_status = {
        "submitted": quotation_qs.filter(
            status="SUBMITTED"
        ).count(),

        "under_evaluation": quotation_qs.filter(
            status="UNDER_EVALUATION"
        ).count(),

        "recommended": quotation_qs.filter(
            status="RECOMMENDED"
        ).count(),

        "not_recommended": quotation_qs.filter(
            status="NOT_RECOMMENDED"
        ).count(),

        "awarded": quotation_qs.filter(
            status="AWARDED"
        ).count(),

        "cancelled": quotation_qs.filter(
            status="CANCELLED"
        ).count(),
    }

    summary = {
        "pending_pr_reviews": purchase_request_status[
            "bac_review"
        ],

        "recommended_prs": purchase_request_status[
            "bac_recommended"
        ],

        "returned_prs": purchase_request_status[
            "bac_returned"
        ],

        "pending_quotation_evaluations": (
            quotation_status["submitted"]
            + quotation_status["under_evaluation"]
        ),

        "completed_quotation_evaluations": (
            quotation_status["recommended"]
            + quotation_status["not_recommended"]
        ),
    }

    purchase_request_chart = [
        {
            "status": "BAC Review",
            "count": purchase_request_status[
                "bac_review"
            ],
        },
        {
            "status": "BAC Recommended",
            "count": purchase_request_status[
                "bac_recommended"
            ],
        },
        {
            "status": "BAC Returned",
            "count": purchase_request_status[
                "bac_returned"
            ],
        },
        {
            "status": "Rejected",
            "count": purchase_request_status[
                "rejected"
            ],
        },
    ]

    quotation_chart = [
        {
            "status": "Submitted",
            "count": quotation_status[
                "submitted"
            ],
        },
        {
            "status": "Under Evaluation",
            "count": quotation_status[
                "under_evaluation"
            ],
        },
        {
            "status": "Recommended",
            "count": quotation_status[
                "recommended"
            ],
        },
        {
            "status": "Not Recommended",
            "count": quotation_status[
                "not_recommended"
            ],
        },
        {
            "status": "Awarded",
            "count": quotation_status[
                "awarded"
            ],
        },
        {
            "status": "Cancelled",
            "count": quotation_status[
                "cancelled"
            ],
        },
    ]

    evaluation_queue = (quotation_qs
        .filter(
            status__in=[
                "SUBMITTED",
                "UNDER_EVALUATION",
            ]
        )
        .select_related(
            "rfq",
            "rfq__purchase_request",
            "supplier",
        )
        .order_by("-submitted_at")[:10]
    )

    evaluation_data = []
    for quotation in evaluation_queue:
        supplier_name = None

        if quotation.supplier:
            supplier_name = (quotation.supplier.company_name)

        evaluation_data.append({
            "id": str(quotation.id),
            "quotation_number": quotation.quotation_number,
            "rfq_number":
                quotation.rfq.rfq_number
                if quotation.rfq else None,
            "supplier": supplier_name,
            "total_amount": quotation.total_amount,
            "status": quotation.status,
            "submitted_at": quotation.submitted_at,

        })

    recent_activity = (AuditLog.objects
        .filter(
            tenant=tenant,
            module__in=[
                "BAC",
                "QUOTATION",
            ],
        )
        .select_related("user")
        .order_by("-created_at")[:10]
    )

    activity_data = []
    for activity in recent_activity:

        activity_data.append({
            "id": str(activity.id),
            "module": activity.module,
            "action": activity.action,
            "description": activity.description,
            "record_id": activity.record_id,
            "user": (
                activity.user.get_full_name()
                if activity.user else None
            ),
            "created_at": activity.created_at,
        })

    return Response({
        "success": True,
        "data": {
            "summary": summary,
            "purchase_requests": purchase_request_status,
            "quotations": quotation_status,
            "evaluation_queue": evaluation_data,
            "recent_activity": activity_data,
            "charts": {
                "purchase_request_status": purchase_request_chart,
                "quotation_status": quotation_chart,
            },
        },
    })

@api_view(["GET"])
@permission_classes([IsTenantAdmin])
def tenant_admin_dashboard(request):

    tenant = request.user.tenant

    fiscal_year_param = request.query_params.get("fiscal_year")

    if fiscal_year_param:
        fiscal_year = (
            FiscalYear.objects
            .filter(
                tenant=tenant,
                year=fiscal_year_param
            )
            .first()
        )

    else:
        fiscal_year = (
            FiscalYear.objects
            .filter(
                tenant=tenant,
                is_active=True
            )
            .first()
        )

    if not fiscal_year:
        return Response(
            {
                "success": False,
                "message": "No fiscal year found."
            },
            status=404
        )


    users = User.objects.filter(tenant=tenant)
    total_users = users.count()
    active_users = users.filter(
        is_active=True
    ).count()
    inactive_users = users.filter(
        is_active=False
    ).count()

    role_distribution = []
    role_counts = (
        users
        .values("role")
        .annotate(
            count=Count("id")
        )
        .order_by("-count")
    )

    for item in role_counts:
        role = item["role"]
        role_distribution.append({
            "role": role,
            "count": item["count"]
        })


    departments = Department.objects.filter(tenant=tenant)
    total_departments = departments.count()
    active_departments = departments.filter(
        is_active=True
    ).count()
    inactive_departments = departments.filter(
        is_active=False
    ).count()
    total_fiscal_years = FiscalYear.objects.filter(
        tenant=tenant
    ).count()

    fiscal_year_data = {
        "id": str(fiscal_year.id),
        "year": fiscal_year.year,
        "is_active": fiscal_year.is_active,
        "is_closed": fiscal_year.is_closed,
    }

    budget_qs = (
        DepartmentBudget.objects
        .filter(
            tenant=tenant,
            fiscal_year=fiscal_year
        )
        .select_related(
            "department",
            "fiscal_year"
        )
        .order_by("department__name")
    )

    total_allocated = (budget_qs.aggregate(
            total=Sum("allocated_budget")
        )["total"] or 0
    )

    total_committed = (budget_qs.aggregate(
            total=Sum("committed_budget")
        )["total"] or 0
    )

    total_utilized = (budget_qs.aggregate(
            total=Sum("utilized_budget")
        )["total"] or 0
    )

    total_remaining = (total_allocated - total_committed - total_utilized)

    department_budget_chart = []
    for budget in budget_qs:
        department_budget_chart.append({
            "department": budget.department.name,
            "allocated": budget.allocated_budget or 0,
            "committed": budget.committed_budget or 0,
            "utilized": budget.utilized_budget or 0,
            "remaining": budget.remaining_budget or 0,
        })

    department_data = []
    for department in departments:
        department_users = users.filter(department=department)
        department_budget = budget_qs.filter(department=department).first()
        department_data.append({
            "id": str(department.id),
            "name": department.name,
            "description": department.description,
            "is_active": department.is_active,
            "users": department_users.count(),
            "active_users": department_users.filter(
                is_active=True
            ).count(),
            "budget": {
                "allocated": (
                    department_budget.allocated_budget
                    if department_budget else 0
                ),
                "committed": (
                    department_budget.committed_budget
                    if department_budget else 0
                ),
                "utilized": (
                    department_budget.utilized_budget
                    if department_budget else 0
                ),
                "remaining": (
                    department_budget.remaining_budget
                    if department_budget else 0
                ),
            }
        })

    recent_activity = (AuditLog.objects
        .filter(tenant=tenant)
        .exclude(module="NOTIFICATIONS")
        .select_related("user")
        .order_by(
            "-created_at"
        )[:10]
    )

    activity_data = []
    for activity in recent_activity:
        activity_data.append({
            "id": str(activity.id),
            "module": activity.module,
            "action": activity.action,
            "description": activity.description,
            "record_id": activity.record_id,
            "user": (
                activity.user.get_full_name()
                if activity.user else None
            ),
            "created_at": activity.created_at,
        })

    summary = {
        "total_users": total_users,
        "active_users": active_users,
        "inactive_users": inactive_users,
        "total_departments": total_departments,
        "active_departments": active_departments,
        "inactive_departments": inactive_departments,
        "total_fiscal_years": total_fiscal_years,
        "total_allocated_budget": total_allocated,
        "total_committed_budget": total_committed,
        "total_utilized_budget": total_utilized,
        "total_remaining_budget": total_remaining,
    }

    return Response({
        "success": True,
        "data": {
            "summary": summary,
            "fiscal_year": fiscal_year_data,
            "users": {
                "total": total_users,
                "active": active_users,
                "inactive": inactive_users,
                "role_distribution": role_distribution,
            },
            "departments": {
                "total": total_departments,
                "active": active_departments,
                "inactive": inactive_departments,
                "data": department_data,
            },
            "budgets": {
                "allocated": total_allocated,
                "committed": total_committed,
                "utilized": total_utilized,
                "remaining": total_remaining,
            },
            "recent_activity": activity_data,
            "charts": {
                "user_role_distribution":  role_distribution,
                "department_budget": department_budget_chart,
            },
        }
    })
