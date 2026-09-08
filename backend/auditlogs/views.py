from django.db.models import Q
from django.utils.dateparse import parse_date

from django.utils import timezone

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.response import Response

from .models import AuditLog
from .permissions import IsAuditLogViewer
from .utils import get_audit_logs_for_user

@api_view(['GET'])
@permission_classes([IsAuditLogViewer])
def audit_log_list(request):

    if request.user.role == "SUPER_ADMIN":

        logs = AuditLog.objects.all().select_related(
            "user",
            "tenant"
        )

    else:

        ## Base Queryset
        logs = (
            AuditLog.objects
            .filter(tenant=request.user.tenant)
            .select_related("user", "tenant")
            .order_by("-created_at")
        )

        ## Role Based Visibility
        logs = get_audit_logs_for_user(
            request.user,
            logs
        )

    ## Search
    search = request.query_params.get('search', '').strip()

    if search:
        logs = logs.filter(
            Q(action__icontains = search)
            | Q(description__icontains = search)
            | Q(record_id__icontains = search)
            | Q(user__first_name__icontains = search)
            | Q(user__last_name__icontains = search)
            | Q(tenant__organization_name__icontains=search)
        )

    tenant_id = request.query_params.get("tenant", "").strip()
    if (
        tenant_id
        and request.user.role == "SUPER_ADMIN"
    ):
        logs = logs.filter(
            tenant_id=tenant_id
        )


    ## Module Filter
    module = request.query_params.get('module', '').strip()
    if module:
        logs = logs.filter(
            module__iexact = module
        )

    ## Action Filter
    action = request.query_params.get('action', '').strip()
    if action:
        logs = logs.filter(
            action__iexact = action
        )

    ## Role Filter
    role = request.query_params.get('role', '').strip()
    if role:
        logs = logs.filter(
            user__role = role
        )

    ## Date Filter
    date_from = request.query_params.get('date_from', '').strip()
    date_to = request.query_params.get('date_to', '').strip()

    if date_from:
        parse_date_from = parse_date(date_from)
        if parse_date_from:
            logs = logs.filter(
                created_at__date__gte = parse_date_from
            )

    if date_to:
        parse_date_to = parse_date(date_to)
        if parse_date_to:
            logs = logs.filter(
                created_at__date__lte = parse_date_to
            )

    ## Ordering
    logs = logs.order_by("-created_at")

    ## Count Before Pagination
    total_count = logs.count()

    ## Pagination
    try:
        page = int(request.query_params.get('page', 1))
    except (TypeError, ValueError):
        page = 1

    try:
        page_size = int(request.query_params.get('page_size', 20))
    except (TypeError, ValueError):
        page_size = 20

    # Prevent invalid values
    if page < 1:
        page = 1

    if page_size < 1:
        page_size = 20

    # Prevent excessively large requests
    if page_size > 100:
        page_size = 100

    start = (page - 1) * page_size
    end = start + page_size

    paginated_logs = logs[start:end]

    data = []

    for log in paginated_logs:

        data.append({
            'id': str(log.id),
            'tenant': (
                log.tenant.organization_name
                if log.tenant else None
            ),
            'module': log.module,
            'action': log.action,
            'record_id': log.record_id,
            'description': log.description,
            'user': (
                f"{log.user.first_name} "
                f"{log.user.last_name}"
                if log.user else None
            ),
            'role': (
                log.user.role
                if log.user else None
            ),
            'created_at': log.created_at.isoformat()
        })

    total_pages = (
        (total_count + page_size - 1) // page_size
        if total_count
        else 0
    )

    return Response({
        'success': True,
        'count': total_count,
        'page': page,
        'page_size': page_size,
        'total_pages': total_pages,
        'data': data
    })


@api_view(['GET'])
@permission_classes([IsAuditLogViewer])
def audit_log_summary(request):

    if request.user.role == "SUPER_ADMIN":

        logs = AuditLog.objects.all()

    else:
        logs = AuditLog.objects.filter(
            tenant = request.user.tenant
        )

        logs = get_audit_logs_for_user(request.user, logs)

    total_activities = logs.count()

    today = timezone.localdate()
    today_activities = logs.filter(
        created_at__date = today
    ).count()

    ai_activities = logs.filter(
        module = 'COMPLIANCE'
    ).count()

    procurement_modules = [
        'PPMP',
        'APP',
        'PR',
        'PURCHASE_REQUEST',
        'BAC',
        'BAC Evaluation',
        'BAC EVALUATION',
        'RFQ',
        'QUOTATION',
        'PURCHASE_ORDER'
    ]

    procurement_actions = logs.filter(
        module__in = procurement_modules
    ).count()


    return Response({
        "success": True,
        "data": {
            'total_activities': total_activities,
            'today_activities': today_activities,
            'ai_activities': ai_activities,
            'procurement_actions': procurement_actions
        }
    })


@api_view(['GET'])
@permission_classes([IsAuditLogViewer])
def audit_log_filters(request):

    if request.user.role == "SUPER_ADMIN":

        logs = AuditLog.objects.all()

    else:

        logs = AuditLog.objects.filter(
            tenant = request.user.tenant
        )

        logs = get_audit_logs_for_user(request.user, logs)

    modules = (
        logs
        .exclude(module__isnull = True)
        .exclude(module = '')
        .values_list('module', flat=True)
        .distinct()
        .order_by('module')
    )

    actions = (
        logs
        .exclude(action__isnull = True)
        .exclude(action = '')
        .values_list('action', flat=True)
        .distinct()
        .order_by('action')
    )

    roles = (
        logs
        .filter(user__isnull = False)
        .values_list('user__role', flat=True)
        .distinct()
        .order_by('user__role')
    )

    tenants = []
    if request.user.role == "SUPER_ADMIN":
        from tenants.models import Tenant
        tenants = list(
            Tenant.objects
            .values(
                "id",
                "organization_name"
            )
            .order_by("organization_name")
        )

    return Response({
        'success': True,
        'data': {
            'tenants': tenants,
            'modules': list(modules),
            'actions': list(actions),
            'roles': list(roles),
        }
    })