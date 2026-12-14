
from rest_framework.permissions import BasePermission


class IsVendor(BasePermission):

    message = "Only registered vendors can access this feature."

    def has_permission(self, request, view):

        if not request.user or not request.user.is_authenticated:
            return False

        try:
            return (
                request.user.profile.role == "vendor"
            )
        except Exception:
            return False
