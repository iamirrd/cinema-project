from django.db import models



class CinemaHall(models.Model):
    name        = models.CharField(max_length=150 , verbose_name='نام ')
    rows        = models.PositiveIntegerField(default=10 , verbose_name='تعداد ردیف ها')
    columns     = models.PositiveIntegerField(default=10 , verbose_name= 'تعداد صندلی های هر ردیف')
    
    class Meta:
        verbose_name_plural = ' سالن های سینما'
        verbose_name = 'سالن سینما'

    
    def __str__(self):
        return self.name
    
class Movie(models.Model):
    title       = models.CharField(max_length=150 , verbose_name='عنوان فیلم')
    description = models.TextField(max_length=500 , verbose_name='توضیحات')
    duration    = models.PositiveIntegerField(default=10 , verbose_name='مدت زمان')
    poster      = models.ImageField(upload_to='posters/', verbose_name='پوستر', null=True, blank=True)
    release     = models.DateField(verbose_name='تاریخ انتشار' , blank=True , null=True)
    
    class Meta:
        verbose_name_plural = 'فیلم ها'
        verbose_name = 'فیلم'
    
    def __str__(self):
        return self.title
    
class ShowTime(models.Model):
    movie       = models.ForeignKey(Movie , on_delete=models.CASCADE , verbose_name='فیلم' , related_name='showtimes')
    hall        = models.ForeignKey(CinemaHall , on_delete=models.CASCADE , verbose_name='هال' , related_name='showtimes')
    start_time  = models.TimeField(verbose_name='زمان شروع')
    price       = models.PositiveIntegerField(default=50000 , verbose_name='قیمت فیلم')
    
    class Meta:
        verbose_name_plural = 'زمان های نمایش'
        verbose_name = 'زمان نمایش'
        ordering = ['start_time']
    
    def __str__(self):
        return f"{self.movie.title} - {self.hall.name} - {self.start_time}"


    