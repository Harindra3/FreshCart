from django.urls import path
from .views import VendorRegistrationView, VendorAddProductView, VendorProductListView, VendorUpdateProductView, VendorDeleteProductView, VendorOrderListView, VendorOrderStatusUpdateView, VendorDashboardView

urlpatterns = [
    path('register/', VendorRegistrationView.as_view(), name='vendor-register'),
    path('dashboard/', VendorDashboardView.as_view(), name='vendor-dashboard'),
    path('products/add/', VendorAddProductView.as_view(), name='vendor-add-product'),
    path('products/', VendorProductListView.as_view(), name='vendor-product-list'),
    path('products/<int:product_id>/update/', VendorUpdateProductView.as_view(), name='vendor-update-product'),
    path('products/<int:product_id>/delete/', VendorDeleteProductView.as_view(), name='vendor-delete-product'),
    path('orders/', VendorOrderListView.as_view(), name='vendor-order-list'),
    path('orders/<int:order_id>/update-status/', VendorOrderStatusUpdateView.as_view(), name='vendor-order-status-update'),
]
