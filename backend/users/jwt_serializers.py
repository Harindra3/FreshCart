
from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


User = get_user_model()


class EmailOrUsernameTokenSerializer(TokenObtainPairSerializer):

    def validate(self, attrs):
        identifier = attrs.get(self.username_field, "").strip()

        # If the user entered an email address, find its username.
        if "@" in identifier:
            matching_users = User.objects.filter(
                email__iexact=identifier
            )

            if matching_users.count() == 0:
                raise serializers.ValidationError(
                    "No account found with this email address."
                )

            if matching_users.count() > 1:
                raise serializers.ValidationError(
                    "This email is associated with multiple accounts. "
                    "Please contact support."
                )

            attrs[self.username_field] = matching_users.first().get_username()

        return super().validate(attrs)
