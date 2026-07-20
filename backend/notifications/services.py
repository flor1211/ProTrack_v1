import logging

from firebase_admin import messaging

from .firebase import initialize_firebase
from .models import DeviceToken, Notification

logger = logging.getLogger(__name__)


def notify_supplier(
    *,
    supplier,
    title,
    message,
    notification_type,
    reference_id=None,
):
    """
    Save a notification to the database and send
    a push notification to all active devices.
    """

    print("===================================")
    print("notify_supplier() CALLED")
    print(f"Supplier: {supplier.email}")
    print(f"Title: {title}")
    print("===================================")

    # Initialize Firebase once
    initialize_firebase()

    # Save notification history
    Notification.objects.create(
        recipient=supplier,
        title=title,
        message=message,
        notification_type=notification_type,
        reference_id=reference_id,
    )

    print("Notification saved to database.")

    # Get all active device tokens
    device_tokens = DeviceToken.objects.filter(
        user=supplier,
        is_active=True,
    )

    print(f"Found {device_tokens.count()} active device(s).")

    if not device_tokens.exists():
        logger.info(
            f"No active devices found for user {supplier.id}."
        )
        return

    for device in device_tokens:

        print(f"Sending to token: {device.token[:30]}...")
                                   
        try:
            firebase_message = messaging.Message(
                token=device.token,

                notification=messaging.Notification(
                    title=title,
                    body=message,
                ),

                data={
                    "type": notification_type,
                    "reference_id": (
                        str(reference_id)
                        if reference_id is not None
                        else ""
                    ),
                },

                android=messaging.AndroidConfig(
                    priority="high",
                ),
            )

            response = messaging.send(firebase_message)

            print("Firebase Response:", response)  

            logger.info(
                f"Notification sent successfully to device "
                f"{device.id}. Response: {response}"
            )

        except Exception as e:
            print("Firebase Error:", e)
            logger.exception(
                f"Failed to send notification to device "
                f"{device.id}: {e}"
            )