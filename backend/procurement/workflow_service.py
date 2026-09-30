WORKFLOW_TYPE_MAP = {

    # Competitive / bidding processes
    "COMPETITIVE_BIDDING": {
        "workflow_type": "BIDDING",
        "label": "Competitive Bidding",
        "rfq": False,
    },

    "LIMITED_SOURCE_BIDDING": {
        "workflow_type": "LIMITED_SOURCE_BIDDING",
        "label": "Limited Source Bidding",
        "rfq": False,
    },

    "COMPETITIVE_DIALOGUE": {
        "workflow_type": "COMPETITIVE_DIALOGUE",
        "label": "Competitive Dialogue",
        "rfq": False,
    },

    "UNSOLICITED_OFFER_WITH_BID_MATCHING": {
        "workflow_type": "BID_MATCHING",
        "label": "Unsolicited Offer with Bid Matching",
        "rfq": False,
    },

    # Direct procurement processes
    "DIRECT_CONTRACTING": {
        "workflow_type": "DIRECT_CONTRACTING",
        "label": "Direct Contracting",
        "rfq": False,
    },

    "DIRECT_ACQUISITION": {
        "workflow_type": "DIRECT_ACQUISITION",
        "label": "Direct Acquisition",
        "rfq": False,
    },

    "REPEAT_ORDER": {
        "workflow_type": "REPEAT_ORDER",
        "label": "Repeat Order",
        "rfq": False,
    },

    # Small Value Procurement
    "SMALL_VALUE_PROCUREMENT": {
        "workflow_type": "SMALL_VALUE_PROCUREMENT",
        "label": "Small Value Procurement",
        "rfq": "OPTIONAL",
    },

    # Negotiated procurement
    "NEGOTIATED_PROCUREMENT": {
        "workflow_type": "NEGOTIATED_PROCUREMENT",
        "label": "Negotiated Procurement",
        "rfq": False,
    },

    # Special processes
    "DIRECT_SALES": {
        "workflow_type": "DIRECT_SALES",
        "label": "Direct Sales",
        "rfq": False,
    },

    "DIRECT_PROCUREMENT_STI": {
        "workflow_type": "DIRECT_PROCUREMENT_STI",
        "label": "Direct Procurement for Science, Technology and Innovation",
        "rfq": False,
    },
}


def dispatch_procurement_workflow(activity):
    """
    Determine the configured procurement workflow
    based on the approved procurement method.

    This function does not create RFQs, quotations,
    evaluations, purchase orders, or other records.
    """

    if not activity:
        return {
            "success": False,
            "workflow_type": "MANUAL_REVIEW",
            "reason": "Procurement Activity not found.",
        }

    # Workflow may only be dispatched after the
    # procurement method has been approved.
    valid_statuses = {
        "MODE_APPROVED",
        "AWAITING_BAC",
        "BAC_IN_PROGRESS",
        "IN_PROGRESS",
        "AWARD_RECOMMENDED",
        "AWARDED",
    }

    if activity.status not in valid_statuses:
        return {
            "success": False,
            "workflow_type": "MANUAL_REVIEW",
            "reason": (
                "Procurement workflow can only be dispatched "
                "after the procurement method has been approved."
            ),
            "status": activity.status,
        }

    method = activity.procurement_method

    if not method:
        return {
            "success": False,
            "workflow_type": "MANUAL_REVIEW",
            "reason": "No procurement method has been assigned.",
            "status": activity.status,
        }

    workflow = WORKFLOW_TYPE_MAP.get(method)

    if not workflow:
        return {
            "success": False,
            "workflow_type": "MANUAL_REVIEW",
            "reason": (
                f"No workflow is configured for procurement method "
                f"'{method}'."
            ),
            "status": activity.status,
        }

    return {
        "success": True,
        "workflow_type": workflow["workflow_type"],
        "label": workflow["label"],
        "rfq": workflow["rfq"],
        "procurement_method": method,
        "status": activity.status,
        "requires_bac": activity.requires_bac,
    }
