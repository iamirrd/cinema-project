from django.db import transaction
from django.utils import timezone
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from .models import Seat
from .serializers import SeatSerializer
from movies.models import ShowTime


class AvailableSeatsView(APIView):
    """مشاهده‌ی صندلی‌های خالی یک سانس"""
    permission_classes = [IsAuthenticated]

    def get(self, request, showtime_id):
        showtime = get_object_or_404(ShowTime, id=showtime_id)
        seats = showtime.seats.all()
        serializer = SeatSerializer(seats, many=True)
        return Response(serializer.data)


class ReserveSeatView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, showtime_id, seat_id):
        user = request.user

        try:
            seat = Seat.objects.select_for_update().get(
                id=seat_id, 
                showtime_id=showtime_id
            )
        except Seat.DoesNotExist:
            return Response(
                {"error": "صندلی مورد نظر یافت نشد"},
                status=status.HTTP_404_NOT_FOUND
            )

        if not seat.is_available:
            return Response(
                {"error": "این صندلی قبلاً رزرو شده است"},
                status=status.HTTP_400_BAD_REQUEST
            )

        seat.is_reserved = True
        seat.reserved_by = user
        seat.reserved_until = timezone.now() + timezone.timedelta(minutes=5)
        seat.save()

        return Response({
            "message": "✅ صندلی با موفقیت رزرو شد. ۵ دقیقه فرصت دارید پرداخت کنید.",
            "seat": SeatSerializer(seat).data,
            "expires_at": seat.reserved_until
        })