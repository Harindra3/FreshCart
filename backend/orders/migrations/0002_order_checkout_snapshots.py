from django.db import migrations, models


def normalize_statuses(apps, schema_editor):
    Order = apps.get_model('orders', 'Order')
    OrderItem = apps.get_model('orders', 'OrderItem')
    mapping = {'Pending': 'placed', 'Confirmed': 'shipped', 'Delivered': 'delivered', 'Cancelled': 'cancelled'}
    for old, new in mapping.items():
        Order.objects.filter(status=old).update(status=new)
    for item in OrderItem.objects.select_related('product').all():
        item.product_title = item.product.name
        item.product_brand = getattr(item.product, 'brand', '') or ''
        item.product_unit = getattr(item.product, 'unit', '') or ''
        item.product_image = item.product.image or ''
        item.save(update_fields=['product_title', 'product_brand', 'product_unit', 'product_image'])

class Migration(migrations.Migration):
    dependencies = [('orders', '0001_initial'), ('products', '0004_product_catalog_fields')]
    operations = [
        migrations.AddField(model_name='order', name='payment_method', field=models.CharField(choices=[('COD', 'Cash on Delivery'), ('CARD', 'Card')], default='COD', max_length=10)),
        migrations.AddField(model_name='order', name='delivery_slot', field=models.CharField(choices=[('MORNING', 'Morning (7 AM–10 AM)'), ('AFTERNOON', 'Afternoon (12 PM–3 PM)'), ('EVENING', 'Evening (5 PM–8 PM)')], default='MORNING', max_length=12)),
        migrations.AddField(model_name='order', name='address', field=models.JSONField(blank=True, default=dict)),
        migrations.AddField(model_name='order', name='is_paid', field=models.BooleanField(default=False)),
        migrations.AddField(model_name='orderitem', name='product_title', field=models.CharField(blank=True, max_length=200)),
        migrations.AddField(model_name='orderitem', name='product_brand', field=models.CharField(blank=True, max_length=120)),
        migrations.AddField(model_name='orderitem', name='product_unit', field=models.CharField(blank=True, max_length=80)),
        migrations.AddField(model_name='orderitem', name='product_image', field=models.URLField(blank=True)),
        migrations.AddField(model_name='orderitem', name='vendor_status', field=models.CharField(choices=[('placed', 'Placed'), ('shipped', 'Shipped'), ('delivered', 'Delivered'), ('cancelled', 'Cancelled')], default='placed', max_length=20)),
        migrations.RunPython(normalize_statuses, migrations.RunPython.noop),
        migrations.AlterField(model_name='order', name='status', field=models.CharField(choices=[('placed', 'Placed'), ('shipped', 'Shipped'), ('delivered', 'Delivered'), ('cancelled', 'Cancelled')], default='placed', max_length=20)),
    ]
