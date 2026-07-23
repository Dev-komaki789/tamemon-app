// PC版「家計簿（履歴）」。専用モックは無いのでサイドバー枠に合わせたワイド構成。
// 左＝日付ごとの支出リスト、右＝今月サマリー＋予算。実データ。
// props: token, transactions, categories, onNavigate
import { useEffect, useState } from "react";
import { API } from "./config";
import MonthNav from "./MonthNav";
import { currentYm, shiftYm, ymStr } from "./monthUtil";
import CategoryIcon from "./CategoryIcon";
import "./pc.css";

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];
const formatDateLabel = (iso) => {
  const d = new Date(iso + "T00:00:00");
  return `${d.getMonth() + 1}月${d.getDate()}日（${WEEK[d.getDay()]}）`;
};
const formatMonthLabel = (ym) => {
  if (!ym) return "";
  const [y, m] = ym.split("-");
  return `${y}年${Number(m)}月`;
};

function LedgerDesktop({ token, transactions, categories }) {
  const [summary, setSummary] = useState(null);
  const [budgets, setBudgets] = useState([]);
  const [ym, setYm] = useState(currentYm()); // 表示中の年月

  useEffect(() => {
    if (!token) return;
    const headers = { Authorization: "Token " + token };
    const month = ymStr(ym);
    fetch(`${API}/api/analytics/summary/?month=${month}`, {
      headers,
    })
      .then((r) => r.json())
      .then(setSummary)
      .catch(() => {});
    fetch(`${API}/api/analytics/budget-status/?month=${month}`, {
      headers,
    })
      .then((r) => r.json())
      .then((d) => setBudgets(d.budgets || []))
      .catch(() => {});
  }, [token, transactions, ym]);

  const catInfo = (id) => categories.find((c) => c.id === id) || {};

  const total = summary ? summary.total : 0;
  const income = summary ? summary.income_total || 0 : 0; // 収入合計
  const savings = income - total; // 貯金額
  const percent = summary ? summary.percent : null;
  const budgetTotal = budgets.reduce((s, b) => s + b.budget, 0);
  const remaining = budgetTotal - budgets.reduce((s, b) => s + b.spent, 0);
  const barPercent =
    budgetTotal > 0
      ? Math.min(((budgetTotal - remaining) / budgetTotal) * 100, 100)
      : 0;

  // 表示月ぶんだけ、日付ごとにまとめる（新しい順）
  const monthPrefix = ymStr(ym);
  const groups = {};
  for (const t of transactions) {
    if (!t.date.startsWith(monthPrefix)) continue;
    if ((t.kind || "expense") !== "expense") continue; // 収入はリストに出さない
    (groups[t.date] = groups[t.date] || []).push(t);
  }
  const sortedDates = Object.keys(groups).sort((a, b) => (a < b ? 1 : -1));

  // ---- キャラ（しろくま）のひとこと：今の状況に合わせて ----
  const nowD = new Date();
  const isCurrentMonth =
    ymStr(ym) ===
    `${nowD.getFullYear()}-${String(nowD.getMonth() + 1).padStart(2, "0")}`;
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
        if (isCurrentMonth && total > 0) {
          const dim = new Date(
            nowD.getFullYear(),
            nowD.getMonth() + 1,
            0
          ).getDate();
          const projSave = income - Math.round((total / nowD.getDate()) * dim);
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
    <div>
      <div className="pcx-head">
        <h1 className="pcx-title">家計簿</h1>
      </div>

      {/* 月切り替え */}
      <MonthNav
        ym={ym}
        onPrev={() => setYm(shiftYm(ym, -1))}
        onNext={() => setYm(shiftYm(ym, 1))}
      />

      <div className="ld-grid">
        {/* 左：支出リスト */}
        <div className="ld-list">
          {sortedDates.length === 0 && (
            <p className="pcx-muted">まだ支出がありません。</p>
          )}
          {sortedDates.map((date) => {
            const items = groups[date];
            const dayTotal = items.reduce((s, t) => s + t.amount, 0);
            return (
              <div key={date} className="ld-day">
                <div className="ld-day-head">
                  <span>{formatDateLabel(date)}</span>
                  <span>¥{dayTotal.toLocaleString()}</span>
                </div>
                {items.map((t) => {
                  const c = catInfo(t.category);
                  return (
                    <div key={t.id} className="ld-item">
                      <span
                        className="ld-item-icon"
                        style={{ background: c.color || "#ffd8a8" }}
                      >
                        <CategoryIcon name={c.name} />
                      </span>
                      <div className="ld-item-body">
                        <div className="ld-item-name">
                          {t.memo || c.name || "支出"}
                        </div>
                        <div className="ld-item-cat">{c.name || "不明"}</div>
                      </div>
                      <span className="ld-item-amt">
                        ¥{t.amount.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* 右：サマリー */}
        <aside className="ld-side">
          <section className="ld-summary">
            <div className="ld-sum-top">
              <span>{formatMonthLabel(summary && summary.month)}の支出</span>
              {percent !== null && (
                <span
                  className={"ld-diff " + (percent > 0 ? "is-up" : "is-down")}
                >
                  先月比 {percent > 0 ? "+" : ""}
                  {percent}%
                </span>
              )}
            </div>
            <div className="ld-io">
              <div className="ld-io-item">
                <span>収入</span>
                <strong className="is-income">¥{income.toLocaleString()}</strong>
              </div>
              <div className="ld-io-item">
                <span>支出</span>
                <strong>¥{total.toLocaleString()}</strong>
              </div>
              <div className="ld-io-item">
                <span>貯金</span>
                <strong className={savings < 0 ? "is-over" : "is-income"}>
                  ¥{savings.toLocaleString()}
                </strong>
              </div>
            </div>
            {budgetTotal > 0 ? (
              <>
                <div className="ld-sum-bar">
                  <div className="ld-sum-fill" style={{ width: barPercent + "%" }} />
                </div>
                <div className="ld-sum-row">
                  <span>予算 ¥{budgetTotal.toLocaleString()}</span>
                  <span>使用 ¥{(budgetTotal - remaining).toLocaleString()}</span>
                  <span>
                    残り <strong>¥{remaining.toLocaleString()}</strong>
                  </span>
                </div>
              </>
            ) : (
              <p className="pcx-muted">予算はまだ設定されていません</p>
            )}
          </section>

          <section className="ld-mascot pcx-card">
            <span className="ld-mascot-av">🐻‍❄️</span>
            <p>「{mascotSay()}」</p>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default LedgerDesktop;
