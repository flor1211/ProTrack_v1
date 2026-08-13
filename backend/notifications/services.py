import logging

from firebase_admin import messaging

from firebase_admin._messaging_utils import UnregisteredError
from .firebase import initialize_firebase, initialize_web_firebase
from .models import DeviceToken, Notification

logger = logging.getLogger(__name__)

# works only on mobile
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


def notify_user(
    *,
    user,
    title,
    message,
    notification_type,
    reference_id=None
):
    """
    Save a notification to the db and send a push notification
    to all active devices registered by the user
    """

    print("===================================")
    print(f"User: {user.id}")
    print(f"Title: {title}")
    print("===================================")

    initialize_firebase()

    notification = Notification.objects.create(
        recipient = user,
        title = title,
        message = message,
        notification_type = notification_type,
        reference_id = reference_id,
    )

    logger.info(
        f"Notification created: {notification.id} for user {user.id}"
    )

    device_tokens = DeviceToken.objects.filter(
        user = user,
        is_active = True
    )

    logger.info(
        f"Found {device_tokens.count()} active device(s) for user {user.id}"
    )

    if not device_tokens.exists():
        logger.info(
            f"No active devices found for user {user.id}"
        )

        return notification


    ## sending fcm notifs

    for device in device_tokens:

        try:

            if device.platform == "WEB":
                firebase_app = initialize_web_firebase()
            else:
                firebase_app = initialize_firebase()

            notification_data = {
                "notification_id": str(notification.id),
                "type": notification_type,
                "reference_id": (
                    str(reference_id)
                    if reference_id is not None else ""
                ),
            }

            if device.platform == "WEB":
            
                firebase_message = messaging.Message(
                    token = device.token,
                    data = {
                        **notification_data,
                        "title": title,
                        "body": message,
                    },
                )

            else:

                firebase_message = messaging.Message(
                    token = device.token,
                    notification = messaging.Notification(
                        title = title,
                        body = message,
                    ),
                    data = notification_data,
                    android = messaging.AndroidConfig(priority="high"),
                ),

            response = messaging.send(firebase_message, app = firebase_app)
            logger.info(f"Notification sent successfully to device {device.id} {device.platform}. Response: {response}")

        except UnregisteredError:
            device.is_active = False
            device.save(
                update_fields=["is_active"]
            )

            logger.warning(
                f"Deactivated unregistered device {device.id} ({device.platform})."
            )

        except Exception as e:

            logger.exception(
                f"Failed to send notification to device {device.id} {device.platform}: {e}"
            )

    return notification
