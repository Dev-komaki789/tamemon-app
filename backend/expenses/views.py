from rest_framework import viewsets                      # CRUD一式を自動提供する ViewSet の土台
from rest_framework.views import APIView                 # 1つの動作だけの窓口を作る土台（登録用に使う）
from rest_framework.response import Response             # JSONの返事を作るための箱
from rest_framework import status                        # 200,201,401… などのHTTPステータス番号の名前集
from rest_framework.permissions import AllowAny          # 「未ログインでも許可」を指定するための許可クラス
from rest_framework.authtoken.models import Token        # トークンを保存・発行するためのモデル
from django.shortcuts import get_object_or_404           # 無ければ404を返す便利関数
from django.db import transaction as db_transaction      # DBの「一括処理（途中で失敗したら全部取消）」用
from .models import (                                    # 自作のモデル（データの設計図）
    Category,
    Transaction,
    Budget,
    PlayerProfile,
    ShopItem,
    OwnedItem,
)
from .serializers import (                               # 自作の翻訳係（モデル⇄JSON＋入力検査）
    CategorySerializer,
    TransactionSerializer,
    RegisterSerializer,
    BudgetSerializer,
    PlayerProfileSerializer,
    ShopItemSerializer,
)

# 記録1件でもらえるコイン
COINS_PER_RECORD = 10


class CategoryViewSet(viewsets.ModelViewSet):
    # ルーターがURL名を決めるのに使う（実際の取得は下の get_queryset が優先される）
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    # ログイン中ユーザーのカテゴリ「だけ」を対象にする
    def get_queryset(self):
        return Category.objects.filter(user=self.request.user)

    # 新規作成時、持ち主を自動でログイン中ユーザーにする
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TransactionViewSet(viewsets.ModelViewSet):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer

    # ログイン中ユーザーの支出「だけ」を、新しい順で返す
    def get_queryset(self):
        return Transaction.objects.filter(user=self.request.user).order_by("-date")

    # 新規作成時、持ち主をログイン中ユーザーにする＋記録のごほうびにコインを付与
    def perform_create(self, serializer):
        obj = serializer.save(user=self.request.user)
        # 収入/支出はカテゴリの kind に合わせる（収入カテゴリなら income）
        if obj.category and obj.kind != obj.category.kind:
            obj.kind = obj.category.kind
            obj.save(update_fields=["kind"])
        # その人の財布を用意（無ければ作る）してコインを加算
        profile, _ = PlayerProfile.objects.get_or_create(user=self.request.user)
        profile.coins += COINS_PER_RECORD
        profile.save()


class RegisterView(APIView):
    permission_classes = [AllowAny]   # 登録は未ログインでも使えるように

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)          # 入力チェック（不正なら例外→エラー返却）
        user = serializer.save()                            # ユーザー作成（パスワードは暗号化保存）
        token, _ = Token.objects.get_or_create(user=user)  # トークン発行（無ければ作る）
        return Response({"token": token.key}, status=status.HTTP_201_CREATED)  # トークンを返す

# 予算のCRUD窓口（Transaction と同じ型）
class BudgetViewSet(viewsets.ModelViewSet):
    queryset = Budget.objects.all()          # ルーターのURL名決定用
    serializer_class = BudgetSerializer

    # 自分の予算だけ対象にする
    def get_queryset(self):
        return Budget.objects.filter(user=self.request.user)

    # 保存時に持ち主を自動セット
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


# ============================================================
# 育成ゲーム（コイン経済）の窓口
# ============================================================

# 自分の財布（コイン・XP）を返す
class ProfileView(APIView):
    def get(self, request):
        # 無ければ作る（初期コイン500）→ 既存ユーザーも初回アクセスで自動作成される
        profile, _ = PlayerProfile.objects.get_or_create(user=request.user)
        return Response(PlayerProfileSerializer(profile).data)


# ショップの商品一覧（購入済みフラグ付き）
class ShopItemListView(APIView):
    def get(self, request):
        items = ShopItem.objects.all().order_by("price")  # 安い順
        # owned の計算に「今のユーザー」が必要なので context で request を渡す
        serializer = ShopItemSerializer(
            items, many=True, context={"request": request}
        )
        return Response(serializer.data)


# 購入：コインを確認 → 足りれば減算＋所持品に追加
class PurchaseView(APIView):
    def post(self, request):
        # 買いたい商品のidを受け取る（例: {"item": 3}）
        item = get_object_or_404(ShopItem, id=request.data.get("item"))
        profile, _ = PlayerProfile.objects.get_or_create(user=request.user)

        # すでに持っている？
        if OwnedItem.objects.filter(user=request.user, item=item).exists():
            return Response(
                {"detail": "すでに持っています"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        # コインは足りる？
        if profile.coins < item.price:
            return Response(
                {"detail": "コインが足りません"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # 「コイン減算」と「所持品追加」はセット。途中で失敗したら両方取り消す
        with db_transaction.atomic():
            profile.coins -= item.price
            profile.save()
            OwnedItem.objects.create(user=request.user, item=item)

        # 買った後の残高を返す（フロントの表示更新に使う）
        return Response({"coins": profile.coins, "item": item.id})