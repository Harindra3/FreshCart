from django.db import models

# Create your models here.
from django.db import models
from django.contrib.auth.models import User


class Vendor(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE
    )
    store_name = models.CharField(max_length=200)
    phone = models.CharField(max_length=15)
    address = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.store_name