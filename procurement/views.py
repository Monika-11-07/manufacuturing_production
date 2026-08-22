from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from .models import Supplier, PurchaseOrder
from .serializers import SupplierSerializer, PurchaseOrderSerializer
from inventory.models import InventoryItem

class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all().order_by('-id')
    serializer_class = SupplierSerializer
    permission_classes = [AllowAny]


class PurchaseOrderViewSet(viewsets.ModelViewSet):
    queryset = PurchaseOrder.objects.all().order_by('-id')
    serializer_class = PurchaseOrderSerializer
    permission_classes = [AllowAny]

    @action(detail=True, methods=['post'])
    def mark_received(self, request, pk=None):
        """
        POST /api/procurement/orders/{id}/mark_received/
        Marks PO as received and optionally updates Inventory quantity.
        """
        order = self.get_object()
        if order.status == 'received':
            return Response({'detail': 'Already received.'}, status=status.HTTP_400_BAD_REQUEST)

        order.status = 'received'
        order.save()

        # Optional: update inventory quantity
        item = order.item
        item.quantity_on_hand += order.quantity
        item.save()

        return Response({'detail': f'PO {order.id} marked as received. Inventory updated.'})
