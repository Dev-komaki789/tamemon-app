from django.db import models

# カテゴリテーブル
class Category(models.Model):
    name = models.CharField(max_length=50)
    color = models.CharField(max_length=7, default="#888888")
    icon = models.CharField(max_length=50, blank=True)

    def __str__(self):
        return self.name

# 支出テーブル
class Transaction(models.Model):
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="transactions",
    )
    amount = models.PositiveIntegerField()
    date = models.DateField()
    memo = models.CharField(max_length=200, blank=True)
    is_fixed = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.date} {self.category.name} {self.amount}円"
