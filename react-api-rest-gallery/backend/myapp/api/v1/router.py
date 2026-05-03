from rest_framework.routers import DefaultRouter

from .viewsets import GalleryViewSet, ProductViewSet

router = DefaultRouter()
router.register(r'products', ProductViewSet)
router.register(r'gallery', GalleryViewSet)

urlpatterns = router.urls
