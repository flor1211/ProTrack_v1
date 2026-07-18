from firebase_admin import messaging

from .firebase import *
from .models import DeviceToken, Notification


def notify_supplier(
    *,
    supplier,
    title,
    message,
    notification_type,
    reference_id=None,
):
    """
    Save notification to the database
    and send a push notification
    to all active devices.
    """

    # Save notification history
    Notification.objects.create(
        recipient=supplier,
        title=title,
        message=message,
        notification_type=notification_type,
        reference_id=reference_id,
    )

    # Get active device tokens
    device_tokens = DeviceToken.objects.filter(
        user=supplier,
        is_active=True,
    )

    if not device_tokens.exists():
        return

    for device in device_tokens:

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
                        if reference_id
                        else ""
                    ),
                },
            )

            messaging.send(firebase_message)

        except Exception:
            # Deactivate invalid tokens
            device.is_active = False
            device.save(update_fields=["is_active"])