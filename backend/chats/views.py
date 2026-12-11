
from rest_framework import viewsets, permissions
from rest_framework.exceptions import ValidationError, PermissionDenied

from .models import Chat, Message
from .serializers import ChatSerializer, MessageSerializer


class ChatViewSet(viewsets.ModelViewSet):
    serializer_class = ChatSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Chat.objects.filter(
            requester=self.request.user
        ) | Chat.objects.filter(
            owner=self.request.user
        )

    def perform_create(self, serializer):
        item = serializer.validated_data['item']

        if item.owner == self.request.user:
            raise ValidationError(
                'Нельзя создать чат с самим собой.'
            )

        chat, created = Chat.objects.get_or_create(
            item=item,
            requester=self.request.user,
            defaults={'owner': item.owner}
        )

        serializer.instance = chat


class MessageViewSet(viewsets.ModelViewSet):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Message.objects.filter(
            chat__in=Chat.objects.filter(
                requester=self.request.user
            ) | Chat.objects.filter(
                owner=self.request.user
            )
        )

    def perform_create(self, serializer):
        chat = serializer.validated_data['chat']

        if self.request.user not in [chat.owner, chat.requester]:
            raise PermissionDenied(
                'У вас нет доступа к этому чату.'
            )

        serializer.save(sender=self.request.user)
