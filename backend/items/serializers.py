from rest_framework import serializers
from .models import Item


class ItemSerializer(serializers.ModelSerializer):
    owner = serializers.ReadOnlyField(source='owner.username')
    category_name = serializers.ReadOnlyField(source='category.name')

    class Meta:
        model = Item
        fields = '__all__'
        read_only_fields = ('owner', 'created_at')
