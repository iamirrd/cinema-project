from rest_framework import serializers
from .models import Seat


class SeatSerializer(serializers.ModelSerializer):
    is_available = serializers.SerializerMethodField()
    row_label = serializers.SerializerMethodField()
    
    class Meta:
        model = Seat
        fields = [
            'id', 
            'row', 
            'row_label',
            'column', 
            'is_reserved', 
            'is_available', 
            'reserved_until'
        ]
        read_only_fields = ['showtime', 'reserved_by', 'reserved_until']
    
    def get_is_available(self, obj):
        return obj.is_available
    
    def get_row_label(self, obj):
        return chr(64 + obj.row)