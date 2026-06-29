from django.urls import path
from .api_views import AvailableSeatsView  , ReserveSeatView

urlpatterns = [
    path('showtimes/<int:showtime_id>/seats/'                      , AvailableSeatsView.as_view() , name='available-seats'),
    path('showtimes/<int:showtime_id>/seats/<int:seat_id>/reserve/', ReserveSeatView.as_view()    , name='reserve-seat'),
]