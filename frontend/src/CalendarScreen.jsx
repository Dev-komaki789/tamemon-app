// 「カレンダー」画面（Kakeibo Cozy デザイン）
// 実データ：月ごとに日別の支出合計を表示。日をタップするとその日の明細。
// props: transactions, categories, onNavigate
import { useMemo, useState } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import BottomNav from "./BottomNav";
import CategoryIcon from "./CategoryIcon";
import "./cozy.css";
import "./CalendarScreen.css";

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

function CalendarScreen({ transactions, categories, onNavigate }) {
  // 表示中の年月（{y, m}。m は1始まり）
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() + 1 });
  const [selected, setSelected] = useState(null); // 選択中の "YYYY-MM-DD"

  const catInfo = (id) => categories.find((c) => c.id === id) || {};

  // この月の日別合計と、明細
  const { totals, monthTotal, incomeTotal, monthStr } = useMemo(() => {
    const mm = String(ym.m).padStart(2, "0");
    const prefix = `${ym.y}-${mm}`; // "YYYY-MM"
    const totals = {}; // "YYYY-MM-DD" -> 支出合計
    let monthTotal = 0; // 支出合計
    let incomeTotal = 0; // 収入合計
    for (const t of transactions) {
      if (!t.date.startsWith(prefix)) continue;
      if ((t.kind || "expense") === "income") {
        incomeTotal += t.amount; // 収入は日別マスに出さず合計だけ
      } else {
        totals[t.date] = (totals[t.date] || 0) + t.amount;
        monthTotal += t.amount;
      }
    }
    return { totals, monthTotal, incomeTotal, monthStr: prefix };
  }, [transactions, ym]);
  const savings = incomeTotal - monthTotal; // 貯金額

  // カレンダーのマス目を作る（先頭の曜日ぶん空白＋日数）
  const cells = [];
  const startDay = new Date(ym.y, ym.m - 1, 1).getDay(); // 1日の曜日
  const daysInMonth = new Date(ym.y, ym.m, 0).getDate(); // 月末日
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  // 色の濃さ用：その月の最大日額
  const maxDay = Math.max(1, ...Object.values(totals));

  // 前月・翌月へ
  const move = (delta) => {
    setSelected(null);
    setYm((cur) => {
      const d = new Date(cur.y, cur.m - 1 + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() + 1 };
    });
  };

  // 選択日の明細（支出のみ）
  const dayItems = selected
    ? transactions.filter(
        (t) => t.date === selected && (t.kind || "expense") === "expense"
      )
    : [];

  return (
    <div className="cozy">
      <div className="cozy-screen">
        {/* ===== ヘッダー：月移動 ===== */}
        <header className="cal-header">
          <button className="cal-move" onClick={() => move(-1)} aria-label="前の月">
            <CaretLeft size={18} weight="bold" />
          </button>
          <h1 className="cal-title">
            {ym.y}年{ym.m}月
          </h1>
          <button className="cal-move" onClick={() => move(1)} aria-label="次の月">
            <CaretRight size={18} weight="bold" />
          </button>
        </header>

        {/* 今月の収入 / 支出 / 貯金 */}
        <div className="cal-io">
          <div className="cal-io-item">
            <span>収入</span>
            <strong className="is-income">¥{incomeTotal.toLocaleString()}</strong>
          </div>
          <div className="cal-io-item">
            <span>支出</span>
            <strong>¥{monthTotal.toLocaleString()}</strong>
          </div>
          <div className="cal-io-item">
            <span>貯金</span>
            <strong className={savings < 0 ? "is-over" : "is-income"}>
              ¥{savings.toLocaleString()}
            </strong>
          </div>
        </div>

        {/* ===== カレンダー本体 ===== */}
        <section className="cal-grid-wrap">
          <div className="cal-weekdays">
            {WEEK.map((w, i) => (
              <div
                key={w}
                className={
                  "cal-weekday" +
                  (i === 0 ? " is-sun" : i === 6 ? " is-sat" : "")
                }
              >
                {w}
              </div>
            ))}
          </div>

          <div className="cal-grid">
            {cells.map((d, i) => {
              if (d === null) return <div key={"b" + i} className="cal-cell is-blank" />;
              const dateStr = `${monthStr}-${String(d).padStart(2, "0")}`;
              const amt = totals[dateStr] || 0;
              // 支出があれば背景をオレンジ寄りに（額が大きいほど濃く）
              const intensity = amt > 0 ? 0.15 + (amt / maxDay) * 0.55 : 0;
              return (
                <button
                  key={dateStr}
                  className={
                    "cal-cell" + (selected === dateStr ? " is-selected" : "")
                  }
                  style={
                    amt > 0
                      ? { background: `rgba(240, 178, 107, ${intensity})` }
                      : undefined
                  }
                  onClick={() => setSelected(amt > 0 ? dateStr : null)}
                >
                  <span className="cal-day-num">{d}</span>
                  {amt > 0 && (
                    <span className="cal-day-amt">¥{amt.toLocaleString()}</span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* ===== 選択日の明細 ===== */}
        {selected && (
          <section className="cal-detail">
            <h2 className="cal-detail-title">
              {Number(selected.slice(8))}日の支出
            </h2>
            {dayItems.map((t) => {
              const c = catInfo(t.category);
              return (
                <div key={t.id} className="cal-item">
                  <span
                    className="cal-item-icon"
                    style={{ background: c.color || "#ffd8a8" }}
                  >
                    <CategoryIcon name={c.name} />
                  </span>
                  <span className="cal-item-name">
                    {t.memo || c.name || "支出"}
                  </span>
                  <span className="cal-item-amt">
                    ¥{t.amount.toLocaleString()}
                  </span>
                </div>
              );
            })}
          </section>
        )}

        <BottomNav current="calendar" onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export default CalendarScreen;
