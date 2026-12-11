from django.urls import path
from .views import MyItemsView

urlpatterns = [
    path('', MyItemsView.as_view(), name='my-items'),
]