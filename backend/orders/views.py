
from decimal import Decimal

from django.db import transaction
from django.db.models import F

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from django.shortcuts import get_object_or_404

from .models import Order, OrderItem
from .serializers import OrderSerializer

from cart.models import Cart
from products.models import Product


def format_address(address):
    if isinstance(address, str):
        return address.strip()

    if isinstance(address, dict):
        keys = [
            'full_name',
            'phone',
            'address',
            'city',
            'state',
            'pincode'
        ]

        return ', '.join(
            str(address.get(k, '')).strip()
            for k in keys
            if str(address.get(k, '')).strip()
        )

    return ''


class PlaceOrderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):

        address = request.data.get(
            'address',
            request.data.get('delivery_address', '')
        )

        delivery_address = format_address(address)

        if not delivery_address:
            return Response(
                {'error': 'Delivery address is required.'},
                status=400
            )

        payment = request.data.get(
            'payment_method',
            'COD'
        )

        slot = request.data.get(
            'delivery_slot',
            'MORNING'
        )

        if payment not in ['COD', 'CARD']:
            return Response(
                {'error': 'Invalid payment method.'},
                status=400
            )

        if slot not in ['MORNING', 'AFTERNOON', 'EVENING']:
            return Response(
                {'error': 'Invalid delivery slot.'},
                status=400
            )

        with transaction.atomic():

            # Lock the customer's cart during checkout.
            cart = Cart.objects.select_for_update().filter(
                user=request.user
            ).first()

            if not cart:
                return Response(
                    {'error': 'Your cart is empty.'},
                    status=400
                )

            cart_items = list(
                cart.items.select_related('product').all()
            )

            if not cart_items:
                return Response(
                    {'error': 'Your cart is empty.'},
                    status=400
                )

            # Lock products in a consistent order.
            product_ids = sorted({
                row.product_id for row in cart_items
            })

            locked_products = (
                Product.objects
                .select_for_update()
                .filter(id__in=product_ids)
                .order_by('id')
                .in_bulk()
            )

            # Calculate the total requested quantity per product.
            required_quantities = {}

            for row in cart_items:
                required_quantities[row.product_id] = (
                    required_quantities.get(
                        row.product_id,
                        0
                    ) + row.quantity
                )

            # Check stock while product records are locked.
            for product_id, quantity in required_quantities.items():

                product = locked_products.get(product_id)

                if not product:
                    return Response(
                        {
                            'error': 'A product in your cart is unavailable.'
                        },
                        status=400
                    )

                if quantity > product.stock:
                    return Response(
                        {
                            'error': (
                                f'Insufficient stock for {product.name}.'
                            )
                        },
                        status=400
                    )

            # Calculate order total using current locked prices.
            total = sum(
                (
                    locked_products[row.product_id].price * row.quantity
                    for row in cart_items
                ),
                Decimal('0.00')
            )

            order = Order.objects.create(
                user=request.user,
                total_amount=total,
                status='placed',
                delivery_address=delivery_address,
                payment_method=payment,
                delivery_slot=slot,
                address=(
                    address
                    if isinstance(address, dict)
                    else {'address': delivery_address}
                )
            )

            # Create order items.
            for row in cart_items:

                product = locked_products[row.product_id]

                OrderItem.objects.create(
                    order=order,
                    product=product,
                    quantity=row.quantity,
                    price=product.price,
                    vendor_status='placed'
                )

            # Deduct stock once per product.
            for product_id, quantity in required_quantities.items():

                product = locked_products[product_id]

                product.stock -= quantity

                product.save(
                    update_fields=['stock']
                )

            # Clear the cart after successful order creation.
            cart.items.all().delete()

        return Response(
            {
                'message': 'Order placed successfully.',
                'order': OrderSerializer(order).data
            },
            status=201
        )


class OrderHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        orders = (
            Order.objects
            .filter(user=request.user)
            .prefetch_related('items')
            .order_by('-created_at')
        )

        return Response(
            OrderSerializer(orders, many=True).data
        )


class OrderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, order_id):

        order = get_object_or_404(
            Order,
            id=order_id,
            user=request.user
        )

        return Response(
            OrderSerializer(order).data
        )


class CancelOrderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, order_id):

        with transaction.atomic():

            order = get_object_or_404(
                Order.objects.select_for_update(),
                id=order_id,
                user=request.user
            )

            if order.status != 'placed':
                return Response(
                    {
                        'error': 'Only placed orders can be cancelled.'
                    },
                    status=400
                )

            order.status = 'cancelled'

            order.save(
                update_fields=['status']
            )

            for row in order.items.select_related('product').all():

                if row.vendor_status != 'cancelled':

                    row.vendor_status = 'cancelled'

                    row.save(
                        update_fields=['vendor_status']
                    )

                    # Restore stock using a database-side increment.
                    Product.objects.filter(
                        id=row.product_id
                    ).update(
                        stock=F('stock') + row.quantity
                    )

        return Response(
            {
                'message': 'Order cancelled.',
                'order': OrderSerializer(order).data
            }
        )
