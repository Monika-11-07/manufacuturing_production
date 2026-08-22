from rest_framework import serializers
from .models import Machine, MaintenanceLog,Wood


class MachineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Machine
        fields = '__all__'

class MaintenanceLogSerializer(serializers.ModelSerializer):
    machine_name = serializers.ReadOnlyField(source='machine.name')

    class Meta:
        model = MaintenanceLog
        fields = '__all__'

class WoodSerializer(serializers.ModelSerializer):
    class Meta:
        model = Wood
        fields = '__all__'