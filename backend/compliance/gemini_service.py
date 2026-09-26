import json

import google.generativeai as genai

from django.conf import settings

from .context_service import (
    build_ngpa_context,
)

from .models import (
    ProcurementCategory,
    StandardizedItem,
)

genai.configure(
    api_key=settings.GEMINI_API_KEY
)

ai_model = 'gemini-3.5-flash-lite'

def get_available_categories(tenant):

    categories = []
    procurement_categories = (
        ProcurementCategory.objects
        .filter(active=True)
        .prefetch_related(
            'item_categories'
        )
    )

    for procurement in procurement_categories:
        item_categories = (
            procurement.item_categories
            .filter(
                tenant=tenant,
                active=True
            )
        )

        categories.append({
            'procurement_category': procurement.name,
            'item_categories': [
                item.name
                for item in item_categories
            ]
        })
    return categories

def categorize_product_with_ai(product_name, specification, reason, tenant):

    ngpa_context = build_ngpa_context()

    available_categories = get_available_categories(tenant)

    standardized_items = list(
        StandardizedItem.objects.filter(
            tenant=tenant,
            active=True
        ).values_list(
            "name",
            flat=True
        )
    )

    standardized_item_list = "\n".join(
        f"- {name}"
        for name in standardized_items
    )

    model = genai.GenerativeModel(ai_model)

    prompt = f"""
        You are a procurement compliance expert.

        Your task is to classify a PRODUCT that will be added to
        the institutional Product List.

        Reference Knowledge Base:
        {ngpa_context}

        Available Categories:
        {json.dumps(available_categories, indent=2)}

        Product:
        {product_name}

        Specification:
        {specification or "Not provided"}

        Reason / Purpose:
        {reason or "Not provided"}

        KNOWLEDGE BASE RULES:
        - Use the Reference Knowledge Base as the primary reference
          for procurement rules and guidance.
        - Apply only knowledge that is relevant to the product.
        - Do not invent procurement rules, requirements, or classifications.
        - If the Knowledge Base does not contain relevant information,
          base the classification only on the provided product information
          and Available Categories.

        PRODUCT INFORMATION RULES:

        - Use the Product Name as the primary identifier of the item.
        - Use the Specification as supporting information to understand the item's intended characteristics.
        - Use the Reason / Purpose as supporting context.
        - Do NOT treat the Specification as a new product name.
        - Do NOT copy brand names, model numbers, sizes, colors, or technical specifications into the Standardized Item name.
        - Do NOT let the Reason / Purpose override the actual identity of the product.
        - The Standardized Item must remain a generic item name.
        - If Specification or Reason / Purpose is missing, classify the product using the available information.
       
        CATEGORIZATION RULES:

        1. Select ONLY a procurement category and item category
           that exist in the Available Categories.

        2. Do NOT create, invent, rename, or modify category names.

        3. The selected item category MUST belong to the selected
           procurement category.

        4. Follow the applicable NGPA rules and guidance provided
           in the Reference Knowledge Base.

        5. Provide a confidence score from 0 to 100.

        6. Explain the reasoning for the classification.

        STANDARDIZED ITEM RULES:

        You must identify the standardized item represented by the product.

        You MUST choose the standardized item from the provided list
        of existing standardized items.

        DO NOT create, invent, rename, or modify standardized item names.

        If the product clearly corresponds to an existing standardized
        item, return that exact standardized item name.

        Examples:

        "27 inch monitor" -> "Monitor"
        "Laptop Computer" -> "Laptop"
        "ASUS Laptop RTX" -> "Laptop"
        "Apple MacBook Laptop" -> "Laptop"

        Available Standardized Items:

        {standardized_item_list}

        If none of the available standardized items appropriately
        represents the product:

        - standardized_item MUST be null.
        - suggested_standardized_item MUST contain a concise,
          generic standardized name for the product.
        - Do NOT copy brand names, model numbers, sizes, colors,
          or unnecessary specifications into the suggested name.
        - The suggested name must represent the general item type.

        Examples:

        "27-inch Monitor" -> standardized_item: "Monitor"

        "ASUS ROG Laptop RTX 5070" -> standardized_item: "Laptop"

        "3D Printer" -> standardized_item: null -> suggested_standardized_item: "3D Printer"

        Return JSON ONLY.

        Do not include:
        - Markdown
        - Code fences
        - Explanations outside the JSON
        - Additional fields

        Return this exact format:

        {{
            "procurement_category": "",
            "item_category": "",
            "standardized_item": null,
            "suggested_standardized_item": null,
            "confidence": 0,
            "reasoning": ""
        }}

        Confidence must be an integer from 0 to 100.
    """

    response = model.generate_content(prompt)

    text = response.text.strip()

    if text.startswith("```json"):
        text = (
            text.replace("```json", "")
                .replace("```", "")
                .strip()
        )

    return json.loads(text)

def categorize_item_with_ai(item_name, tenant):

    ngpa_context = (build_ngpa_context())

    available_categories = (get_available_categories(tenant))

    standardized_items = list(
        StandardizedItem.objects.filter(
            tenant=tenant,
            active=True
        ).values_list(
            "name",
            flat=True
        )
    )

    standardized_item_list = "\n".join(
        f"- {name}"
        for name in standardized_items
    )

    model = genai.GenerativeModel(ai_model)

    prompt = f"""
                You are a procurement compliance expert.

                Reference Knowledge Base: {ngpa_context}
                Available Categories: {json.dumps(
                    available_categories,
                    indent=2
                )}
                Procurement Item: {item_name}

                KNOWLEDGE BASE RULES:
                - Use the Reference Knowledge Base as the primary reference
                for procurement rules and guidance.
                - Apply only knowledge that is relevant to the procurement item.
                - Do not invent procurement rules, requirements, or classifications.
                - If the Knowledge Base does not contain relevant information,
                base the classification only on the provided item information
                and Available Categories.

                CATEGORIZATION RULES:

                1. Select ONLY a procurement category and item category
                that exist in the Available Categories.
                2. Do NOT create, invent, rename, or modify category names.
                3. The selected item category MUST belong to the selected
                procurement category.
                4. Follow the applicable NGPA rules and guidance provided
                in the Reference Knowledge Base.
                5. Provide a confidence score from 0 to 100.
                6. Explain the reasoning for the classification.

                STANDARDIZED ITEM RULES:

                You must identify the standardized item represented by the procurement item.
                You MUST choose the standardized item from the provided list of existing standardized items.
                DO NOT create, invent, rename, or modify a standardized item name.

                If the procurement item clearly corresponds to an existing standardized item, return that exact standardized item name.

                Examples:
                "27 inch monitor" -> "Monitor"
                "Laptop Computer" -> "Laptop"
                "ASUS Laptop RTX" -> "Laptop"
                "Apple MacBook Laptop" -> "Laptop"

                Available Standardized Items:
                {standardized_item_list}

                If none of the available standardized items appropriately represents the procurement item:

                - standardized_item MUST be null.
                - suggested_standardized_item MUST contain a concise, generic standardized name for the procurement item.
                - Do NOT copy brand names, model numbers, sizes, colors, or unnecessary specifications into the suggested name.
                - The suggested name must represent the general item type.

                Examples:

                "27-inch Monitor" → standardized_item: "Monitor"
                "ASUS ROG Laptop RTX 5070" → standardized_item: "Laptop"
                "3D Printer" → standardized_item: null, suggested_standardized_item: "3D Printer"

                Return JSON ONLY:

                Do not include:
                - Markdown
                - Code fences
                - Explanations outside the JSON
                - Additional fields

                {{
                    "procurement_category":"",
                    "item_category":"",
                    "standardized_item":null,
                    "suggested_standardized_item": null,
                    "confidence":0,
                    "reasoning":""
                }}

                Confidence must be an integer from 0 to 100

            """
    
    response = model.generate_content(prompt)

    text = response.text.strip()

    if text.startswith("```json"):

        text = (
            text.replace("```json", "")
                .replace("```","")
                .strip()
            )
        
    return json.loads(text)

def categorize_items_with_ai(items, tenant):

    ngpa_context = (build_ngpa_context())
    available_categories = (get_available_categories(tenant))

    standardized_items = list(
        StandardizedItem.objects.filter(
            tenant=tenant,
            active=True
        ).values_list(
            "name",
            flat=True
        )
    )

    standardized_item_list = "\n".join(
        f"- {name}"
        for name in standardized_items
    )

    model = genai.GenerativeModel(ai_model)

    items_text = "\n\n".join(
        [
            f"""
            ID: {item["id"]}
            Item: {item["item_name"]}
            Description: {item.get("description", "")}
            """
            for item in items
        ]
    )

    prompt = f"""
        You are a procurement compliance expert.

        Reference Knowledge Base: {ngpa_context}
        Available Categories:  {json.dumps(available_categories, indent=2)}
        Procurement Items: {items_text}

        KNOWLEDGE BASE RULES:
        - Use the Reference Knowledge Base as the primary reference
        for procurement rules and guidance.
        - Apply only knowledge that is relevant to each procurement item.
        - Do not invent procurement rules, requirements, or classifications.
        - If the Knowledge Base does not contain relevant information,
        base the classification only on the provided item information
        and Available Categories.

        CATEGORIZATION RULES:

        1. Analyze EVERY procurement item provided.
        2. Select ONLY a procurement category and item category
        that exist in the Available Categories.
        3. Do NOT create, invent, rename, or modify category names.
        4. The selected item category MUST belong to the selected
        procurement category.
        5. Follow the applicable NGPA rules and guidance provided
        in the Reference Knowledge Base.
        6. Provide a confidence score from 0 to 100 for EVERY item.
        7. Explain the reasoning for EVERY item.
        8. Do NOT skip, merge, or duplicate procurement items.
        9. Return exactly ONE result for EACH procurement item.

        STANDARDIZED ITEM RULES:

        - You MUST choose the standardized item from the provided list.
        - Do not create, invent, rename, or modify standardized item names.
        - Return the exact standardized item name from the list.
    
        Examples:
            "27 inch monitor" -> "Monitor"
            "Laptop Computer" -> "Laptop"
            "ASUS Laptop RTX" -> "Laptop"
            "Apple MacBook Laptop" -> "Laptop"

        Available Standardized Items:
        {standardized_item_list}


        If none of the available standardized items appropriately represents the procurement item:

        - standardized_item MUST be null.
        - suggested_standardized_item MUST contain a concise, generic standardized name for the procurement item.
        - Do NOT copy brand names, model numbers, sizes, colors, or unnecessary specifications into the suggested name.
        - The suggested name must represent the general item type.

        Examples:

        "27-inch Monitor" → standardized_item: "Monitor"
        "ASUS ROG Laptop RTX 5070" → standardized_item: "Laptop"
        "3D Printer" → standardized_item: null, suggested_standardized_item: "3D Printer"


        Return JSON ONLY.

        Do not include:
        - Markdown
        - Code fences
        - Explanations outside the JSON
        - Additional fields

        Return this format:
        [
            {{
                "id":"",
                "procurement_category":"",
                "item_category":"",
                "standardized_item": null,
                "confidence":0,
                "reasoning":""
            }}
        ]

        IMPORTANT:

        - The "id" MUST exactly match the ID provided for each procurement item.
        - Do not change or invent item IDs.
        - The number of results MUST equal the number of procurement items provided.
        - Every procurement item MUST have its own result.

        Confidence must be an integer from 0 to 100.
        """

    response = model.generate_content(prompt)

    text = response.text.strip()

    if text.startswith("```json"):

        text = (
            text.replace("```json", "")
                .replace("```","")
                .strip()
            )
        
    return json.loads(text)
