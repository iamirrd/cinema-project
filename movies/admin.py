from django.contrib import admin
from .models import CinemaHall , Movie , ShowTime

admin.site.register(CinemaHall)
admin.site.register(Movie)  
admin.site.register(ShowTime)