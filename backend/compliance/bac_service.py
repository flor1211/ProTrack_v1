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