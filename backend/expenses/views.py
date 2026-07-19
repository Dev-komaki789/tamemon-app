from rest_framework import viewsets                      # CRUD一式を自動提供する ViewSet の土台
from rest_framework.views import APIView                 # 1つの動作だけの窓口を作る土台（登録用に使う）
from rest_framework.response import Response             # JSONの返事を作るための箱
from rest_framework import status                        # 200,201,401… などのHTTPステータス番号の名前集
from rest_framework.permissions import AllowAny          # 「未ログインでも許可」を指定するための許可クラス
from rest_framework.authtoken.models import Token        # トークンを保存・発行するためのモデル
from .models import Category, Transaction,Budget             # 自作のモデル（データの設計図）
from .serializers import (                               # 自作の翻訳係（モデル⇄JSON＋入力検査）
    CategorySerializer,
    TransactionSerializer,
    RegisterSerializer,
    BudgetSerializer,
)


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

    # 新規作成時、持ち主をログイン中ユーザーにする
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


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