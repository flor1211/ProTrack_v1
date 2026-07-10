from rest_framework import serializers

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField()

class ActivateAccountSerializer(serializers.Serializer):

    token = serializers.UUIDField()

    password = serializers.CharField(
        min_length = 8
    )

class InviteUserSerializer(serializers.Serializer):

    first_name = serializers.CharField()
    last_name = serializers.CharField()

    email = serializers.EmailField()

    username = serializers.CharField()

    role = serializers.ChoiceField(
        choices=[
            'PROCUREMENT_HEAD',
            'PROCUREMENT_STAFF',
            'DEPARTMENT_HEAD',
            'BAC_MEMBER'
        ]
    )

    department_id = serializers.UUIDField(
        required = False,
        allow_null = True
    )

class ForgotPasswordSerializer(serializers.Serializer):

    email = serializers.EmailField()


class ResetPasswordSerializer(serializers.Serializer):

    email = serializers.EmailField()

    code = serializers.CharField(
        min_length=6,
        max_length=6
    )

    password = serializers.CharField(
        min_length=8,
        write_only=True
    )

    confirm_password = serializers.CharField(
        min_length=8,
        write_only=True
    )

    def validate(self, attrs):

        if attrs["password"] != attrs["confirm_password"]:

            raise serializers.ValidationError(
                {
                    "confirm_password": "Passwords do not match."
                }
            )

        return attrs 
    

class GoogleLoginSerializer(serializers.Serializer):
    id_token = serializers.CharField()