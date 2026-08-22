from django.contrib import admin
from django.urls import path, include
from .views import dashboard_view

urlpatterns = [
    path('', dashboard_view, name='dashboard'),
    path('admin/', admin.site.urls),
    path('api/accounts/', include('accounts.urls')),      # module1 (if present)
    path('api/production/', include('production.urls')),  # module2
    path('api/inventory/', include('inventory.urls')),    # module3 (new)
    path('api/procurement/', include('procurement.urls')),  #  Module 4
    path('api/quality/', include('quality.urls')),   #  Module 5
    path('api/maintenance/', include('maintenance.urls')),  # module 6
    path('api/employees/', include('employees.urls')),  # module 7
    path('api/attendance/', include('attendance.urls')),  # module 8
    path('api/warehouse/', include('warehouse.urls')),
]

