from django.urls import path
from rest_framework.routers import DefaultRouter
from .api_views import CinemaHallViewSet , MovieViewSet , ShowTimeViewSet

router = DefaultRouter()
router.register(r'cinemahalls'  , CinemaHallViewSet )
router.register(r'movies'       , MovieViewSet      )
router.register(r'showtimes'    , ShowTimeViewSet   )

urlpatterns = router.urls