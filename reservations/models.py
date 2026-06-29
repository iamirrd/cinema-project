from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone
from movies.models import ShowTime

User = get_user_model()

class Seat(models.Model):
    showtime = models.ForeignKey(
        ShowTime, 
        on_delete=models.CASCADE, 
        related_name='seats',
        verbose_name='سانس'
    )
    row = models.PositiveIntegerField(
        verbose_name='ردیف'
    )
    column = models.PositiveIntegerField(
        verbose_name='ستون'
    )
    is_reserved = models.BooleanField(
        default=False,
        verbose_name='رزرو شده؟'
    )
    reserved_by = models.ForeignKey(
        User, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        verbose_name='رزرو شده توسط'
    )
    reserved_until = models.DateTimeField(
        null=True, 
        blank=True,
        verbose_name='زمان انقضای رزرو'
    )

    class Meta:
        unique_together     = [['showtime', 'row', 'column']]
        verbose_name        = 'صندلی'
        verbose_name_plural = 'صندلی‌ها'

    def __str__(self):
        return f"سانس {self.showtime.id} - ردیف {self.row} - ستون {self.column}"

    @property
    def is_available(self):
        if not self.is_reserved:
            return True
        if self.reserved_until and self.reserved_until < timezone.now():
            return True
        return False