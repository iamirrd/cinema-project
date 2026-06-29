from django.contrib import admin
from .models import Seat


@admin.register(Seat)
class SeatAdmin(admin.ModelAdmin):
    list_display = ['id', 'showtime', 'row', 'column', 'is_reserved', 'reserved_by', 'reserved_until']
    list_filter = ['showtime', 'is_reserved']
    search_fields = ['showtime__movie__title', 'row', 'column']
    readonly_fields = ['reserved_until']