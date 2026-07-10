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
            'is_required',
            'is_active',
            'created_at'
        ]

class SupplierDocumentSerializer(serializers.ModelSerializer):

    requirement_name = serializers.CharField(
        source = 'requirement.name',
        read_only = True
    )

    class Meta:
        model = SupplierDocument
        fields = '__all__'

class UploadSupplierDocumentSerializer(serializers.Serializer):

    requirement_id = serializers.UUIDField()

    document_number = serializers.CharField(
        required = False,
        allow_blank = True
    )

    file_url = serializers.URLField()

class UpdateSupplierDocumentSerializer(serializers.Serializer):

    document_number = serializers.CharField()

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
