// 「履歴」画面（Kakeibo Cozy デザイン）
// モックアップ（mockup/スマホデザイン/履歴）を実データで再現する画面。
// props:
//   token        … 認証トークン（サマリー/予算APIを叩くのに使う）
//   transactions … 支出一覧（App.jsx が持っている実データ）
//   categories   … カテゴリ一覧（id→名前・色を引くのに使う）
//   onNavigate   … 下部ナビで画面を切り替えるための関数
import { useEffect, useState } from "react";
import { API } from "./config";
import BottomNav from "./BottomNav";
import MonthNav from "./MonthNav";
import { currentYm, shiftYm, ymStr } from "./monthUtil";
import CategoryIcon from "./CategoryIcon";
import "./cozy.css";
import "./HistoryScreen.css";

// "2026-07-20" → "7月20日（日）" の形に整える
const WEEK = ["日", "月", "火", "水", "木", "金", "土"];
const formatDateLabel = (iso) => {
  const d = new Date(iso + "T00:00:00"); // タイムゾーンずれ防止
  return `${d.getMonth() + 1}月${d.getDate()}日（${WEEK[d.getDay()]}）`;
};

// "2026-07" → "2026年7月" のラベル
const formatMonthLabel = (ym) => {
  if (!ym) return "";
  const [y, m] = ym.split("-");
  return `${y}年${Number(m)}月`;
};

function HistoryScreen({ token, transactions, categories, onNavigate }) {
  const [summary, setSummary] = useState(null); // 月合計・先月比
  const [budgets, setBudgets] = useState([]); // 予算状況（合計バー用）
  const [ym, setYm] = useState(currentYm()); // 表示中の年月

  // サマリーと予算状況を取得（表示月ぶん・支出が変わるたびに取り直す）
  useEffect(() => {
    if (!token) return;
    const headers = { Authorization: "Token " + token };
    const month = ymStr(ym);
    fetch(`${API}/api/analytics/summary/?month=${month}`, {
      headers,
    })
      .then((res) => res.json())
      .then(setSummary)
      .catch(() => {});
    fetch(`${API}/api/analytics/budget-status/?month=${month}`, {
      headers,
    })
      .then((res) => res.json())
      .then((data) => setBudgets(data.budgets || []))
      .catch(() => {});
  }, [token, transactions, ym]);

  // カテゴリidから情報（名前・色）を引く
  const catInfo = (id) => categories.find((c) => c.id === id) || {};

  // ---- 上部サマリーカードの数字を用意 ----
  const total = summary ? summary.total : 0; // 今月の合計
  const percent = summary ? summary.percent : null; // 先月比（%）。前月0なら null
  const income = summary ? summary.income_total || 0 : 0; // 今月の収入合計
  const savings = income - total; // 貯金額（収入 − 支出）
  const budgetTotal = budgets.reduce((s, b) => s + b.budget, 0); // 予算合計
  const budgetSpent = budgets.reduce((s, b) => s + b.spent, 0); // 消化合計
  const remaining = budgetTotal - budgetSpent; // 残り
  const barPercent =
    budgetTotal > 0 ? Math.min((budgetSpent / budgetTotal) * 100, 100) : 0;

  // ---- 表示月ぶんだけ、日付ごとにまとめる（新しい日付が上）----
  const monthPrefix = ymStr(ym);
  const groups = {};
  for (const t of transactions) {
    if (!t.date.startsWith(monthPrefix)) continue; // 表示月以外は除外
    if ((t.kind || "expense") !== "expense") continue; // 収入は支出リストに出さない
    (groups[t.date] = groups[t.date] || []).push(t);
  }
  const sortedDates = Object.keys(groups).sort((a, b) => (a < b ? 1 : -1));

  // ---- キャラ（しろくま）のひとこと：今の状況に合わせて ----
  const nowD = new Date();
  const isCurrentMonth =
    ymStr(ym) ===
    `${nowD.getFullYear()}-${String(nowD.getMonth() + 1).padStart(2, "0")}`;
  // 予算を一番オーバーしているカテゴリ
  const overCat = [...budgets]
    .filter((b) => b.over)
    .sort((a, b) => b.spent - b.budget - (a.spent - a.budget))[0];
  const mascotSay = () => {
    if (overCat) {
      const n = catInfo(overCat.category).name || "カテゴリ";
      return `「${n}」が予算を ¥${(
        overCat.spent - overCat.budget
      ).toLocaleString()} オーバー！ ここを見直してみよう🐻‍❄️`;
    }
    if (income > 0) {
      if (savings > 0) {
        // 今月なら着地予測（このペースだといくら貯まりそうか）
        if (isCurrentMonth && total > 0) {
          const dim = new Date(
            nowD.getFullYear(),
            nowD.getMonth() + 1,
            0
          ).getDate();
          const projExp = Math.round((total / nowD.getDate()) * dim);
          const projSave = income - projExp;
          if (projSave > 0)
            return `いい調子！ このペースだと今月は約 ¥${projSave.toLocaleString()} 貯金できそうだよ🐻‍❄️`;
        }
        return `今月は ¥${savings.toLocaleString()} 貯金できてるね！ えらい🐻‍❄️`;
      }
      return "今月は支出が収入を上回ってるよ。ムリなく見直していこう🐻‍❄️";
    }
    if (budgets.length > 0) {
      return "予算内でいい調子！ 収入も記録すると貯金額が見えるよ🐻‍❄️";
    }
    return "今日もコツコツ記録していこう🐻‍❄️";
  };

  return (
    <div className="cozy">
      <div className="cozy-screen">
        {/* ===== ヘッダー ===== */}
        <header className="cozy-header">
          <span className="cozy-header-icon"> </span>
          <h1 className="cozy-title">支出履歴</h1>
          <span className="cozy-header-icon"> </span>
        </header>

        {/* 月切り替え */}
        <MonthNav
          ym={ym}
          onPrev={() => setYm(shiftYm(ym, -1))}
          onNext={() => setYm(shiftYm(ym, 1))}
        />

        {/* ===== 月サマリーカード ===== */}
        <section className="ch-summary">
          <div className="ch-summary-top">
            <span className="ch-summary-label">
              📅 {formatMonthLabel(ymStr(ym))}の支出
            </span>
            {percent !== null && (
              <span
                className={"ch-diff-pill " + (percent > 0 ? "is-up" : "is-down")}
              >
                先月比 {percent > 0 ? "+" : ""}
                {percent}%
              </span>
            )}
          </div>

          {/* 収入 / 支出 / 貯金 */}
          <div className="ch-io">
            <div className="ch-io-item">
              <span className="ch-io-label">収入</span>
              <strong className="ch-io-val is-income">
                ¥{income.toLocaleString()}
              </strong>
            </div>
            <div className="ch-io-item">
              <span className="ch-io-label">支出</span>
              <strong className="ch-io-val">¥{total.toLocaleString()}</strong>
            </div>
            <div className="ch-io-item">
              <span className="ch-io-label">貯金</span>
              <strong
                className={"ch-io-val " + (savings < 0 ? "is-over" : "is-income")}
              >
                ¥{savings.toLocaleString()}
              </strong>
            </div>
          </div>

          {/* 予算バー（予算が設定されている時だけ表示） */}
          {budgetTotal > 0 ? (
            <>
              <div className="ch-budget-bar">
                <div
                  className="ch-budget-fill"
                  style={{ width: barPercent + "%" }}
                />
              </div>
              <div className="ch-budget-row">
                <span>予算 ¥{budgetTotal.toLocaleString()}</span>
                <span>使用 ¥{budgetSpent.toLocaleString()}</span>
                <span>
                  残り{" "}
                  <strong className={remaining < 0 ? "is-over" : ""}>
                    ¥{remaining.toLocaleString()}
                  </strong>
                </span>
              </div>
            </>
          ) : (
            <div className="ch-budget-empty">予算はまだ設定されていません</div>
          )}
        </section>

        {/* キャラ（しろくま）のひとこと */}
        <div className="ch-mascot">
          <span className="ch-mascot-face">🐻‍❄️</span>
          <p className="ch-mascot-bubble">{mascotSay()}</p>
        </div>

        {/* ===== 日付ごとの支出リスト ===== */}
        <section className="ch-list">
          {sortedDates.length === 0 && (
            <p className="ch-empty">まだ支出がありません。追加してみよう！</p>
          )}

          {sortedDates.map((date) => {
            const items = groups[date];
            const dayTotal = items.reduce((s, t) => s + t.amount, 0);
            return (
              <div key={date} className="ch-day">
                <div className="ch-day-head">
                  <span className="ch-day-label">{formatDateLabel(date)}</span>
                  <span className="ch-day-total">
                    ¥{dayTotal.toLocaleString()}
                  </span>
                </div>

                {items.map((t) => {
                  const c = catInfo(t.category);
                  return (
                    <div key={t.id} className="ch-item">
                      <div
                        className="ch-item-icon"
                        style={{ background: c.color || "#ffd8a8" }}
                      >
                        <CategoryIcon name={c.name} />
                      </div>
                      <div className="ch-item-body">
                        <div className="ch-item-title">
                          {t.memo || c.name || "支出"}
                        </div>
                        <div className="ch-item-cat">{c.name || "不明"}</div>
                      </div>
                      <div className="ch-item-amount">
                        ¥{t.amount.toLocaleString()}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </section>

        {/* ===== マスコット（うさぎ）のひとこと ===== */}
        <section className="ch-mascot">
          <div className="ch-mascot-avatar">🐻‍❄️</div>
          <div className="ch-mascot-bubble">
            「今週もコツコツ記録できてるね！ この調子でいこう♪」
          </div>
        </section>

        {/* ===== 共通の下部ナビ ===== */}
        <BottomNav current="home" onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export default HistoryScreen;
