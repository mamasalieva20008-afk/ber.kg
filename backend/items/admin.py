from django.contrib import admin
from .models import Item

@admin.register(Item)
class ItemAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'owner', 'category', 'condition', 'status', 'city')
    list_filter = ('condition', 'status', 'category', 'city')
    search_fields = ('title', 'description', 'city')
