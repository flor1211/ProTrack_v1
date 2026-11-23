import hashlib
import json
import math
import re
import time
from collections import Counter

import google.generativeai as genai
import grpc
from django.conf import settings
from django.core.exceptions import ValidationError as DjangoValidationError
from google.api_core.exceptions import DeadlineExceeded, GatewayTimeout

from compliance.uacs_service import (
    UACS_CLASSIFICATION_DISPLAY,
    eligible_uacs_object_codes,
    eligible_uacs_sub_object_codes,
    validate_uacs_object_code_selection,
    validate_uacs_sub_object_code_selection,
)
from .ppmp_context import build_ppmp_item_context


AI_MODEL = "gemini-3.5-flash-lite"
MAX_GEMINI_REQUEST_ATTEMPTS = 3
GEMINI_RETRY_BACKOFF_SECONDS = (2, 4)
MAX_UACS_CANDIDATES = None
GEMINI_MAX_OUTPUT_TOKENS = 512

UACS_RECOMMENDATION_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "object_code_candidate_id": {"type": "STRING", "nullable": True},
        "sub_object_code_candidate_id": {"type": "STRING", "nullable": True},
        "reasoning": {"type": "STRING"},
        "recommendation_status": {
            "type": "STRING",
            "enum": ["RECOMMENDED", "NO_RECOMMENDATION"],
        },
    },
    "required": [
        "object_code_candidate_id",
        "sub_object_code_candidate_id",
        "reasoning",
        "recommendation_status",
    ],
}
_UACS_RESPONSE_FIELDS = frozenset(UACS_RECOMMENDATION_SCHEMA["required"])


def _parse_gemini_json_object(raw_text):
    """Parse one complete JSON object, optionally enclosed by one Markdown fence."""
    if not isinstance(raw_text, str) or not raw_text.strip():
        raise InvalidAIRecommendation("Gemini returned an empty response; JSON is incomplete.")

    text = raw_text.strip()
    if text.startswith("```"):
        match = re.fullmatch(r"```(?:json)?\s*\r?\n([\s\S]*?)\r?\n```", text, flags=re.I)
        if match is None:
            raise InvalidAIRecommendation(
                "Gemini returned an unclosed or malformed Markdown code fence."
            )
        text = match.group(1).strip()
    elif "```" in text:
        raise InvalidAIRecommendation(
            "Gemini response must contain only JSON or one complete Markdown code fence."
        )

    try:
        result = json.loads(text)
    except json.JSONDecodeError as exc:
        if exc.pos >= len(text) or exc.msg.startswith(("Unterminated", "Expecting value")) and exc.pos >= len(text.rstrip()):
            detail = "incomplete or truncated"
        else:
            detail = "malformed"
        raise InvalidAIRecommendation(f"Gemini returned {detail} JSON.") from exc
    except TypeError as exc:
        raise InvalidAIRecommendation("Gemini returned malformed JSON.") from exc

    if not isinstance(result, dict):
        raise InvalidAIRecommendation("Gemini response must be a JSON object.")
    missing = _UACS_RESPONSE_FIELDS.difference(result)
    unexpected = set(result).difference(_UACS_RESPONSE_FIELDS)
    if missing:
        raise InvalidAIRecommendation("Gemini response is missing required fields.")
    if unexpected:
        raise InvalidAIRecommendation("Gemini response has unexpected fields.")
    return result


def _response_was_truncated(response):
    """Return whether Gemini metadata says generation stopped at its token limit."""
    candidates = getattr(response, "candidates", None) or []
    if not candidates:
        return False
    finish_reason = getattr(candidates[0], "finish_reason", None)
    max_tokens_reason = genai.protos.Candidate.FinishReason.MAX_TOKENS
    return finish_reason == max_tokens_reason or getattr(finish_reason, "name", None) == "MAX_TOKENS"

_STOP_WORDS = {
    "and", "the", "for", "with", "from", "into", "that", "this", "are",
    "was", "were", "will", "have", "has", "its", "their", "each", "all",
    "item", "items", "project", "procurement", "purchase", "supply", "supplies",
    "purpose", "provide", "providing", "including", "related", "required",
}


class UACSAnalysisError(Exception):
    """Base exception for expected UACS analysis failures."""


class MissingPPMPContext(UACSAnalysisError):
    pass


class NoEligibleUACSCandidates(UACSAnalysisError):
    pass


class InvalidAIRecommendation(UACSAnalysisError):
    pass


def build_ppmp_uacs_context(ppmp):
    """Build one consolidated context for a PPMP and all of its items."""
    items, item_context, _incomplete = build_ppmp_item_context(ppmp)
    if not items:
        raise MissingPPMPContext("Add at least one PPMP Item before UACS analysis.")

    has_context = any((
        (ppmp.project_description or "").strip(),
        (ppmp.remarks or "").strip(),
        any(
            (entry.get("name") or "").strip()
            or (entry.get("specification") or "").strip()
            or (entry.get("reason_or_purpose") or "").strip()
            for entry in item_context
        ),
    ))
    if not has_context:
        raise MissingPPMPContext("The PPMP has no usable description, purpose, or item details.")

    return {
        "ppmp_number": ppmp.ppmp_number or str(ppmp.pk),
        "fiscal_year": ppmp.fiscal_year,
        "ppmp_type": ppmp.ppmp_type,
        "project_description": ppmp.project_description or "",
        "purpose_or_justification": ppmp.remarks or "",
        "items": item_context,
    }


def _normalized_tokens(value):
    normalized = []
    for token in re.findall(r"[a-z]{3,}", str(value or "").lower()):
        if token in _STOP_WORDS:
            continue
        if len(token) > 4 and token.endswith("ies"):
            token = token[:-3] + "y"
        elif len(token) > 4 and token.endswith("s") and not token.endswith("ss"):
            token = token[:-1]
        normalized.append(token)
    return normalized


def _tokens(value):
    return set(_normalized_tokens(value))


def rank_uacs_candidates(context, candidates, limit=None):
    """Rank eligible rows lexically against whole-PPMP context, then cap the prompt set."""
    context_text = " ".join((
        context.get("project_description", ""),
        context.get("purpose_or_justification", ""),
        json.dumps(context.get("items", []), ensure_ascii=False),
    ))
    context_term_counts = Counter(_normalized_tokens(context_text))
    context_terms = set(context_term_counts)
    candidate_terms = {
        candidate.pk: {
            "object_code": _tokens(candidate.object_code),
            "group": _tokens(candidate.group),
            "sub_class": _tokens(candidate.sub_class),
        }
        for candidate in candidates
    }
    document_frequency = Counter(
        term
        for fields in candidate_terms.values()
        for term in set().union(*fields.values())
    )
    total = max(len(candidates), 1)

    def score(candidate):
        fields = candidate_terms[candidate.pk]
        weights = {"object_code": 4.0, "group": 2.0, "sub_class": 1.0}
        return sum(
            max(weights[field] for field, terms in fields.items() if term in terms)
            * min(context_term_counts[term], 3)
            * (math.log((total + 1) / (document_frequency[term] + 1)) + 1)
            for term in set().union(*fields.values()).intersection(context_terms)
        )

    ranked = sorted(
        candidates,
        key=lambda candidate: (
            -score(candidate),
            (candidate.object_code or "").casefold(),
            str(candidate.pk),
        ),
    )

    if limit is None:
        return ranked

    return ranked[:max(1, limit)]


def ppmp_uacs_context_fingerprint(context):
    serialized = json.dumps(
        context,
        sort_keys=True,
        ensure_ascii=False,
        separators=(",", ":"),
    )
    return hashlib.sha256(serialized.encode("utf-8")).hexdigest()


def retrieve_ranked_uacs_candidates(context, limit=None):
    eligible = list(eligible_uacs_object_codes())
    if not eligible:
        raise NoEligibleUACSCandidates("No eligible UACS Object Codes are available.")
    return rank_uacs_candidates(context, eligible, limit=limit)


def serialize_uacs_candidate(candidate):
    return {
        "id": str(candidate.pk),
        "object_code": candidate.object_code,
        "uacs_code": candidate.uacs_code,
        "classification": UACS_CLASSIFICATION_DISPLAY.get(candidate.sub_class),
        "sub_class": candidate.sub_class,
        "group": candidate.group,
    }


def _is_transient_gemini_deadline(exc):
    if isinstance(exc, (GatewayTimeout, DeadlineExceeded)):
        return True
    return (
        isinstance(exc, grpc.RpcError)
        and exc.code() == grpc.StatusCode.DEADLINE_EXCEEDED
    )


def _generate_content_with_retry(model, prompt, timeout_seconds, retry_callback=None):
    for attempt in range(1, MAX_GEMINI_REQUEST_ATTEMPTS + 1):
        try:
            return model.generate_content(
                prompt,
                request_options={"timeout": timeout_seconds},
            )
        except (GatewayTimeout, DeadlineExceeded, grpc.RpcError) as exc:
            if (
                not _is_transient_gemini_deadline(exc)
                or attempt == MAX_GEMINI_REQUEST_ATTEMPTS
            ):
                raise

            delay = GEMINI_RETRY_BACKOFF_SECONDS[attempt - 1]
            if retry_callback is not None:
                retry_callback(
                    attempt,
                    MAX_GEMINI_REQUEST_ATTEMPTS,
                    delay,
                    exc,
                )
            time.sleep(delay)


def recommend_uacs_object_code(
    context,
    candidates,
    timeout_seconds=None,
    retry_callback=None,
):
    """Ask Gemini to choose one eligible Object/Sub-Object Code pair or none."""
    if timeout_seconds is None:
        timeout_seconds = settings.GEMINI_UACS_TIMEOUT_SECONDS

    children_by_parent_id = {candidate.pk: [] for candidate in candidates}
    if candidates:
        eligible_children = eligible_uacs_sub_object_codes().filter(
            parent_id__in=[candidate.pk for candidate in candidates]
        )
        for child in eligible_children:
            if child.parent_id in children_by_parent_id:
                children_by_parent_id[child.parent_id].append(child)

    candidate_payload = []
    eligible_pairs = set()
    for object_code in candidates:
        children = children_by_parent_id.get(object_code.pk, [])
        if not children:
            continue
        parent_record = serialize_uacs_candidate(object_code)
        parent_record["sub_object_codes"] = [
            {
                "id": str(child.pk),
                "uacs_code": child.uacs_code,
                "description": child.sub_object_code,
            }
            for child in children
        ]
        candidate_payload.append(parent_record)
        eligible_pairs.update(
            (str(object_code.pk), str(child.pk)) for child in children
        )

    if not eligible_pairs:
        return {
            "recommended_uacs_object_code": None,
            "recommended_uacs_sub_object_code": None,
            "reasoning": "No eligible Object Code and Sub-Object Code pair is available.",
            "recommendation_status": "NO_RECOMMENDATION",
        }

    genai.configure(api_key=settings.GEMINI_API_KEY)
    model = genai.GenerativeModel(
        AI_MODEL,
        generation_config={
            "response_mime_type": "application/json",
            "response_schema": UACS_RECOMMENDATION_SCHEMA,
            "max_output_tokens": GEMINI_MAX_OUTPUT_TOKENS,
        },
    )

    prompt = f"""
You are an expert in Philippine government UACS Budget Object
and Sub-Object Code classification.

Your task is to recommend exactly ONE eligible Object Code and one of
its eligible Sub-Object Codes for the complete PPMP. The child must
belong to the exact parent Object Code in the supplied catalogue data.

IMPORTANT CLASSIFICATION RULES:

1. Analyze the overall purpose of the PPMP, not just individual words.
2. Consider the project description, justification, all PPMP item
   names, specifications, reasons, quantities, and estimated costs.
3. Match the actual nature of the expense to the most appropriate
   available UACS Object Code.
4. Consider synonyms, related terms, and common descriptions of
   expenses. Do not rely only on exact keyword matches.
5. Carefully examine ALL supplied eligible Object Code candidates
   before deciding that no suitable candidate exists.

CLASSIFICATION GUIDANCE:

- Subscription-based software, SaaS platforms, LMS subscriptions,
  recurring system access fees, and subscription-based IDE licenses
  should be evaluated against Subscription Expenses when that
  candidate is available and appropriate.

- Software licenses should be evaluated according to their actual
  nature, including whether they are recurring subscriptions or
  one-time/perpetual license purchases.

- Custom software development services should not automatically
  be classified as subscription expenses.

- Cloud hosting, infrastructure services, maintenance, training,
  consulting, and equipment purchases must be evaluated according
  to their actual expense nature and the available UACS candidates.

RECOMMENDATION RULES:

- Select only one supplied Object Code and one supplied child belonging
  to that Object Code.
- Return both exact database IDs from the supplied candidate pairs.
- Never invent or modify a UACS code, description, or database ID.
- Do not recommend a child under a different parent.
- Do not select a candidate merely because it shares a keyword.
- If no supplied parent-child pair appropriately represents the actual
  expense, return null for both IDs and NO_RECOMMENDATION.

PPMP CONTEXT:
{json.dumps(context, ensure_ascii=False, indent=2)}

ALL ELIGIBLE OBJECT CODE / SUB-OBJECT CODE PAIRS:
{json.dumps(candidate_payload, ensure_ascii=False, indent=2)}

Return valid JSON only with exactly these fields:
{{
    "object_code_candidate_id": "one supplied parent database ID or null",
    "sub_object_code_candidate_id": "one child ID belonging to that parent or null",
    "reasoning": "explanation of why the candidate matches the PPMP",
    "recommendation_status": "RECOMMENDED or NO_RECOMMENDATION"
}}
Both IDs must either be non-null and form one supplied pair, or both be null.
"""
    response = _generate_content_with_retry(
        model,
        prompt,
        timeout_seconds,
        retry_callback=retry_callback,
    )
    if _response_was_truncated(response):
        raise InvalidAIRecommendation(
            "Gemini response was truncated at the output token limit."
        )
    result = _parse_gemini_json_object(getattr(response, "text", "") or "")

    object_code_id = result["object_code_candidate_id"]
    sub_object_code_id = result["sub_object_code_candidate_id"]
    reasoning = result["reasoning"]
    status = result["recommendation_status"]
    if object_code_id is not None and not isinstance(object_code_id, str):
        raise InvalidAIRecommendation("Gemini candidate IDs must be strings or both null.")
    if sub_object_code_id is not None and not isinstance(sub_object_code_id, str):
        raise InvalidAIRecommendation("Gemini candidate IDs must be strings or both null.")
    if (object_code_id is None) != (sub_object_code_id is None):
        raise InvalidAIRecommendation("Gemini must return both candidate IDs or null for both.")
    if object_code_id is not None:
        if (object_code_id, sub_object_code_id) not in eligible_pairs:
            raise InvalidAIRecommendation(
                "Gemini returned an ID outside the supplied eligible parent-child pairs."
            )
    if not isinstance(reasoning, str) or not reasoning.strip():
        raise InvalidAIRecommendation("Gemini response must include reasoning.")
    if not isinstance(status, str):
        raise InvalidAIRecommendation("Gemini recommendation status must be a string.")
    expected_status = "RECOMMENDED" if object_code_id is not None else "NO_RECOMMENDATION"
    if status != expected_status:
        raise InvalidAIRecommendation("Gemini recommendation status does not match its candidate ID.")

    if object_code_id is None:
        recommended_object_code = None
        recommended_sub_object_code = None
    else:
        try:
            recommended_object_code = validate_uacs_object_code_selection(object_code_id)
            recommended_sub_object_code = validate_uacs_sub_object_code_selection(
                sub_object_code_id,
                recommended_object_code,
            )
        except DjangoValidationError as exc:
            raise InvalidAIRecommendation("Gemini recommended a UACS pair that is no longer eligible.") from exc

        if recommended_sub_object_code.parent_id != recommended_object_code.pk:
            raise InvalidAIRecommendation(
                "Gemini recommended a Sub-Object Code under a different Object Code."
            )

    return {
        "recommended_uacs_object_code": recommended_object_code,
        "recommended_uacs_sub_object_code": recommended_sub_object_code,
        "reasoning": reasoning.strip(),
        "recommendation_status": expected_status,
    }
