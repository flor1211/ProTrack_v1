from rest_framework import serializers

from .models import DeviceToken, Notification


class DeviceTokenSerializer(serializers.ModelSerializer):

    token = serializers.CharField(
        validators=[]
    )

    class Meta:
        model = DeviceToken
        fields = (
            "token",
            "platform",
        )

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = (
            "id",
            "title",
            "message",
            "notification_type",
            "reference_id",
            "is_read",
            "created_at",
        )
