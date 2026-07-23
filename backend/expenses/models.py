from django.db import models
from django.contrib.auth.models import User  # Django標準のユーザー（名簿）


# カテゴリ（支出：食費・交通など／収入：給料・株式など）
class Category(models.Model):
    # 収入カテゴリか支出カテゴリかの区別
    KIND_CHOICES = [("expense", "支出"), ("income", "収入")]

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
    # 収入/支出の区別（既存カテゴリはすべて支出扱い）
    kind = models.CharField(max_length=10, choices=KIND_CHOICES, default="expense")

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
    # 収入/支出の区別（保存時にカテゴリの kind に合わせる。既存データは支出扱い）
    kind = models.CharField(
        max_length=10, choices=Category.KIND_CHOICES, default="expense"
    )

    def __str__(self):
        return f"{self.date} {self.category.name} {self.amount}円"
    
# 予算（カテゴリ別・月別の予算額）
class Budget(models.Model):
    # 予算の持ち主。Budgetは新しい空テーブルなので null 不要（非null）
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="budgets")
    # どのカテゴリの予算か
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="budgets")
    month = models.CharField(max_length=7)          # 対象月 "2026-07" の形式
    amount = models.PositiveIntegerField()          # 予算額

    class Meta:
        # 「同じユーザー・カテゴリ・月」の予算は1つだけ（重複防止）
        unique_together = ("user", "category", "month")

    def __str__(self):
        return f"{self.month} {self.category.name} 予算{self.amount}円"


# ============================================================
# ここから育成ゲーム（コイン経済）用のモデル
# ============================================================

# プレイヤーの「財布」＝ユーザー1人につき1つ（1対1）
class PlayerProfile(models.Model):
    # OneToOneField = 「1ユーザーにつき1プロフィール」を保証する関係
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile",  # user.profile でその人の財布を取り出せる
    )
    coins = models.PositiveIntegerField(default=500)  # 所持コイン（初期500・マイナス禁止）
    xp = models.PositiveIntegerField(default=0)       # 経験値（今回は器だけ用意）

    def __str__(self):
        return f"{self.user.username} coins={self.coins}"


# ショップの売り物カタログ（1行＝1商品＝1つの3Dモデル）
class ShopItem(models.Model):
    # カテゴリの選択肢（どうぶつ / しょくぶつ / ロボット / その他）
    CATEGORY_CHOICES = [
        ("animal", "どうぶつ"),
        ("plant", "しょくぶつ"),
        ("robot", "ロボット"),
        ("other", "その他"),
    ]
    name = models.CharField(max_length=50)                    # 商品名（＝モデル名）
    price = models.PositiveIntegerField()                    # 値段（コイン）
    emoji = models.CharField(max_length=8, default="🎁")     # 一覧サムネ用の絵文字
    category = models.CharField(
        max_length=20, choices=CATEGORY_CHOICES, default="animal"
    )
    model = models.CharField(max_length=200, blank=True)     # 3Dモデルのパス（例 /models/robot.glb）

    def __str__(self):
        return f"{self.name}（{self.price}コイン）"


# 所持品＝「誰がどの商品を持っているか」を表す1行
class OwnedItem(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="owned_items",  # user.owned_items でその人の所持品一覧
    )
    item = models.ForeignKey(
        ShopItem,
        on_delete=models.CASCADE,
        related_name="owners",       # item.owners でその商品の所有者一覧
    )
    acquired_at = models.DateTimeField(auto_now_add=True)  # 入手日時（自動記録）

    class Meta:
        # 「同じ人が同じ商品を二重に持つ」ことを禁止（1つだけ）
        unique_together = ("user", "item")

    def __str__(self):
        return f"{self.user.username} が {self.item.name} を所持"

