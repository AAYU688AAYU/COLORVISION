from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsDoctor(BasePermission):
    message = "Doctor role required."

    def has_permission(self, request, view):
        u = request.user
        if not u or not u.is_authenticated:
            return False
        prof = getattr(u, "profile", None)
        return bool(prof and prof.role == "doctor")

class IsAuthenticatedReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)
