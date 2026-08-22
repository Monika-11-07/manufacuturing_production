from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from .models import Warehouse, Location, InventoryLocation, StockMovement
from .serializers import WarehouseSerializer, LocationSerializer, InventoryLocationSerializer, StockMovementSerializer
from inventory.models import InventoryItem

class WarehouseViewSet(viewsets.ModelViewSet):
    queryset = Warehouse.objects.all().order_by('-id')
    serializer_class = WarehouseSerializer
    permission_classes = [AllowAny]

class LocationViewSet(viewsets.ModelViewSet):
    queryset = Location.objects.all().order_by('-id')
    serializer_class = LocationSerializer
    permission_classes = [AllowAny]

class InventoryLocationViewSet(viewsets.ModelViewSet):
    queryset = InventoryLocation.objects.all().order_by('-id')
    serializer_class = InventoryLocationSerializer
    permission_classes = [AllowAny]

    @action(detail=False, methods=['get'], url_path='by-item/(?P<item_pk>[^/.]+)')
    def by_item(self, request, item_pk=None):
        items = InventoryLocation.objects.filter(item__pk=item_pk)
        serializer = self.get_serializer(items, many=True)
        return Response(serializer.data)

class StockMovementViewSet(viewsets.ModelViewSet):
    queryset = StockMovement.objects.all().order_by('-timestamp')
    serializer_class = StockMovementSerializer
    permission_classes = [AllowAny]
