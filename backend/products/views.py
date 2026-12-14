
from django.db.models import Avg, Q, F, FloatField
from django.db.models.functions import Coalesce, Cast
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny, IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Product, Review, Category
from .serializers import ProductSerializer, ReviewSerializer, CategorySerializer
from orders.models import OrderItem


class ProductPagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = 'page_size'
    max_page_size = 100

    def get_paginated_response(self, data):
        return Response({
            'count': self.page.paginator.count,
            'total_pages': self.page.paginator.num_pages,
            'next': self.get_next_link(),
            'previous': self.get_previous_link(),
            'results': data
        })


class ProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer
    pagination_class = ProductPagination
    permission_classes = [AllowAny]

    def list(self, request, *args, **kwargs):
        if request.query_params.get('is_deal') == 'true' and not request.user.is_authenticated:
            return Response(
                {'detail': 'Authentication credentials were not provided.'},
                status=401
            )
        return super().list(request, *args, **kwargs)

    def get_queryset(self):
        qs = Product.objects.select_related('category', 'vendor').all()
        params = self.request.query_params

        category = params.get('category')
        brand = params.get('brand')
        search = params.get('search')
        ordering = params.get('ordering')
        rating = params.get('rating')
        is_deal = params.get('is_deal')

        if category:
            qs = qs.filter(category__name__iexact=category)

        if brand:
            qs = qs.filter(brand__iexact=brand)

        if search:
            qs = qs.filter(
                Q(name__icontains=search) |
                Q(brand__icontains=search) |
                Q(description__icontains=search)
            )

        # Rating filter
        if rating:
            try:
                rating_value = float(rating)

                qs = qs.annotate(
                    avg_review=Coalesce(
                        Avg('reviews__rating', output_field=FloatField()),
                        Cast(F('rating'), output_field=FloatField()),
                        output_field=FloatField()
                    )
                ).filter(avg_review__gte=rating_value)

            except ValueError:
                pass

        if is_deal == 'true':
            if not self.request.user.is_authenticated:
                return Product.objects.none()

            qs = qs.filter(is_deal=True)

        if ordering in ('price', '-price', 'name', '-name'):
            qs = qs.order_by(ordering)
        else:
            qs = qs.order_by('name')

        return qs


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all().order_by('name')
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    pagination_class = None


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.select_related('category', 'vendor').all()
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]


class ProductReviewsView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request, product_id):
        product = get_object_or_404(Product, id=product_id)

        return Response(
            ReviewSerializer(
                Review.objects.filter(product=product).select_related('user'),
                many=True
            ).data
        )

    def post(self, request, product_id):
        if not request.user.is_authenticated:
            return Response(
                {'error': 'Please log in to write a review.'},
                status=401
            )

        if getattr(getattr(request.user, 'profile', None), 'role', 'customer') != 'customer':
            return Response(
                {'error': 'Only customers can review products.'},
                status=403
            )

        product = get_object_or_404(Product, id=product_id)

        if Review.objects.filter(product=product, user=request.user).exists():
            return Response(
                {'error': 'You have already reviewed this product.'},
                status=400
            )

        delivered = OrderItem.objects.filter(
            product=product,
            order__user=request.user,
            order__status__in=['delivered', 'Delivered']
        ).exists()

        if not delivered:
            return Response(
                {'error': 'You can review this product after your order has been delivered.'},
                status=400
            )

        serializer = ReviewSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(product=product, user=request.user)
            return Response(serializer.data, status=201)

        return Response(serializer.errors, status=400)


class ReviewDetailView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def patch(self, request, review_id):
        review = get_object_or_404(Review, id=review_id)

        if review.user_id != request.user.id:
            return Response(
                {'error': 'You can only edit your own review.'},
                status=403
            )

        serializer = ReviewSerializer(review, data=request.data, partial=True)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=400)

    def delete(self, request, review_id):
        review = get_object_or_404(Review, id=review_id)

        if review.user_id != request.user.id:
            return Response(
                {'error': 'You can only delete your own review.'},
                status=403
            )

        review.delete()
        return Response(status=204)
