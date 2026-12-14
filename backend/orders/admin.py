
from django.contrib import admin
from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'user',
        'total_amount',
        'status',
        'payment_method',
        'delivery_slot',
        'is_paid',
        'created_at',
    )

    list_filter = (
        'status',
        'payment_method',
        'is_paid',
        'delivery_slot',
    )

    search_fields = (
        'user__username',
        'user__email',
        'delivery_address',
    )

    readonly_fields = ('created_at',)

    inlines = [OrderItemInline]


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'order',
        'product',
        'quantity',
        'price',
        'vendor_status',
    )

    list_filter = ('vendor_status',)
    search_fields = ('product_title',)
