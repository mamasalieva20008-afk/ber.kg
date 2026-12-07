from rest_framework import serializers
from .models import Favorite


class FavoriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Favorite
        fields = '__all__'
        read_only_fields = ('id', 'user', 'created_at')

    def validate_item(self, value):
        user = self.context['request'].user

        if Favorite.objects.filter(user=user, item=value).exists():
            raise serializers.ValidationError(
                'Это объявление уже находится в избранном.'
            )

        return value
