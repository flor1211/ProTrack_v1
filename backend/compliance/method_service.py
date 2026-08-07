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
            "description": rule.rule_description,
        },
        'reason': rule.rule_description
    }

from .models import ItemCategorization

def recommend_purchase_request_method(purchase_request):

    categorization = (
        ItemCategorization.objects
        .filter(
            purchase_request_item__purchase_request=purchase_request
        )
        .order_by("-analyzed_at")
        .first()
    )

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

