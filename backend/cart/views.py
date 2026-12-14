from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from .models import Cart, CartItem
from products.models import Product
from .serializers import CartSerializer


class CartView(APIView):
    permission_classes = [IsAuthenticated]

    def get_cart(self, user):
        return Cart.objects.get_or_create(user=user)[0]

    def get(self, request):
        return Response(CartSerializer(self.get_cart(request.user)).data)

    def post(self, request):
        product_id = request.data.get('product', request.data.get('product_id'))
        try:
            quantity = int(request.data.get('quantity', 1))
            if quantity < 1:
                raise ValueError
        except (TypeError, ValueError):
            return Response({'error': 'Quantity must be a positive integer.'}, status=400)
        product = get_object_or_404(Product, id=product_id)
        if product.stock < quantity:
            return Response({'error': 'Requested quantity is not available.'}, status=400)
        cart = self.get_cart(request.user)
        item, created = CartItem.objects.get_or_create(cart=cart, product=product, defaults={'quantity': quantity})
        if not created:
            if item.quantity + quantity > product.stock:
                return Response({'error': 'Requested quantity is not available.'}, status=400)
            item.quantity += quantity
            item.save(update_fields=['quantity'])
        return Response(CartSerializer(cart).data, status=201)

    def put(self, request):
        product_id = request.data.get('product', request.data.get('product_id'))
        try:
            quantity = int(request.data.get('quantity'))
            if quantity < 1:
                raise ValueError
        except (TypeError, ValueError):
            return Response({'error': 'Quantity must be a positive integer.'}, status=400)
        cart = self.get_cart(request.user)
        item = get_object_or_404(CartItem, cart=cart, product_id=product_id)
        if quantity > item.product.stock:
            return Response({'error': 'Requested quantity is not available.'}, status=400)
        item.quantity = quantity
        item.save(update_fields=['quantity'])
        return Response(CartSerializer(cart).data)

    def delete(self, request):
        product_id = request.data.get('product', request.data.get('product_id'))
        cart = self.get_cart(request.user)
        item = get_object_or_404(CartItem, cart=cart, product_id=product_id)
        item.delete()
        return Response(CartSerializer(cart).data)


class CartItemDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, item_id):
        cart = Cart.objects.get_or_create(user=request.user)[0]
        item = get_object_or_404(CartItem, cart=cart, id=item_id)
        try:
            quantity = int(request.data.get('quantity'))
            if quantity < 1 or quantity > item.product.stock:
                raise ValueError
        except (TypeError, ValueError):
            return Response({'error': 'Enter a valid available quantity.'}, status=400)
        item.quantity = quantity
        item.save(update_fields=['quantity'])
        return Response(CartSerializer(cart).data)

    def delete(self, request, item_id):
        cart = Cart.objects.get_or_create(user=request.user)[0]
        item = get_object_or_404(CartItem, cart=cart, id=item_id)
        item.delete()
        return Response(CartSerializer(cart).data)
