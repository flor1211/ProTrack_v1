from .models import (
    ProcurementCategory,
    ItemCategory,
    ItemCategorization,
    StandardizedItem,
)

from procurement.models import (
    ProductRequest,
    ProductCategorization
)

from .gemini_service import (
    categorize_item_with_ai,
    categorize_product_with_ai
)

from .validation_service import (
    validate_categorization,
    determine_compliance_status,
)

from auditlogs.utils import (
    create_audit_log
)

from planning.utils import is_item_analysis_current

def analyze_item_categorization(item, user, force=False):

    existing = (
        ItemCategorization.objects
        .filter(ppmp_item = item)
        .order_by('-analyzed_at')
        .first()                                
    )
    
    if existing and not force and is_item_analysis_current(item, existing):
        return existing

    result = categorize_item_with_ai(item.item_name, user.tenant)

    return create_item_categorization(
        item = item,
        result = result,
        user = user,
        force = force
    )

def create_item_categorization(item, result, user, force=False):
    procurement_category = (
        ProcurementCategory.objects.get(
            name = result['procurement_category']
        )
    )

    item_category = (
        ItemCategory.objects.get(
            tenant=user.tenant,
            procurement_category=procurement_category,
            name=result['item_category'],
            active=True
        )
    )

    standardized_item = None

    if result.get("standardized_item"):
        standardized_item = (
            StandardizedItem.objects
            .filter(
                tenant=user.tenant,
                name=result["standardized_item"],
                active=True
            )
            .first()
        )

    item.standardized_item = standardized_item
    item.save(update_fields = ["standardized_item"])

    suggested_standardized_item = result.get("suggested_standardized_item")
    if standardized_item:
        standardization_status = 'APPROVED'
    else:
        standardization_status = 'PENDING'

    validation = validate_categorization(procurement_category, item_category)
    budget_object_data = result.get("budget_object") or {}
    budget_object = None
    if budget_object_data.get("record_id"):
        from .models import BudgetObject
        budget_object = BudgetObject.objects.filter(
            id=budget_object_data["record_id"], tenant=user.tenant, active=True
        ).first()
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
            budget_object_reasoning=budget_object_data.get("reasoning", ""),
            budget_object_confidence=budget_object_data.get("confidence"),
            suggested_item_category = item_category,
            suggested_standardized_item = suggested_standardized_item,
            standardization_status = standardization_status,
            confidence_score = result['confidence'],
            ai_reasoning = result['reasoning'],
            compliance_status = final_status,
            compliance_notes = final_notes,
            analyzed_by = user,

            analyzed_item_name=item.item_name,
            analyzed_description=item.description,
            analyzed_unit=item.unit,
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


def analyze_product_request(product_request, user):

    result = categorize_product_with_ai(
        product_name=product_request.product_name,
        specification = product_request.specification,
        reason = product_request.reason,
        tenant=user.tenant,
        unit=product_request.suggested_unit,
    )

    return create_product_categorization(
        product_request=product_request,
        result=result,
        user=user
    )

def create_product_categorization(product_request, result, user):

    procurement_category = (
        ProcurementCategory.objects.get(
            name=result["procurement_category"],
            active=True
        )
    )

    item_category = (
        ItemCategory.objects.get(
            tenant=user.tenant,
            procurement_category=procurement_category,
            name=result["item_category"],
            active=True
        )
    )

    standardized_item = None

    if result.get("standardized_item"):
        standardized_item = (
            StandardizedItem.objects
            .filter(
                tenant=user.tenant,
                name=result["standardized_item"],
                active=True
            )
            .first()
        )

    suggested_standardized_item = (
        result.get("suggested_standardized_item")
    )

    if standardized_item:
        standardization_status = "APPROVED"
    else:
        standardization_status = "PENDING"

    categorization = ProductCategorization.objects.create(
        product_request=product_request,
        suggested_procurement_category=procurement_category,
        suggested_item_category=item_category,
        standardized_item=standardized_item,
        suggested_standardized_item=suggested_standardized_item,
        confidence_score=result["confidence"],
        ai_reasoning=result["reasoning"],
        standardization_status=standardization_status,
        analyzed_by=user
    )

    create_audit_log(
        tenant=user.tenant,
        user=user,
        module="COMPLIANCE",
        action="PRODUCT_CATEGORIZED",
        record_id=categorization.id,
        description=(
            f'Product "{product_request.product_name}" '
            f'categorized as {item_category.name}'
        )
    )

    return categorization


def analyze_ppmp_item(ppmp_item, user):
    
    result = categorize_product_with_ai(
        product_name=ppmp_item.requested_product_name,
        specification=ppmp_item.specification,
        reason=ppmp_item.reason,
        tenant=user.tenant,
        unit=ppmp_item.unit,
    )

    procurement_category = (
        ProcurementCategory.objects.get(
            name=result["procurement_category"],
            active=True
        )
    )

    item_category = (
        ItemCategory.objects.get(
            tenant=user.tenant,
            procurement_category=procurement_category,
            name=result["item_category"],
            active=True
        )
    )

    suggested_standardized_item = (
        result.get("standardized_item")
        or result.get("suggested_standardized_item")
    )

    standardization_status = "PENDING"

    validation = validate_categorization(
        procurement_category,
        item_category
    )

    budget_object_data = result.get("budget_object") or {}
    budget_object = None
    if budget_object_data.get("record_id"):
        from .models import BudgetObject
        budget_object = BudgetObject.objects.filter(
            id=budget_object_data["record_id"], tenant=user.tenant, active=True
        ).first()

    ai_review = determine_compliance_status(
        result["confidence"]
    )

    final_status = validation["status"]
    final_notes = validation["message"]

    if final_status == "COMPLIANT":
        final_status = ai_review["status"]
        final_notes = ai_review["message"]

    budget_confidence = budget_object_data.get("confidence") or 0
    if budget_object is None or budget_confidence < 70:
        final_status = "MANUAL_REVIEW"
        final_notes = "Budget Object classification requires manual review."

    categorization = ItemCategorization.objects.create(
        ppmp_item=ppmp_item,
        suggested_procurement_category=procurement_category,
        suggested_budget_object=budget_object,
        budget_object_reasoning=budget_object_data.get("reasoning", ""),
        budget_object_confidence=budget_confidence,
        suggested_item_category=item_category,
        suggested_standardized_item=suggested_standardized_item,
        standardization_status=standardization_status,
        confidence_score=result["confidence"],
        ai_reasoning=result["reasoning"],
        compliance_status=final_status,
        compliance_notes=final_notes,
        analyzed_by=user,
        analyzed_item_name=ppmp_item.requested_product_name,
        analyzed_description=ppmp_item.specification,
        analyzed_unit=ppmp_item.unit,
    )

    create_audit_log(
        tenant=user.tenant,
        user=user,
        module="COMPLIANCE",
        action="PPMP_ITEM_ANALYZED",
        record_id=categorization.id,
        description=(
            f'PPMP item "{ppmp_item.requested_product_name}" '
            f'categorized as {item_category.name}'
        )
    )

    return categorization

