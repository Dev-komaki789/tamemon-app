// PC版「カレンダー（家計簿）」（mockup/PCデザイン/_3 を再現）
// 実データ：月ごと日別支出。左＝大きなカレンダー、右＝選択日明細＋月のまとめ。
// props: token, transactions, categories, onNavigate
import { useEffect, useMemo, useState } from "react";
import { API } from "./config";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import CategoryIcon from "./CategoryIcon";
import "./pc.css";

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

function CalendarDesktop({ token, transactions, categories }) {
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() + 1 });
  const [selected, setSelected] = useState(null);
  const [budgets, setBudgets] = useState([]);

  useEffect(() => {
    if (!token) return;
    const month = `${ym.y}-${String(ym.m).padStart(2, "0")}`;
    fetch(`${API}/api/analytics/budget-status/?month=${month}`, {
      headers: { Authorization: "Token " + token },
    })
      .then((r) => r.json())
      .then((d) => setBudgets(d.budgets || []))
      .catch(() => {});
  }, [token, transactions, ym]);

  const catInfo = (id) => categories.find((c) => c.id === id) || {};

  const { totals, monthTotal, incomeTotal, prefix } = useMemo(() => {
    const p = `${ym.y}-${String(ym.m).padStart(2, "0")}`;
    const totals = {};
    let monthTotal = 0;
    let incomeTotal = 0;
    for (const t of transactions) {
      if (!t.date.startsWith(p)) continue;
      if ((t.kind || "expense") === "income") {
        incomeTotal += t.amount; // 収入は日別マスに出さず合計だけ
      } else {
        totals[t.date] = (totals[t.date] || 0) + t.amount;
        monthTotal += t.amount;
      }
    }
    return { totals, monthTotal, incomeTotal, prefix: p };
  }, [transactions, ym]);

  const savings = incomeTotal - monthTotal; // 貯金額（収入 − 支出）
  const budgetTotal = budgets.reduce((s, b) => s + b.budget, 0);
  const remaining = budgetTotal - budgets.reduce((s, b) => s + b.spent, 0);

  const cells = [];
  const startDay = new Date(ym.y, ym.m - 1, 1).getDay();
  const daysInMonth = new Date(ym.y, ym.m, 0).getDate();
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  const maxDay = Math.max(1, ...Object.values(totals));

  const move = (delta) => {
    setSelected(null);
    setYm((cur) => {
      const d = new Date(cur.y, cur.m - 1 + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() + 1 };
    });
  };

  const dayItems = selected ? transactions.filter((t) => t.date === selected) : [];

  return (
    <div className="cd-grid">
      {/* 左：カレンダー */}
      <div>
        <div className="cd-head">
          <button className="cd-move" onClick={() => move(-1)} aria-label="前の月">
            <CaretLeft size={18} weight="bold" />
          </button>
          <h1 className="cd-title">{ym.y}年{ym.m}月</h1>
          <button className="cd-move" onClick={() => move(1)} aria-label="次の月">
            <CaretRight size={18} weight="bold" />
          </button>
        </div>

        <div className="cd-cal pcx-card">
          <div className="cd-week">
            {WEEK.map((w, i) => (
              <div key={w} className={i === 0 ? "is-sun" : i === 6 ? "is-sat" : ""}>{w}</div>
            ))}
          </div>
          <div className="cd-days">
            {cells.map((d, i) => {
              if (d === null) return <div key={"b" + i} className="cd-day is-blank" />;
              const dateStr = `${prefix}-${String(d).padStart(2, "0")}`;
              const amt = totals[dateStr] || 0;
              const intensity = amt > 0 ? 0.12 + (amt / maxDay) * 0.5 : 0;
              return (
                <button
                  key={dateStr}
                  className={"cd-day" + (selected === dateStr ? " is-selected" : "")}
                  onClick={() => setSelected(amt > 0 ? dateStr : null)}
                >
                  <span className="cd-daynum">{d}</span>
                  {amt > 0 && (
                    <span
                      className="cd-daybar"
                      style={{ background: `rgba(138,106,62,${0.35 + intensity})` }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 右：明細＋まとめ */}
      <div className="cd-side">
        {selected ? (
          <section>
            <h2 className="cd-side-title">{Number(selected.slice(8))}日の支出</h2>
            {dayItems.map((t) => {
              const c = catInfo(t.category);
              return (
                <div key={t.id} className="cd-item pcx-card">
                  <span className="cd-item-icon" style={{ background: c.color || "#ffd8a8" }}>
                    <CategoryIcon name={c.name} />
                  </span>
                  <div className="cd-item-body">
                    <div className="cd-item-name">{t.memo || c.name || "支出"}</div>
                    <div className="cd-item-cat">{c.name || "不明"}</div>
                  </div>
                  <span className="cd-item-amt">-¥{t.amount.toLocaleString()}</span>
                </div>
              );
            })}
          </section>
        ) : (
          <div className="cd-hint pcx-card">日付をタップすると、その日の支出が見られます🐻‍❄️</div>
        )}

        {/* 月のまとめ */}
        <section className="cd-summary pcx-card">
          <h2 className="pcx-card-title">{ym.m}月のまとめ</h2>
          <div className="cd-sum-stats">
            <div className="cd-sum-stat">
              <span>収入合計</span>
              <strong className="is-income">¥{incomeTotal.toLocaleString()}</strong>
            </div>
            <div className="cd-sum-stat">
              <span>支出合計</span>
              <strong className="is-red">¥{monthTotal.toLocaleString()}</strong>
            </div>
            <div className="cd-sum-stat">
              <span>貯金額</span>
              <strong className={savings < 0 ? "is-red" : "is-income"}>
                ¥{savings.toLocaleString()}
              </strong>
            </div>
          </div>
          {budgetTotal > 0 && (
            <div className="cd-sum-progrow">
              <span>予算の残り</span>
              <strong className={remaining < 0 ? "is-red" : ""}>
                ¥{remaining.toLocaleString()}
              </strong>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default CalendarDesktop;
