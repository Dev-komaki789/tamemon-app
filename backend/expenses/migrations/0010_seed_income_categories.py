# 各ユーザーに「収入カテゴリ」を用意するデータ移行
from django.db import migrations

# (カテゴリ名, 色)
INCOME_CATEGORIES = [
    ("給料", "#4d7a5a"),
    ("賞与", "#6aa06a"),
    ("副業", "#8fc98f"),
    ("株式・投資", "#4a90d9"),
    ("その他収入", "#9e9e9e"),
]


def add_income_categories(apps, schema_editor):
    Category = apps.get_model("expenses", "Category")
    User = apps.get_model("auth", "User")
    for user in User.objects.all():
        for name, color in INCOME_CATEGORIES:
            # 既にあれば作らない（冪等）
            Category.objects.get_or_create(
                user=user,
                name=name,
                kind="income",
                defaults={"color": color},
            )


def remove_income_categories(apps, schema_editor):
    Category = apps.get_model("expenses", "Category")
    Category.objects.filter(kind="income").delete()


class Migration(migrations.Migration):
    dependencies = [
        ("expenses", "0009_category_kind_transaction_kind"),
    ]

    operations = [
        migrations.RunPython(add_income_categories, remove_income_categories),
    ]
