from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.urls import path
from . import api_views

urlpatterns = [
    path('token/'           , TokenObtainPairView.as_view()     , name='token_obtain_pair'),
    path('token/refresh/'   , TokenRefreshView   .as_view()     , name='token_refresh'    ),
    path('register/'        , api_views.Register .as_view()     , name='register'         ),
    path('login/'           , api_views.Login    .as_view()     , name='login'            ),
    path('logout/'          , api_views.Logout   .as_view()     , name='logout'           ),
]