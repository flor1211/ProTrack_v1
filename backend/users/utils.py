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


def generate_password_reset_code(user):

    # Token based
    # user.password_reset_token = uuid.uuid4()
    # user.password_reset_expires_at = timezone.now() + timedelta(hours=1)

    # reset_link = (
    #     f"https://"
    #     f"{user.tenant.subdomain}"
    #     f".protrack.vercel.app"
    #     f"/reset-password/"
    #     f"{user.password_reset_token}"
    # )

    # reset_link = (
    #     f"https://localhost:5173"
    #     f"/reset-password/"
    #     f"{user.password_reset_token}"
    # )

    # Code based

    code = f"{random.randint(0, 999999):06d}"

    user.password_reset_code = make_password(code)
    user.password_reset_code_expires_at = (timezone.now() + timedelta(minutes=10))
    user.save(
        update_fields=[
            "password_reset_code",
            "password_reset_code_expires_at",
        ]
    )

    return code

## using SMTP -- currently not using (bawal sa free tier ng Render)
def send_password_reset_email(user, code):
    print("=== EMAIL THREAD STARTED ===")

    try:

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

        email.attach_alternative(
            f"""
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
    
    except Exception as e:
        print("EMAIL ERROR:", e)
        traceback.print_exc()

