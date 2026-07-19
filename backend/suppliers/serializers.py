from datetime import date, timedelta
from rest_framework import serializers

from .models import (
    SupplierProfile,
    SupplierDocumentRequirement,
    SupplierDocument,
    
)

from purchaseorders.models import SupplierPerformance

class InviteSupplierSerializer(serializers.Serializer):

    email = serializers.EmailField()
    company_name = serializers.CharField()
    contact_person = serializers.CharField(
        required=False,
        allow_blank=True
    )

from django.utils import timezone


class SupplierDashboardSerializer(serializers.ModelSerializer):

    profile_completion_percentage = serializers.ReadOnlyField()
    document_completion_percentage = serializers.ReadOnlyField()
    uploaded_documents_count = serializers.ReadOnlyField()
    required_documents_count = serializers.ReadOnlyField()

    class Meta:

        model = SupplierProfile
        fields = [
            'company_name',
            'verification_status',
            'profile_completion_percentage',
            'document_completion_percentage',
            'uploaded_documents_count',
            'required_documents_count'

        ]

class SupplierProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = SupplierProfile
        fields = [
            'id',

            'company_name',
            'contact_person',

            'email',

            'phone_number',
            'mobile_number',

            'business_type',

            'address',

            'verification_status',

            'logo_url',

            'created_at'
        ]

        read_only_fields = [
            'verification_status',
            'created_at'
        ]

class UpdateSupplierProfileSerializer(serializers.Serializer):

    company_name = serializers.CharField(
        max_length=255
    )

    contact_person = serializers.CharField(
        required=False,
        allow_blank=True
    )

    phone_number = serializers.CharField(
        required=False,
        allow_blank=True
    )

    mobile_number = serializers.CharField(
        required=False,
        allow_blank=True
    )

    business_type = serializers.CharField(
        required=False,
        allow_blank=True
    )

    address = serializers.CharField(
        required=False,
        allow_blank=True
    )

class SupplierDocumentRequirementSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = SupplierDocumentRequirement
        fields = [
            'id',
            'name',
            'description',
            'document_number_label',
            'requires_expiration_date',
            'is_required',
            'is_active',
            'created_at'
        ]

class SupplierDocumentSerializer(serializers.ModelSerializer):

    requirement_name = serializers.CharField(
        source='requirement.name',
        read_only=True
    )

    is_expired = serializers.SerializerMethodField()
    is_expiring_soon = serializers.SerializerMethodField()
    days_until_expiration = serializers.SerializerMethodField()

    class Meta:
        model = SupplierDocument
        fields = '__all__'

    def get_is_expired(self, obj):
        if not obj.expiration_date:
            return False

        return obj.expiration_date < date.today()

    def get_is_expiring_soon(self, obj):
        if not obj.expiration_date:
            return False

        today = date.today()

        return (
            today <= obj.expiration_date <= today + timedelta(days=30)
        )

    def get_days_until_expiration(self, obj):
        if not obj.expiration_date:
            return None

        return (obj.expiration_date - date.today()).days

class UploadSupplierDocumentSerializer(serializers.Serializer):

    requirement_id = serializers.UUIDField()

    document_number = serializers.CharField(
        required = False,
        allow_blank = True
    )

    expiration_date = serializers.DateField(
        required=False,
        allow_null=True
    )

    file_url = serializers.URLField()

    def validate(self, attrs):

        requirement_id = attrs.get("requirement_id")
        expiration_date = attrs.get("expiration_date")

        try:
            requirement = SupplierDocumentRequirement.objects.get(
                id=requirement_id,
                is_active=True
            )
        except SupplierDocumentRequirement.DoesNotExist:
            raise serializers.ValidationError(
                "Invalid document requirement."
            )

        if requirement.requires_expiration_date:
            if not expiration_date:
                raise serializers.ValidationError({
                    "expiration_date": "This document requires an expiration date."
                })

        if (
            expiration_date and
            expiration_date < timezone.now().date()
        ):
            raise serializers.ValidationError({
                "expiration_date": "Expiration date cannot be in the past."
            })

        return attrs

class UpdateSupplierDocumentSerializer(serializers.Serializer):

    document_number = serializers.CharField()

    expiration_date = serializers.DateField(
        required=False,
        allow_null=True
    )

    file_url = serializers.URLField()

class SupplierPerformanceSerializer(serializers.ModelSerializer):

    class Meta:

        model = SupplierPerformance
        fields = '__all__'

class EvaluateSupplierSerializer(serializers.Serializer):

    delivery_score = serializers.DecimalField(
        max_digits = 5,
        decimal_places = 2
    )

    quality_score = serializers.DecimalField(
        max_digits = 5,
        decimal_places = 2
    )
    
    compliance_score = serializers.DecimalField(
        max_digits = 5,
        decimal_places = 2
    )

    remarls = serializers.CharField(
        required = False
    )


# Procurement

class ReviewSupplierDocumentSerializer(serializers.Serializer):

    status = serializers.ChoiceField(
        choices = [
            'APPROVED',
            'REJECTED'
        ]
    )

    remarks = serializers.CharField(required=False, allow_blank=True)
