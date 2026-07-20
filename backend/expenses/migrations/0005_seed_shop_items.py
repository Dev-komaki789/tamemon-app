# ショップの初期商品を投入するデータマイグレーション
from django.db import migrations


# 投入する商品リスト（フロントの見た目と揃える）
ITEMS = [
    ("木製のアームチェア", 850, "🪑", "furniture"),
    ("モンステラ", 1200, "🪴", "plant"),
    ("ローテーブル（オーク）", 2100, "🛋️", "furniture"),
    ("パキラの鉢", 900, "🌿", "plant"),
    ("円形のラグ", 1500, "🟠", "furniture"),
    ("おやすみランプ", 900, "💡", "furniture"),
    ("サボテン", 700, "🌵", "plant"),
    ("ふかふかベッド", 3500, "🛏️", "furniture"),
]


# 前に進むとき（migrate）に実行：商品を作る
def seed(apps, schema_editor):
    # マイグレーション内では apps.get_model でモデルを取り出すのが作法
    ShopItem = apps.get_model("expenses", "ShopItem")
    for name, price, emoji, category in ITEMS:
        # 同じ名前が無ければ作る（何度流しても重複しない）
        ShopItem.objects.get_or_create(
            name=name,
            defaults={"price": price, "emoji": emoji, "category": category},
        )


# 元に戻すとき（migrate 逆方向）に実行：投入した商品を消す
def unseed(apps, schema_editor):
    ShopItem = apps.get_model("expenses", "ShopItem")
    ShopItem.objects.filter(name__in=[i[0] for i in ITEMS]).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("expenses", "0004_shopitem_playerprofile_owneditem"),
    ]

    operations = [
        migrations.RunPython(seed, unseed),
    ]
