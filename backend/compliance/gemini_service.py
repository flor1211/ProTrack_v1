import json

import google.generativeai as genai

from django.conf import settings

from .context_service import (
    build_ngpa_context,
)

from .models import (
    ProcurementCategory,
    ItemCategory
)

genai.configure(
    api_key=settings.CATEGORIZATION_API_KEY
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

    model = genai.GenerativeModel('gemini-3.5-flash')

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

                Return JSON ONLY:

                {{
                    "procurement_category":"",
                    "item_category":"",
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
    model = genai.GenerativeModel('gemini-3.5-flash')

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

        Return JSON ONLY.

        Return this format:
        [
            {{
                "id":"",
                "procurement_category":"",
                "item_category":"",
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
