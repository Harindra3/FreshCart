from django.db import migrations, models

class Migration(migrations.Migration):
    dependencies = [('products', '0003_review')]
    operations = [
        migrations.AddField(model_name='product', name='brand', field=models.CharField(blank=True, default='FreshCart', max_length=120)),
        migrations.AddField(model_name='product', name='unit', field=models.CharField(default='1 unit', max_length=80)),
        migrations.AddField(model_name='product', name='mrp', field=models.DecimalField(blank=True, decimal_places=2, max_digits=10, null=True)),
        migrations.AddField(model_name='product', name='rating', field=models.DecimalField(decimal_places=1, default=0, max_digits=3)),
        migrations.AddField(model_name='product', name='total_reviews', field=models.PositiveIntegerField(default=0)),
        migrations.AddField(model_name='product', name='is_deal', field=models.BooleanField(default=False)),
    ]
