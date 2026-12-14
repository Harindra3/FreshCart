from django.db import models
from django.contrib.auth.models import User
from products.models import Product


class Order(models.Model):
    STATUS_CHOICES = [('placed', 'Placed'), ('shipped', 'Shipped'), ('delivered', 'Delivered'), ('cancelled', 'Cancelled')]
    PAYMENT_CHOICES = [('COD', 'Cash on Delivery'), ('CARD', 'Card')]
    SLOT_CHOICES = [('MORNING', 'Morning (7 AM–10 AM)'), ('AFTERNOON', 'Afternoon (12 PM–3 PM)'), ('EVENING', 'Evening (5 PM–8 PM)')]
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='placed')
    delivery_address = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    payment_method = models.CharField(max_length=10, choices=PAYMENT_CHOICES, default='COD')
    delivery_slot = models.CharField(max_length=12, choices=SLOT_CHOICES, default='MORNING')
    address = models.JSONField(default=dict, blank=True)
    is_paid = models.BooleanField(default=False)

    def __str__(self):
        return f'Order {self.id} - {self.user.username}'


class OrderItem(models.Model):
    ITEM_STATUS_CHOICES = [('placed', 'Placed'), ('shipped', 'Shipped'), ('delivered', 'Delivered'), ('cancelled', 'Cancelled')]
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    product_title = models.CharField(max_length=200, blank=True)
    product_brand = models.CharField(max_length=120, blank=True)
    product_unit = models.CharField(max_length=80, blank=True)
    product_image = models.URLField(blank=True)
    vendor_status = models.CharField(max_length=20, choices=ITEM_STATUS_CHOICES, default='placed')

    def save(self, *args, **kwargs):
        if self.product_id:
            if not self.product_title:
                self.product_title = self.product.name
            if not self.product_brand:
                self.product_brand = self.product.brand
            if not self.product_unit:
                self.product_unit = self.product.unit
            if not self.product_image:
                self.product_image = self.product.image
        super().save(*args, **kwargs)

    def __str__(self):
        return self.product_title or self.product.name
