from django.db import models
from django.conf import settings

class Product(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=50)
    quantity = models.PositiveIntegerField(default=0)
    production_date = models.DateField()
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,   # ✅ updated here
        on_delete=models.CASCADE,
        related_name='products'
    )

    def __str__(self):
        return self.name
