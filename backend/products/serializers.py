from django.db.models import Avg
from rest_framework import serializers
from .models import Category, Product, Review


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name']


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'product', 'user', 'username', 'rating', 'comment', 'created_at', 'updated_at']
        read_only_fields = ['id', 'product', 'user', 'username', 'created_at', 'updated_at']


class ProductSerializer(serializers.ModelSerializer):
    title = serializers.CharField(source='name', read_only=True)
    imageUrl = serializers.CharField(source='image', allow_blank=True, read_only=True)
    availability = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)
    vendor_name = serializers.CharField(source='vendor.store_name', read_only=True, allow_null=True)

    class Meta:
        model = Product
        fields = ['id', 'title', 'name', 'brand', 'unit', 'category', 'category_name', 'price', 'mrp', 'imageUrl', 'image', 'rating', 'total_reviews', 'average_rating', 'review_count', 'availability', 'is_deal', 'description', 'vendor', 'vendor_name', 'created_at']
        read_only_fields = ['id', 'vendor', 'created_at', 'average_rating', 'review_count', 'availability', 'vendor_name']

    def get_availability(self, obj):
        return obj.availability

    def get_average_rating(self, obj):
        value = obj.reviews.aggregate(value=Avg('rating'))['value']
        return round(value, 1) if value is not None else float(obj.rating)

    def get_review_count(self, obj):
        count = obj.reviews.count()
        return count if count else obj.total_reviews
