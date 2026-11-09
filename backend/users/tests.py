import base64
from types import SimpleNamespace
from unittest.mock import Mock, patch

from django.test import SimpleTestCase

from users.utils import send_password_reset_email
from users.resend_service import send_password_reset_email as send_resend_password_reset_email


LOGO_BYTES = b"\x89PNG\r\n\x1a\nprivate-logo-bytes"
PRIVATE_PATH = "tenants/6d526c41-6e53-4966-9efb-44845da18217/logos/abc.png"


class PasswordResetLogoEmailTests(SimpleTestCase):
    def setUp(self):
        self.tenant = SimpleNamespace(
            id="6d526c41-6e53-4966-9efb-44845da18217",
            logo_url=PRIVATE_PATH,
            organization_name="Alpha Institution",
            subdomain="alpha",
            primary_color="#123456",
        )
        self.user = SimpleNamespace(email="person@example.test", tenant=self.tenant)

    @patch("users.utils.EmailMultiAlternatives")
    @patch("users.utils.get_private_tenant_logo", return_value=(LOGO_BYTES, "image/png"))
    def test_active_email_embeds_private_logo_with_cid_and_preserves_code(self, get_logo, email_class):
        email = email_class.return_value
        send_password_reset_email(self.user, "123456")

        html = email.attach_alternative.call_args.args[0]
        self.assertIn("cid:protrack-tenant-logo", html)
        self.assertNotIn(PRIVATE_PATH, html)
        self.assertEqual(email_class.call_args.kwargs["to"], [self.user.email])
        self.assertIn("123456", email_class.call_args.kwargs["body"])
        attachment = email.attach.call_args.args[0]
        self.assertEqual(attachment.get("Content-ID"), "<protrack-tenant-logo>")
        self.assertEqual(attachment.get_payload(decode=True), LOGO_BYTES)
        email.send.assert_called_once_with(fail_silently=False)
        get_logo.assert_called_once_with(self.tenant)

    @patch("users.utils.EmailMultiAlternatives")
    @patch("users.utils.get_private_tenant_logo", return_value=None)
    def test_legacy_missing_or_invalid_logo_does_not_block_email_or_fetch_url(self, get_logo, email_class):
        self.tenant.logo_url = "https://legacy.example/logo.png"
        email = email_class.return_value

        send_password_reset_email(self.user, "654321")

        html = email.attach_alternative.call_args.args[0]
        self.assertNotIn("cid:", html)
        self.assertNotIn("legacy.example", html)
        self.assertNotIn(PRIVATE_PATH, html)
        email.attach.assert_not_called()
        email.send.assert_called_once_with(fail_silently=False)
        get_logo.assert_called_once_with(self.tenant)

    @patch("users.resend_service.resend.Emails.send")
    @patch("users.resend_service.get_private_tenant_logo", return_value=(LOGO_BYTES, "image/png"))
    def test_resend_email_uses_cid_attachment_without_path_leak(self, get_logo, send):
        send_resend_password_reset_email(self.user, "987654")
        payload = send.call_args.args[0]

        self.assertIn("cid:protrack-tenant-logo", payload["html"])
        self.assertNotIn(PRIVATE_PATH, payload["html"])
        self.assertEqual(payload["attachments"][0]["content_id"], "protrack-tenant-logo")
        self.assertEqual(payload["attachments"][0]["content"], base64.b64encode(LOGO_BYTES).decode("ascii"))
        self.assertIn("987654", payload["html"])
        self.assertEqual(payload["to"], [self.user.email])
        get_logo.assert_called_once_with(self.tenant)

    @patch("users.resend_service.resend.Emails.send")
    @patch("users.resend_service.get_private_tenant_logo", return_value=None)
    def test_resend_legacy_or_missing_logo_is_omitted_and_email_is_sent(self, get_logo, send):
        self.tenant.logo_url = "https://legacy.example/logo.png"
        send_resend_password_reset_email(self.user, "112233")
        payload = send.call_args.args[0]

        self.assertNotIn("legacy.example", payload["html"])
        self.assertNotIn("cid:", payload["html"])
        self.assertEqual(payload["attachments"], [])
        self.assertIn("112233", payload["html"])
        self.assertEqual(payload["to"], [self.user.email])
        get_logo.assert_called_once_with(self.tenant)
