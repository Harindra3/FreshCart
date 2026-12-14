
from django.contrib.auth.models import User
from django.db import transaction
from rest_framework import serializers

from users.models import UserProfile
from vendor.models import Vendor


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    role = serializers.ChoiceField(
        choices=[
            ("customer", "Customer"),
            ("vendor", "Vendor"),
        ]
    )

    store_name = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=200
    )

    phone = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=15
    )

    address = serializers.CharField(
        required=False,
        allow_blank=True
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "password",
            "role",
            "store_name",
            "phone",
            "address",
        ]

    def validate(self, attrs):

        if attrs["role"] == "vendor":

            for field in ["store_name", "phone", "address"]:
                if not attrs.get(field, "").strip():
                    raise serializers.ValidationError({
                        field: (
                            f"{field.replace('_', ' ').title()} "
                            "is required for vendor registration."
                        )
                    })

        return attrs

    @transaction.atomic
    def create(self, validated_data):

        role = validated_data.pop("role")
        store_name = validated_data.pop("store_name", "")
        phone = validated_data.pop("phone", "")
        address = validated_data.pop("address", "")

        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"]
        )

        # The User post_save signal creates the profile.
        profile = UserProfile.objects.get(user=user)
        profile.role = role
        profile.save(update_fields=["role"])

        if role == "vendor":
            Vendor.objects.create(
                user=user,
                store_name=store_name.strip(),
                phone=phone.strip(),
                address=address.strip()
            )

        return user

    def to_representation(self, instance):

        profile = instance.profile

        result = {
            "id": instance.id,
            "username": instance.username,
            "email": instance.email,
            "role": profile.role,
        }

        if profile.role == "vendor":
            try:
                vendor = instance.vendor
                result.update({
                    "store_name": vendor.store_name,
                    "phone": vendor.phone,
                    "address": vendor.address,
                })
            except Vendor.DoesNotExist:
                pass

        return result
