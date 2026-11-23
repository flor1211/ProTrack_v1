"""Shared helpers for assembling PPMP and item context."""


def build_ppmp_item_context(ppmp):
    """Return ordered PPMP items, AI context, and item completeness issues."""
    prefetched_items = getattr(ppmp, "_prefetched_objects_cache", {}).get("items")
    if prefetched_items is not None:
        items = sorted(prefetched_items, key=lambda item: item.id)
    else:
        items = list(ppmp.items.select_related("product").order_by("id"))

    item_context = []
    incomplete = []
    for index, item in enumerate(items, start=1):
        name = item.product.name if item.product_id else item.requested_product_name
        fields = {
            "name": name,
            "specification": item.specification,
            "reason_or_purpose": item.reason,
            "quantity": item.quantity,
            "unit": item.unit,
            "estimated_unit_cost": str(item.estimated_unit_cost),
            "estimated_total_cost": str(item.estimated_total_cost),
        }
        missing = []
        if not name or not name.strip():
            missing.append("item name")
        if not item.specification or not item.specification.strip():
            missing.append("specification")
        if not item.reason or not item.reason.strip():
            missing.append("purpose / justification")
        if item.quantity is None or item.quantity <= 0:
            missing.append("positive quantity")
        if not item.unit or not item.unit.strip():
            missing.append("unit")
        if item.estimated_unit_cost is None or item.estimated_unit_cost < 0:
            missing.append("non-negative estimated unit cost")
        if missing:
            incomplete.append({"item": index, "missing": missing})
        item_context.append(fields)

    return items, item_context, incomplete
