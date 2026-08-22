from django.db import models
from employees.models import Employee
from datetime import datetime

class Attendance(models.Model):
    STATUS_CHOICES = [
        ('present', 'Present'),
        ('absent', 'Absent'),
        ('leave', 'Leave'),
    ]

    employee = models.ForeignKey(Employee, on_delete=models.CASCADE)
    date = models.DateField(default=datetime.today)
    check_in = models.TimeField(blank=True, null=True)
    check_out = models.TimeField(blank=True, null=True)
    total_hours = models.DecimalField(max_digits=5, decimal_places=2, blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='present')

    def save(self, *args, **kwargs):
        if self.check_in and self.check_out:
            check_in_time = datetime.combine(self.date, self.check_in)
            check_out_time = datetime.combine(self.date, self.check_out)
            worked_hours = (check_out_time - check_in_time).total_seconds() / 3600
            self.total_hours = round(worked_hours, 2)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.employee.full_name} - {self.date} ({self.status})"
