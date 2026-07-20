from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token
from .views import (
    CategoryViewSet,
    TransactionViewSet,
    RegisterView,
    BudgetViewSet,
    ProfileView,        # ← 追加：財布
    ShopItemListView,   # ← 追加：ショップ商品一覧
    PurchaseView,       # ← 追加：購入
)
from .analytics import SummaryView, ForecastView, BudgetStatusView   # ← 追加

router = DefaultRouter()
router.register("categories", CategoryViewSet)
router.register("transactions", TransactionViewSet)
router.register("budgets", BudgetViewSet)

urlpatterns = router.urls + [
    path("auth/login/", obtain_auth_token),
    path("auth/register/", RegisterView.as_view()),
    path("analytics/summary/", SummaryView.as_view()),
    path("analytics/forecast/", ForecastView.as_view()),
    path("analytics/budget-status/", BudgetStatusView.as_view()),   # ← 追加
    path("profile/", ProfileView.as_view()),            # ← 追加：自分の財布
    path("shop/items/", ShopItemListView.as_view()),    # ← 追加：商品一覧
    path("shop/purchase/", PurchaseView.as_view()),     # ← 追加：購入
]
