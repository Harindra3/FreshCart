
from django.contrib import admin
from django.urls import path, include

from rest_framework_simplejwt.views import (
    TokenRefreshView,
    TokenBlacklistView,
)

from users.jwt_views import EmailOrUsernameTokenView


urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/users/', include('users.urls')),

    # Login using email or username
    path(
        'api/token/',
        EmailOrUsernameTokenView.as_view(),
        name='token_obtain_pair'
    ),

    # Refresh access token
    path(
        'api/token/refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),

    # Logout and blacklist refresh token
    path(
        'api/token/logout/',
        TokenBlacklistView.as_view(),
        name='token_logout'
    ),

    path('api/products/', include('products.urls')),
    path('api/cart/', include('cart.urls')),
    path('api/orders/', include('orders.urls')),
    path('api/vendor/', include('vendor.urls')),
]
