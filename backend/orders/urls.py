from django.urls import path
from .views import PlaceOrderView, OrderHistoryView, OrderDetailView, CancelOrderView

urlpatterns = [
    path('', PlaceOrderView.as_view(), name='place-order'),
    path('history/', OrderHistoryView.as_view(), name='order-history'),
    path('<int:order_id>/', OrderDetailView.as_view(), name='order-detail'),
    path('<int:order_id>/cancel/', CancelOrderView.as_view(), name='cancel-order'),
]
