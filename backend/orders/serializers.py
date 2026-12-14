
from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source='product_title',
        read_only=True
    )
    title = serializers.CharField(
        source='product_title',
        read_only=True
    )

    vendor_store_name = serializers.SerializerMethodField()
    vendor_name = serializers.SerializerMethodField()
    vendor_address = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'product',
            'product_name',
            'title',
            'product_title',
            'product_brand',
            'product_unit',
            'product_image',
            'quantity',
            'price',
            'vendor_status',
            'vendor_store_name',
            'vendor_name',
            'vendor_address',
        ]

    def get_vendor_store_name(self, obj):
        vendor = obj.product.vendor
        if vendor:
            return vendor.store_name
        return 'FreshCart'

    def get_vendor_name(self, obj):
        vendor = obj.product.vendor
        if vendor:
            return vendor.user.get_full_name() or vendor.user.username
        return 'FreshCart'

    def get_vendor_address(self, obj):
        vendor = obj.product.vendor
        if vendor:
            return vendor.address
        return 'FreshCart'


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    can_cancel = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id',
            'user',
            'items',
            'total_amount',
            'status',
            'delivery_address',
            'address',
            'payment_method',
            'delivery_slot',
            'is_paid',
            'can_cancel',
            'created_at',
        ]
        read_only_fields = fields

    def get_can_cancel(self, obj):
        return obj.status == 'placed'
