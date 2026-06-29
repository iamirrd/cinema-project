from rest_framework import serializers
from .models import CinemaHall , Movie , ShowTime

class CinemaHallSerializer(serializers.ModelSerializer):
    total_seats     = serializers.SerializerMethodField()

    class Meta:
        model       = CinemaHall
        fields      = '__all__'
        
    def get_total_seats(self , obj):
        return obj.rows * obj.columns
        
class MovieSerializer(serializers.ModelSerializer):
    showtimes_count = serializers.SerializerMethodField()
    
    class Meta:
        model       = Movie
        fields      = '__all__'
        
    def get_showtimes_count(self , obj):
        return obj.showtimes.count()
    
        
class ShowTimeSerializer(serializers.ModelSerializer):
    movie_title       = serializers.CharField(source='movie.title' , read_only=True)
    hall_name         = serializers.CharField(source='hall.name' , read_only=True)
    available_seats   = serializers.SerializerMethodField()
    
    class Meta:
        model      = ShowTime
        fields     = '__all__'
        
    def get_available_seats(self , obj):
        total_seats = obj.hall.rows * obj.hall.columns
        return total_seats 