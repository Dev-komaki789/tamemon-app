from django.contrib import admin
from .models import Category, Transaction, Budget   # Budget を追加

admin.site.register(Category)
admin.site.register(Transaction)
admin.site.register(Budget)   # 追加
