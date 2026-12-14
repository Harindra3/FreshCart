from rest_framework import serializers
from .models import Vendor
from products.models import Product, Category
from orders.models import Order, OrderItem


class VendorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vendor
        fields = ['id', 'user', 'store_name', 'phone', 'address', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']


class VendorProductSerializer(serializers.ModelSerializer):
    title = serializers.CharField(source='name')
    imageUrl = serializers.CharField(source='image', allow_blank=True, required=False)
    availability = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Product
        fields = ['id', 'title', 'brand', 'unit', 'category', 'category_name', 'price', 'mrp', 'imageUrl', 'rating', 'total_reviews', 'availability', 'is_deal', 'description', 'stock', 'created_at']
        read_only_fields = ['id', 'created_at', 'availability', 'category_name']

    def get_availability(self, obj):
        return obj.availability


class VendorOrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product_title', read_only=True)
    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_name', 'product_title', 'product_brand', 'product_unit', 'product_image', 'quantity', 'price', 'vendor_status']


class VendorOrderSerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()
    vendor_total = serializers.SerializerMethodField()
    class Meta:
        model = Order
        fields = ['id', 'items', 'vendor_total', 'total_amount', 'status', 'delivery_address', 'address', 'delivery_slot', 'payment_method', 'created_at']

    def get_vendor_items(self, obj):
        vendor = self.context['vendor']
        return obj.items.filter(product__vendor=vendor).select_related('product')

    def get_items(self, obj):
        return VendorOrderItemSerializer(self.get_vendor_items(obj), many=True).data

    def get_vendor_total(self, obj):
        return sum((row.price * row.quantity for row in self.get_vendor_items(obj)), 0)
