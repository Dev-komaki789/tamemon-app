# pandas を使った集計API
import pandas as pd
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Transaction, Budget   # ← Budget を追加



# 月次サマリー：合計・カテゴリ別・前月比を返す
class SummaryView(APIView):
    def get(self, request):
        qs = Transaction.objects.filter(user=request.user).values("date", "amount", "category", "kind")
        df = pd.DataFrame(list(qs))

        month = request.query_params.get("month") or timezone.now().strftime("%Y-%m")
        prev_month = str(pd.Period(month, freq="M") - 1)

        if df.empty:
            return Response({
                "month": month, "total": 0, "by_category": [],
                "prev_total": 0, "diff": 0, "percent": None,
                "income_total": 0, "savings": 0,
            })

        df["date"] = pd.to_datetime(df["date"])
        df["ym"] = df["date"].dt.strftime("%Y-%m")

        this_df = df[df["ym"] == month]
        prev_df = df[df["ym"] == prev_month]

        # 合計・カテゴリ別・前月比は「支出(expense)」だけで計算する
        this_exp = this_df[this_df["kind"] == "expense"]
        prev_exp = prev_df[prev_df["kind"] == "expense"]

        total = int(this_exp["amount"].sum())
        prev_total = int(prev_exp["amount"].sum())
        diff = total - prev_total
        percent = round(diff / prev_total * 100, 1) if prev_total > 0 else None

        # 収入(income)の合計と、貯金額（収入 − 支出）
        income_total = int(this_df[this_df["kind"] == "income"]["amount"].sum())
        savings = income_total - total

        grouped = this_exp.groupby("category")["amount"].sum()
        by_category = [
            {"category": int(cat), "total": int(amount)}
            for cat, amount in grouped.items()
        ]

        return Response({
            "month": month, "total": total, "by_category": by_category,
            "prev_total": prev_total, "diff": diff, "percent": percent,
            "income_total": income_total, "savings": savings,
        })


# 来月予測：直近3ヶ月の移動平均で見込み額を返す
class ForecastView(APIView):
    def get(self, request):
        # ① ユーザーの支出（収入は除く。日付と金額だけあればよい）
        qs = Transaction.objects.filter(user=request.user, kind="expense").values("date", "amount")
        df = pd.DataFrame(list(qs))

        if df.empty:
            return Response({"history": [], "forecast": 0})

        # ② 月ごとの合計を出す
        df["date"] = pd.to_datetime(df["date"])
        df["ym"] = df["date"].dt.strftime("%Y-%m")
        monthly = df.groupby("ym")["amount"].sum().sort_index()  # 月順に並べる

        # ③ 月別の履歴（グラフ表示にも使える）
        history = [{"month": ym, "total": int(total)} for ym, total in monthly.items()]

        # ④ 直近3ヶ月の平均を「来月の予測」とする（移動平均）
        recent = monthly.tail(3)        # 最後の3ヶ月ぶん
        forecast = int(recent.mean())   # その平均

        return Response({"history": history, "forecast": forecast})


# 予算 vs 実績：カテゴリごとの使いすぎ判定を返す
class BudgetStatusView(APIView):
    def get(self, request):
        # 対象月（指定が無ければ今月）
        month = request.query_params.get("month") or timezone.now().strftime("%Y-%m")

        # ① その月の予算（自分のぶん）を取得
        budgets = Budget.objects.filter(user=request.user, month=month).values("category", "amount")

        # ② 自分の支出（収入は除く）を取得し、その月のカテゴリ別実支出を集計
        qs = Transaction.objects.filter(user=request.user, kind="expense").values("date", "amount", "category")
        df = pd.DataFrame(list(qs))

        spent_by_cat = {}  # {カテゴリid: 実支出額}
        if not df.empty:
            df["date"] = pd.to_datetime(df["date"])
            df["ym"] = df["date"].dt.strftime("%Y-%m")
            this_df = df[df["ym"] == month]                       # その月だけ
            grouped = this_df.groupby("category")["amount"].sum() # カテゴリ別合計
            spent_by_cat = {int(cat): int(amt) for cat, amt in grouped.items()}

        # ③ 予算ごとに、実支出と突き合わせる
        result = []
        for b in budgets:
            cat = b["category"]
            budget_amount = b["amount"]
            spent = spent_by_cat.get(cat, 0)  # 支出が無ければ0
            result.append({
                "category": cat,
                "budget": budget_amount,
                "spent": spent,
                "remaining": budget_amount - spent,               # 残り（マイナスなら超過）
                "over": spent > budget_amount,                    # 使いすぎか（true/false）
                "percent": round(spent / budget_amount * 100, 1)  # 消化率（%）
                if budget_amount > 0 else None,
            })

        return Response({"month": month, "budgets": result})
