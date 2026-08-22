from rest_framework import serializers
from .models import Product

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'

extra_kwargs = {
            'category': {'required': False, 'allow_null': True, 'allow_blank': True},
            'production_date': {'required': False, 'allow_null': True},
            'created_by': {'required': False, 'allow_null': True},
        }