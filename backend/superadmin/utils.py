
from django.core.mail import EmailMultiAlternatives
from django.utils.html import escape


def send_tenant_admin_invitation_email(user, tenant, invitation_link):
    subject = "Activate Your ProTrack Tenant Admin Account"

    # Plain-text fallback for email clients that do not display HTML.
    message = f"""
Hello {user.first_name or 'there'},

Your institution has been registered on ProTrack.

You have been designated as the Tenant Administrator for
{tenant.organization_name}.

To activate your account and set your password, use this link:

{invitation_link}

This invitation link expires in 24 hours.

If you did not expect this invitation, please contact your
institution's authorized representative.

Regards,
ProTrack
""".strip()

    # Escape dynamic values before inserting them into HTML.
    safe_name = escape(user.first_name or "there")
    safe_tenant = escape(tenant.organization_name)
    safe_link = escape(invitation_link)

    html_message = f"""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Activate Your ProTrack Account</title>
</head>
<body style="
    margin: 0;
    padding: 30px 12px;
    background-color: #f3f4f6;
    font-family: Arial, Helvetica, sans-serif;
    color: #374151;
">
    <table role="presentation" width="100%" cellspacing="0"
           cellpadding="0" border="0">
        <tr>
            <td align="center">
                <table role="presentation" width="600" cellspacing="0"
                       cellpadding="0" border="0"
                       style="
                           width: 100%;
                           max-width: 600px;
                           background-color: #ffffff;
                           border-radius: 12px;
                           overflow: hidden;
                       ">

                    <!-- ProTrack Header -->
                    <tr>
                        <td align="center" style="
                            background-color: #700000;
                            padding: 32px 24px;
                        ">
                            <h1 style="
                                margin: 0;
                                color: #ffffff;
                                font-size: 28px;
                                letter-spacing: 1px;
                            ">ProTrack</h1>

                            <p style="
                                margin: 10px 0 0;
                                color: #f3cccc;
                                font-size: 12px;
                                letter-spacing: 1px;
                            ">
                                INSTITUTIONAL PROCUREMENT PLATFORM
                            </p>
                        </td>
                    </tr>

                    <!-- Email Content -->
                    <tr>
                        <td style="padding: 32px 28px;">

                            <span style="
                                display: inline-block;
                                padding: 7px 12px;
                                border-radius: 20px;
                                background-color: #fef2f2;
                                color: #991b1b;
                                font-size: 11px;
                                font-weight: bold;
                            ">
                                TENANT ADMIN INVITATION
                            </span>

                            <h2 style="
                                margin: 20px 0 14px;
                                color: #111827;
                                font-size: 24px;
                            ">
                                Activate Your Account
                            </h2>

                            <p style="font-size: 14px; line-height: 1.8;">
                                Hello <strong>{safe_name}</strong>,
                            </p>

                            <p style="font-size: 14px; line-height: 1.8;">
                                Your institution has been successfully
                                registered on ProTrack. You have been
                                designated as the Tenant Administrator
                                for the institution below.
                            </p>

                            <!-- Institution Details -->
                            <table role="presentation" width="100%"
                                   cellspacing="0" cellpadding="0" border="0"
                                   style="
                                       margin: 22px 0;
                                       background-color: #f9fafb;
                                       border: 1px solid #e5e7eb;
                                       border-radius: 8px;
                                   ">
                                <tr>
                                    <td style="padding: 20px;">

                                        <p style="
                                            margin: 0 0 8px;
                                            color: #9ca3af;
                                            font-size: 10px;
                                            font-weight: bold;
                                            letter-spacing: 1px;
                                        ">
                                            YOUR INSTITUTION
                                        </p>

                                        <p style="
                                            margin: 0;
                                            color: #111827;
                                            font-size: 16px;
                                            font-weight: bold;
                                            line-height: 1.6;
                                        ">
                                            {safe_tenant}
                                        </p>

                                        <p style="
                                            margin: 14px 0 0;
                                            color: #6b7280;
                                            font-size: 12px;
                                        ">
                                            Account role: Tenant Administrator
                                        </p>

                                    </td>
                                </tr>
                            </table>

                            <p style="font-size: 14px; line-height: 1.8;">
                                To get started, activate your account
                                and create your password using the button
                                below.
                            </p>

                            <!-- Activation Button -->
                            <table role="presentation" width="100%"
                                   cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td align="center" style="padding: 20px 0;">
                                        <table role="presentation"
                                               cellspacing="0"
                                               cellpadding="0" border="0">
                                            <tr>
                                                <td align="center"
                                                    bgcolor="#8b0000"
                                                    style="border-radius: 7px;">
                                                    <a href="{safe_link}"
                                                       target="_blank"
                                                       style="
                                                           display: inline-block;
                                                           padding: 15px 28px;
                                                           color: #ffffff;
                                                           font-size: 14px;
                                                           font-weight: bold;
                                                           text-decoration: none;
                                                           border-radius: 7px;
                                                       ">
                                                        Activate My Account
                                                    </a>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <!-- Expiration Notice -->
                            <table role="presentation" width="100%"
                                   cellspacing="0" cellpadding="0" border="0"
                                   style="margin: 12px 0 24px;">
                                <tr>
                                    <td style="
                                        padding: 14px;
                                        background-color: #fff7ed;
                                        border-left: 4px solid #f59e0b;
                                    ">
                                        <p style="
                                            margin: 0;
                                            color: #92400e;
                                            font-size: 12px;
                                            line-height: 1.8;
                                        ">
                                            <strong>Important:</strong>
                                            This invitation expires in
                                            <strong>24 hours</strong>.
                                            Activate your account before
                                            the link expires.
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <p style="
                                color: #6b7280;
                                font-size: 12px;
                                line-height: 1.8;
                            ">
                                If the button does not work, copy and paste
                                this link into your browser:
                            </p>

                            <p style="
                                margin: 0;
                                font-size: 12px;
                                line-height: 1.8;
                                word-break: break-all;
                            ">
                                <a href="{safe_link}"
                                   style="color: #991b1b;">
                                    {safe_link}
                                </a>
                            </p>

                            <p style="
                                margin-top: 24px;
                                color: #6b7280;
                                font-size: 12px;
                                line-height: 1.8;
                            ">
                                If you did not expect this invitation,
                                please contact your institution's
                                authorized representative.
                            </p>

                            <p style="
                                margin-top: 24px;
                                font-size: 13px;
                                line-height: 1.8;
                            ">
                                Regards,<br>
                                <strong>ProTrack</strong>
                            </p>

                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td align="center" style="
                            padding: 22px;
                            background-color: #f9fafb;
                            border-top: 1px solid #e5e7eb;
                        ">
                            <p style="
                                margin: 0 0 8px;
                                color: #8b0000;
                                font-size: 13px;
                                font-weight: bold;
                            ">ProTrack</p>

                            <p style="
                                margin: 0;
                                color: #9ca3af;
                                font-size: 11px;
                                line-height: 1.8;
                            ">
                                This is an automated email.
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
"""

    email = EmailMultiAlternatives(
        subject=subject,
        body=message,
        from_email=None,
        to=[user.email],
    )

    email.attach_alternative(html_message, "text/html")
    email.send(fail_silently=False)



def send_user_status_email(user, activated, actor_role="TENANT_ADMIN"):
    """Email a user when their account is activated or deactivated."""

    from django.core.mail import EmailMultiAlternatives
    from django.utils.html import escape

    performed_by_superadmin = actor_role == "SUPER_ADMIN"

    if performed_by_superadmin:
        administrator = "ProTrack SuperAdmin"
        contact_text = (
            "If you have questions about this account status change, "
            "please contact the ProTrack support team."
        )
    else:
        administrator = "your institution's Tenant Admin"
        contact_text = (
            "If you have questions about this account status change, "
            "please contact your institution's administrator."
        )

    if activated:
        subject = "Your ProTrack Account Has Been Activated"
        heading = "Your Account Is Active"
        status_label = "ACCOUNT ACTIVATED"
        status_color = "#166534"
        status_background = "#f0fdf4"

        intro = (
            f"Your ProTrack account has been activated by {administrator}. "
            "You can now access ProTrack using your existing login credentials."
        )
        action_text = (
            "You can now log in to ProTrack."
        )
    else:
        subject = "Your ProTrack Account Has Been Deactivated"
        heading = "Your Account Is Inactive"
        status_label = "ACCOUNT DEACTIVATED"
        status_color = "#991b1b"
        status_background = "#fef2f2"

        intro = (
            f"Your ProTrack account has been deactivated by {administrator}. "
            "You will no longer be able to access ProTrack while your "
            "account remains inactive."
        )
        action_text = contact_text

    first_name = user.first_name or "there"
    tenant_name = (
        user.tenant.organization_name
        if user.tenant
        else "ProTrack"
    )
    role = user.get_role_display()

    message = f"""
Hello {first_name},

{intro}

Institution: {tenant_name}
Account: {user.email}
Role: {role}

{action_text}

Regards,
ProTrack Team
""".strip()

    safe_name = escape(first_name)
    safe_tenant = escape(tenant_name)
    safe_email = escape(user.email)
    safe_role = escape(role)
    safe_intro = escape(intro)
    safe_action_text = escape(action_text)
    safe_administrator = escape(administrator)

    html_message = f"""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{escape(subject)}</title>
</head>
<body style="
    margin: 0;
    padding: 30px 12px;
    background-color: #f3f4f6;
    font-family: Arial, Helvetica, sans-serif;
    color: #374151;
">
    <table role="presentation" width="100%" cellspacing="0"
           cellpadding="0" border="0">
        <tr>
            <td align="center">
                <table role="presentation" width="600" cellspacing="0"
                       cellpadding="0" border="0"
                       style="
                           width: 100%;
                           max-width: 600px;
                           background: #ffffff;
                           border-radius: 12px;
                           overflow: hidden;
                       ">
                    <tr>
                        <td align="center" style="
                            background-color: #700000;
                            padding: 30px 24px;
                        ">
                            <h1 style="
                                margin: 0;
                                color: #ffffff;
                                font-size: 28px;
                                letter-spacing: 1px;
                            ">ProTrack</h1>
                            <p style="
                                margin: 9px 0 0;
                                color: #f3cccc;
                                font-size: 12px;
                                letter-spacing: 1px;
                            ">
                                INSTITUTIONAL PROCUREMENT PLATFORM
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 32px 28px;">
                            <span style="
                                display: inline-block;
                                padding: 7px 12px;
                                border-radius: 20px;
                                background-color: {status_background};
                                color: {status_color};
                                font-size: 11px;
                                font-weight: bold;
                            ">{status_label}</span>

                            <h2 style="
                                margin: 20px 0 14px;
                                color: #111827;
                                font-size: 24px;
                            ">{heading}</h2>

                            <p style="font-size: 14px; line-height: 1.8;">
                                Hello <strong>{safe_name}</strong>,
                            </p>

                            <p style="font-size: 14px; line-height: 1.8;">
                                {safe_intro}
                            </p>

                            <table role="presentation" width="100%"
                                   cellspacing="0" cellpadding="0" border="0"
                                   style="
                                       margin: 22px 0;
                                       background: #f9fafb;
                                       border: 1px solid #e5e7eb;
                                       border-radius: 8px;
                                   ">
                                <tr>
                                    <td style="padding: 20px;">
                                        <p style="
                                            margin: 0 0 6px;
                                            color: #9ca3af;
                                            font-size: 10px;
                                            font-weight: bold;
                                            letter-spacing: 1px;
                                        ">INSTITUTION</p>
                                        <p style="
                                            margin: 0 0 18px;
                                            color: #111827;
                                            font-size: 15px;
                                            font-weight: bold;
                                        ">{safe_tenant}</p>

                                        <p style="
                                            margin: 0 0 6px;
                                            color: #9ca3af;
                                            font-size: 10px;
                                            font-weight: bold;
                                            letter-spacing: 1px;
                                        ">ACCOUNT EMAIL</p>
                                        <p style="
                                            margin: 0 0 18px;
                                            color: #374151;
                                            font-size: 14px;
                                            word-break: break-word;
                                        ">{safe_email}</p>

                                        <p style="
                                            margin: 0 0 6px;
                                            color: #9ca3af;
                                            font-size: 10px;
                                            font-weight: bold;
                                            letter-spacing: 1px;
                                        ">ACCOUNT ROLE</p>
                                        <p style="
                                            margin: 0 0 18px;
                                            color: #374151;
                                            font-size: 14px;
                                        ">{safe_role}</p>

                                        <p style="
                                            margin: 0 0 6px;
                                            color: #9ca3af;
                                            font-size: 10px;
                                            font-weight: bold;
                                            letter-spacing: 1px;
                                        ">ACTION PERFORMED BY</p>
                                        <p style="
                                            margin: 0 0 18px;
                                            color: #374151;
                                            font-size: 14px;
                                        ">{safe_administrator}</p>

                                        <p style="
                                            margin: 0 0 6px;
                                            color: #9ca3af;
                                            font-size: 10px;
                                            font-weight: bold;
                                            letter-spacing: 1px;
                                        ">CURRENT STATUS</p>
                                        <p style="
                                            margin: 0;
                                            color: {status_color};
                                            font-size: 14px;
                                            font-weight: bold;
                                        ">
                                            {"Active" if activated else "Inactive"}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <p style="font-size: 14px; line-height: 1.8;">
                                {safe_action_text}
                            </p>

                            <p style="margin-top: 24px; font-size: 13px; line-height: 1.8;">
                                Regards,<br>
                                <strong>ProTrack</strong>
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td align="center" style="
                            padding: 22px;
                            background: #f9fafb;
                            border-top: 1px solid #e5e7eb;
                        ">
                            <p style="
                                margin: 0 0 8px;
                                color: #8b0000;
                                font-size: 13px;
                                font-weight: bold;
                            ">ProTrack</p>
                            <p style="
                                margin: 0;
                                color: #9ca3af;
                                font-size: 11px;
                                line-height: 1.8;
                            ">
                                This is an automated email.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr> 
    </table>
</body>
</html>
"""

    email = EmailMultiAlternatives(
        subject=subject,
        body=message,
        from_email=None,
        to=[user.email],
    )
    email.attach_alternative(html_message, "text/html")
    email.send(fail_silently=False)

