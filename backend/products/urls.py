from django.urls import path
from .views import ProductListView, ProductDetailView, ProductReviewsView, ReviewDetailView, CategoryListView

urlpatterns = [
    path('categories/', CategoryListView.as_view(), name='category-list'),
    path('', ProductListView.as_view(), name='product-list'),
    path('<int:pk>/', ProductDetailView.as_view(), name='product-detail'),
    path('<int:product_id>/reviews/', ProductReviewsView.as_view(), name='product-reviews'),
    path('reviews/<int:review_id>/', ReviewDetailView.as_view(), name='review-detail'),
]
