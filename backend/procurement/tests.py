import io
import uuid
from types import SimpleNamespace
from unittest.mock import patch

from PIL import Image as PILImage
from django.test import SimpleTestCase
from reportlab.platypus import SimpleDocTemplate

from tenants.logo_service import reportlab_tenant_logo


def logo_png_bytes():
    result = io.BytesIO()
    PILImage.new("RGB", (3, 3), "blue").save(result, format="PNG")
    return result.getvalue()


class ProcurementPdfTenantLogoTests(SimpleTestCase):
    def setUp(self):
        self.tenant_id = uuid.UUID("6d526c41-6e53-4966-9efb-44845da18217")
        self.path = f"tenants/{self.tenant_id}/logos/{uuid.uuid4()}.png"
        self.tenant = SimpleNamespace(id=self.tenant_id, logo_url=self.path)

    @patch("tenants.logo_service.SupabaseStorageService.download_logo", return_value=logo_png_bytes())
    def test_private_logo_bytes_are_embedded_in_reportlab_pdf(self, download):
        logo = reportlab_tenant_logo(
            self.tenant,
            width=40,
            height=40,
            kind="proportional",
            hAlign="CENTER",
        )
        output = io.BytesIO()
        SimpleDocTemplate(output).build([logo])

        self.assertIn(b"/Subtype /Image", output.getvalue())
        self.assertNotIn(self.path.encode(), output.getvalue())
        download.assert_called_once_with(self.path, tenant_id=self.tenant_id)

    @patch("tenants.logo_service.SupabaseStorageService.download_logo")
    def test_legacy_or_cross_tenant_logo_is_omitted_without_external_fetch(self, download):
        self.tenant.logo_url = "https://legacy.example/logo.png"
        self.assertIsNone(reportlab_tenant_logo(self.tenant, width=40, height=40))

        self.tenant.logo_url = f"tenants/{uuid.uuid4()}/logos/{uuid.uuid4()}.png"
        self.assertIsNone(reportlab_tenant_logo(self.tenant, width=40, height=40))
        download.assert_not_called()
