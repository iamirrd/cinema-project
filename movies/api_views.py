from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet  
from .models import CinemaHall , Movie , ShowTime
from .serializers import CinemaHallSerializer , MovieSerializer , ShowTimeSerializer
from rest_framework.permissions import IsAuthenticated , IsAuthenticatedOrReadOnly , IsAdminUser
from .permissions import PublicReadAdminWrite , UserReadAdminWrite

class CinemaHallViewSet(ModelViewSet):
    queryset            = CinemaHall.objects.all()
    serializer_class    = CinemaHallSerializer
    permission_classes  = [IsAdminUser]
    
class MovieViewSet(ModelViewSet):
    queryset            = Movie.objects.all()
    serializer_class    = MovieSerializer
    permission_classes  = [PublicReadAdminWrite]
    
class ShowTimeViewSet(ModelViewSet):
    queryset            = ShowTime.objects.all()
    serializer_class    = ShowTimeSerializer
    permission_classes  = [UserReadAdminWrite]