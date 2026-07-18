from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token
from .views import CategoryViewSet, TransactionViewSet, RegisterView   # ← RegisterView 追加

router = DefaultRouter()
router.register("categories", CategoryViewSet)
router.register("transactions", TransactionViewSet)

urlpatterns = router.urls + [
    path("auth/login/", obtain_auth_token),
    path("auth/register/", RegisterView.as_view()),   # ← 追加
]
