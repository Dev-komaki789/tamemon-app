from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Category, Transaction, Budget, PlayerProfile, ShopItem


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "color", "icon", "kind"]


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        # kind はサーバー側でカテゴリに合わせて設定するので read_only
        fields = ["id", "category", "amount", "date", "memo", "is_fixed", "kind"]
        read_only_fields = ["kind"]


class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "password"]
        extra_kwargs = {"password": {"write_only": True}}

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            password=validated_data["password"],
        )
        return user
    
# 予算の翻訳係（モデル⇄JSON）
class BudgetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Budget
        fields = ["id", "category", "month", "amount"]
        # user は送らせず、サーバー側で自動セットするので fields に入れない


# プレイヤーの財布（コイン・XP）
class PlayerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlayerProfile
        fields = ["coins", "xp"]


# ショップ商品。owned（購入済みか）を計算して一緒に返す
class ShopItemSerializer(serializers.ModelSerializer):
    # モデルに無い項目を作って返すときは SerializerMethodField を使う
    owned = serializers.SerializerMethodField()

    class Meta:
        model = ShopItem
        fields = ["id", "name", "price", "emoji", "category", "model", "owned"]

    # owned の中身を計算する（get_<フィールド名> という名前にするのが決まり）
    def get_owned(self, obj):
        # context 経由でリクエスト（＝今のログインユーザー）を受け取る
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        # この商品を今のユーザーが持っているか？
        return obj.owners.filter(user=request.user).exists()
