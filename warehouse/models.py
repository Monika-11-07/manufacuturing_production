from django.db import models
from inventory.models import InventoryItem

class Warehouse(models.Model):
    name = models.CharField(max_length=150)
    code = models.CharField(max_length=50, unique=True)
    address = models.TextField(blank=True, null=True)
    contact = models.CharField(max_length=100, blank=True, null=True)

    def __str__(self):
        return f"{self.name} ({self.code})"

class Location(models.Model):
    """
    Physical location / bin inside a warehouse (e.g., A1-01).
    """
    warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE, related_name='locations')
    code = models.CharField(max_length=100)   # e.g., "A1-01"
    description = models.TextField(blank=True, null=True)

    class Meta:
        unique_together = ('warehouse', 'code')

    def __str__(self):
        return f"{self.warehouse.code} - {self.code}"

class InventoryLocation(models.Model):
    """
    Quantity of an InventoryItem at a specific Location.
    """
    item = models.ForeignKey(InventoryItem, on_delete=models.CASCADE, related_name='locations')
    location = models.ForeignKey(Location, on_delete=models.CASCADE, related_name='inventory')
    quantity = models.IntegerField(default=0)

    class Meta:
        unique_together = ('item', 'location')

    def __str__(self):
        return f"{self.item.sku} @ {self.location} = {self.quantity}"

class StockMovement(models.Model):
    """
    Records movement of stock: between locations or adjustment (source/destination can be null for add/remove).
    """
    MOVEMENT_TYPE = [
        ('transfer', 'Transfer'),
        ('receipt', 'Receipt'),     # from supplier / incoming
        ('issue', 'Issue'),         # issued to production
        ('adjustment', 'Adjustment')# manual correction
    ]

    item = models.ForeignKey(InventoryItem, on_delete=models.CASCADE)
    from_location = models.ForeignKey(Location, on_delete=models.SET_NULL, null=True, blank=True, related_name='movements_out')
    to_location = models.ForeignKey(Location, on_delete=models.SET_NULL, null=True, blank=True, related_name='movements_in')
    quantity = models.IntegerField()
    movement_type = models.CharField(max_length=20, choices=MOVEMENT_TYPE)
    timestamp = models.DateTimeField(auto_now_add=True)
    reference = models.CharField(max_length=200, blank=True, null=True)  # e.g., PO#, WO#
    reason = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.movement_type} {self.quantity} of {self.item.sku}"
