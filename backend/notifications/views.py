from auditlogs.utils import create_audit_log

from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .permissions import IsSupplier
from .models import DeviceToken
from .serializers import DeviceTokenSerializer


@api_view(["POST"])
@permission_classes([IsSupplier])
def register_device_token(request):

    serializer = DeviceTokenSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    token = serializer.validated_data["token"]
    platform = serializer.validated_data["platform"]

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