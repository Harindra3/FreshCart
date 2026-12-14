
from django.db import transaction
from django.db.models import Sum, Count, F, DecimalField, ExpressionWrapper
from django.utils import timezone
from datetime import timedelta

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from django.shortcuts import get_object_or_404

from orders.models import Order, OrderItem
from products.models import Product

from .models import Vendor
from .serializers import (
    VendorSerializer,
    VendorProductSerializer,
    VendorOrderSerializer
)
from .permissions import IsVendor


class VendorRegistrationView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        return Response(
            {
                'error': (
                    'Vendor registration is available only '
                    'during account creation.'
                )
            },
            status=403
        )


class VendorAddProductView(APIView):
    permission_classes = [IsAuthenticated, IsVendor]

    def post(self, request):
        vendor = get_object_or_404(
            Vendor,
            user=request.user
        )

        serializer = VendorProductSerializer(data=request.data)

        if serializer.is_valid():
            product = serializer.save(vendor=vendor)

            return Response(
                {
                    'message': 'Product added.',
                    'product': VendorProductSerializer(product).data
                },
                status=201
            )

        return Response(serializer.errors, status=400)


class VendorProductListView(APIView):
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        vendor = get_object_or_404(
            Vendor,
            user=request.user
        )

        products = (
            Product.objects
            .filter(vendor=vendor)
            .select_related('category')
            .order_by('-created_at')
        )

        return Response(
            VendorProductSerializer(products, many=True).data
        )


class VendorUpdateProductView(APIView):
    permission_classes = [IsAuthenticated, IsVendor]

    def put(self, request, product_id):
        vendor = get_object_or_404(
            Vendor,
            user=request.user
        )

        product = get_object_or_404(
            Product,
            id=product_id
        )

        if product.vendor_id != vendor.id:
            return Response(
                {
                    'error': "You cannot edit another vendor's product."
                },
                status=403
            )

        serializer = VendorProductSerializer(
            product,
            data=request.data
        )

        if serializer.is_valid():
            product = serializer.save()

            return Response(
                {
                    'message': 'Product updated.',
                    'product': VendorProductSerializer(product).data
                }
            )

        return Response(serializer.errors, status=400)

    def patch(self, request, product_id):
        vendor = get_object_or_404(
            Vendor,
            user=request.user
        )

        product = get_object_or_404(
            Product,
            id=product_id
        )

        if product.vendor_id != vendor.id:
            return Response(
                {
                    'error': "You cannot edit another vendor's product."
                },
                status=403
            )

        serializer = VendorProductSerializer(
            product,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            product = serializer.save()

            return Response(
                {
                    'message': 'Product updated.',
                    'product': VendorProductSerializer(product).data
                }
            )

        return Response(serializer.errors, status=400)


class VendorDeleteProductView(APIView):
    permission_classes = [IsAuthenticated, IsVendor]

    def delete(self, request, product_id):
        vendor = get_object_or_404(
            Vendor,
            user=request.user
        )

        product = get_object_or_404(
            Product,
            id=product_id
        )

        if product.vendor_id != vendor.id:
            return Response(
                {
                    'error': "You cannot delete another vendor's product."
                },
                status=403
            )

        if OrderItem.objects.filter(product=product).exists():
            return Response(
                {
                    'error': (
                        'This product is part of an order '
                        'and cannot be deleted.'
                    )
                },
                status=400
            )

        product.delete()

        return Response(status=204)


class VendorOrderListView(APIView):
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        vendor = get_object_or_404(
            Vendor,
            user=request.user
        )

        orders = (
            Order.objects
            .filter(items__product__vendor=vendor)
            .distinct()
            .prefetch_related('items')
            .order_by('-created_at')
        )

        return Response(
            VendorOrderSerializer(
                orders,
                many=True,
                context={'vendor': vendor}
            ).data
        )


class VendorOrderStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsVendor]

    def put(self, request, order_id):
        vendor = get_object_or_404(
            Vendor,
            user=request.user
        )

        new_status = str(
            request.data.get('status', '')
        ).lower()

        if new_status not in ['shipped', 'delivered', 'cancelled']:
            return Response(
                {
                    'error': (
                        'Status must be shipped, delivered, '
                        'or cancelled.'
                    )
                },
                status=400
            )

        with transaction.atomic():

            order = get_object_or_404(
                Order.objects.select_for_update(),
                id=order_id,
                items__product__vendor=vendor
            )

            rows = list(
                order.items
                .filter(product__vendor=vendor)
                .select_related('product')
            )

            current_statuses = [
                row.vendor_status for row in rows
            ]

            if new_status == 'shipped':
                if any(s != 'placed' for s in current_statuses):
                    return Response(
                        {
                            'error': 'Only placed items can be shipped.'
                        },
                        status=400
                    )

            elif new_status == 'delivered':
                if any(s != 'shipped' for s in current_statuses):
                    return Response(
                        {
                            'error': 'Only shipped items can be delivered.'
                        },
                        status=400
                    )

            elif new_status == 'cancelled':
                if any(
                    s not in ['placed', 'cancelled']
                    for s in current_statuses
                ):
                    return Response(
                        {
                            'error': 'Only placed items can be cancelled.'
                        },
                        status=400
                    )

            for row in rows:

                if row.vendor_status == 'cancelled':
                    continue

                row.vendor_status = new_status

                row.save(
                    update_fields=['vendor_status']
                )

                if new_status == 'cancelled':
                    Product.objects.filter(
                        id=row.product_id
                    ).update(
                        stock=F('stock') + row.quantity
                    )

            statuses = list(
                order.items.values_list(
                    'vendor_status',
                    flat=True
                )
            )

            if all(s == 'delivered' for s in statuses):
                order.status = 'delivered'

                if order.payment_method == 'COD':
                    order.is_paid = True

            elif all(s == 'cancelled' for s in statuses):
                order.status = 'cancelled'

            elif any(
                s in ['shipped', 'delivered']
                for s in statuses
            ):
                order.status = 'shipped'

            else:
                order.status = 'placed'

            order.save(
                update_fields=['status', 'is_paid']
            )

        return Response(
            {
                'message': 'Order item statuses updated.',
                'order': VendorOrderSerializer(
                    order,
                    context={'vendor': vendor}
                ).data
            }
        )


class VendorDashboardView(APIView):
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        vendor = get_object_or_404(
            Vendor,
            user=request.user
        )

        items = OrderItem.objects.filter(
            product__vendor=vendor
        )

        today = timezone.localdate()
        daily = []

        for offset in range(6, -1, -1):
            day = today - timedelta(days=offset)

            value = items.filter(
                order__created_at__date=day
            ).aggregate(
                total=Sum(
                    ExpressionWrapper(
                        F('price') * F('quantity'),
                        output_field=DecimalField(
                            max_digits=12,
                            decimal_places=2
                        )
                    )
                )
            )['total'] or 0

            daily.append(
                {
                    'day': day.strftime('%a'),
                    'sales': float(value)
                }
            )

        return Response(
            {
                'total_products': Product.objects.filter(
                    vendor=vendor
                ).count(),

                'total_orders': items.values(
                    'order_id'
                ).distinct().count(),

                'total_sales': float(
                    items.aggregate(
                        total=Sum(
                            ExpressionWrapper(
                                F('price') * F('quantity'),
                                output_field=DecimalField(
                                    max_digits=12,
                                    decimal_places=2
                                )
                            )
                        )
                    )['total'] or 0
                ),

                'pending_items': items.filter(
                    vendor_status='placed'
                ).count(),

                'sales_last_7_days': daily,

                'top_products': list(
                    items.values(
                        'product_title'
                    ).annotate(
                        quantity=Sum('quantity')
                    ).order_by('-quantity')[:5]
                ),

                'items_by_status': list(
                    items.values(
                        'vendor_status'
                    ).annotate(
                        count=Count('id')
                    )
                )
            }
        )
