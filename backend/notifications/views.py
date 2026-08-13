from auditlogs.utils import create_audit_log

from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import DeviceToken, Notification
from .serializers import (
    DeviceTokenSerializer,
    NotificationSerializer
)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def register_device_token(request):

    serializer = DeviceTokenSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    token = serializer.validated_data["token"]
    platform = serializer.validated_data["platform"]

    # For Web, keep only the current browser token active.
    if platform == "WEB":
        DeviceToken.objects.filter(
            user=request.user,
            platform="WEB",
            is_active=True,
        ).exclude(
            token=token
        ).update(
            is_active=False
        )

    device_token, created = DeviceToken.objects.update_or_create(
        token=token,
        defaults={
            "user": request.user,
            "platform": platform,
            "is_active": True,
        },
    )

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="NOTIFICATIONS",
        action="DEVICE_REGISTERED",
        record_id=device_token.id,
        description=f"{platform} device registered for push notifications.",
    )

    return Response(
        {
            "success": True,
            "message": "Device registered successfully.",
            "data": {
                "id": device_token.id,
                "platform": device_token.platform,
            },
        }
    )

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_notifications(request):
    notifications = Notification.objects.filter(
        recipient=request.user
    ).order_by("-created_at")

    serializer = NotificationSerializer(
        notifications,
        many=True,
    )

    return Response({
        "success": True,
        "count": notifications.count(),
        "data": serializer.data,
    })

@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def mark_notification_read(request, notification_id):
    try:
        notification = Notification.objects.get(
            id=notification_id,
            recipient=request.user,
        )
    except Notification.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Notification not found.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    if not notification.is_read:
        notification.is_read = True
        notification.save(update_fields=["is_read"])

    return Response(
        {
            "success": True,
            "message": "Notification marked as read.",
        }
    )

@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def mark_all_notifications_read(request):
    updated = Notification.objects.filter(
        recipient=request.user,
        is_read=False,
    ).update(is_read=True)

    return Response(
        {
            "success": True,
            "message": "All notifications marked as read.",
            "updated": updated,
        }
    )

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def unread_notification_count(request):
    count = Notification.objects.filter(
        recipient=request.user,
        is_read=False,
    ).count()

    return Response(
        {
            "success": True,
            "count": count,
        }
    )
