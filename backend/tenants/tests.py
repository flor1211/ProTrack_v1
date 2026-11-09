import io
import uuid
from unittest.mock import patch

from PIL import Image
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import DatabaseError, connection
from django.test import SimpleTestCase, TestCase, override_settings
from django.test.utils import CaptureQueriesContext
from rest_framework.test import APIClient

from core.storage.service import (
    StorageDeleteError,
    StorageInvalidFileError,
    StorageUnsupportedFileTypeError,
)
from .models import Tenant
from .logo_service import (
    clear_tenant_logo,
    get_private_tenant_logo,
    replace_tenant_logo,
)


def image_bytes(image_format="PNG"):
    result = io.BytesIO()
    Image.new("RGB", (2, 2), "blue").save(result, format=image_format)
    return result.getvalue()


class PrivateTenantLogoAssetTests(SimpleTestCase):
    def setUp(self):
        self.tenant_id = uuid.UUID("6d526c41-6e53-4966-9efb-44845da18217")
        self.other_tenant_id = uuid.UUID("3a419526-fcc5-41c2-a840-9445b5ab1dc4")
        self.path = f"tenants/{self.tenant_id}/logos/{uuid.uuid4()}.png"
        self.tenant = type("TenantRef", (), {"id": self.tenant_id, "logo_url": self.path})()

    @patch("tenants.logo_service.SupabaseStorageService.download_logo", return_value=image_bytes())
    def test_private_logo_returns_validated_bytes_and_mime_for_same_tenant(self, download):
        self.assertEqual(get_private_tenant_logo(self.tenant), (image_bytes(), "image/png"))
        download.assert_called_once_with(self.path, tenant_id=self.tenant_id)

    @patch("tenants.logo_service.SupabaseStorageService.download_logo")
    def test_cross_tenant_and_legacy_logo_references_are_not_downloaded(self, download):
        self.tenant.logo_url = f"tenants/{self.other_tenant_id}/logos/{uuid.uuid4()}.png"
        self.assertIsNone(get_private_tenant_logo(self.tenant))

        self.tenant.logo_url = "https://legacy.example/logo.png"
        self.assertIsNone(get_private_tenant_logo(self.tenant))
        download.assert_not_called()

    @patch("tenants.logo_service.SupabaseStorageService.download_logo", return_value=b"not-an-image")
    def test_invalid_or_unavailable_private_logo_fails_closed(self, download):
        with self.assertLogs("tenants.logo_service", level="WARNING"):
            self.assertIsNone(get_private_tenant_logo(self.tenant))
        download.assert_called_once_with(self.path, tenant_id=self.tenant_id)


@override_settings(ALLOWED_HOSTS=[".example.com", "testserver"], SECURE_SSL_REDIRECT=False)
class PublicTenantLogoTests(TestCase):
    def setUp(self):
        self.tenant = Tenant.objects.create(
            organization_name="Alpha Org",
            subdomain="alpha",
        )
        self.other_tenant = Tenant.objects.create(
            organization_name="Beta Org",
            subdomain="beta",
        )
        self.path = f"tenants/{self.tenant.id}/logos/{uuid.uuid4()}.png"
        self.tenant.logo_url = self.path
        self.tenant.save(update_fields=["logo_url"])
        self.client = APIClient()

    def get_logo(self, host="alpha.example.com", **headers):
        return self.client.get("/api/tenant/branding/logo/", HTTP_HOST=host, **headers)

    @patch("tenants.logo_service.SupabaseStorageService.download_logo", return_value=image_bytes())
    def test_public_logo_is_host_resolved_and_does_not_require_jwt(self, download):
        response = self.get_logo()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "image/png")
        self.assertEqual(response["X-Content-Type-Options"], "nosniff")
        self.assertEqual(response["Cache-Control"], "no-store")
        download.assert_called_once_with(self.path, tenant_id=self.tenant.id)

    @patch("tenants.logo_service.SupabaseStorageService.download_logo", return_value=image_bytes())
    def test_client_tenant_header_cannot_select_another_tenants_logo(self, download):
        response = self.get_logo(HTTP_X_TENANT="beta")
        self.assertEqual(response.status_code, 200)
        download.assert_called_once_with(self.path, tenant_id=self.tenant.id)

    @patch("tenants.logo_service.SupabaseStorageService.download_logo")
    def test_missing_tenant_or_logo_returns_safe_404(self, download):
        response = self.get_logo(host="unknown.example.com")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.content, b"")
        self.assertEqual(response["Cache-Control"], "no-store")
        self.tenant.logo_url = None
        self.tenant.save(update_fields=["logo_url"])
        self.assertEqual(self.get_logo().status_code, 404)
        download.assert_not_called()

    @patch("tenants.logo_service.SupabaseStorageService.download_logo")
    def test_cross_tenant_or_non_logo_path_is_rejected_before_download(self, download):
        self.tenant.logo_url = f"tenants/{self.other_tenant.id}/logos/{uuid.uuid4()}.png"
        self.tenant.save(update_fields=["logo_url"])
        self.assertEqual(self.get_logo().status_code, 404)
        self.tenant.logo_url = f"tenants/{self.tenant.id}/suppliers/{uuid.uuid4()}/documents/{uuid.uuid4()}.png"
        self.tenant.save(update_fields=["logo_url"])
        self.assertEqual(self.get_logo().status_code, 404)
        download.assert_not_called()

    @patch("tenants.logo_service.SupabaseStorageService.download_logo", return_value=image_bytes("JPEG"))
    def test_invalid_content_does_not_return_an_image(self, download):
        response = self.get_logo()
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response["Cache-Control"], "no-store")

    @patch("tenants.logo_service.SupabaseStorageService.download_logo", side_effect=RuntimeError("credential-header-secret"))
    def test_storage_errors_are_safe_and_logged_without_sensitive_details(self, download):
        with self.assertLogs("tenants.logo_service", level="WARNING") as captured:
            response = self.get_logo()
        self.assertEqual(response.status_code, 404)
        self.assertNotIn("credential-header-secret", str(captured.output))
        self.assertNotIn("credential-header-secret", response.content.decode())

    def test_public_branding_preserves_legacy_url(self):
        legacy = "https://project.supabase.co/storage/v1/object/public/protrackv2-storage/tenant_logo/logo.png"
        self.tenant.logo_url = legacy
        self.tenant.save(update_fields=["logo_url"])
        response = self.client.get("/api/tenant/branding/public/", HTTP_HOST="alpha.example.com")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["data"]["logo_url"], legacy)

    def test_public_branding_returns_proxy_url_without_private_path(self):
        self.tenant.logo_url = self.path
        self.tenant.save(update_fields=["logo_url"])
        response = self.client.get("/api/tenant/branding/public/", HTTP_HOST="alpha.example.com")
        self.assertEqual(response.status_code, 200)
        logo_url = response.data["data"]["logo_url"]
        self.assertTrue(logo_url.endswith("/api/tenant/branding/logo/"))
        self.assertNotIn(self.path, logo_url)
        self.assertNotIn(self.path, str(response.data))


@override_settings(ALLOWED_HOSTS=[".example.com", "testserver"], SECURE_SSL_REDIRECT=False)
class TenantLogoManagementTests(TestCase):
    def setUp(self):
        self.tenant = Tenant.objects.create(organization_name="Alpha Org", subdomain="alpha")
        self.other_tenant = Tenant.objects.create(organization_name="Beta Org", subdomain="beta")
        self.admin = get_user_model().objects.create_user(
            username=f"alpha-admin-{uuid.uuid4()}", password="test-password", role="TENANT_ADMIN", tenant=self.tenant
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.admin)
        self.url = "/api/tenant/branding/logo/upload/"

    def upload(self, **extra):
        data = {"file": SimpleUploadedFile("logo.png", image_bytes(), content_type="image/png"), **extra}
        return self.client.post(self.url, data, format="multipart", HTTP_HOST="alpha.example.com")

    def logo_path(self, tenant=None):
        tenant = tenant or self.tenant
        return f"tenants/{tenant.id}/logos/{uuid.uuid4()}.png"

    def test_upload_requires_authenticated_tenant_admin(self):
        self.client.force_authenticate(user=None)
        self.assertIn(self.upload().status_code, (401, 403))
        user = get_user_model().objects.create_user(
            username=f"alpha-staff-{uuid.uuid4()}", password="test-password", role="PROCUREMENT_STAFF", tenant=self.tenant
        )
        self.client.force_authenticate(user=user)
        self.assertEqual(self.upload().status_code, 403)
        self.client.force_authenticate(user=self.admin)
        self.client.force_authenticate(user=None)
        self.assertIn(self.client.delete("/api/tenant/branding/logo/delete/").status_code, (401, 403))

    def test_users_without_tenant_cannot_upload_or_delete(self):
        user = get_user_model().objects.create_user(
            username=f"orphan-admin-{uuid.uuid4()}", password="test-password", role="TENANT_ADMIN", tenant=None
        )
        self.client.force_authenticate(user=user)
        self.assertEqual(self.upload().status_code, 403)
        self.assertEqual(self.client.delete("/api/tenant/branding/logo/delete/").status_code, 403)

    @patch("tenants.logo_service.SupabaseStorageService.upload_file")
    def test_valid_upload_uses_assigned_tenant_and_returns_proxy_only(self, upload_file):
        new_path = self.logo_path()
        upload_file.return_value = {"path": new_path, "bucket": "protrack-uploads"}
        response = self.upload(tenant_id=str(self.other_tenant.id), path=self.logo_path(self.other_tenant))
        self.assertEqual(response.status_code, 201)
        self.assertEqual(upload_file.call_args.kwargs["tenant_id"], self.tenant.id)
        self.assertEqual(upload_file.call_args.kwargs["category"], "logos")
        self.tenant.refresh_from_db()
        self.assertEqual(self.tenant.logo_url, new_path)
        self.assertEqual(response.data["data"]["logo_url"], "/api/tenant/branding/logo/")
        self.assertNotIn(new_path, str(response.data))

    @patch("tenants.logo_service.SupabaseStorageService.upload_file", side_effect=StorageInvalidFileError("File content does not match its extension."))
    def test_invalid_upload_is_rejected_by_centralized_validation(self, upload_file):
        response = self.upload()
        self.assertEqual(response.status_code, 400)
        upload_file.assert_called_once()

    @patch(
        "tenants.logo_service.SupabaseStorageService.upload_file",
        side_effect=StorageUnsupportedFileTypeError("Only image formats are supported for logos."),
    )
    def test_tenant_admin_upload_endpoint_rejects_document_from_shared_validator(self, upload_file):
        document = SimpleUploadedFile("logo.pdf", b"%PDF-data", content_type="application/pdf")
        response = self.upload(file=document)
        self.assertEqual(response.status_code, 400)
        self.assertIn("image", response.data["message"])
        upload_file.assert_called_once()

    @patch("tenants.logo_service.SupabaseStorageService.delete_file")
    @patch("tenants.logo_service.SupabaseStorageService.upload_file")
    def test_replacement_deletes_old_private_object_only_after_commit(self, upload_file, delete_file):
        old_path, new_path = self.logo_path(), self.logo_path()
        self.tenant.logo_url = old_path
        self.tenant.save(update_fields=["logo_url"])
        upload_file.return_value = {"path": new_path, "bucket": "protrack-uploads"}
        with CaptureQueriesContext(connection) as queries:
            with self.captureOnCommitCallbacks(execute=False) as callbacks:
                response = self.upload()
                self.assertEqual(response.status_code, 201)
                delete_file.assert_not_called()
                self.tenant.refresh_from_db()
                self.assertEqual(self.tenant.logo_url, new_path)
        self.assertEqual(len(callbacks), 1)
        if connection.features.has_select_for_update:
            self.assertTrue(any("FOR UPDATE" in query["sql"].upper() for query in queries))
        callbacks[0]()
        delete_file.assert_called_once_with(old_path, tenant_id=self.tenant.id)

    @patch("tenants.logo_service.SupabaseStorageService.delete_file")
    @patch("tenants.logo_service.SupabaseStorageService.upload_file")
    def test_sequential_replacements_read_previous_reference_from_locked_row(self, upload_file, delete_file):
        old_path, first_path, second_path = self.logo_path(), self.logo_path(), self.logo_path()
        self.tenant.logo_url = old_path
        self.tenant.save(update_fields=["logo_url"])
        stale_tenant = Tenant.objects.get(pk=self.tenant.pk)
        upload_file.side_effect = [
            {"path": first_path, "bucket": "protrack-uploads"},
            {"path": second_path, "bucket": "protrack-uploads"},
        ]

        with self.captureOnCommitCallbacks(execute=False) as callbacks:
            replace_tenant_logo(self.tenant, object())
            replace_tenant_logo(stale_tenant, object())

        self.tenant.refresh_from_db()
        self.assertEqual(self.tenant.logo_url, second_path)
        self.assertEqual(len(callbacks), 2)
        callbacks[0]()
        callbacks[1]()
        self.assertEqual(
            [call.args[0] for call in delete_file.call_args_list],
            [old_path, first_path],
        )

    @patch("tenants.logo_service.SupabaseStorageService.delete_file", side_effect=StorageDeleteError("secret sdk detail"))
    @patch("tenants.logo_service.SupabaseStorageService.upload_file")
    def test_old_object_cleanup_failure_logs_tenant_path_and_operation(self, upload_file, delete_file):
        old_path, new_path = self.logo_path(), self.logo_path()
        self.tenant.logo_url = old_path
        self.tenant.save(update_fields=["logo_url"])
        upload_file.return_value = {"path": new_path, "bucket": "protrack-uploads"}

        with self.captureOnCommitCallbacks(execute=False) as callbacks:
            replace_tenant_logo(self.tenant, object())
        with self.assertLogs("tenants.logo_service", level="ERROR") as captured:
            callbacks[0]()

        log_output = " ".join(captured.output)
        self.assertIn(str(self.tenant.id), log_output)
        self.assertIn(old_path, log_output)
        self.assertIn("replacement_old_object", log_output)
        self.assertNotIn("secret sdk detail", log_output)
        delete_file.assert_called_once_with(old_path, tenant_id=self.tenant.id)

    @patch("tenants.logo_service.SupabaseStorageService.delete_file")
    @patch("tenants.logo_service.SupabaseStorageService.upload_file")
    def test_database_failure_cleans_up_new_object(self, upload_file, delete_file):
        new_path = self.logo_path()
        upload_file.return_value = {"path": new_path, "bucket": "protrack-uploads"}
        with patch.object(Tenant, "save", side_effect=DatabaseError("database unavailable")):
            response = self.upload()
        self.assertEqual(response.status_code, 500)
        delete_file.assert_called_once_with(new_path, tenant_id=self.tenant.id)

    @patch("tenants.logo_service.SupabaseStorageService.delete_file", side_effect=StorageDeleteError("delete failed"))
    @patch("tenants.logo_service.SupabaseStorageService.upload_file")
    def test_old_object_cleanup_failure_preserves_new_database_reference(self, upload_file, delete_file):
        old_path, new_path = self.logo_path(), self.logo_path()
        self.tenant.logo_url = old_path
        self.tenant.save(update_fields=["logo_url"])
        upload_file.return_value = {"path": new_path, "bucket": "protrack-uploads"}
        with self.captureOnCommitCallbacks(execute=False) as callbacks:
            response = self.upload()
        self.assertEqual(response.status_code, 201)
        with self.assertLogs("tenants.logo_service", level="ERROR"):
            callbacks[0]()
        self.tenant.refresh_from_db()
        self.assertEqual(self.tenant.logo_url, new_path)
        delete_file.assert_called_once_with(old_path, tenant_id=self.tenant.id)

    @patch("tenants.logo_service.SupabaseStorageService.delete_file")
    @patch("tenants.logo_service.SupabaseStorageService.upload_file")
    def test_legacy_logo_is_never_deleted_when_replaced(self, upload_file, delete_file):
        self.tenant.logo_url = "https://project.supabase.co/storage/v1/object/public/protrackv2-storage/logo.png"
        self.tenant.save(update_fields=["logo_url"])
        upload_file.return_value = {"path": self.logo_path(), "bucket": "protrack-uploads"}
        with self.captureOnCommitCallbacks(execute=True):
            response = self.upload()
        self.assertEqual(response.status_code, 201)
        delete_file.assert_not_called()

    @patch("tenants.logo_service.SupabaseStorageService.delete_file")
    def test_logo_delete_clears_database_and_deletes_private_object_after_commit(self, delete_file):
        old_path = self.logo_path()
        self.tenant.logo_url = old_path
        self.tenant.save(update_fields=["logo_url"])
        with CaptureQueriesContext(connection) as queries:
            with self.captureOnCommitCallbacks(execute=False) as callbacks:
                response = self.client.delete("/api/tenant/branding/logo/delete/", HTTP_HOST="alpha.example.com")
                self.assertEqual(response.status_code, 200)
                delete_file.assert_not_called()
                self.tenant.refresh_from_db()
                self.assertIsNone(self.tenant.logo_url)
        callbacks[0]()
        if connection.features.has_select_for_update:
            self.assertTrue(any("FOR UPDATE" in query["sql"].upper() for query in queries))
        delete_file.assert_called_once_with(old_path, tenant_id=self.tenant.id)

    @patch("tenants.logo_service.SupabaseStorageService.delete_file")
    def test_delete_uses_current_locked_reference_from_stale_tenant_instance(self, delete_file):
        old_path, replacement_path = self.logo_path(), self.logo_path()
        self.tenant.logo_url = old_path
        self.tenant.save(update_fields=["logo_url"])
        stale_tenant = Tenant.objects.get(pk=self.tenant.pk)
        with patch("tenants.logo_service.SupabaseStorageService.upload_file", return_value={
            "path": replacement_path,
            "bucket": "protrack-uploads",
        }), self.captureOnCommitCallbacks(execute=False) as callbacks:
            replace_tenant_logo(self.tenant, object())
            self.assertTrue(clear_tenant_logo(stale_tenant))

        self.tenant.refresh_from_db()
        self.assertIsNone(self.tenant.logo_url)
        self.assertEqual(len(callbacks), 2)
        callbacks[0]()
        callbacks[1]()
        self.assertEqual(
            [call.args[0] for call in delete_file.call_args_list],
            [old_path, replacement_path],
        )

    @patch("tenants.logo_service.SupabaseStorageService.delete_file")
    def test_legacy_logo_deletion_clears_reference_without_storage_delete(self, delete_file):
        self.tenant.logo_url = "https://project.supabase.co/storage/v1/object/public/protrackv2-storage/logo.png"
        self.tenant.save(update_fields=["logo_url"])
        response = self.client.delete("/api/tenant/branding/logo/delete/", HTTP_HOST="alpha.example.com")
        self.assertEqual(response.status_code, 200)
        delete_file.assert_not_called()

    @patch("tenants.logo_service.SupabaseStorageService.delete_file")
    def test_missing_logo_deletion_is_idempotent(self, delete_file):
        self.assertEqual(self.client.delete("/api/tenant/branding/logo/delete/").status_code, 200)
        delete_file.assert_not_called()

    def test_branding_update_cannot_assign_logo_url(self):
        old_path = self.logo_path()
        self.tenant.logo_url = old_path
        self.tenant.save(update_fields=["logo_url"])
        response = self.client.patch(
            "/api/tenant/branding/update/",
            {"logo_url": self.logo_path(self.other_tenant)},
            format="json",
            HTTP_HOST="alpha.example.com",
        )
        self.assertEqual(response.status_code, 200)
        self.tenant.refresh_from_db()
        self.assertEqual(self.tenant.logo_url, old_path)
        self.assertNotIn(old_path, str(response.data))

    def test_authenticated_branding_does_not_expose_private_path(self):
        private_path = self.logo_path()
        self.tenant.logo_url = private_path
        self.tenant.save(update_fields=["logo_url"])
        self.client.force_authenticate(user=self.admin)
        response = self.client.get("/api/tenant/branding/", HTTP_HOST="alpha.example.com")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["data"]["logo_url"].endswith("/api/tenant/branding/logo/"))
        self.assertNotIn(private_path, str(response.data))
