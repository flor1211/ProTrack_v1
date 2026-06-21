from .models import BudgetObject

def determine_budget_object(procurement_category, item_category):

    item_name = item_category.name

    if item_name in [
        'ICT Equipment',
        'Furniture and Fixtures',
        'Transportation Equipment',
        'Laboratory Equipment'
    ]:
        
        return BudgetObject.objects.get(code='CO')
    
    if procurement_category.name == ('CONSULTING SERVICES'):

        return BudgetObject.objects.get(code='MOOE')
    
    return BudgetObject.objects.get(
        code='MOOE'
    )
        
