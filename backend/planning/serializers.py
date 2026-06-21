from rest_framework import serializers

from .models import (
    PPMP,
    PPMPItem,
    APP
)

class PPMPItemSerializer(serializers.ModelSerializer):

    line_total = serializers.ReadOnlyField()

    class Meta:
        model = PPMPItem
        fields = '__all__'
        read_only_fields = ['ppmp']

class PPMPSerializer(serializers.ModelSerializer):

    items = PPMPItemSerializer(
        many=True,
        read_only=True
    )
    
    reviewed_by_name = serializers.SerializerMethodField()
    approved_by_name = serializers.SerializerMethodField()
    rejected_by_name = serializers.SerializerMethodField()

    def get_reviewed_by_name(self, obj):
        
        if not obj.reviewed_by:
            return None
        
        return (
            f"{obj.reviewed_by.first_name} "
            f"{obj.reviewed_by.last_name}"
        )
    
    def get_approved_by_name(self, obj):
        
        if not obj.approved_by:
            return None
        
        return (
            f"{obj.approved_by.first_name} "
            f"{obj.approved_by.last_name}"
        )
    
    def get_rejected_by_name(self, obj):
        
        if not obj.rejected_by:
            return None
        
        return (
            f"{obj.rejected_by.first_name} "
            f"{obj.rejected_by.last_name}"
        )
    

    class Meta:
        model = PPMP
        fields = [
            'id',
            'tenant',
            'department',
            'created_by',

            'fiscal_year',

            'status',
            'total_budget',

            'submitted_at',

            'reviewed_at',
            'reviewed_by',
            'reviewed_by_name',

            'approved_at',
            'approved_by',
            'approved_by_name',

            'rejected_at',
            'rejected_by',
            'rejected_by_name',

            'remarks',

            'created_at',

            'items'
        ]

class APPSerializer(serializers.ModelSerializer):

    ppmps = PPMPSerializer(
        many = True,
        read_only = True
    )

    class Meta:
        model = APP
        fields = '__all__'
