import json

import google.generativeai as genai

from django.conf import settings

from .context_service import (
    build_ngpa_context,
)

from .models import (
    ProcurementCategory,
    ItemCategory,
    StandardizedItem,
)

genai.configure(
    api_key=settings.GEMINI_API_KEY
)

def get_available_categories():

    categories = []

    procurement_categories = (
        ProcurementCategory.objects.prefetch_related('item_categories')
    )

    for procurement in procurement_categories:

        categories.append({

            'procurement_category': procurement.name,
            'item_categories': [
                item.name
                for item in procurement.item_categories.all()
            ]

        })

    return categories

def categorize_item_with_ai(item_name):

    ngpa_context = (build_ngpa_context())

    available_categories = (get_available_categories())

    standardized_items = list(
        StandardizedItem.objects.filter(
            active = True
        ).values_list(
            "name",
            flat = True
        )
    )

    standardized_item_list = "\n".join(
        f"- {name}"
        for name in standardized_items
    )

    model = genai.GenerativeModel('gemini-3.5-flash-lite')

    prompt = f"""
                You are a procurement compliance expert.

                Reference Knowledge Base: {ngpa_context}
                Available Categories: {json.dumps(
                    available_categories,
                    indent=2
                )}
                Procurement Item: {item_name}

                Instructions:

                1. Select ONLY from the availabe categories.
                2. Follow NGPA rules.
                3. Provide confidence score.
                4. Explain reasoning.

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

def categorize_items_with_ai(items):

    ngpa_context = (build_ngpa_context())
    available_categories = (get_available_categories())

    standardized_items = list(
        StandardizedItem.objects.filter(
            active = True
        ).values_list(
            "name",
            flat = True
        )
    )

    standardized_item_list = "\n".join(
        f"- {name}"
        for name in standardized_items
    )

    model = genai.GenerativeModel('gemini-3.5-flash-lite')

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

        Instructions:
        1. Analyze EVERY procurement item.
        2. Select ONLY from the available categories.
        3. Follow NGPA procurement rules.
        4. Provide a confidence score.
        5. Explain your reasoning.
        6. Identify the standardized item for EVERY procurement item.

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
