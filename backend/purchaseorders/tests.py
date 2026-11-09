import io
import uuid
import zipfile
from types import SimpleNamespace
from unittest.mock import patch

from PIL import Image as PILImage
from django.test import SimpleTestCase
from docx import Document
from docx.shared import Pt

from tenants.logo_service import add_docx_tenant_logo


def logo_png_bytes():
    result = io.BytesIO()
    PILImage.new("RGB", (3, 3), "green").save(result, format="PNG")
    return result.getvalue()


class PurchaseOrderDocxTenantLogoTests(SimpleTestCase):
    def setUp(self):
        self.tenant_id = uuid.UUID("6d526c41-6e53-4966-9efb-44845da18217")
        self.path = f"tenants/{self.tenant_id}/logos/{uuid.uuid4()}.png"
        self.tenant = SimpleNamespace(id=self.tenant_id, logo_url=self.path)

    @patch("tenants.logo_service.SupabaseStorageService.download_logo", return_value=logo_png_bytes())
    def test_private_logo_is_embedded_in_docx_media(self, download):
        document = Document()
        paragraph = document.add_paragraph()
        self.assertTrue(add_docx_tenant_logo(paragraph, self.tenant, width=Pt(40)))

        output = io.BytesIO()
        document.save(output)
        with zipfile.ZipFile(io.BytesIO(output.getvalue())) as archive:
            media = [name for name in archive.namelist() if name.startswith("word/media/")]
            self.assertEqual(len(media), 1)
            self.assertEqual(archive.read(media[0]), logo_png_bytes())

        self.assertNotIn(self.path.encode(), output.getvalue())
        download.assert_called_once_with(self.path, tenant_id=self.tenant_id)

    @patch("tenants.logo_service.SupabaseStorageService.download_logo")
    def test_legacy_or_cross_tenant_logo_uses_document_fallback(self, download):
        document = Document()
        paragraph = document.add_paragraph("Organization")
        self.tenant.logo_url = "https://legacy.example/logo.png"
        self.assertFalse(add_docx_tenant_logo(paragraph, self.tenant, width=Pt(40)))

        self.tenant.logo_url = f"tenants/{uuid.uuid4()}/logos/{uuid.uuid4()}.png"
        self.assertFalse(add_docx_tenant_logo(paragraph, self.tenant, width=Pt(40)))
        self.assertEqual(paragraph.text, "Organization")
        download.assert_not_called()
