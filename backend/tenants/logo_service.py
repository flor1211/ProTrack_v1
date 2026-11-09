"""Shared tenant-logo storage, replacement, and delivery helpers."""

import io
import logging

from PIL import Image
from django.db import transaction
from django.http import HttpResponse

from core.storage.service import (
    MAX_FILE_SIZE,
    MAX_IMAGE_PIXELS,
    StorageError,
    SupabaseStorageService,
)
from .models import Tenant

logger = logging.getLogger(__name__)


class TenantLogoUpdateError(Exception):
    """The uploaded logo could not be committed to the tenant record."""


def private_logo_path(value, tenant_id):
    """Return a validated tenant-owned logo path, never a legacy URL or other category."""
    if not isinstance(value, str) or not value or value.startswith(("https://", "http://")):
        return None
    try:
        path = SupabaseStorageService.validate_tenant_path(value, tenant_id)
    except StorageError:
        return None
    parts = path.split("/")
    return path if len(parts) == 4 and parts[2] == "logos" else None


def cleanup_logo_object(storage, path, tenant_id, *, operation):
    try:
        storage.delete_file(path, tenant_id=tenant_id)
    except StorageError:
        logger.error(
            "Private tenant logo cleanup failed: operation=%s tenant_id=%s storage_path=%s.",
            operation,
            tenant_id,
            path,
        )
    except Exception:
        logger.error(
            "Unexpected private tenant logo cleanup failure: operation=%s tenant_id=%s storage_path=%s.",
            operation,
            tenant_id,
            path,
        )


def replace_tenant_logo(tenant, file_obj):
    """Upload a new immutable logo, serialize its DB change, then clean up the prior object."""
    storage = SupabaseStorageService()
    uploaded = storage.upload_file(file_obj, tenant_id=tenant.id, category="logos")
    new_path = storage.validate_tenant_path(uploaded.get("path"), tenant.id)
    parts = new_path.split("/")
    if len(parts) != 4 or parts[2] != "logos":
        raise StorageError("Storage returned an invalid logo path.")

    try:
        with transaction.atomic():
            locked_tenant = Tenant.objects.select_for_update().get(pk=tenant.pk)
            previous_path = private_logo_path(locked_tenant.logo_url, locked_tenant.id)
            locked_tenant.logo_url = new_path
            locked_tenant.save(update_fields=["logo_url"])
            if previous_path:
                transaction.on_commit(
                    lambda: cleanup_logo_object(
                        storage,
                        previous_path,
                        tenant.id,
                        operation="replacement_old_object",
                    ),
                    robust=True,
                )
    except Exception as exc:
        cleanup_logo_object(
            storage,
            new_path,
            tenant.id,
            operation="replacement_rollback_new_object",
        )
        logger.error(
            "Tenant logo database update failed: tenant_id=%s error_type=%s.",
            tenant.id,
            type(exc).__name__,
        )
        raise TenantLogoUpdateError("Logo could not be saved.") from None
    tenant.logo_url = new_path
    return new_path


def clear_tenant_logo(tenant):
    """Serialize logo removal and delete only a private object after commit."""
    storage = SupabaseStorageService()
    try:
        with transaction.atomic():
            locked_tenant = Tenant.objects.select_for_update().get(pk=tenant.pk)
            previous_reference = locked_tenant.logo_url
            previous_path = private_logo_path(previous_reference, locked_tenant.id)
            if not previous_reference:
                tenant.logo_url = None
                return False

            locked_tenant.logo_url = None
            locked_tenant.save(update_fields=["logo_url"])
            if previous_path:
                transaction.on_commit(
                    lambda: cleanup_logo_object(
                        storage,
                        previous_path,
                        tenant.id,
                        operation="deletion_old_object",
                    ),
                    robust=True,
                )
    except Exception:
        logger.error("Tenant logo deletion update failed for tenant %s.", tenant.id)
        raise TenantLogoUpdateError("Logo could not be removed.") from None
    tenant.logo_url = None
    return True


def get_private_tenant_logo(tenant):
    """Return validated private logo bytes and MIME type for exactly this tenant."""
    path = private_logo_path(getattr(tenant, "logo_url", None), tenant.id)
    if not path:
        return None

    extension = path.rsplit(".", 1)[-1].lower()
    content_types = {
        "png": "image/png",
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "webp": "image/webp",
    }
    formats = {"png": "PNG", "jpg": "JPEG", "jpeg": "JPEG", "webp": "WEBP"}
    content_type = content_types.get(extension)
    if not content_type:
        return None

    try:
        content = SupabaseStorageService().download_logo(path, tenant_id=tenant.id)
        if not content or len(content) > MAX_FILE_SIZE:
            return None
        with Image.open(io.BytesIO(content)) as image:
            if (
                image.format != formats[extension]
                or image.width <= 0
                or image.height <= 0
                or image.width * image.height > MAX_IMAGE_PIXELS
            ):
                return None
            image.verify()
        return content, content_type
    except Exception:
        logger.warning("Private tenant logo retrieval failed for tenant %s.", tenant.id)
        return None


def reportlab_tenant_logo(tenant, **image_options):
    """Build a ReportLab image from this tenant's validated private logo, if available."""
    asset = get_private_tenant_logo(tenant)
    if not asset:
        return None
    try:
        from reportlab.platypus import Image as ReportLabImage

        return ReportLabImage(io.BytesIO(asset[0]), **image_options)
    except Exception:
        logger.warning("Private tenant logo could not be embedded for tenant %s.", tenant.id)
        return None


def add_docx_tenant_logo(paragraph, tenant, *, width):
    """Embed the validated private logo in a DOCX paragraph; return whether it succeeded."""
    asset = get_private_tenant_logo(tenant)
    if not asset:
        return False
    content, content_type = asset
    image_stream = io.BytesIO(content)

    # python-docx does not support WEBP directly. Convert only that accepted
    # format to PNG after validation so all uploaded logo formats can render.
    if content_type == "image/webp":
        try:
            with Image.open(io.BytesIO(content)) as image:
                converted = io.BytesIO()
                image.save(converted, format="PNG")
                converted.seek(0)
                image_stream = converted
        except Exception:
            logger.warning("Private tenant logo could not be embedded for tenant %s.", tenant.id)
            return False

    try:
        paragraph.add_run().add_picture(image_stream, width=width)
        return True
    except Exception:
        logger.warning("Private tenant logo could not be embedded for tenant %s.", tenant.id)
        return False


def private_tenant_logo_response(tenant):
    """Return validated image bytes for one tenant's private logo, or a safe 404."""
    asset = get_private_tenant_logo(tenant)
    if not asset:
        return _not_found()
    content, content_type = asset

    response = HttpResponse(content, content_type=content_type)
    response["X-Content-Type-Options"] = "nosniff"
    response["Cache-Control"] = "no-store"
    return response


def _not_found():
    response = HttpResponse(status=404)
    response["Cache-Control"] = "no-store"
    response["X-Content-Type-Options"] = "nosniff"
    return response
