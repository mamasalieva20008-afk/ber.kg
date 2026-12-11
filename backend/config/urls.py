
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
)

from users.views import RegisterView, ProfileView
from categories.views import CategoryViewSet
from items.views import ItemViewSet


router = DefaultRouter()
router.register('categories', CategoryViewSet)
router.register('items', ItemViewSet, basename='item')


urlpatterns = [
    path('admin/', admin.site.urls),

    # Основные API
    path('api/', include(router.urls)),
    path('api/my-items/', include('items.my_urls')),

    # Избранное
    path('api/favorites/', include('favorites.urls')),

    # Чаты и сообщения
    path('api/', include('chats.urls')),

    # Авторизация
    path('api/auth/register/', RegisterView.as_view()),
    path('api/auth/token/', TokenObtainPairView.as_view()),
    path('api/auth/token/refresh/', TokenRefreshView.as_view()),

    # Профиль пользователя
    path('api/auth/me/', ProfileView.as_view()),

    # Swagger
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path(
        'api/docs/',
        SpectacularSwaggerView.as_view(url_name='schema'),
        name='swagger-ui',
    ),
]


if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
