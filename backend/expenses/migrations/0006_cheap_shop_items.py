# 初期コイン(500)でも買える、お手頃な商品を追加するデータマイグレーション
from django.db import migrations


# 500コイン以下のお手頃アイテム
ITEMS = [
    ("ちいさな芽", 100, "🌱", "plant"),
    ("アロマキャンドル", 250, "🕯️", "furniture"),
    ("ミニ観葉植物", 300, "🪴", "plant"),
    ("壁かけ時計", 350, "🕐", "furniture"),
    ("ふわふわクッション", 450, "🧶", "furniture"),
]


# migrate（前進）：商品を追加
def seed(apps, schema_editor):
    ShopItem = apps.get_model("expenses", "ShopItem")
    for name, price, emoji, category in ITEMS:
        # 同じ名前が無ければ作る（何度流しても重複しない）
        ShopItem.objects.get_or_create(
            name=name,
            defaults={"price": price, "emoji": emoji, "category": category},
        )


# migrate（逆方向）：追加した商品を消す
def unseed(apps, schema_editor):
    ShopItem = apps.get_model("expenses", "ShopItem")
    ShopItem.objects.filter(name__in=[i[0] for i in ITEMS]).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("expenses", "0005_seed_shop_items"),
    ]

    operations = [
        migrations.RunPython(seed, unseed),
    ]
