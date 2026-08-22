from rest_framework import serializers
from .models import QualityCheck

class QualityCheckSerializer(serializers.ModelSerializer):
    item_name = serializers.ReadOnlyField(source='item.name')

    class Meta:
        model = QualityCheck
        fields = '__all__'
        extra_kwargs = {
            'purchase_order': {'required': False},
            'product': {'required': False},
            'remarks': {'required': False},
        }
