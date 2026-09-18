from .models import (
    ProcurementKnowledgeBase
)
from django.utils import timezone


# AI Model
def build_ngpa_context():

    records = ProcurementKnowledgeBase.objects.filter(active = True)

    context = ""

    for record in records:
        context += f"""
        Title: {record.title}
        Type: {record.get_knowledge_type_display()}
        Content: {record.content}
        Reference: {record.source_reference}
        ----------------
        """

    return context

# AI Conversation Model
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
