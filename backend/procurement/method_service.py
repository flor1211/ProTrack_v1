from compliance.models import ProcurementRule

# HELPERS
def _serialize_procurement_rule(rule):
    """
    Convert a ProcurementRule instance into a JSON-friendly dictionary.
    """

    return {
        "id": str(rule.id),
        "category": rule.procurement_category.name
        if rule.procurement_category
        else None,
        "procurement_method": rule.procurement_method,
        "rule_type": rule.rule_type,
        "rule_type_display": rule.get_rule_type_display(),
        "minimum_amount": float(rule.minimum_amount),
        "maximum_amount": float(rule.maximum_amount),
        "legal_reference": rule.legal_reference,
        "applicability_conditions": rule.applicability_conditions,
        "description": rule.rule_description,
        "requires_bac": rule.requires_bac,
        "require_public_posting": rule.require_public_posting,
        "requires_bid_security": rule.requires_bid_security,
        "priority": rule.priority,
        "active": rule.active,
    }


# GET PROCUREMENT CATEGORY FROM PURCHASE REQUEST
def get_purchase_request_procurement_category(purchase_request):
    """
    Determine the procurement category of a Purchase Request.

    Rules:
    - Every PR item must be linked to a PPMP item.
    - Every PPMP item must have an approved Product.
    - Every Product should have a Procurement Category.
    - All items in one PR must belong to the same Procurement Category.

    Returns:
        {
            "success": True,
            "category": ProcurementCategory instance,
            "reason": None,
        }

        or

        {
            "success": False,
            "category": None,
            "reason": "...",
        }
    """

    pr_items = (
        purchase_request.items
        .select_related(
            "ppmp_item",
            "ppmp_item__product",
            "ppmp_item__product__procurement_category",
        )
        .all()
    )

    if not pr_items.exists():
        return {
            "success": False,
            "category": None,
            "reason": "Purchase Request has no items.",
        }

    categories = []

    for item in pr_items:

        # PPMP ITEM CHECK
        if not item.ppmp_item:
            return {
                "success": False,
                "category": None,
                "reason": (
                    f"PR item '{item.item_name}' is not linked "
                    "to a PPMP item."
                ),
            }

        product = item.ppmp_item.product

        # ----------------------------------------------------
        # PRODUCT CHECK
        # ----------------------------------------------------
        if not product:
            return {
                "success": False,
                "category": None,
                "reason": (
                    f"PR item '{item.item_name}' does not have "
                    "an approved Product."
                ),
            }

        # ----------------------------------------------------
        # PRODUCT STATUS CHECK
        # ----------------------------------------------------
        if product.status != "APPROVED":
            return {
                "success": False,
                "category": None,
                "reason": (
                    f"Product '{product.name}' is not approved yet."
                ),
            }

        # ----------------------------------------------------
        # PROCUREMENT CATEGORY CHECK
        # ----------------------------------------------------
        if not product.procurement_category:
            return {
                "success": False,
                "category": None,
                "reason": (
                    f"Product '{product.name}' does not have "
                    "a procurement category."
                ),
            }

        categories.append(product.procurement_category)

    # ENSURE ONLY ONE PROCUREMENT CATEGORY PER PR
    unique_category_ids = {
        category.id
        for category in categories
    }

    if len(unique_category_ids) > 1:
        return {
            "success": False,
            "category": None,
            "reason": (
                "The Purchase Request contains items from multiple "
                "procurement categories. Manual review is required."
            ),
        }

    return {
        "success": True,
        "category": categories[0],
        "reason": None,
    }


# GET PROCUREMENT METHOD CANDIDATES
def get_procurement_method_candidates(activity):
    """
    Return all active ProcurementRule records that match:

    - the ProcurementActivity tenant
    - the PR's procurement category
    - the PR's total amount

    IMPORTANT:
    This function does NOT automatically choose the method.

    It returns all applicable rule records so that the
    Procurement Staff can review the conditions and select
    the method to recommend.
    """

    purchase_request = activity.purchase_request

    # DETERMINE PROCUREMENT CATEGORY
    category_result = get_purchase_request_procurement_category(
        purchase_request
    )

    if not category_result["success"]:
        return {
            "success": False,
            "procurement_category": None,
            "amount": purchase_request.total_amount,
            "candidates": [],
            "reason": category_result["reason"],
        }

    category = category_result["category"]

    # PR AMOUNT
    amount = purchase_request.total_amount

    # FIND ALL MATCHING ACTIVE RULES
    rules = (
        ProcurementRule.objects
        .filter(
            tenant=activity.tenant,
            procurement_category=category,
            minimum_amount__lte=amount,
            maximum_amount__gte=amount,
            active=True,
        )
        .select_related("procurement_category")
        .order_by(
            "priority",
            "minimum_amount",
            "procurement_method",
        )
    )

    candidates = [
        _serialize_procurement_rule(rule)
        for rule in rules
    ]

    if not candidates:
        return {
            "success": False,
            "procurement_category": category.name,
            "procurement_category_id": str(category.id),
            "amount": float(amount),
            "candidates": [],
            "reason": (
                "No active procurement rule matches the "
                "Purchase Request's procurement category and amount."
            ),
        }

    return {
        "success": True,
        "procurement_category": category.name,
        "procurement_category_id": str(category.id),
        "amount": float(amount),
        "candidates": candidates,
        "reason": None,
    }


# VALIDATE SELECTED PROCUREMENT RULE
def validate_selected_procurement_rule(
    activity,
    procurement_rule_id,
):
    """
    Validate that the ProcurementRule selected by Procurement Staff
    is valid for the current Procurement Activity.

    Validation includes:

    - Rule exists
    - Rule belongs to the same tenant
    - Rule is active
    - Rule belongs to the PR's procurement category
    - PR amount falls within the rule's amount range

    This does NOT attempt to automatically interpret
    applicability_conditions because those conditions may require
    procurement-office verification.
    """

    purchase_request = activity.purchase_request

    # DETERMINE PROCUREMENT CATEGORY
    category_result = get_purchase_request_procurement_category(
        purchase_request
    )

    if not category_result["success"]:
        return {
            "success": False,
            "rule": None,
            "reason": category_result["reason"],
        }

    category = category_result["category"]

    # GET SELECTED RULE
    try:
        rule = (
            ProcurementRule.objects
            .select_related("procurement_category")
            .get(
                id=procurement_rule_id,
                tenant=activity.tenant,
            )
        )

    except ProcurementRule.DoesNotExist:
        return {
            "success": False,
            "rule": None,
            "reason": "The selected procurement rule was not found.",
        }

    # ACTIVE CHECK
    if not rule.active:
        return {
            "success": False,
            "rule": None,
            "reason": (
                "The selected procurement rule is no longer active."
            ),
        }

    # CATEGORY CHECK
    if rule.procurement_category_id != category.id:
        return {
            "success": False,
            "rule": None,
            "reason": (
                "The selected procurement rule does not match "
                "the Purchase Request's procurement category."
            ),
        }

    # AMOUNT CHECK
    amount = purchase_request.total_amount

    if amount < rule.minimum_amount:
        return {
            "success": False,
            "rule": None,
            "reason": (
                "The Purchase Request amount is below the "
                "minimum amount allowed by the selected rule."
            ),
        }

    if amount > rule.maximum_amount:
        return {
            "success": False,
            "rule": None,
            "reason": (
                "The Purchase Request amount exceeds the "
                "maximum amount allowed by the selected rule."
            ),
        }

    return {
        "success": True,
        "rule": rule,
        "reason": rule.rule_description,
    }