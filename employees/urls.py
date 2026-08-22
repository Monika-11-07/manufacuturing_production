from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import RoleViewSet, ShiftViewSet, EmployeeViewSet

router = DefaultRouter()
router.register(r'roles', RoleViewSet)
router.register(r'shifts', ShiftViewSet)
router.register(r'employees', EmployeeViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
