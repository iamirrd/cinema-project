from django.db.models.signals import post_save
from django.dispatch import receiver
from movies.models import ShowTime
from .models import Seat

@receiver(post_save, sender=ShowTime)
def create_seats(sender, instance, created, **kwargs):
    if created:
        hall = instance.hall
        seats = []
        for row in range(1, hall.rows + 1):
            for col in range(1, hall.columns + 1):
                seats.append(Seat(showtime=instance, row=row, column=col))
        Seat.objects.bulk_create(seats)