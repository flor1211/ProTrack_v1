def generate_bac_recommendation(
    overall_risk,
    non_compliant_items,
    average_confidence
):
    
    if non_compliant_items > 0:

        return {
            'recommendation': 'RECOMMNEDED_REJECTION',
            'reason': (
                'One or more items are non-compliant.'
            )
        }
    
    if overall_risk == 'HIGH':

        return {
            'recommendation': 'REVIEW_REQUIRED',
            'reason': (
                'High risk assessment required BAC review.'
            )
        }
    
    if average_confidence < 85:
        
        return {
            'recommendation': 'REVIEW_REQUIRED',
            'reason':  (
                'AI confidence is low. Manual verification recommended.'
            )
        }
    
    return {
        'recommendation': 'RECOMMENDED_APPROVAL',
        'reason': 'All items are compliant and confidence is high.'
    }


def generate_executive_summary(
    purchase_request,
    recommendation,
    overall_risk,
    average_confidence,
    compliant_items,
    total_items,
    findings,
):

    findings_count = len(findings)

    summary = (
        f"The AI analyzed {total_items} procurement item"
        f"{'' if total_items == 1 else 's'} "
        f"with an average confidence of {average_confidence}%.\n\n"

        f"{compliant_items} out of {total_items} item"
        f"{'' if total_items == 1 else 's'} "
        f"were classified as compliant.\n\n"

        f"Based on the configured procurement rules, "
        f"{recommendation['recommended_method']} "
        f"is the recommended procurement method.\n\n"

        f"The overall procurement risk is assessed as "
        f"{overall_risk}."
    )

    if findings_count > 0:

        summary += (
            f"\n\nThe AI identified {findings_count} finding"
            f"{'' if findings_count == 1 else 's'} "
            "that should be reviewed by the BAC."
        )

    else:

        summary += (
            "\n\nNo significant procurement compliance issues "
            "were detected."
        )

    summary += (
        "\n\nThis assessment serves as decision support only. "
        "Final procurement decisions remain the responsibility "
        "of the Bids and Awards Committee (BAC)."
    )

    return summary
    