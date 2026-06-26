### not integrated - currently using GOOGLE SMTP

import resend

from django.conf import settings

resend.api_key = settings.RESEND_API_KEY


def send_password_reset_email(user, reset_link):

    tenant_name = (
        user.tenant.organization_name
        if user.tenant
        else "ProTrack"
    )
    
    tenant_subdomain = (
        user.tenant.subdomain
        if user.tenant
        else None
    )

    primary_color = (
        user.tenant.primary_color
        if user.tenant
        else "#fd0d0d"
    )

    logo_url = (
        user.tenant.logo_url
        if user.tenant
        else None
    )

    logo_html = ""

    if logo_url:

        logo_html = f"""
        <div style="text-align:center;">
            <img
                src="{logo_url}"
                alt="{tenant_name}"
                style="
                    max-height:80px;
                    margin-bottom:20px;
                "
            />
        </div>
        """

    resend.Emails.send({

        "from":
            f"{tenant_name} via ProTrack <onboarding@resend.dev>",

        "to":
            [user.email],

        "subject":
            f"{tenant_name} Password Reset",

        "html": f"""

            <div
                style="
                    max-width:600px;
                    margin:auto;
                    font-family:Arial,sans-serif;
                    padding:20px;
                "
            >

                {logo_html}

                <h2
                    style="
                        color:{primary_color};
                        text-align:center;
                    "
                >
                    {tenant_name}
                </h2>

                <p>
                    We received a request to reset
                    your password.
                </p>

                <p>
                    Click the button below to create
                    a new password.
                </p>

                <div
                    style="
                        text-align:center;
                        margin:30px 0;
                    "
                >

                    <a
                        href="{reset_link}"
                        style="
                            background:{primary_color};
                            color:white;
                            padding:12px 24px;
                            text-decoration:none;
                            border-radius:6px;
                        "
                    >
                        Reset Password
                    </a>

                </div>

                <p>
                    This link will expire in
                    1 hour.
                </p>

                <hr>

                <small>
                    Powered by ProTrack
                </small>

            </div>
        """
    })