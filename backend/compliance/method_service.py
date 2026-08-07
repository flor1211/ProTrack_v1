from .models import ProcurementRule

def evaluate_procurement_method(category, amount):

    rule = (
        ProcurementRule.objects.filter(
            procurement_category = category,
            minimum_amount__lte = amount,
            maximum_amount__gte = amount,
            active = True
        )
        .order_by("minimum_amount")
        .first()
    )

    if not rule:

        return {
            "success": False,
            'recommended_method': 'MANUAL_REVIEW',
            "confidence": 0,
            "rule": None,
            'reason': "No matching procurement rule found."
        }
    
    return {
        'success': True,
        'recommended_method': rule.procurement_method,
        'confidence': 100,
        'rule': {
            "id": str(rule.id),
            "category": rule.procurement_category.name,
            "minimum_amount": float(rule.minimum_amount),
            "maximum_amount": float(rule.maximum_amount),
            "procurement_method": rule.procurement_method,
            "description": rule.rule_description,
            "requires_bac": rule.requires_bac,
            "require_public_posting": rule.require_public_posting,
            "requires_bid_security": rule.requires_bid_security,
            "priority": rule.priority,
        },
        'reason': rule.rule_description
    }

from .models import ItemCategorization

def recommend_purchase_request_method(purchase_request):

    categorization = None

    for pr_item in purchase_request.items.select_related("ppmp_item"):

        categorization = (
            ItemCategorization.objects.filter(
                ppmp_item = pr_item.ppmp_item
            )
            .order_by("-analyzed_at")
            .first()
        )

        if categorization:
            break

    if not categorization:
        return {
            "success": False,
            "reason": "No item categorization found."
        }
        
    recommendation = evaluate_procurement_method(
        categorization.suggested_procurement_category,
        purchase_request.total_amount
    )

    recommendation["procurement_category"] = (
        categorization.suggested_procurement_category.name
    )

    return recommendation

