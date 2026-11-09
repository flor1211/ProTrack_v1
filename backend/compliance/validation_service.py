# HELPERS only

def validate_categorization(procurement_category, item_category):

    if (item_category.procurement_category.id != procurement_category.id):
        return {
            'status': 'NON_COMPLIANT',
            'message': f"{item_category.name} is not allowed under {procurement_category.name}"
        }
    
    return {
        'status': 'COMPLIANT',
        'message': 'Category validated successfully'
    }
        
def determine_compliance_status(confidence_score):

    if confidence_score >= 90:
        return {
            'status': 'COMPLIANT',
            'message': 'AI confidence is high.'
        }

    elif confidence_score >= 70:
        return {
            'status': 'REVIEW_REQUIRED',
            'message': 'AI confidence is moderate. Procurement staff review recommended.'
        }

    return {
        'status': 'MANUAL_REVIEW',
        'message': 'AI confidence is low. Manual categorization required.'
    }

from .models import BudgetObject

def determine_budget_object(procurement_category, item_category, tenant):

    item_name = item_category.name

    if item_name in [
        'ICT Equipment',
        'Furniture and Fixtures',
        'Transportation Equipment',
        'Laboratory Equipment'
    ]:
        
        return BudgetObject.objects.get(code='CO', tenant=tenant)
    
    if procurement_category.name == ('CONSULTING SERVICES'):
        return BudgetObject.objects.get(code='MOOE', tenant=tenant)
    
    return BudgetObject.objects.get(
        code='MOOE',
        tenant=tenant
    )
        
