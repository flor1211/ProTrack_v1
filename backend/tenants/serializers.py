from rest_framework import serializers

from .models import Tenant

class BrandingSerializer(serializers.ModelSerializer):

    class Meta:
        model = Tenant
        fields = [
            'organization_name',
            'logo_url',
            'primary_color',
            'secondary_color'
        ]