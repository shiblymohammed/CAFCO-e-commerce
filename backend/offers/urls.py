from django.urls import path
from .views import (
    OfferListCreateView,
    OfferDetailView,
    OfferUpdateView,
    OfferDeleteView
)

app_name = 'offers'

urlpatterns = [
    path('offers/', OfferListCreateView.as_view(), name='offer-list-create'),
    path('offers/<int:pk>/', OfferDetailView.as_view(), name='offer-detail'),
    path('offers/<int:pk>/update/', OfferUpdateView.as_view(), name='offer-update'),
    path('offers/<int:pk>/delete/', OfferDeleteView.as_view(), name='offer-delete'),
]
