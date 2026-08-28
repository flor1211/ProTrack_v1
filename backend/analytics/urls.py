from django.urls import path

from analytics.views import market_basket_analysis

urlpatterns = [
    path("market-basket/", market_basket_analysis),
]