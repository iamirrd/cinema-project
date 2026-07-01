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
    poster_url      = serializers.SerializerMethodField()

    class Meta:
        model   = Movie
        fields  = '__all__'

    def get_showtimes_count(self, obj):
        return obj.showtimes.count()

    def get_poster_url(self, obj):
        if not obj.poster:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.poster.url)
        return f'http://localhost:8100{obj.poster.url}'
    
        
class ShowTimeSerializer(serializers.ModelSerializer):
    movie_title      = serializers.CharField(source='movie.title', read_only=True)
    hall_name        = serializers.CharField(source='hall.name', read_only=True)
    available_seats  = serializers.SerializerMethodField()
    movie_poster_url = serializers.SerializerMethodField()

    class Meta:
        model  = ShowTime
        fields = '__all__'

    def get_available_seats(self, obj):
        return obj.hall.rows * obj.hall.columns

    def get_movie_poster_url(self, obj):
        if not obj.movie.poster:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.movie.poster.url)
        return f'http://localhost:8100{obj.movie.poster.url}' 