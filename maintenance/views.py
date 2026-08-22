from django.shortcuts import render

# Create your views here.
from .models import Machine, MaintenanceLog, Wood
from .serializers import MachineSerializer, MaintenanceLogSerializer, WoodSerializer

from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from .models import Machine, MaintenanceLog
from .serializers import MachineSerializer, MaintenanceLogSerializer

class MachineViewSet(viewsets.ModelViewSet):
    queryset = Machine.objects.all()
    serializer_class = MachineSerializer
    permission_classes = [AllowAny]


class MaintenanceLogViewSet(viewsets.ModelViewSet):
    queryset = MaintenanceLog.objects.all().order_by('-performed_date')
    serializer_class = MaintenanceLogSerializer
    permission_classes = [AllowAny]

    @action(detail=False, methods=['get'])
    def due_maintenance(self, request):
        from django.utils.timezone import now
        upcoming = MaintenanceLog.objects.filter(scheduled_date__gte=now().date())
        serializer = self.get_serializer(upcoming, many=True)
        return Response(serializer.data)

class WoodViewSet(viewsets.ModelViewSet):
    queryset = Wood.objects.all()
    serializer_class = WoodSerializer