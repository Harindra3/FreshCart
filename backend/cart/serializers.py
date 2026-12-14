
from rest_framework import serializers
from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(
        source='product.name',
        read_only=True
    )
    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )
    product_unit = serializers.CharField(
        source='product.unit',
        read_only=True
    )
    product_price = serializers.DecimalField(
        source='product.price',
        max_digits=10,
        decimal_places=2,
        read_only=True
    )
    product_image = serializers.CharField(
        source='product.image',
        read_only=True
    )

    vendor_store_name = serializers.SerializerMethodField()
    vendor_name = serializers.SerializerMethodField()
    vendor_address = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            'id',
            'product',
            'product_title',
            'product_name',
            'product_unit',
            'product_price',
            'product_image',
            'quantity',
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

        return 'Not available'


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.SerializerMethodField()
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = [
            'id',
            'items',
            'total_items',
            'total_price',
        ]

    def get_total_items(self, obj):
        return sum(row.quantity for row in obj.items.all())

    def get_total_price(self, obj):
        return sum(
            (
                row.product.price * row.quantity
                for row in obj.items.select_related(
                    'product',
                    'product__vendor',
                    'product__vendor__user'
                ).all()
            ),
            0
        )
