from rest_framework import serializers
from .models import Warehouse, Location, InventoryLocation, StockMovement
from inventory.serializers import InventoryItemSerializer
from inventory.models import InventoryItem

class WarehouseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Warehouse
        fields = '__all__'

class LocationSerializer(serializers.ModelSerializer):
    warehouse_name = serializers.ReadOnlyField(source='warehouse.name')
    class Meta:
        model = Location
        fields = '__all__'

class InventoryLocationSerializer(serializers.ModelSerializer):
    item_detail = serializers.ReadOnlyField(source='item.name')
    location_code = serializers.ReadOnlyField(source='location.code')

    class Meta:
        model = InventoryLocation
        fields = ['id', 'item', 'item_detail', 'location', 'location_code', 'quantity']

class StockMovementSerializer(serializers.ModelSerializer):
    item_sku = serializers.ReadOnlyField(source='item.sku')
    from_location_code = serializers.ReadOnlyField(source='from_location.code')
    to_location_code = serializers.ReadOnlyField(source='to_location.code')

    class Meta:
        model = StockMovement
        fields = '__all__'

    def validate(self, data):
        # basic validation: quantity must be positive
        if data.get('quantity') is None or int(data['quantity']) == 0:
            raise serializers.ValidationError({'quantity': 'Quantity must be non-zero.'})
        return data

    def create(self, validated_data):
        """
        When creating a movement, update InventoryLocation records accordingly.
        """
        from_loc = validated_data.get('from_location')
        to_loc = validated_data.get('to_location')
        item = validated_data['item']
        qty = int(validated_data['quantity'])

        # decrease from_location
        if from_loc:
            inv_from, _ = InventoryLocation.objects.get_or_create(item=item, location=from_loc)
            inv_from.quantity -= qty
            inv_from.save()

        # increase to_location
        if to_loc:
            inv_to, _ = InventoryLocation.objects.get_or_create(item=item, location=to_loc)
            inv_to.quantity += qty
            inv_to.save()

        # Also keep the aggregate quantity in InventoryItem.quantity_on_hand in sync
        # Compute total across all InventoryLocation rows
        total = InventoryLocation.objects.filter(item=item).aggregate(total=models.Sum('quantity'))['total'] or 0
        # update InventoryItem
        InventoryItem.objects.filter(pk=item.pk).update(quantity_on_hand=total)

        # create StockMovement record
        movement = StockMovement.objects.create(**validated_data)
        return movement
