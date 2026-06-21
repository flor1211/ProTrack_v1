from .models import ProcurementRule

def recommend_procurement_method(category, amount):

    rule = (
        ProcurementRule.objects.filter(
            procurement_category = category,
            minimum_amount__lte = amount,
            maximum_amount__gte = amount,
            active = True
        ).first()
    )

    if not rule:

        return {
            'method': 'MANUAL_REVIEW',
            'reason': {
                'No matching procurement rule found.'
            }
        }
    
    return {
        'method': rule.procurement_method,
        'reason': rule.rule_description
    }