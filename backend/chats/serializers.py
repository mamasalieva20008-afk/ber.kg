from rest_framework import serializers
from .models import Chat, Message


class MessageSerializer(serializers.ModelSerializer):
    sender = serializers.ReadOnlyField(source='sender.username')

    class Meta:
        model = Message
        fields = '__all__'
        read_only_fields = ('id', 'sender', 'created_at')


class ChatSerializer(serializers.ModelSerializer):
    messages = MessageSerializer(many=True, read_only=True)
    item_title = serializers.ReadOnlyField(source='item.title')
    owner = serializers.ReadOnlyField(source='owner.username')
    requester = serializers.ReadOnlyField(source='requester.username')

    class Meta:
        model = Chat
        fields = '__all__'
        read_only_fields = ('id', 'owner', 'requester', 'created_at')