
from django.db.models import Q
from rest_framework import viewsets, permissions, generics
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Item
from .serializers import ItemSerializer


class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True

        return obj.owner == request.user


class ItemViewSet(viewsets.ModelViewSet):
    serializer_class = ItemSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        queryset = Item.objects.select_related(
            'owner', 'category'
        ).order_by('-created_at')

        search = self.request.query_params.get('search')
        category = self.request.query_params.get('category')
        condition = self.request.query_params.get('condition')
        city = self.request.query_params.get('city')

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )

        if category:
            queryset = queryset.filter(category_id=category)

        if condition:
            queryset = queryset.filter(condition=condition)

        if city:
            queryset = queryset.filter(city__icontains=city)

        return queryset

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]

        return [
            permissions.IsAuthenticated(),
            IsOwnerOrReadOnly()
        ]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class MyItemsView(generics.ListAPIView):
    serializer_class = ItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Item.objects.filter(
            owner=self.request.user
        ).order_by('-created_at')
