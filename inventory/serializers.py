from rest_framework import serializers
from .models import InventoryItem

class InventoryItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = InventoryItem
        fields = '__all__'
        read_only_fields = ['last_updated']
        extra_kwargs = {
            'description': {'required': False},
            'location': {'required': False},
            'reorder_level': {'required': False},
        }
