# ショップの商品を「3Dモデル」に入れ替えるデータマイグレーション
# 旧商品（家具）は全部消し、11体の3Dモデルを登録する。
from django.db import migrations


# (name, price, emoji, category, model)
MODELS = [
    ("しろくま", 300, "🐻‍❄️", "animal", "/models/white-bear-cub.glb"),
    ("たぬき", 400, "🦝", "animal", "/models/bear-plush.glb"),
    ("くろくま", 500, "🐻", "animal", "/models/black-bear-plush.glb"),
    ("きつね", 450, "🦊", "animal", "/models/fox-plush.glb"),
    ("サボテン", 200, "🌵", "plant", "/models/cactus.glb"),
    ("クリスマスツリー", 800, "🎄", "plant", "/models/christmas-tree.glb"),
    ("ロボット", 1200, "🤖", "robot", "/models/robot.glb"),
    ("まるいロボット", 1000, "🤖", "robot", "/models/cute-robot.glb"),
    ("中華娘", 1500, "🧧", "other", "/models/chuka-musume.glb"),
    ("ワニ", 1300, "🐊", "other", "/models/crocodile.glb"),
    ("ガイコツ", 900, "💀", "other", "/models/skeleton.glb"),
]


def reseed(apps, schema_editor):
    ShopItem = apps.get_model("expenses", "ShopItem")
    # 旧商品（家具など）を全削除 → 所持品(OwnedItem)も CASCADE で消える
    ShopItem.objects.all().delete()
    for name, price, emoji, category, model in MODELS:
        ShopItem.objects.create(
            name=name, price=price, emoji=emoji, category=category, model=model
        )


def unseed(apps, schema_editor):
    ShopItem = apps.get_model("expenses", "ShopItem")
    ShopItem.objects.filter(name__in=[m[0] for m in MODELS]).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("expenses", "0007_shopitem_model_alter_shopitem_category"),
    ]

    operations = [
        migrations.RunPython(reseed, unseed),
    ]
