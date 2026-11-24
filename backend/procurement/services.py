from datetime import datetime
from collections import defaultdict

from django.db import transaction, connection
from django.db.models import Sum
from django.utils import timezone

from .models import (
    PurchaseRequest,
    PurchaseRequestItem,
    ProcurementActivity
)

from planning.models import (
    APP,
    PPMPItem,
)

from users.models import User
from notifications.services import notify_user
from auditlogs.utils import create_audit_log

from .serializers import CreatePRItemSerializer

ACTIVE_PR_STATUSES = [
    "SUBMITTED",
    "UNDER_REVIEW",
    "APPROVED",
]

# Generate PR Number (PR-YYYY-00001)
# def generate_pr_number():

#     year = datetime.now().year

#     count = (
#         PurchaseRequest.objects.count() + 1
#     )

#     return (
#         f"PR-{year}-"
#         f"{str(count).zfill(5)}"
#     )


def generate_pr_number():

    year = timezone.localdate().year
    prefix = f"PR-{year}-"

    with connection.cursor() as cursor:
        # Serialize PR number generation across transactions.
        # The lock is automatically released when the transaction ends.
        cursor.execute(
            "SELECT pg_advisory_xact_lock(%s)",
            [2026112401]
        )

    existing_numbers = (
        PurchaseRequest.objects
        .filter(pr_number__startswith=prefix)
        .values_list("pr_number", flat=True)
    )

    highest_number = 0

    for number in existing_numbers:
        try:
            sequence = int(number.rsplit("-", 1)[1])
            highest_number = max(highest_number, sequence)
        except (ValueError, IndexError):
            continue

    next_number = highest_number + 1

    return f"{prefix}{next_number:05d}"

@transaction.atomic
def create_pr(user, app_id, purpose):

    purpose = str(purpose or "").strip()

    if not purpose:
        raise ValueError("Purchase Request purpose is required")

    try:

        app = APP.objects.get(
            id=app_id,
            tenant=user.tenant,
            status='APPROVED'
        )

    except APP.DoesNotExist:
        raise ValueError("Approved APP not found")

    pr = PurchaseRequest.objects.create(
        tenant=user.tenant,
        department=user.department,
        app=app,
        created_by=user,
        pr_number=generate_pr_number(),
        purpose=purpose,
        status="DRAFT",
    )

    create_audit_log(
        tenant=user.tenant,
        user=user,
        module='PURCHASE_REQUEST',
        action='CREATED',
        record_id=pr.id,
        description=f'Purchase Request {pr.pr_number} created'
    )

    return pr

def add_pr_item(pr, data):

    serializer = CreatePRItemSerializer(
        data=data,
        context={
            "purchase_request": pr
        }
    )

    serializer.is_valid(raise_exception=True)

    item = serializer.save(purchase_request=pr)

    pr.total_amount = sum(
        i.quantity * i.unit_cost
        for i in pr.items.all()
    )

    pr.save(update_fields=["total_amount"])

    return item

def validate_pr_items(pr):

    validate_pr_single_ppmp(pr)

    for item in (
        pr.items
        .select_related(
            "ppmp_item",
            "ppmp_item__ppmp",
            "ppmp_item__product",
        )
    ):

        ppmp_item = item.ppmp_item

        if not ppmp_item:

            raise ValueError(
                f'Item "{item.item_name}" '
                f'is not linked to a PPMP Item.'
            )

        # Tenant
        if (
            ppmp_item.ppmp.tenant_id
            != pr.tenant_id
        ):

            raise ValueError(
                f'Item "{item.item_name}" '
                f'does not belong to this tenant.'
            )

        # Department
        if (
            ppmp_item.ppmp.department_id
            != pr.department_id
        ):

            raise ValueError(
                f'Item "{item.item_name}" '
                f'does not belong to this department.'
            )

        # APP
        if not pr.app.ppmps.filter(
            id=ppmp_item.ppmp_id
        ).exists():

            raise ValueError(
                f'Item "{item.item_name}" '
                f'is not part of the selected APP.'
            )

        # PPMP Item must be READY
        if ppmp_item.status != "READY":

            raise ValueError(
                f'PPMP Item "{item.item_name}" '
                f'is not ready for Purchase Request.'
            )

        # Product must exist
        if not ppmp_item.product:

            raise ValueError(
                f'PPMP Item "{item.item_name}" '
                f'does not have a Product.'
            )

        # Product must be approved
        if ppmp_item.product.status != "APPROVED":

            raise ValueError(
                f'Product "{ppmp_item.product.name}" '
                f'is not approved.'
            )

        # Quantity
        if item.quantity <= 0:

            raise ValueError(
                f'Quantity for "{item.item_name}" '
                f'must be greater than zero.'
            )

        if item.quantity > ppmp_item.quantity:

            raise ValueError(
                f'Quantity for "{item.item_name}" '
                f'cannot exceed the PPMP quantity '
                f'of {ppmp_item.quantity}.'
            )

def validate_pr_quantities(pr):

    requested_by_ppmp_item = defaultdict(int)

    for item in pr.items.all():

        if not item.ppmp_item:

            raise ValueError(
                f'Item "{item.item_name}" '
                f'is not linked to a PPMP Item.'
            )

        if item.quantity <= 0:

            raise ValueError(
                f'Quantity for "{item.item_name}" '
                f'must be greater than zero.'
            )

        requested_by_ppmp_item[
            item.ppmp_item_id
        ] += item.quantity

    for (
        ppmp_item_id,
        requested_quantity
    ) in requested_by_ppmp_item.items():

        ppmp_item = (
            PPMPItem.objects
            .select_related(
                "product"
            )
            .get(
                id=ppmp_item_id
            )
        )

        reserved = (
            PurchaseRequestItem.objects
            .filter(
                ppmp_item=ppmp_item,
                purchase_request__status__in=(
                    ACTIVE_PR_STATUSES
                )
            )
            .exclude(
                purchase_request=pr
            )
            .aggregate(
                total=Sum("quantity")
            )["total"]
            or 0
        )

        available = (
            ppmp_item.quantity - reserved
        )

        if requested_quantity > available:

            product_name = (
                ppmp_item.product.name
                if ppmp_item.product
                else "Unknown Product"
            )

            raise ValueError(
                f'Only {available} '
                f'{ppmp_item.unit} remaining for '
                f'"{product_name}". '
                f'Requested: {requested_quantity}.'
            )

def validate_pr_budget(pr):

    committed = (
        PurchaseRequest.objects
        .filter(
            app=pr.app,
            status__in=ACTIVE_PR_STATUSES
        )
        .exclude(
            id=pr.id
        )
        .aggregate(
            total=Sum("total_amount")
        )["total"]
        or 0
    )

    available_budget = (
        pr.app.total_budget - committed
    )

    if pr.total_amount > available_budget:

        raise ValueError(
            f"Purchase Request total of "
            f"{pr.total_amount} exceeds the "
            f"remaining APP budget of "
            f"{available_budget}."
        )

def validate_pr_single_ppmp(pr):
    ppmp_ids = set(
        pr.items
        .filter(ppmp_item__isnull=False)
        .values_list("ppmp_item__ppmp_id", flat=True)
    )

    if len(ppmp_ids) > 1:
        raise ValueError(
            "A Purchase Request cannot contain items from multiple PPMPs."
        )

    return next(iter(ppmp_ids), None)

def submit_pr(pr, user):

    if pr.status != "DRAFT":
        raise ValueError("Only draft PR can be submitted.")

    if pr.items.count() == 0:
        raise ValueError("Purchase Request must contain at least one item.")

    if pr.total_amount <= 0:
        raise ValueError("PR total amount must be greater than zero.")

    # Final validation before submission
    validate_pr_items(pr)

    validate_pr_quantities(pr)

    validate_pr_budget(pr)


    pr.status = "SUBMITTED"
    pr.submitted_at = timezone.now()
    pr.save(
        update_fields=[
            "status",
            "submitted_at",
        ]
    )

    create_audit_log(
        tenant=user.tenant,
        user=user,
        module="PR",    
        action="SUBMITTED_PR",
        record_id=pr.id,
        description=f"Submitted {pr.pr_number}"
    )

    procurement_staff = User.objects.filter(
        tenant = user.tenant,
        role = "PROCUREMENT_STAFF",
        is_active = True,
    )

    # for staff in procurement_staff:
    #     notify_user(
    #         user=staff,
    #         title="New Purchase Request",
    #         message=f"Purchase Request {pr.pr_number} has been submitted for review.",
    #         notification_type="PR_SUBMITTED",
    #         reference_id=pr.id,
    #     )

    return pr


# Create PR (new)
@transaction.atomic
def create_and_submit_pr(user, app_id, purpose, items):

    if not isinstance(items, list) or not items:
        raise ValueError(
            "Purchase Request must contain at least one item."
        )

    pr = create_pr(
        user=user,
        app_id=app_id,
        purpose=purpose
    )       

    for item in items:
        add_pr_item(
            pr=pr,
            data=item,
        )

    validate_pr_quantities(pr)

    validate_pr_items(pr)

    validate_pr_budget(pr)

    submit_pr(
        pr=pr,
        user=user
    )

    return pr



def create_procurement_activity(pr, user=None):
    """Create the procurement-stage record after PR approval."""

    activity, created = ProcurementActivity.objects.get_or_create(
        purchase_request=pr,
        defaults={
            "tenant": pr.tenant,
            "status": "PENDING_MODE",
            "procurement_method": None,
            "procurement_rule": None,
            "requires_bac": True,
            "method_recommended_by": None,
            "method_recommended_at": None,
            "method_approved_by": None,
            "method_approved_at": None,
        },
    )

    if created:
        create_audit_log(
            tenant=pr.tenant,
            user=user,
            module="PROCUREMENT_ACTIVITY",
            action="CREATED",
            record_id=activity.id,
            description=f"Procurement Activity created for {pr.pr_number}; procurement mode is pending.",
        )

    return activity
