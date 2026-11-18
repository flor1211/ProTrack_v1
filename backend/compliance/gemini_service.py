import json

import google.generativeai as genai

from django.conf import settings

from .context_service import (
    build_ngpa_context,
)

from .models import (
    BudgetObject,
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

def get_available_budget_objects(tenant):
    return list(
        BudgetObject.objects.filter(tenant=tenant, active=True)
        .order_by("code")
        .values("id", "code", "name", "description")
    )


def resolve_budget_object_recommendation(recommendation, tenant):
    """Resolve an AI code only against active Budget Objects for this tenant."""
    if not isinstance(recommendation, dict):
        recommendation = {}

    code = recommendation.get("code")
    budget_record = None
    if isinstance(code, str) and code.strip():
        budget_record = BudgetObject.objects.filter(
            tenant=tenant, active=True, code=code.strip()
        ).first()

    try:
        confidence = float(recommendation.get("confidence", 0))
        if not 0 <= confidence <= 100:
            raise ValueError
    except (TypeError, ValueError):
        confidence = 0
        budget_record = None

    reasoning = str(recommendation.get("reasoning") or "")
    if code and budget_record is None:
        reasoning = (reasoning + " AI classification did not match an active Budget Object configured for this tenant.").strip()

    return {
        "code": budget_record.code if budget_record else None,
        "name": budget_record.name if budget_record else None,
        "reasoning": reasoning,
        "confidence": confidence,
        "record_id": str(budget_record.id) if budget_record else None,
    }


def categorize_product_with_ai(product_name, specification, reason, tenant, unit=None):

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

    available_budget_objects = get_available_budget_objects(tenant)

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

        Unit:
        {unit or "Not provided"}

        Available Budget Objects (select only by code; IDs are reference data):
        {json.dumps(available_budget_objects, indent=2, default=str)}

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

        BUDGET OBJECT CLASSIFICATION RULES:
        - Budget Object is a separate financial classification from Procurement Category.
        - Consider product name, specification, purpose, unit, procurement/item category,
          and relevant official procurement/budget guidance in the Reference Knowledge Base.
        - Distinguish equipment, supplies, services, and other applicable classifications.
        - Do not assign Capital Outlay solely because an item is equipment-related.
        - Do not use MOOE as a default when uncertain.
        - Select only a code from Available Budget Objects for this tenant.
        - If there is insufficient evidence, or no suitable active option exists,
          return budget_object.code as null, explain the uncertainty, and use low confidence.
        - Provide budget_object.reasoning and an independent budget_object.confidence
          from 0 to 100. Low confidence means manual review is required.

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
            "budget_object": {{
                "code": null,
                "reasoning": "",
                "confidence": 0
            }},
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

    result = json.loads(text)
    if not isinstance(result, dict):
        raise ValueError("Gemini categorization response must be a JSON object.")

    # Resolve only by an active code in this tenant. Never trust a model supplied ID.
    result["budget_object"] = resolve_budget_object_recommendation(
        result.get("budget_object"), tenant
    )
    if not available_budget_objects:
        result["budget_object"]["reasoning"] = (
            "No active Budget Objects are configured for this tenant. "
            + result["budget_object"]["reasoning"]
        ).strip()

    return result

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

    available_budget_objects = get_available_budget_objects(tenant)

    model = genai.GenerativeModel(ai_model)

    prompt = f"""
                You are a procurement compliance expert.

                Reference Knowledge Base: {ngpa_context}
                Available Categories: {json.dumps(
                    available_categories,
                    indent=2
                )}
                Procurement Item: {item_name}
                Available Budget Objects: {json.dumps(available_budget_objects, indent=2, default=str)}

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

                Budget Object is distinct from Procurement Category. Classify it using
                the item, available specifications/purpose (if provided), and relevant
                Knowledge Base guidance. Do not assign CO solely because an item is
                equipment and do not default uncertain cases to MOOE. Select only an
                available tenant Budget Object code. If uncertain or no options exist,
                return code null with low confidence and explain why. Return independent
                Budget Object reasoning and confidence (0-100).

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
                    "budget_object": {{"code": null, "reasoning": "", "confidence": 0}},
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
        
    result = json.loads(text)
    if not isinstance(result, dict):
        raise ValueError("Gemini categorization response must be a JSON object.")
    result["budget_object"] = resolve_budget_object_recommendation(
        result.get("budget_object"), tenant
    )
    if not available_budget_objects:
        result["budget_object"]["reasoning"] = (
            "No active Budget Objects are configured for this tenant. "
            + result["budget_object"]["reasoning"]
        ).strip()
    return result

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

    available_budget_objects = get_available_budget_objects(tenant)

    model = genai.GenerativeModel(ai_model)

    items_text = "\n\n".join(
        [
            f"""
            ID: {item["id"]}
            Item: {item["item_name"]}
            Description: {item.get("description", "")}
            Unit: {item.get("unit", "Not provided")}
            Purpose: {item.get("reason", "Not provided")}
            """
            for item in items
        ]
    )

    prompt = f"""
        You are a procurement compliance expert.

        Reference Knowledge Base: {ngpa_context}
        Available Categories:  {json.dumps(available_categories, indent=2)}
        Procurement Items: {items_text}
        Available Budget Objects: {json.dumps(available_budget_objects, indent=2, default=str)}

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

        For each item, classify Budget Object separately from Procurement Category.
        Consider item, description/specification, purpose, unit, and relevant Knowledge
        Base guidance. Do not assign CO solely because it is equipment and never default
        uncertain cases to MOOE. Select only an active code in Available Budget Objects.
        If uncertain or no option exists, return null code with low confidence and a
        reason. Include an independent budget_object confidence (0-100).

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
                "budget_object": {{"code": null, "reasoning": "", "confidence": 0}},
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
        
    results = json.loads(text)
    if not isinstance(results, list):
        raise ValueError("Gemini batch categorization response must be a JSON array.")
    for result in results:
        if isinstance(result, dict):
            result["budget_object"] = resolve_budget_object_recommendation(
                result.get("budget_object"), tenant
            )
            if not available_budget_objects:
                result["budget_object"]["reasoning"] = (
                    "No active Budget Objects are configured for this tenant. "
                    + result["budget_object"]["reasoning"]
                ).strip()
    return results
