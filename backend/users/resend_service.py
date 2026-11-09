### not integrated - currently using GOOGLE SMTP

import base64

import resend

from django.conf import settings
from tenants.logo_service import get_private_tenant_logo

resend.api_key = settings.RESEND_API_KEY

## token based
# def send_password_reset_email(user, reset_link):

#     tenant_name = (
#         user.tenant.organization_name
#         if user.tenant
#         else "ProTrack"
#     )
    
#     tenant_subdomain = (
#         user.tenant.subdomain
#         if user.tenant
#         else None
#     )

#     primary_color = (
#         user.tenant.primary_color
#         if user.tenant
#         else "#fd0d0d"
#     )

#     logo_url = (
#         user.tenant.logo_url
#         if user.tenant
#         else None
#     )

#     logo_html = ""

#     if logo_url:

#         logo_html = f"""
#         <div style="text-align:center;">
#             <img
#                 src="{logo_url}"
#                 alt="{tenant_name}"
#                 style="
#                     max-height:80px;
#                     margin-bottom:20px;
#                 "
#             />
#         </div>
#         """

#     try:

#         resend.Emails.send({

#             "from":
#                 f"{tenant_name} via ProTrack <onboarding@resend.dev>",

#             "to":
#                 [user.email],

#             "subject":
#                 f"{tenant_name} Password Reset",

#             "html": f"""

#                 <div
#                     style="
#                         max-width:600px;
#                         margin:auto;
#                         font-family:Arial,sans-serif;
#                         padding:20px;
#                     "
#                 >

#                     {logo_html}

#                     <h2
#                         style="
#                             color:{primary_color};
#                             text-align:center;
#                         "
#                     >
#                         {tenant_name}
#                     </h2>

#                     <p>
#                         We received a request to reset
#                         your password.
#                     </p>

#                     <p>
#                         Click the button below to create
#                         a new password.
#                     </p>

#                     <div
#                         style="
#                             text-align:center;
#                             margin:30px 0;
#                         "
#                     >

#                         <a
#                             href="{reset_link}"
#                             style="
#                                 background:{primary_color};
#                                 color:white;
#                                 padding:12px 24px;
#                                 text-decoration:none;
#                                 border-radius:6px;
#                             "
#                         >
#                             Reset Password
#                         </a>

#                     </div>

#                     <p>
#                         This link will expire in
#                         1 hour.
#                     </p>

#                     <hr>

#                     <small>
#                         Powered by ProTrack
#                     </small>

#                 </div>
#             """
#         })

#         print(f"Password reset email sent to {user.email}")

#     except Exception as e:
#         print("RESEND ERROR:", e)

## code
def send_password_reset_email(user, code):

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

    logo_html = ""
    attachments = []
    logo_asset = get_private_tenant_logo(user.tenant) if user.tenant else None
    if logo_asset:
        logo_bytes, content_type = logo_asset
        image_subtype = content_type.split("/", 1)[1]
        attachments.append({
            "content": base64.b64encode(logo_bytes).decode("ascii"),
            "filename": f"tenant-logo.{image_subtype}",
            "content_type": content_type,
            "content_id": "protrack-tenant-logo",
        })

        logo_html = f"""
        <div style="text-align:center;">
            <img
                src="cid:protrack-tenant-logo"
                alt="{tenant_name}"
                style="
                    max-height:80px;
                    margin-bottom:20px;
                "
            />
        </div>
        """

    try:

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

                    <p>
                        This code expires in
                        <strong>10 minutes</strong>.
                    </p>

                    <hr>

                    <small>
                        Powered by ProTrack
                    </small>

                </div>
            """,

            "attachments": attachments,
        })

        print(f"Password reset email sent to {user.email}")

    except Exception:
        print("RESEND ERROR: Password reset email delivery failed.")
