from django.db import models
from django.utils import timezone
from datetime import date

class Machine(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=50, unique=True)
    location = models.CharField(max_length=100, blank=True, null=True)
    installed_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=50, default='Operational')

    def __str__(self):
        return self.name

class Wood(models.Model):
    WOOD_TYPES = [
        ('Teak', 'Teak'),
        ('Rosewood', 'Rosewood'),
        ('Oak', 'Oak'),
        ('Pine', 'Pine'),
    ]

    wood_type = models.CharField(max_length=50, choices=WOOD_TYPES)
    quantity = models.PositiveIntegerField()
    supplier = models.CharField(max_length=100)
    received_date = models.DateField(default=date.today)  # ✅ fixed here
    status = models.CharField(max_length=50, default='Available')
    def __str__(self):
        return f"{self.wood_type} - {self.quantity} units"

class MaintenanceLog(models.Model):
    MAINTENANCE_TYPE = [
        ('preventive', 'Preventive'),
        ('corrective', 'Corrective'),
    ]

    machine = models.ForeignKey(Machine, on_delete=models.CASCADE)
    maintenance_type = models.CharField(max_length=20, choices=MAINTENANCE_TYPE)
    description = models.TextField()
    scheduled_date = models.DateField(blank=True, null=True)
    performed_date = models.DateField(default=date.today)  # ✅ FIXED HERE
    technician_name = models.CharField(max_length=100, blank=True, null=True)
    remarks = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, default='Completed')

    def __str__(self):
        return f"{self.machine.name} - {self.maintenance_type}"
