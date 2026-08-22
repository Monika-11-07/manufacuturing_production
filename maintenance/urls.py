from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MachineViewSet, MaintenanceLogViewSet, WoodViewSet

router = DefaultRouter()
router.register(r'machines', MachineViewSet)
router.register(r'logs', MaintenanceLogViewSet)
router.register(r'wood', WoodViewSet) 
urlpatterns = [
    path('', include(router.urls)),
]
