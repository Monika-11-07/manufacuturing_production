from rest_framework import serializers
from .models import Supplier, PurchaseOrder

class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = '__all__'

class PurchaseOrderSerializer(serializers.ModelSerializer):
    supplier_name = serializers.ReadOnlyField(source='supplier.name')
    item_name = serializers.ReadOnlyField(source='item.name')

    class Meta:
        model = PurchaseOrder
        fields = '__all__'
        extra_kwargs = {
            'expected_date': {'required': False},
            'remarks': {'required': False},
        }
