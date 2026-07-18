from django.contrib import admin
from django.urls import path, include        # ← include を追加
from config.views import ping

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/ping/', ping),
    path('api/', include('expenses.urls')),   # ← 追加
]
