from .models import (
    ItemKeyword
)

# okay to remove - legacy code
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


# okay to remove - legacy code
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

