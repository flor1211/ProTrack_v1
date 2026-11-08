
from django.conf import settings
from django.core.exceptions import ImproperlyConfigured
from django.db import transaction

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import LegalAcceptance


REQUIRED_POLICIES = {
    "TERMS": {
        "action": LegalAcceptance.Action.ACCEPTED,
        "title": "Terms and Conditions",
    },
    "PRIVACY": {
        "action": LegalAcceptance.Action.ACKNOWLEDGED,
        "title": "Privacy Notice",
    },
}


def get_policy_version(document_type):
    versions = getattr(
        settings,
        "PROTRACK_LEGAL_POLICY_VERSIONS",
        {}
    )

    version = versions.get(document_type)

    if not version:
        raise ImproperlyConfigured(
            f"Missing legal policy version for {document_type}."
        )

    return version


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def legal_status(request):

    user = request.user
    policies = []

    for document_type, config in REQUIRED_POLICIES.items():

        version = get_policy_version(document_type)

        acceptance = LegalAcceptance.objects.filter(
            user=user,
            tenant=user.tenant,
            document_type=document_type,
            version=version,
            action=config["action"]
        ).first()

        policies.append({
            "document_type": document_type,
            "title": config["title"],
            "version": version,
            "required_action": config["action"],
            "completed": acceptance is not None,
            "recorded_at": (
                acceptance.recorded_at
                if acceptance else None
            ),
        })

    has_pending_policies = any(
        not policy["completed"]
        for policy in policies
    )

    return Response({
        "success": True,
        "requires_action": has_pending_policies,
        "policies": policies,
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def legal_accept(request):

    user = request.user

    document_type = request.data.get("document_type")

    if document_type not in REQUIRED_POLICIES:
        return Response({
            "success": False,
            "message": "Invalid legal document type."
        }, status=400)

    config = REQUIRED_POLICIES[document_type]

    version = get_policy_version(document_type)
    expected_action = config["action"]

    with transaction.atomic():

        acceptance, created = LegalAcceptance.objects.get_or_create(
            user=user,
            tenant=user.tenant,
            document_type=document_type,
            version=version,
            defaults={
                "action": expected_action
            }
        )

    if acceptance.action != expected_action:
        return Response({
            "success": False,
            "message": "Invalid existing legal acceptance record."
        }, status=409)

    return Response({
        "success": True,
        "message": (
            "Legal acknowledgement recorded successfully."
            if created
            else "This policy has already been recorded."
        ),
        "data": {
            "document_type": acceptance.document_type,
            "version": acceptance.version,
            "action": acceptance.action,
            "recorded_at": acceptance.recorded_at,
            "already_recorded": not created,
        }
    }, status=201 if created else 200)
