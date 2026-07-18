from django.db import models
from django.contrib.auth.models import User  # Django標準のユーザー（名簿）


# 支出カテゴリ（食費・交通など）
class Category(models.Model):
    # このカテゴリの持ち主。今は null 許可（既存データを壊さないため）
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,   # ユーザーが消えたら、そのカテゴリも一緒に消す
        related_name="categories",  # user.categories で「その人のカテゴリ一覧」を逆引きできる
        null=True,
        blank=True,
    )
    name = models.CharField(max_length=50)                    # カテゴリ名（例: 食費）
    color = models.CharField(max_length=7, default="#888888") # 色コード（例: #ff6600）
    icon = models.CharField(max_length=50, blank=True)        # アイコン（任意）

    def __str__(self):
        return self.name


# 支出1行
class Transaction(models.Model):
    # この支出の持ち主。今は null 許可
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="transactions",  # user.transactions でその人の支出一覧を逆引き
        null=True,
        blank=True,
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="transactions",
    )
    amount = models.PositiveIntegerField()               # 金額（0以上の整数）
    date = models.DateField()                            # 支出日
    memo = models.CharField(max_length=200, blank=True) # メモ（任意）
    is_fixed = models.BooleanField(default=False)        # 固定費フラグ（初期は変動費）

    def __str__(self):
        return f"{self.date} {self.category.name} {self.amount}円"
