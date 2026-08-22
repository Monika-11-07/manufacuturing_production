from rest_framework import serializers
from .models import Role, Shift, Employee

class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = '__all__'

class ShiftSerializer(serializers.ModelSerializer):
    class Meta:
        model = Shift
        fields = '__all__'

class EmployeeSerializer(serializers.ModelSerializer):
    role_name = serializers.ReadOnlyField(source='role.name')
    shift_name = serializers.ReadOnlyField(source='shift.name')

    class Meta:
        model = Employee
        fields = '__all__'
