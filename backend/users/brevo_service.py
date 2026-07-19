import sib_api_v3_sdk
from sib_api_v3_sdk.rest import ApiException

from django.conf import settings

configuration = sib_api_v3_sdk.Configuration()
configuration.api_key["api-key"] = settings.BREVO_API_KEY

api_instance = sib_api_v3_sdk.TransactionalEmailsApi(
    sib_api_v3_sdk.ApiClient(configuration)
)

def send_password_reset_email(user, code):

    html = f"""
    <div
        style="
            max-width:600px;
            margin:auto;
            font-family:Arial,sans-serif;
            padding:20px;
        "
    >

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
            This code expires in
            <strong>10 minutes</strong>.
        </p>

        <hr>

        <small>
            Powered by ProTrack
        </small>

    </div>
    """

    email = sib_api_v3_sdk.SendSmtpEmail(

        sender={
            "name": settings.BREVO_SENDER_NAME,
            "email": settings.BREVO_SENDER_EMAIL,
        },

        to=[
            {
                "email": user.email,
            }
        ],

        subject="ProTrack Password Reset",

        html_content=html,
    )

    try:

        response = api_instance.send_transac_email(email)

        print(response)

    except ApiException as e:

        print("BREVO ERROR:", e)

        