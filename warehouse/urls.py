from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import WarehouseViewSet, LocationViewSet, InventoryLocationViewSet, StockMovementViewSet

router = DefaultRouter()
router.register(r'warehouses', WarehouseViewSet)
router.register(r'locations', LocationViewSet)
router.register(r'inventory-locations', InventoryLocationViewSet, basename='inventory-locations')
router.register(r'movements', StockMovementViewSet, basename='stock-movements')

urlpatterns = [
    path('', include(router.urls)),
]
