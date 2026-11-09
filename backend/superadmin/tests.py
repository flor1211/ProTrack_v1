import io
import uuid
from unittest.mock import patch

from PIL import Image
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import DatabaseError
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from core.storage.service import (
    StorageDeleteError,
    StorageInvalidFileError,
    StorageUnsupportedFileTypeError,
)
from tenants.models import Tenant
from .serializers import CreateTenantSerializer


def png_bytes():
    image = io.BytesIO()
    Image.new("RGB", (2, 2), "green").save(image, format="PNG")
    return image.getvalue()


@override_settings(ALLOWED_HOSTS=[".example.com", "testserver"], SECURE_SSL_REDIRECT=False)
class SuperAdminTenantLogoTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = get_user_model().objects.create_user(
            username=f"superadmin-{uuid.uuid4()}",
            password="test-password",
            role="SUPER_ADMIN",
        )
        self.client.force_authenticate(user=self.admin)
        self.tenant = Tenant.objects.create(organization_name="Alpha Org", subdomain=f"alpha-{uuid.uuid4().hex[:8]}")
        self.other_tenant = Tenant.objects.create(organization_name="Beta Org", subdomain=f"beta-{uuid.uuid4().hex[:8]}")

    def logo_path(self, tenant=None):
        tenant = tenant or self.tenant
        return f"tenants/{tenant.id}/logos/{uuid.uuid4()}.png"

    def upload(self, target_id=None, **extra):
        target_id = target_id or self.tenant.id
        data = {"file": SimpleUploadedFile("logo.png", png_bytes(), content_type="image/png"), **extra}
        return self.client.post(
            f"/api/superadmin/tenants/{target_id}/logo/upload/",
            data,
            format="multipart",
        )

    def test_non_superadmins_cannot_upload_or_preview_arbitrary_tenants(self):
        user = get_user_model().objects.create_user(
            username=f"tenant-admin-{uuid.uuid4()}",
            password="test-password",
            role="TENANT_ADMIN",
            tenant=self.other_tenant,
        )
        self.client.force_authenticate(user=user)
        self.assertEqual(self.upload(self.tenant.id).status_code, 403)
        self.assertEqual(
            self.client.get(f"/api/superadmin/tenants/{self.tenant.id}/logo/preview/").status_code,
            403,
        )

    @patch("tenants.logo_service.SupabaseStorageService.upload_file")
    def test_superadmin_upload_uses_url_target_and_ignores_body_tenant_or_path(self, upload_file):
        new_path = self.logo_path(self.other_tenant)
        upload_file.return_value = {"path": new_path, "bucket": "protrack-uploads"}
        response = self.upload(
            target_id=self.other_tenant.id,
            tenant_id=str(self.tenant.id),
            path=self.logo_path(self.tenant),
        )
        self.assertEqual(response.status_code, 201)
        upload_file.assert_called_once()
        self.assertEqual(upload_file.call_args.kwargs["tenant_id"], self.other_tenant.id)
        self.assertEqual(upload_file.call_args.kwargs["category"], "logos")
        self.other_tenant.refresh_from_db()
        self.assertEqual(self.other_tenant.logo_url, new_path)
        self.assertIsNone(self.tenant.logo_url)
        expected = f"/api/superadmin/tenants/{self.other_tenant.id}/logo/preview/"
        self.assertEqual(response.data["data"]["logo_url"], expected)
        self.assertNotIn(new_path, str(response.data))

    @patch("tenants.logo_service.SupabaseStorageService.upload_file", side_effect=StorageInvalidFileError("File content does not match its extension."))
    def test_invalid_file_is_rejected_by_central_validation(self, upload_file):
        response = self.upload()
        self.assertEqual(response.status_code, 400)
        upload_file.assert_called_once()

    @patch(
        "tenants.logo_service.SupabaseStorageService.upload_file",
        side_effect=StorageUnsupportedFileTypeError("Only image formats are supported for logos."),
    )
    def test_superadmin_upload_endpoint_rejects_document_from_shared_validator(self, upload_file):
        document = SimpleUploadedFile("logo.pdf", b"%PDF-data", content_type="application/pdf")
        response = self.upload(file=document)
        self.assertEqual(response.status_code, 400)
        self.assertIn("image", response.data["message"])
        upload_file.assert_called_once()

    @patch("tenants.logo_service.SupabaseStorageService.delete_file")
    @patch("tenants.logo_service.SupabaseStorageService.upload_file")
    def test_replacement_deletes_previous_private_logo_after_commit(self, upload_file, delete_file):
        previous, new_path = self.logo_path(), self.logo_path()
        self.tenant.logo_url = previous
        self.tenant.save(update_fields=["logo_url"])
        upload_file.return_value = {"path": new_path, "bucket": "protrack-uploads"}
        with self.captureOnCommitCallbacks(execute=False) as callbacks:
            response = self.upload()
            self.assertEqual(response.status_code, 201)
            delete_file.assert_not_called()
            self.tenant.refresh_from_db()
            self.assertEqual(self.tenant.logo_url, new_path)
        self.assertEqual(len(callbacks), 1)
        callbacks[0]()
        delete_file.assert_called_once_with(previous, tenant_id=self.tenant.id)

    @patch("tenants.logo_service.SupabaseStorageService.delete_file")
    @patch("tenants.logo_service.SupabaseStorageService.upload_file")
    def test_database_update_failure_cleans_new_object(self, upload_file, delete_file):
        new_path = self.logo_path()
        upload_file.return_value = {"path": new_path, "bucket": "protrack-uploads"}
        with patch.object(Tenant, "save", side_effect=DatabaseError("database failure")):
            response = self.upload()
        self.assertEqual(response.status_code, 500)
        delete_file.assert_called_once_with(new_path, tenant_id=self.tenant.id)

    @patch("tenants.logo_service.SupabaseStorageService.delete_file", side_effect=StorageDeleteError("cleanup failure"))
    @patch("tenants.logo_service.SupabaseStorageService.upload_file")
    def test_cleanup_failure_does_not_change_committed_logo_reference(self, upload_file, delete_file):
        previous, new_path = self.logo_path(), self.logo_path()
        self.tenant.logo_url = previous
        self.tenant.save(update_fields=["logo_url"])
        upload_file.return_value = {"path": new_path, "bucket": "protrack-uploads"}
        with self.captureOnCommitCallbacks(execute=False) as callbacks:
            response = self.upload()
        self.assertEqual(response.status_code, 201)
        with self.assertLogs("tenants.logo_service", level="ERROR"):
            callbacks[0]()
        self.tenant.refresh_from_db()
        self.assertEqual(self.tenant.logo_url, new_path)
        delete_file.assert_called_once_with(previous, tenant_id=self.tenant.id)

    @patch("tenants.logo_service.SupabaseStorageService.delete_file")
    @patch("tenants.logo_service.SupabaseStorageService.upload_file")
    def test_legacy_logo_is_never_deleted_during_replacement(self, upload_file, delete_file):
        legacy = "https://project.supabase.co/storage/v1/object/public/protrackv2-storage/logo.png"
        self.tenant.logo_url = legacy
        self.tenant.save(update_fields=["logo_url"])
        upload_file.return_value = {"path": self.logo_path(), "bucket": "protrack-uploads"}
        with self.captureOnCommitCallbacks(execute=True):
            response = self.upload()
        self.assertEqual(response.status_code, 201)
        delete_file.assert_not_called()

    @patch("tenants.logo_service.SupabaseStorageService.download_logo", return_value=png_bytes())
    def test_superadmin_preview_returns_only_target_private_logo(self, download):
        self.tenant.logo_url = self.logo_path()
        self.tenant.save(update_fields=["logo_url"])
        response = self.client.get(f"/api/superadmin/tenants/{self.tenant.id}/logo/preview/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "image/png")
        self.assertEqual(response["X-Content-Type-Options"], "nosniff")
        self.assertEqual(response["Cache-Control"], "no-store")
        download.assert_called_once_with(self.tenant.logo_url, tenant_id=self.tenant.id)

    @patch("tenants.logo_service.SupabaseStorageService.download_logo")
    def test_superadmin_preview_missing_logo_is_non_cacheable(self, download):
        response = self.client.get(f"/api/superadmin/tenants/{self.tenant.id}/logo/preview/")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response["Cache-Control"], "no-store")
        download.assert_not_called()

    def test_invalid_or_missing_tenant_ids_return_404(self):
        self.assertEqual(self.client.get("/api/superadmin/tenants/not-a-uuid/logo/preview/").status_code, 404)
        self.assertEqual(
            self.client.get(f"/api/superadmin/tenants/{uuid.uuid4()}/logo/preview/").status_code,
            404,
        )

    def test_tenant_list_detail_and_update_never_expose_private_path(self):
        private_path = self.logo_path()
        self.tenant.logo_url = private_path
        self.tenant.save(update_fields=["logo_url"])
        endpoints = (
            ("get", "/api/superadmin/tenants/", None),
            ("get", f"/api/superadmin/tenants/{self.tenant.id}/", None),
            ("patch", f"/api/superadmin/tenants/{self.tenant.id}/update/", {"organization_name": "Updated Org"}),
        )
        expected_url = f"/api/superadmin/tenants/{self.tenant.id}/logo/preview/"
        for method, url, payload in endpoints:
            with self.subTest(url=url):
                response = getattr(self.client, method)(url, payload or {}, format="json") if method == "patch" else getattr(self.client, method)(url)
                self.assertEqual(response.status_code, 200)
                self.assertNotIn(private_path, str(response.data))
                if method != "get" or url.endswith(f"/{self.tenant.id}/"):
                    if method == "patch" or url.endswith(f"/{self.tenant.id}/"):
                        self.assertEqual(response.data["data"]["logo_url"], expected_url)
                else:
                    item = next(row for row in response.data["data"] if row["id"] == str(self.tenant.id))
                    self.assertEqual(item["logo_url"], expected_url)

    def test_legacy_urls_remain_direct_in_superadmin_serializer(self):
        legacy = "https://project.supabase.co/storage/v1/object/public/protrackv2-storage/logo.png"
        self.tenant.logo_url = legacy
        self.tenant.save(update_fields=["logo_url"])
        response = self.client.get(f"/api/superadmin/tenants/{self.tenant.id}/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["data"]["logo_url"], legacy)

    def test_tenant_creation_ignores_arbitrary_logo_url(self):
        supplied_url = "https://attacker.example/forged-logo.png"
        serializer = CreateTenantSerializer(data={
            "organization_name": "Created Org",
            "subdomain": f"created-{uuid.uuid4().hex[:8]}",
            "address": "",
            "admin_first_name": "First",
            "admin_last_name": "Last",
            "admin_email": f"{uuid.uuid4().hex}@example.com",
            "admin_username": f"user-{uuid.uuid4().hex}",
            "logo_url": supplied_url,
        })
        self.assertTrue(serializer.is_valid(), serializer.errors)
        self.assertNotIn("logo_url", serializer.validated_data)

    @patch("superadmin.views.send_tenant_admin_invitation_email")
    def test_create_endpoint_does_not_persist_or_return_supplied_logo_url(self, send_invitation):
        supplied_url = "https://attacker.example/forged-logo.png"
        response = self.client.post("/api/superadmin/tenants/create/", {
            "organization_name": "Created Org",
            "subdomain": f"created-{uuid.uuid4().hex[:8]}",
            "address": "",
            "admin_first_name": "First",
            "admin_last_name": "Last",
            "admin_email": f"{uuid.uuid4().hex}@example.com",
            "admin_username": f"user-{uuid.uuid4().hex}",
            "logo_url": supplied_url,
        }, format="json")
        self.assertEqual(response.status_code, 200)
        tenant_id = response.data["data"]["tenant"]["id"]
        tenant = Tenant.objects.get(id=tenant_id)
        self.assertIsNone(tenant.logo_url)
        self.assertNotIn(supplied_url, str(response.data))
        send_invitation.assert_called_once()
