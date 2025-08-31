from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import health, ItemViewSet

router = DefaultRouter()
router.register(r"items", ItemViewSet, basename="item")

urlpatterns = [
    path("health/", health, name="health"),
    path("", include(router.urls)),
]
