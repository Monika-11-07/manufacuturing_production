from django.db import models
from inventory.models import InventoryItem
from production.models import Product
from procurement.models import PurchaseOrder

class QualityCheck(models.Model):
    SOURCE_CHOICES = [
        ('purchase', 'Purchase Order'),
        ('production', 'Production Output'),
    ]
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('passed', 'Passed'),
        ('failed', 'Failed'),
        ('rework', 'Rework Required'),
    ]

    source_type = models.CharField(max_length=20, choices=SOURCE_CHOICES)
    purchase_order = models.ForeignKey(PurchaseOrder, on_delete=models.SET_NULL, null=True, blank=True)
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, blank=True)
    item = models.ForeignKey(InventoryItem, on_delete=models.CASCADE)
    inspected_quantity = models.PositiveIntegerField(default=0)
    passed_quantity = models.PositiveIntegerField(default=0)
    failed_quantity = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    remarks = models.TextField(blank=True, null=True)
    inspected_date = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"QC#{self.id} - {self.item.name} - {self.status}"
