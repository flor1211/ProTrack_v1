# services.py

from django.db import transaction
from django.utils import timezone
from datetime import datetime

from .models import (
    PurchaseRequest,
    PurchaseRequestItem

)
from planning.utils import get_current_item_categorization
from planning.models import APP

from users.models import User
from notifications.services import notify_user

from .serializers import CreatePRItemSerializer
from auditlogs.utils import create_audit_log


# Generate PR Number (PR-YYYY-00001)
def generate_pr_number():

    year = datetime.now().year

    count = (
        PurchaseRequest.objects.count() + 1
    )

    return (
        f"PR-{year}-"
        f"{str(count).zfill(5)}"
    )


def create_pr(user, app_id, purpose):

    app = APP.objects.get(
        id=app_id,
        tenant=user.tenant,
        status='APPROVED'
    )

    pr = PurchaseRequest.objects.create(
        tenant=user.tenant,
        department=user.department,
        app=app,
        created_by=user,
        pr_number=generate_pr_number(),
        purpose=purpose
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

    # Category Item
    # categorize_purchase_request_item(item, user)

    pr.total_amount = sum(
        i.quantity * i.unit_cost
        for i in pr.items.all()
    )

    pr.save()

    return item

def submit_pr(pr, user):

    if pr.status != "DRAFT":
        raise ValueError("Only draft PR can be submitted.")

    if pr.items.count() == 0:
        raise ValueError("PR must contain items.")

    if pr.total_amount <= 0:
        raise ValueError("PR total amount must be greater than zero.")
   
    for item in pr.items.all().select_related("ppmp_item"):

        if not item.ppmp_item:
            raise ValueError(f'Item "{item.item_name}" is not linked to a PPMP Item')

        categorization = get_current_item_categorization(item.ppmp_item)
        if not categorization:
            raise ValueError(
                f'PPMP Item {item.item_name} requires a new AI analysis'
            )

    pr.status = "SUBMITTED"
    pr.submitted_at = timezone.now()
    pr.save()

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
        role = "PROCUREENT_STAFF",
        is_active = True,
    )

    for user in procurement_staff:
        notify_user(
            user=user,
            title="New Purchase Request",
            message=(
                f"Purchase Request {pr.pr_number} has been submitted for review"
            ),
            notification_type="PR_SUBMITTED",
            reference_id=pr.id,
        )

    return pr

from django.db.models import Sum

def validate_pr_quantities(pr):

    for item in pr.items.select_related("ppmp_item"):

        reserved = (
            PurchaseRequestItem.objects.filter(
                ppmp_item=item.ppmp_item,
                purchase_request__status__in=[
                    "SUBMITTED",
                    "UNDER_REVIEW",
                    "APPROVED",
                    "BAC_REVIEW",
                    "BAC_RECOMMENDED",
                    "BAC_RETURNED",
                ]
            )
            .exclude(
                purchase_request=pr
            )
            .aggregate(
                total=Sum("quantity")
            )["total"] or 0
        )

        available = (
            item.ppmp_item.quantity - reserved
        )

        if item.quantity > available:

            raise ValueError(
                f'Only {available} {item.unit} remaining for "{item.item_name}".'
            )


# Create PR (new)
@transaction.atomic
def create_and_submit_pr(user, app_id, purpose, items):

    pr = create_pr(
        user=user,
        app_id=app_id,
        purpose=purpose
    )       

    for item in items:
        add_pr_item(
            pr=pr,
            data=item,
            # user=user
        )

    validate_pr_quantities(pr)

    submit_pr(
        pr=pr,
        user=user
    )

    return pr