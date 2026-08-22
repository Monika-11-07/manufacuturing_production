from django.shortcuts import render
from rest_framework.permissions import AllowAny
from .models import Product
from rest_framework import viewsets

from .serializers import ProductSerializer

# Create your views here.
from django.http import HttpResponse

def index(request):
    return HttpResponse("Welcome to Production Module!")
class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [AllowAny] 