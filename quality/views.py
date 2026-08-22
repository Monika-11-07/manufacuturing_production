from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from .models import QualityCheck
from .serializers import QualityCheckSerializer
from inventory.models import InventoryItem

class QualityCheckViewSet(viewsets.ModelViewSet):
    queryset = QualityCheck.objects.all().order_by('-id')
    serializer_class = QualityCheckSerializer
    permission_classes = [AllowAny]

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        qc = self.get_object()
        qc.status = 'passed'
        qc.passed_quantity = qc.inspected_quantity
        qc.failed_quantity = 0
        qc.save()

        # Optional inventory update
        item = qc.item
        item.quantity_on_hand += qc.passed_quantity
        item.save()

        return Response({'detail': f'QC {qc.id} approved. Inventory updated.'})

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        qc = self.get_object()
        qc.status = 'failed'
        qc.failed_quantity = qc.inspected_quantity
        qc.passed_quantity = 0
        qc.save()
        return Response({'detail': f'QC {qc.id} marked as failed.'})
