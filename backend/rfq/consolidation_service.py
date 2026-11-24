import re
from collections import OrderedDict
from decimal import Decimal, ROUND_HALF_UP

from django.db.models import Count, DecimalField, Sum, Value
from django.db.models.functions import Coalesce

from procurement.models import ProcurementActivity, PurchaseRequest, PurchaseRequestItem
from rfq.models import RFQ, RFQItem, RFQItemAllocation, RFQPurchaseRequest, RFQSupplier, QuotationItem


ZERO_QUANTITY = Decimal("0.00")
QUANTITY_FIELD = DecimalField(max_digits=12, decimal_places=2)


def normalize_method(value):
    return "_".join(re.findall(r"[A-Z0-9]+", str(value or "").upper()))


SUPPORTED_RFQ_METHODS = {
    "SMALL_VALUE_PROCUREMENT",
    "DIRECT_CONTRACTING",
    "COMPETITIVE_BIDDING",
    "LIMITED_SOURCE_BIDDING",
    "COMPETITIVE_DIALOGUE",
}


def _normalized_item_text(value):
    return " ".join(str(value or "").split()).casefold()


def item_match_key(item):
    """Return a conservative identity key, or None when identity is unknown."""
    if item.standardized_item_id:
        identity = ("standardized", str(item.standardized_item_id))
    else:
        ppmp_item = getattr(item, "ppmp_item", None)
        product_id = getattr(ppmp_item, "product_id", None) if ppmp_item else None
        if not product_id:
            return None
        identity = ("product", str(product_id))

    return identity + (
        _normalized_item_text(item.item_name),
        _normalized_item_text(item.specification),
        _normalized_item_text(item.unit),
    )


def _item_budget_context(item, purchase_request):
    standardized_item = getattr(item, "standardized_item", None)
    if standardized_item and standardized_item.tenant_id != purchase_request.tenant_id:
        return None, "The standardized item does not belong to the PR tenant."

    ppmp_item = getattr(item, "ppmp_item", None)
    if not ppmp_item:
        return None, None

    product = getattr(ppmp_item, "product", None)
    if product and product.tenant_id != purchase_request.tenant_id:
        return None, "The PPMP product does not belong to the PR tenant."
    if (
        product
        and item.standardized_item_id
        and product.standardized_item_id != item.standardized_item_id
    ):
        return None, "The PR item and PPMP product have different standardized item identities."

    ppmp = getattr(ppmp_item, "ppmp", None)
    if not ppmp:
        return None, "The source PPMP item has no PPMP."

    if (
        ppmp.tenant_id != purchase_request.tenant_id
        or ppmp.department_id != purchase_request.department_id
        or ppmp.fiscal_year != purchase_request.app.fiscal_year
    ):
        return None, "The source PPMP does not match the PR tenant, department, or fiscal year."

    budget = getattr(ppmp, "department_budget", None)
    if not budget:
        return None, None

    if (
        budget.tenant_id != purchase_request.tenant_id
        or budget.department_id != purchase_request.department_id
        or budget.fiscal_year.year != purchase_request.app.fiscal_year
    ):
        return None, "The source Department Budget does not match the PR tenant, department, or fiscal year."

    return {
        "id": str(budget.id),
        "source_of_funds": budget.source_of_funds,
        "fiscal_year": budget.fiscal_year.year,
        "department_id": str(budget.department_id),
        "department_name": budget.department.name,
    }, None


def _source_pr_item_dict(item, purchase_request, allocated_quantity):
    allocated = Decimal(allocated_quantity or ZERO_QUANTITY)
    original = Decimal(item.quantity)
    remaining = original - allocated
    budget, budget_issue = _item_budget_context(item, purchase_request)
    return {
        "pr_item_id": str(item.id),
        "purchase_request_id": str(purchase_request.id),
        "pr_number": purchase_request.pr_number,
        "department_id": str(purchase_request.department_id),
        "department_name": purchase_request.department.name,
        "item_name": item.item_name,
        "standardized_item_id": (
            str(item.standardized_item_id) if item.standardized_item_id else None
        ),
        "standardized_item_name": (
            item.standardized_item.name if item.standardized_item_id else None
        ),
        "specification": item.specification or "",
        "unit": item.unit,
        "original_quantity": original,
        "allocated_quantity": allocated,
        "remaining_quantity": remaining,
        "department_budget": budget,
        "budget_issue": budget_issue,
        "_item": item,
        "_purchase_request": purchase_request,
        "_match_key": item_match_key(item),
    }


def _load_available_items(tenant, purchase_request_ids=None, *, lock=False):
    items = PurchaseRequestItem.objects.filter(
        purchase_request__tenant=tenant,
    )
    if purchase_request_ids is not None:
        items = items.filter(purchase_request_id__in=purchase_request_ids)

    items = items.select_related(
        "purchase_request__tenant",
        "purchase_request__department",
        "purchase_request__app",
        "standardized_item",
        "ppmp_item__ppmp__department_budget__fiscal_year",
        "ppmp_item__ppmp__department_budget__department",
        "ppmp_item__ppmp",
        "ppmp_item__product",
    ).annotate(
        total_allocated=Coalesce(
            Sum("rfq_allocations__quantity"),
            Value(ZERO_QUANTITY),
            output_field=QUANTITY_FIELD,
        )
    ).order_by("purchase_request_id", "id")

    if lock:
        items = items.select_for_update().order_by("id")

    # RFQs created after Phase 1 but before this backend code may not yet have
    # source-link/allocation rows. Their legacy one-PR workflow consumed the
    # full PR, so treat those quantities as reserved instead of exposing them
    # for duplicate allocation.
    untracked_legacy_rfqs = RFQ.objects.filter(
        tenant=tenant,
        purchase_request__tenant=tenant,
    )
    if purchase_request_ids is not None:
        untracked_legacy_rfqs = untracked_legacy_rfqs.filter(
            purchase_request_id__in=purchase_request_ids
        )
    untracked_legacy_pr_ids = set(
        untracked_legacy_rfqs.annotate(
            source_link_count=Count("purchase_request_links", distinct=True)
        )
        .filter(source_link_count=0)
        .values_list("purchase_request_id", flat=True)
    )

    available_by_pr = OrderedDict()
    for item in items:
        pr = item.purchase_request
        allocated_quantity = item.total_allocated
        if pr.id in untracked_legacy_pr_ids:
            allocated_quantity = max(Decimal(item.quantity), Decimal(allocated_quantity or ZERO_QUANTITY))
        source = _source_pr_item_dict(item, pr, allocated_quantity)
        if source["remaining_quantity"] > 0:
            available_by_pr.setdefault(pr.id, []).append(source)
    return available_by_pr


def _activity_records(tenant, purchase_request_ids):
    return {
        activity.purchase_request_id: activity
        for activity in ProcurementActivity.objects.filter(
            tenant=tenant,
            purchase_request__tenant=tenant,
            purchase_request_id__in=purchase_request_ids,
        ).select_related("purchase_request")
    }


def _eligibility_reason(pr, activity, available_items, tenant):
    if pr.tenant_id != tenant.id:
        return "The PR belongs to a different tenant."
    if pr.department.tenant_id != tenant.id:
        return "The PR department does not belong to this tenant."
    if pr.app.tenant_id != tenant.id:
        return "The PR APP does not belong to this tenant."
    if pr.status != "APPROVED":
        return "The PR is not approved."
    if activity is None:
        return "The PR has no Procurement Activity in this tenant."
    if not activity.requires_bac:
        return "The Procurement Activity does not require BAC processing."
    if activity.status != "BAC_IN_PROGRESS":
        return "The Procurement Activity is not in BAC_IN_PROGRESS."
    if normalize_method(activity.procurement_method) not in SUPPORTED_RFQ_METHODS:
        return "The Procurement Activity does not use a supported RFQ-based method."
    if not available_items:
        return "The PR has no item quantity remaining for RFQ allocation."
    if not any(item["budget_issue"] is None for item in available_items):
        return "No remaining PR item has a valid source PPMP/budget relationship."
    return None


def get_eligible_pr_records(tenant, purchase_request_ids=None):
    prs_query = PurchaseRequest.objects.filter(tenant=tenant)
    if purchase_request_ids is not None:
        prs_query = prs_query.filter(id__in=purchase_request_ids)

    prs = list(
        prs_query.select_related("department", "app").order_by("pr_number", "id")
    )
    pr_ids = [pr.id for pr in prs]
    activities = _activity_records(tenant, pr_ids)
    items_by_pr = _load_available_items(tenant, pr_ids)

    records = []
    errors = []
    for pr in prs:
        items = items_by_pr.get(pr.id, [])
        activity = activities.get(pr.id)
        reason = _eligibility_reason(pr, activity, items, tenant)
        if reason:
            errors.append({
                "purchase_request_id": str(pr.id),
                "pr_number": pr.pr_number,
                "reason": reason,
            })
            continue
        records.append({"pr": pr, "activity": activity, "items": items})

    requested_ids = set(purchase_request_ids or [])
    found_ids = {pr.id for pr in prs}
    for missing_id in sorted(requested_ids - found_ids, key=str):
        errors.append({
            "purchase_request_id": str(missing_id),
            "pr_number": None,
            "reason": "The PR was not found in this tenant or is not eligible.",
        })

    if not errors and len(records) > 1:
        app_ids = {record["pr"].app_id for record in records}
        fiscal_years = {record["pr"].app.fiscal_year for record in records}
        methods = {
            normalize_method(record["activity"].procurement_method)
            for record in records
        }

        if len(app_ids) != 1:
            errors.extend({
                "purchase_request_id": str(record["pr"].id),
                "pr_number": record["pr"].pr_number,
                "reason": "All selected PRs must belong to the same APP.",
            } for record in records)
        if len(fiscal_years) != 1:
            errors.extend({
                "purchase_request_id": str(record["pr"].id),
                "pr_number": record["pr"].pr_number,
                "reason": "All selected PRs must belong to the same fiscal year.",
            } for record in records)
        if len(methods) != 1:
            errors.extend({
                "purchase_request_id": str(record["pr"].id),
                "pr_number": record["pr"].pr_number,
                "reason": "All selected PRs must use the same procurement method.",
            } for record in records)

    return records, errors


def group_available_items(records):
    groups = OrderedDict()
    for record in records:
        for source in record["items"]:
            key = source["_match_key"]
            if key is None:
                # Missing standardized/product identity must not allow even
                # otherwise identical names to merge automatically.
                key = ("unmatched-source", source["pr_item_id"])
            group = groups.setdefault(key, {
                "item_name": source["item_name"],
                "standardized_item_id": source["standardized_item_id"],
                "standardized_item_name": source["standardized_item_name"],
                "specification": source["specification"],
                "unit": source["unit"],
                "matchable": source["_match_key"] is not None,
                "available_quantity": ZERO_QUANTITY,
                "source_items": [],
            })
            group["available_quantity"] += source["remaining_quantity"]
            group["source_items"].append({
                key: value for key, value in source.items()
                if not key.startswith("_")
            })
    return list(groups.values())


def serialize_pr_record(record):
    pr = record["pr"]
    activity = record["activity"]
    return {
        "id": str(pr.id),
        "pr_number": pr.pr_number,
        "department": {
            "id": str(pr.department_id),
            "name": pr.department.name,
        },
        "app": {
            "id": str(pr.app_id),
            "fiscal_year": pr.app.fiscal_year,
        },
        "fiscal_year": pr.app.fiscal_year,
        "status": pr.status,
        "procurement_activity": {
            "id": str(activity.id),
            "status": activity.status,
            "requires_bac": activity.requires_bac,
            "procurement_method": activity.procurement_method,
        },
        "items": [
            {key: value for key, value in item.items() if not key.startswith("_")}
            for item in record["items"]
        ],
    }


def is_consolidated_rfq(rfq):
    if rfq.purchase_request_id is None:
        return True
    return RFQPurchaseRequest.objects.filter(rfq_id=rfq.pk).values(
        "purchase_request_id"
    ).distinct().count() > 1


def validate_consolidated_rfq_sources(rfq, tenant, *, expected_activity_status="BAC_IN_PROGRESS"):
    """Recheck PR, activity, compatibility, and source quantity lineage."""
    links = list(
        RFQPurchaseRequest.objects.filter(rfq=rfq)
        .select_related("purchase_request__tenant", "purchase_request__department", "purchase_request__app")
        .order_by("purchase_request_id")
    )
    errors = []
    if not rfq.title or not rfq.title.strip():
        errors.append("RFQ title is required before publication.")
    if rfq.closing_date is None:
        errors.append("RFQ closing date is required before publication.")
    if len(links) < 2:
        errors.append("A consolidated RFQ must have at least two participating Purchase Requests.")
    prs = [link.purchase_request for link in links]
    if any(pr.tenant_id != tenant.id or pr.department.tenant_id != tenant.id for pr in prs):
        errors.append("Every participating Purchase Request must belong to this tenant.")
    if len({pr.app_id for pr in prs}) > 1:
        errors.append("All participating Purchase Requests must belong to the same APP.")
    if len({pr.app.fiscal_year for pr in prs}) > 1:
        errors.append("All participating Purchase Requests must belong to the same fiscal year.")

    activities = {
        activity.purchase_request_id: activity
        for activity in ProcurementActivity.objects.filter(
            tenant=tenant, purchase_request_id__in=[pr.id for pr in prs]
        ).select_related("purchase_request")
    }
    methods = set()
    for pr in prs:
        activity = activities.get(pr.id)
        if pr.status != "APPROVED":
            errors.append(f"Purchase Request {pr.pr_number} is no longer approved.")
        if activity is None:
            errors.append(f"Purchase Request {pr.pr_number} has no eligible Procurement Activity.")
            continue
        method = normalize_method(activity.procurement_method)
        methods.add(method)
        if not activity.requires_bac or activity.status != expected_activity_status:
            errors.append(
                f"Procurement Activity for {pr.pr_number} must remain in "
                f"{expected_activity_status} status."
            )
        if method not in SUPPORTED_RFQ_METHODS:
            errors.append(f"Procurement Activity for {pr.pr_number} uses an unsupported RFQ method.")
    if len(methods) > 1:
        errors.append("All participating Purchase Requests must use the same procurement method.")

    items = list(RFQItem.objects.filter(rfq=rfq).order_by("id"))
    if not items:
        errors.append("A consolidated RFQ must contain at least one RFQ item.")
    linked_pr_ids = {pr.id for pr in prs}
    contributing_pr_ids = set()
    for item in items:
        allocations = list(
            RFQItemAllocation.objects.filter(rfq_item=item)
            .select_related("pr_item__purchase_request")
        )
        if not allocations:
            errors.append(f"RFQ item {item.item_name} has no source allocations.")
            continue
        allocated = sum((Decimal(a.quantity) for a in allocations), ZERO_QUANTITY)
        if allocated != Decimal(item.quantity):
            errors.append(f"RFQ item {item.item_name} quantity does not equal its source allocations.")
        for allocation in allocations:
            if Decimal(allocation.quantity) <= ZERO_QUANTITY:
                errors.append(f"RFQ item {item.item_name} has a nonpositive source allocation.")
            source_item = allocation.pr_item
            source_pr = source_item.purchase_request
            contributing_pr_ids.add(source_pr.id)
            if source_pr.id not in linked_pr_ids or source_pr.tenant_id != tenant.id:
                errors.append(f"RFQ item {item.item_name} has an allocation outside its participating Purchase Requests.")
                continue
            allocated_total = RFQItemAllocation.objects.filter(pr_item=source_item).aggregate(
                total=Sum("quantity")
            )["total"] or ZERO_QUANTITY
            if Decimal(allocated_total) > Decimal(source_item.quantity):
                errors.append(f"Source item {source_item.id} is allocated beyond its original quantity.")
            key = item_match_key(source_item)
            if key is None or key != item_match_key_for_rfq_item(item, source_item):
                errors.append(f"RFQ item {item.item_name} does not match its source item identity.")
    if linked_pr_ids - contributing_pr_ids:
        errors.append("Every participating Purchase Request must contribute at least one allocated source item.")
    return list(dict.fromkeys(errors))


def validate_consolidated_rfq_for_publication(rfq, tenant):
    """Compatibility wrapper used by Phase 3 publication and invitations."""
    return validate_consolidated_rfq_sources(
        rfq, tenant, expected_activity_status="BAC_IN_PROGRESS"
    )


def validate_consolidated_budget_lineage(rfq, tenant):
    """Return actionable errors for every source allocation lacking valid budget lineage."""
    links = list(
        RFQPurchaseRequest.objects.filter(rfq=rfq)
        .select_related("purchase_request__department", "purchase_request__app")
    )
    linked_prs = {link.purchase_request_id: link.purchase_request for link in links}
    items = list(RFQItem.objects.filter(rfq=rfq).order_by("id"))
    errors = []

    def add_error(source_item, pr, message):
        errors.append({
            "purchase_request": pr.pr_number if pr else None,
            "source_pr_item_id": str(source_item.id) if source_item else None,
            "source_pr_item": source_item.item_name if source_item else None,
            "department": pr.department.name if pr and pr.department_id else None,
            "reason": message,
        })

    if len(linked_prs) < 2:
        errors.append({"purchase_request": None, "source_pr_item_id": None, "source_pr_item": None,
                       "department": None, "reason": "The consolidated RFQ must link at least two source PRs."})

    for item in items:
        allocations = list(
            RFQItemAllocation.objects.filter(rfq_item=item)
            .select_related(
                "pr_item__purchase_request__department",
                "pr_item__purchase_request__app",
                "pr_item__ppmp_item__ppmp__tenant",
                "pr_item__ppmp_item__ppmp__department",
                "pr_item__ppmp_item__ppmp__department_budget__tenant",
                "pr_item__ppmp_item__ppmp__department_budget__department",
                "pr_item__ppmp_item__ppmp__department_budget__fiscal_year",
            )
            .order_by("pr_item_id", "id")
        )
        if not allocations:
            errors.append({"purchase_request": None, "source_pr_item_id": None, "source_pr_item": item.item_name,
                           "department": None, "reason": "The RFQ item has no source allocations."})
            continue
        line_quantity = sum((Decimal(row.quantity) for row in allocations), ZERO_QUANTITY)
        if line_quantity != Decimal(item.quantity):
            errors.append({"purchase_request": None, "source_pr_item_id": None, "source_pr_item": item.item_name,
                           "department": None, "reason": "Source allocation quantities do not equal the consolidated RFQ item quantity."})

        for allocation in allocations:
            source_item = allocation.pr_item
            pr = source_item.purchase_request
            quantity = Decimal(allocation.quantity)
            if quantity <= ZERO_QUANTITY:
                add_error(source_item, pr, "Source allocation quantity must be positive.")
            if linked_prs.get(pr.id) is None or pr.tenant_id != tenant.id:
                add_error(source_item, pr, "Source PR is not linked to this RFQ tenant.")
                continue
            total_allocated = RFQItemAllocation.objects.filter(pr_item=source_item).aggregate(
                total=Sum("quantity")
            )["total"] or ZERO_QUANTITY
            if Decimal(total_allocated) > Decimal(source_item.quantity):
                add_error(source_item, pr, "Allocations exceed the source PR item's original quantity.")

            ppmp_item = source_item.ppmp_item
            if ppmp_item is None:
                add_error(source_item, pr, "The source PR item has no PPMPItem relationship.")
                continue
            ppmp = ppmp_item.ppmp
            if ppmp is None:
                add_error(source_item, pr, "The PPMPItem has no valid PPMP relationship.")
                continue
            if ppmp.tenant_id != tenant.id:
                add_error(source_item, pr, "The PPMP belongs to a different tenant.")
            if ppmp.department_id != pr.department_id:
                add_error(source_item, pr, "The PPMP department does not match the source PR department.")
            if ppmp.fiscal_year != pr.app.fiscal_year:
                add_error(source_item, pr, "The PPMP fiscal year does not match the source PR APP.")

            budget = ppmp.department_budget
            if budget is None:
                add_error(source_item, pr, "The source PPMP has no DepartmentBudget relationship.")
                continue
            if budget.tenant_id != tenant.id or budget.tenant_id != pr.tenant_id:
                add_error(source_item, pr, "The DepartmentBudget belongs to a different tenant.")
            if budget.department_id != pr.department_id:
                add_error(source_item, pr, "The DepartmentBudget department does not match the source PR department.")
            if budget.fiscal_year.year != pr.app.fiscal_year:
                add_error(source_item, pr, "The DepartmentBudget fiscal year does not match the source PR APP.")
            if budget.fiscal_year.tenant_id != tenant.id:
                add_error(source_item, pr, "The DepartmentBudget fiscal year belongs to a different tenant.")

    return errors


def validate_consolidated_award(rfq, tenant, quotation, *, expected_activity_status="BAC_IN_PROGRESS",
                                expected_quotation_status="RECOMMENDED"):
    errors = validate_consolidated_rfq_sources(
        rfq, tenant, expected_activity_status=expected_activity_status
    )
    errors.extend(validate_consolidated_budget_lineage(rfq, tenant))

    if quotation is None:
        errors.append("No awarded quotation is associated with the consolidated RFQ.")
        return errors
    if quotation.rfq_id != rfq.id:
        errors.append("The selected quotation does not belong to this RFQ.")
    if quotation.status != expected_quotation_status:
        errors.append(f"The quotation must be in {expected_quotation_status} status.")
    if quotation.supplier_id != rfq.awarded_supplier_id and rfq.awarded_supplier_id:
        errors.append("The quotation supplier does not match the awarded supplier.")
    supplier = quotation.supplier
    if supplier.tenant_id != tenant.id or supplier.verification_status != "VERIFIED":
        errors.append("The selected supplier is not verified in this tenant.")
    invitation = RFQSupplier.objects.filter(
        rfq=rfq, supplier_id=quotation.supplier_id
    ).first()
    if invitation is None or invitation.status != "RESPONDED":
        errors.append("The selected supplier must have an invitation with a submitted response.")

    quote_lines = list(
        QuotationItem.objects.filter(quotation=quotation)
        .select_related("rfq_item")
        .order_by("rfq_item_id", "id")
    )
    rfq_items = {item.id: item for item in RFQItem.objects.filter(rfq=rfq)}
    line_ids = [line.rfq_item_id for line in quote_lines]
    if len(line_ids) != len(rfq_items) or len(set(line_ids)) != len(line_ids) or set(line_ids) != set(rfq_items):
        errors.append("The quotation must contain every consolidated RFQ item exactly once.")
    total = Decimal("0.00")
    for line in quote_lines:
        item = rfq_items.get(line.rfq_item_id)
        if item is None:
            errors.append(f"Quotation line {line.id} references an item outside this RFQ.")
            continue
        if line.pr_item_id is not None:
            errors.append(f"Quotation line {line.id} must not use an arbitrary source PR item.")
        if Decimal(line.quantity) != Decimal(item.quantity):
            errors.append(f"Quotation line for {item.item_name} quantity does not match the consolidated RFQ quantity.")
        total += Decimal(line.quantity) * Decimal(line.unit_price)
    if total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP) != Decimal(quotation.total_amount).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP):
        errors.append("Quotation total does not reconcile with its item prices and quantities.")
    return errors


def lock_consolidated_rfq_sources(rfq):
    """Lock source records in a stable PR/activity/item/budget order."""
    from planning.models import DepartmentBudget

    pr_ids = sorted(
        RFQPurchaseRequest.objects.filter(rfq=rfq).values_list("purchase_request_id", flat=True),
        key=str,
    )
    list(PurchaseRequest.objects.select_for_update().filter(id__in=pr_ids).order_by("id"))
    list(RFQPurchaseRequest.objects.select_for_update().filter(rfq=rfq).order_by("purchase_request_id", "id"))
    list(ProcurementActivity.objects.select_for_update().filter(purchase_request_id__in=pr_ids).order_by("id"))
    source_item_ids = list(
        RFQItemAllocation.objects.filter(rfq_item__rfq=rfq)
        .values_list("pr_item_id", flat=True)
        .distinct()
    )
    source_item_ids.sort(key=str)
    source_items = list(PurchaseRequestItem.objects.select_for_update().filter(id__in=source_item_ids).order_by("id"))
    budget_ids = sorted({
        item.ppmp_item.ppmp.department_budget_id
        for item in PurchaseRequestItem.objects.filter(id__in=source_item_ids)
        .select_related("ppmp_item__ppmp")
        if item.ppmp_item_id and item.ppmp_item.ppmp_id and item.ppmp_item.ppmp.department_budget_id
    }, key=str)
    list(DepartmentBudget.objects.select_for_update().filter(id__in=budget_ids).order_by("id"))
    return source_items


def item_match_key_for_rfq_item(rfq_item, source_item):
    key = item_match_key(source_item)
    if key is None:
        return None
    normalized = (
        _normalized_item_text(rfq_item.item_name),
        _normalized_item_text(rfq_item.specification),
        _normalized_item_text(rfq_item.unit),
    )
    return key if key[-3:] == normalized else None


def get_allocated_quantities(pr_item_ids):
    return dict(
        RFQItemAllocation.objects.filter(pr_item_id__in=pr_item_ids)
        .values("pr_item_id")
        .annotate(total=Sum("quantity"))
        .values_list("pr_item_id", "total")
    )


def get_item_match_key_for_source(item):
    return item_match_key(item)


def get_item_budget_for_source(item, purchase_request):
    return _item_budget_context(item, purchase_request)
