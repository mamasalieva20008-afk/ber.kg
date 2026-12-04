from django.conf import settings
from django.db import models
from categories.models import Category


class Item(models.Model):
    CONDITION_CHOICES = [
        ('new', 'Как новая'),
        ('excellent', 'Отличное'),
        ('good', 'Хорошее'),
        ('fair', 'Удовлетворительное'),
        ('repair', 'Требует ремонта'),
    ]

    STATUS_CHOICES = [
        ('available', 'Доступна'),
        ('reserved', 'Зарезервирована'),
        ('given', 'Передана'),
    ]

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='items'
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='items'
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    image = models.ImageField(upload_to='items/')
    condition = models.CharField(
        max_length=20,
        choices=CONDITION_CHOICES
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='available'
    )
    city = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
