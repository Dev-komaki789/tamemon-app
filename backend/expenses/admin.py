from django.contrib import admin
from .models import (
    Category,
    Transaction,
    Budget,
    PlayerProfile,   # 追加
    ShopItem,        # 追加
    OwnedItem,       # 追加
)

admin.site.register(Category)
admin.site.register(Transaction)
admin.site.register(Budget)   # 追加
admin.site.register(PlayerProfile)   # 追加
admin.site.register(ShopItem)        # 追加
admin.site.register(OwnedItem)       # 追加
