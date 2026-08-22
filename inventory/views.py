from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from .models import InventoryItem
from .serializers import InventoryItemSerializer

class InventoryItemViewSet(viewsets.ModelViewSet):
    queryset = InventoryItem.objects.all().order_by('-id')
    serializer_class = InventoryItemSerializer
    permission_classes = [AllowAny]   # no auth, public endpoints

    @action(detail=True, methods=['post'])
    def adjust(self, request, pk=None):
        """
        POST /api/inventory/items/{pk}/adjust/
        Body: {"delta": -5, "reason": "issued to production"}
        """
        item = self.get_object()
        delta = request.data.get('delta')
        if delta is None:
            return Response({"detail": "delta is required"}, status=status.HTTP_400_BAD_REQUEST)
        try:
            delta = int(delta)
        except (TypeError, ValueError):
            return Response({"detail": "delta must be an integer"}, status=status.HTTP_400_BAD_REQUEST)

        item.quantity_on_hand += delta
        item.save()
        return Response(self.get_serializer(item).data)

# Create your views here.
