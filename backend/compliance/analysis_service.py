from .models import (
    ProcurementCategory,
    ItemCategory,
    ItemCategorization,
    StandardizedItem,
)

from .gemini_service import (
    categorize_item_with_ai
)

from .validation_service import (
    validate_categorization,
    determine_compliance_status
)

from .budget_service import (
    determine_budget_object
)

from auditlogs.utils import (
    create_audit_log
)

def create_item_categorization(item, result, user, force=False):
    procurement_category = (
        ProcurementCategory.objects.get(
            name = result['procurement_category']
        )
    )

    item_category = (
        ItemCategory.objects.get(
            procurement_category = procurement_category,
            name = result['item_category']
        )
    )

    standardized_item = None

    if result.get("standardized_item"):
        standardized_item = (
            StandardizedItem.objects
            .filter(
                name = result["standardized_item"],
                active = True
            ).first()
        )

    item.standardized_item = standardized_item
    item.save(update_fields = ["standardized_item"])

    suggested_standardized_item = result.get("suggested_standardized_item")
    if standardized_item:
        standardization_status = 'APPROVED'
    else:
        standardization_status = 'PENDING'

    validation = validate_categorization(procurement_category, item_category)
    budget_object = determine_budget_object(procurement_category, item_category)
    ai_review = determine_compliance_status(result['confidence'])

    final_status = validation['status']
    final_notes = validation['message']

    if final_status == 'COMPLIANT':
        final_status = (ai_review['status'])
        final_notes = (ai_review['message'])

    categorization = (
        ItemCategorization.objects.create(
            ppmp_item = item,
            suggested_procurement_category = procurement_category,
            suggested_budget_object = budget_object,
            suggested_item_category = item_category,
            suggested_standardized_item = suggested_standardized_item,
            standardization_status = standardization_status,
            confidence_score = result['confidence'],
            ai_reasoning = result['reasoning'],
            compliance_status = final_status,
            compliance_notes = final_notes,
            analyzed_by = user
        )
    )

    create_audit_log(
        tenant = user.tenant,
        user = user,
        module = 'COMPLIANCE',
        action = ('ITEM_REANALYZED' if force else 'ITEM_CATEGORIZED'),
        record_id = categorization.id,
        description = (
            f'Item "{item.item_name}" '
            f'categorized as '
            f'{item_category.name}'
        )
    )

    return categorization


def analyze_item_categorization(item, user, force=False):

    existing = (
        ItemCategorization.objects
        .filter(ppmp_item = item)
        .order_by('-analyzed_at')
        .first()                                
    )
    
    if existing and not force:
        return existing

    result = categorize_item_with_ai(item.item_name)

    return create_item_categorization(
        item = item,
        result = result,
        user = user,
        force = force
    )

