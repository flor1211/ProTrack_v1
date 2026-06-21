from rest_framework import serializers

class TenatnProvisionSerializer(serializers.Serializer):

    organization_name = serializers.CharField()
    subdomain = serializers.CharField()

    admin_first_name = serializers.CharField()
    admin_last_name = serializers.CharField()

    admin_email = serializers.EmailField()
    admin_username = serializers.CharField()