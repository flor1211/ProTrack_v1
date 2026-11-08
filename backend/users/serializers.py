from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField()

class ActivateAccountSerializer(serializers.Serializer):

    token = serializers.UUIDField()

    password = serializers.CharField(
        min_length=8,
        write_only=True
    )

    confirm_password = serializers.CharField(
        min_length=8,
        write_only=True
    )

    agree_to_legal = serializers.BooleanField(
        required=True
    )

    def validate(self, attrs):

        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError({
                'confirm_password': 'Passwords do not match.'
            })

        if not attrs['agree_to_legal']:
            raise serializers.ValidationError({
                'agree_to_legal': (
                    'You must agree to the Terms and Conditions '
                    'and acknowledge the Privacy Notice.'
                )
            })

        return attrs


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


class UpdateProfileSerializer(serializers.Serializer):

    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

class ResetPasswordSerializer(serializers.Serializer):

    email = serializers.EmailField()

    code = serializers.CharField(
        min_length=6,
        max_length=6,
        trim_whitespace=True,
    )

    password = serializers.CharField(
        min_length=8,
        write_only=True,
        trim_whitespace=False,
    )

    confirm_password = serializers.CharField(
        min_length=8,
        write_only=True,
        trim_whitespace=False,
    )

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        return attrs 
    
class ChangePasswordSerializer(serializers.Serializer):
    
    current_password = serializers.CharField(
        write_only=True,
        required=True
    )
    new_password = serializers.CharField(
        write_only=True,
        required=True
    )

    def validate_current_password(self, value):
        user = self.context["request"].user

        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")

        return value

    def validate(self, attrs):
        current_password = attrs.get("current_password")
        new_password = attrs.get("new_password")
        user = self.context["request"].user

        if current_password == new_password:
            raise serializers.ValidationError({
                "new_password": "New password must be different from the current password."
            })

        validate_password(new_password, user)

        return attrs 



class GoogleLoginSerializer(serializers.Serializer):
    id_token = serializers.CharField()