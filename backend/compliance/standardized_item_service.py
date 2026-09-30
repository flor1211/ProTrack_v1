import json
from difflib import SequenceMatcher

import google.generativeai as genai

from .gemini_service import ai_model
from .models import StandardizedItem


def normalize_standardized_item_name(name):
    """
    Normalize a Standardized Item name for comparison.

    Example:
        " Laptop  Computer " -> "laptop computer"
        "LAPTOP"              -> "laptop"
    """

    if not name:
        return ""

    return " ".join(
        name.strip().lower().split()
    )


def get_candidate_standardized_items(
    proposed_name,
    tenant,
    item_category=None,
    exclude_id=None,
    limit=8,
):
    """
    Find a small number of potentially similar Standardized Items.

    We do NOT send the entire Standardized Item master list
    to Gemini. We first narrow the candidates locally.
    """

    normalized_proposed = normalize_standardized_item_name(
        proposed_name
    )

    queryset = StandardizedItem.objects.filter(
        tenant=tenant,
        active=True,
    )

    if item_category:
        queryset = queryset.filter(
            item_category=item_category
        )

    if exclude_id:
        queryset = queryset.exclude(
            id=exclude_id
        )

    candidates = []

    for item in queryset:

        normalized_existing = (
            normalize_standardized_item_name(
                item.name
            )
        )

        similarity = SequenceMatcher(
            None,
            normalized_proposed,
            normalized_existing,
        ).ratio()

        if similarity >= 0.40:
            candidates.append(
                {
                    "id": str(item.id),
                    "name": item.name,
                    "similarity": round(
                        similarity,
                        3
                    ),
                }
            )

    candidates.sort(
        key=lambda item: item["similarity"],
        reverse=True
    )

    return candidates[:limit]


def check_semantic_duplicate_standardized_item(
    proposed_name,
    tenant,
    item_category=None,
    exclude_id=None,
):
    """
    Check whether a proposed Standardized Item is equivalent
    to an existing Standardized Item.

    This performs:

        1. Exact normalized comparison
        2. Candidate search
        3. Gemini semantic comparison

    Returns a dictionary describing the result.
    """

    normalized_proposed = (
        normalize_standardized_item_name(
            proposed_name
        )
    )

    # ---------------------------------------------------------
    # 1. Validate input
    # ---------------------------------------------------------

    if not normalized_proposed:
        return {
            "is_duplicate": False,
            "matched_item_id": None,
            "matched_item_name": None,
            "confidence": 0,
            "reason": "Standardized Item name is required.",
        }

    # ---------------------------------------------------------
    # 2. Exact normalized duplicate check
    # ---------------------------------------------------------

    queryset = StandardizedItem.objects.filter(
        tenant=tenant,
        active=True,
    )

    if item_category:
        queryset = queryset.filter(
            item_category=item_category
        )

    if exclude_id:
        queryset = queryset.exclude(
            id=exclude_id
        )

    for existing_item in queryset:

        normalized_existing = (
            normalize_standardized_item_name(
                existing_item.name
            )
        )

        if normalized_existing == normalized_proposed:

            return {
                "is_duplicate": True,
                "matched_item_id": str(
                    existing_item.id
                ),
                "matched_item_name": (
                    existing_item.name
                ),
                "confidence": 100,
                "reason": (
                    "An existing Standardized Item "
                    "has the same normalized name."
                ),
            }

    # ---------------------------------------------------------
    # 3. Find possible semantic candidates
    # ---------------------------------------------------------

    candidates = get_candidate_standardized_items(
        proposed_name=proposed_name,
        tenant=tenant,
        item_category=item_category,
        exclude_id=exclude_id,
        limit=8,
    )

    if not candidates:

        return {
            "is_duplicate": False,
            "matched_item_id": None,
            "matched_item_name": None,
            "confidence": 0,
            "reason": (
                "No similar Standardized Items were found."
            ),
        }

    # ---------------------------------------------------------
    # 4. Prepare candidates for Gemini
    # ---------------------------------------------------------

    candidate_text = "\n".join(
        f'- ID: {candidate["id"]} | '
        f'Name: {candidate["name"]}'
        for candidate in candidates
    )

    prompt = f"""
You are validating a procurement Standardized Item.

A Standardized Item represents a GENERIC procurement identity.

Your task is to determine whether the proposed Standardized Item
represents the SAME generic procurement identity as one of the
existing Standardized Items.

PROPOSED STANDARDIZED ITEM:
{proposed_name}

EXISTING CANDIDATES:
{candidate_text}

RULES:

1. Mark duplicate=true only when the proposed item represents
   the same generic procurement identity as an existing item.

2. Minor wording differences can be considered equivalent.

Examples:

" Laptop Computer " -> "Laptop"
"Notebook Computer" -> "Laptop"

3. Do NOT mark an item as duplicate merely because they share
   a word.

Examples:

"Laptop" != "Laptop Bag"
"Printer" != "3D Printer"
"Computer" != "Computer Table"

4. Preserve important distinctions between different procurement
   item types.

5. Do not invent an existing Standardized Item.

6. If none of the candidates represent the same generic
   procurement identity, return duplicate=false.

7. Return ONLY valid JSON.

Return this exact structure:

{{
    "duplicate": true,
    "matched_item_id": "existing-id",
    "matched_item_name": "existing name",
    "confidence": 95,
    "reason": "Brief explanation"
}}

OR:

{{
    "duplicate": false,
    "matched_item_id": null,
    "matched_item_name": null,
    "confidence": 0,
    "reason": "Brief explanation"
}}

Confidence must be an integer from 0 to 100.
"""

    # ---------------------------------------------------------
    # 5. Ask Gemini
    # ---------------------------------------------------------

    try:

        model = genai.GenerativeModel(
            ai_model
        )

        response = model.generate_content(
            prompt
        )

        response_text = response.text.strip()

        # Remove markdown code fences if Gemini returns them
        if response_text.startswith("```json"):
            response_text = (
                response_text
                .replace("```json", "", 1)
                .replace("```", "")
                .strip()
            )

        result = json.loads(
            response_text
        )

        return {
            "is_duplicate": bool(
                result.get("duplicate", False)
            ),
            "matched_item_id": result.get(
                "matched_item_id"
            ),
            "matched_item_name": result.get(
                "matched_item_name"
            ),
            "confidence": int(
                result.get("confidence", 0)
            ),
            "reason": result.get(
                "reason",
                ""
            ),
        }

    except Exception as error:

        return {
            "is_duplicate": False,
            "matched_item_id": None,
            "matched_item_name": None,
            "confidence": 0,
            "reason": (
                "Semantic duplicate checking "
                f"could not be completed: {error}"
            ),
        }