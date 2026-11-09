import uuid
import random
import resend
from django.conf import settings
import traceback

resend.api_key = settings.RESEND_API_KEY

from datetime import timedelta

from django.utils import timezone
from django.contrib.auth.hashers import make_password
from django.core.mail import EmailMultiAlternatives
from email.mime.image import MIMEImage

from tenants.logo_service import get_private_tenant_logo


def generate_password_reset_code(user):

    code = f"{random.randint(0, 999999):06d}"

    user.password_reset_code = make_password(code)
    user.password_reset_code_expires_at = (timezone.now() + timedelta(minutes=10))
    user.password_reset_attempts = 0

    user.save(
        update_fields=[
            "password_reset_code",
            "password_reset_code_expires_at",
            "password_reset_attempts",
        ]
    )
    
    return code

## using @pro-track.tech na
def send_password_reset_email(user, code):
    print("=== EMAIL THREAD STARTED ===")

    try:
        logo_asset = get_private_tenant_logo(user.tenant) if user.tenant else None
        logo_html = ""

        body = (
            "You requested to reset your ProTrack password.\n\n"
            f"Verification Code: {code}\n\n"
            "This code will expire in 10 minutes."
        )

        email = EmailMultiAlternatives(
            subject="ProTrack Password Reset",
            body=body,
            from_email=None,
            to=[user.email],
        )

        if logo_asset:
            logo_bytes, content_type = logo_asset
            image_subtype = content_type.split("/", 1)[1]
            image_part = MIMEImage(logo_bytes, _subtype=image_subtype)
            image_part.add_header("Content-ID", "<protrack-tenant-logo>")
            image_part.add_header("Content-Disposition", "inline", filename=f"tenant-logo.{image_subtype}")
            email.attach(image_part)
            logo_html = '<div style="text-align:center;"><img src="cid:protrack-tenant-logo" alt="Tenant logo" style="max-height:80px;margin-bottom:20px;" /></div>'

        email.attach_alternative(
            f"""{logo_html}
            <div style="font-family: Arial, sans-serif; max-width:600px; margin:auto;">

                <h2 style="color:#dc3545;">
                    ProTrack Password Reset
                </h2>

                <p>
                    We received a request to reset your password.
                </p>

                <p>
                    Use the verification code below:
                </p>

                <div
                    style="
                        background:#f8f9fa;
                        padding:20px;
                        text-align:center;
                        border-radius:8px;
                        margin:20px 0;
                    "
                >

                    <span
                        style="
                            font-size:36px;
                            font-weight:bold;
                            letter-spacing:8px;
                            color:#dc3545;
                        "
                    >
                        {code}
                    </span>

                </div>

                <p>
                    This verification code will expire in
                    <strong>10 minutes</strong>.
                </p>

                <p>
                    If you did not request this, you may safely ignore this email.
                </p>

            </div>
            """,
            "text/html",
        )
        print("Sending email...")
        email.send(fail_silently=False)
        print("Email sent successfully!")
    
    except Exception:
        raise

def send_user_invitation_email(user, invitation_link, tenant_name):
    from django.utils.html import escape

    subject = f"You're invited to join {tenant_name} on ProTrack"

    body = (
        f"Hello {user.first_name},\n\n"
        f"You have been invited to join {tenant_name} "
        f"on ProTrack as {user.get_role_display() if hasattr(user, 'get_role_display') else user.role}.\n\n"
        f"To activate your account, open this invitation link:\n"
        f"{invitation_link}\n\n"
        "This invitation link expires in 24 hours. Please activate your account before it expires.\n\n"
        "Follow the instructions to set your password and activate your account.\n\n"        "If you were not expecting this invitation, you may ignore this email.\n\n"
        "ProTrack"
    )

    html_content = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; color: #333;">
        <h2 style="color: #b91c1c;">ProTrack Invitation</h2>

        <p>Hello {escape(user.first_name)},</p>

        <p>
            You have been invited to join
            <strong>{escape(tenant_name)}</strong> on ProTrack
            as <strong>{escape(user.role)}</strong>.
        </p>

        <p>Click the button below to activate your account and set your password. This invitation link expires in <strong>24 hours</strong>.</p>
        
        <p style="text-align: center; margin: 28px 0;">
            <a href="{escape(invitation_link)}"
               style="background: #b91c1c; color: #fff; padding: 12px 22px;
                      text-decoration: none; border-radius: 6px; display: inline-block;">
                Accept Invitation
            </a>
        </p>

        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <p style="word-break: break-all;">{escape(invitation_link)}</p>

        <p>If you weren't expecting this invitation, you may ignore this email.</p>

        <p>Regards,<br />ProTrack</p>
    </div>
    """

    email = EmailMultiAlternatives(
        subject=subject,
        body=body,
        from_email=None,
        to=[user.email],
    )
    email.attach_alternative(html_content, "text/html")
    email.send(fail_silently=False)


