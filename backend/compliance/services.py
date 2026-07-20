from .models import (
    ItemKeyword,
    ProcurementKnowledgeBase
)

from django.utils import timezone

def detect_procurement_category(text):

    text = text.lower()

    infrastructure_keywords = [

        'construction',
        'building',
        'repair',
        'renovation',
        'road',
        'bridge',
        'covered court',
        'drainage'

    ]

    consulting_keywords = [

        'consultant',
        'consulting',
        'professional service',
        'training',
        'seminar',
        'research'

    ]
    

    for keyword in infrastructure_keywords:

        if keyword in text:

            return (
                'INFRASTRUCTURE',
                'Infrastructure Projects',
                95
            )
        
    for keyword in consulting_keywords:

        if keyword in text:

            return (
                'CONSULTING',
                'Professional Services',
                95
            )

    return (
        'GOODS',
        'General Goods',
        90
    )

def categorize_item(item_name):

    item = item_name.lower()

    keywords = ItemKeyword.objects.filter(
        active = True
    ).select_related(
        'item_category',
        'item_category__procurement_category'
    )

    for keyword in keywords:

        if keyword.keyword.lower() in item:

            return {

                'procurement_category':
                keyword.item_category.procurement_category.name,

                'item_category':
                keyword.item_category.name,

                'confidence':
                95,

                'reasoning':
                (
                    f'Item matched keyword '
                    f'"{keyword.keyword}"'
                )
            }

    return {

        'procurement_category':
        'GOODS',

        'item_category':
        'Office Supplies',

        'confidence':
        50,

        'reasoning':
        'No exact match found'
    }

def validate_categorization(procurement_category, item_category):

    if (item_category.procurement_category.id != procurement_category.id):

        return {
            'status': 'NON_COMPLIANT',
            'message': (
                f"{item_category.name} is not allowed "
                f"under {procurement_category.name}"
            )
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
            'message': (
                'AI confidence is moderate. '
                'Procurement staff review recommended.'
            )
        }

    return {
        'status': 'MANUAL_REVIEW',
        'message': (
            'AI confidence is low. '
            'Manual categorization required.'
        )
    }


# AI Model

def build_ngpa_context():

    records = (
        ProcurementKnowledgeBase.objects.filter(active = True)
    )

    context = ""

    for record in records:
        context += f"""

        Title: {record.title}
        Content: {record.content}
        Reference: {record.source_reference}

        ----------------
        """

    return context


def build_rfq_context(rfq):
    """
    Build a human-readable RFQ context for the AI assistant.
    """

    lines = []

    lines.append("CURRENT RFQ")
    lines.append("=" * 40)

    lines.append(f"RFQ Number: {rfq.rfq_number}")
    lines.append(f"Title: {rfq.title}")

    if rfq.description:
        lines.append(f"Description: {rfq.description}")

    lines.append(f"Status: {rfq.status}")

    lines.append(
        "Closing Date: " +
        timezone.localtime(
            rfq.closing_date
        ).strftime("%B %d, %Y %I:%M %p")
    )

    lines.append("")
    lines.append("PROCUREMENT ITEMS")
    lines.append("-" * 40)

    items = rfq.purchase_request.items.all()

    if not items.exists():
        lines.append("No procurement items found.")

    else:

        for index, item in enumerate(items, start=1):

            lines.append(f"{index}. {item.item_name}")
            lines.append(f"   Quantity: {item.quantity}")
            lines.append(f"   Unit: {item.unit}")

            if item.specification:
                lines.append(
                    f"   Specification: {item.specification}"
                )

            lines.append("")

    lines.append("=" * 40)

    return "\n".join(lines)

