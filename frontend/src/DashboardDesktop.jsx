// PC版ダッシュボード（ホーム）
// モックアップ（mockup/PCデザイン/_1）を実データで再現。
// props: token, transactions, categories, onNavigate
import { useEffect, useMemo, useState } from "react";
import { API } from "./config";
import CategoryIcon from "./CategoryIcon";
import "./DashboardDesktop.css";

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

// ホームと同じ切り替え動画（public/room/ 配下。無い間は poster の静止画）
const SITUATIONS = [
  { key: "relax", emoji: "🛋️", label: "くつろぐ", src: "/room/relax.mp4" },
  { key: "walk", emoji: "🐾", label: "おさんぽ", src: "/room/walk.mp4" },
  { key: "sleep", emoji: "😴", label: "おやすみ", src: "/room/sleep.mp4" },
];

function DashboardDesktop({ token, transactions, categories, onNavigate }) {
  const [summary, setSummary] = useState(null);
  const [budgets, setBudgets] = useState([]);
  const [situation, setSituation] = useState(SITUATIONS[0]); // 再生中の動画
  const [vloading, setVloading] = useState(true); // 動画の読み込み中フラグ

  useEffect(() => {
    if (!token) return;
    const headers = { Authorization: "Token " + token };
    fetch(`${API}/api/analytics/summary/`, { headers })
      .then((r) => r.json())
      .then(setSummary)
      .catch(() => {});
    const month = new Date().toISOString().slice(0, 7);
    fetch(`${API}/api/analytics/budget-status/?month=${month}`, {
      headers,
    })
      .then((r) => r.json())
      .then((d) => setBudgets(d.budgets || []))
      .catch(() => {});
  }, [token, transactions]);

  const catInfo = (id) => categories.find((c) => c.id === id) || {};

  const total = summary ? summary.total : 0; // 支出合計
  const income = summary ? summary.income_total || 0 : 0; // 収入合計
  const savings = income - total; // 貯金額（収入 − 支出）
  const budgetTotal = budgets.reduce((s, b) => s + b.budget, 0);
  const budgetSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const remaining = budgetTotal - budgetSpent;

  // 最近の記録（支出のみ・日付の新しい順・上位4件）
  const recent = useMemo(
    () =>
      [...transactions]
        .filter((t) => (t.kind || "expense") === "expense")
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .slice(0, 4),
    [transactions]
  );

  // ミニカレンダー用（今月）
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const today = now.getDate();
  const monthPrefix = `${y}-${String(m).padStart(2, "0")}`;
  const spentDays = useMemo(() => {
    const set = new Set();
    for (const t of transactions) {
      if (t.date.startsWith(monthPrefix)) set.add(Number(t.date.slice(8)));
    }
    return set;
  }, [transactions, monthPrefix]);

  const cells = [];
  const startDay = new Date(y, m - 1, 1).getDay();
  const daysInMonth = new Date(y, m, 0).getDate();
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const monthLabel = summary ? summary.month : monthPrefix;

  return (
    <div className="dd">
      {/* ===== 上部：タイトル＋レベルバッジ ===== */}
      <div className="dd-top">
        <h1 className="dd-title">🐻‍❄️ 貯めモン</h1>
        <div className="dd-levelbadge">🪙 コインを貯めよう</div>
      </div>

      <div className="dd-grid">
        {/* ===== 左：部屋（ループ動画。無い間は poster の静止画）===== */}
        <section className="dd-room">
          <video
            key={situation.key}
            src={situation.src}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onLoadStart={() => setVloading(true)}
            onPlaying={() => setVloading(false)}
            onCanPlay={() => setVloading(false)}
            onError={() => setVloading(false)}
          />
          {vloading && (
            <div className="dd-room-loading">
              <span className="mv-spinner" />
              <span>読み込み中…</span>
            </div>
          )}
          <button
            className="dd-room-fab is-primary"
            title="ずかん"
            onClick={() => onNavigate("character")}
          >
            🧸
          </button>

          {/* アニメ切り替え（3シチュエーション） */}
          <div className="dd-anim-switch">
            {SITUATIONS.map((s) => (
              <button
                key={s.key}
                className={
                  "dd-anim-btn" + (situation.key === s.key ? " is-active" : "")
                }
                onClick={() => setSituation(s)}
              >
                <span>{s.emoji}</span>
                {s.label}
              </button>
            ))}
          </div>
        </section>

        {/* ===== 右：収支概況＋記録＋カレンダー ===== */}
        <div className="dd-side">
          {/* 今月の収支概況 */}
          <section className="dd-card dd-overview">
            <div className="dd-card-head">
              <h2>今月の収支概況</h2>
              <span className="dd-month">
                {monthLabel.replace("-", "年")}月
              </span>
            </div>
            <div className="dd-stats">
              <div className="dd-stat">
                <span className="dd-stat-label">収入合計</span>
                <span className="dd-stat-value is-income">
                  ¥{income.toLocaleString()}
                </span>
              </div>
              <div className="dd-stat">
                <span className="dd-stat-label">支出合計</span>
                <span className="dd-stat-value">¥{total.toLocaleString()}</span>
              </div>
              <div className="dd-stat is-accent">
                <span className="dd-stat-label">貯金額</span>
                <span
                  className={
                    "dd-stat-value " + (savings < 0 ? "is-over" : "is-income")
                  }
                >
                  ¥{savings.toLocaleString()}
                </span>
              </div>
            </div>

            {/* 予算（カテゴリ別・全件。各カテゴリの節約額＝予算−支出も表示）*/}
            {budgets.map((b) => {
              const c = catInfo(b.category);
              const pct = b.budget > 0 ? Math.min((b.spent / b.budget) * 100, 100) : 0;
              const saved = b.budget - b.spent; // 節約額（マイナスなら超過）
              return (
                <div key={b.category} className="dd-budget">
                  <div className="dd-budget-row">
                    <span>{c.name || "カテゴリ"}</span>
                    <span>
                      ¥{b.spent.toLocaleString()} / ¥{b.budget.toLocaleString()}
                      <span className={"dd-saved" + (saved < 0 ? " is-over" : "")}>
                        （{saved < 0 ? "超過" : "節約"} ¥
                        {Math.abs(saved).toLocaleString()}）
                      </span>
                    </span>
                  </div>
                  <div className="dd-budget-bar">
                    <div
                      className={"dd-budget-fill" + (b.over ? " is-over" : "")}
                      style={{ width: pct + "%" }}
                    />
                  </div>
                </div>
              );
            })}
            {budgets.length === 0 && (
              <p className="dd-muted">予算はまだ設定されていません</p>
            )}
          </section>

          {/* 記録＋ミニカレンダー */}
          <div className="dd-row2">
            <section className="dd-card dd-recent">
              <div className="dd-card-head">
                <h2>最近の記録</h2>
                <button className="dd-link" onClick={() => onNavigate("history")}>
                  全て見る
                </button>
              </div>
              {recent.length === 0 && <p className="dd-muted">記録がありません</p>}
              {recent.map((t) => {
                const c = catInfo(t.category);
                return (
                  <div key={t.id} className="dd-recent-item">
                    <span
                      className="dd-recent-icon"
                      style={{ background: c.color || "#ffd8a8" }}
                    >
                      <CategoryIcon name={c.name} />
                    </span>
                    <span className="dd-recent-name">
                      {t.memo || c.name || "支出"}
                    </span>
                    <span className="dd-recent-amt">
                      -¥{t.amount.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </section>

            <section className="dd-card dd-cal">
              <div className="dd-card-head">
                <h2>
                  {y}年{m}月
                </h2>
              </div>
              <div className="dd-cal-week">
                {WEEK.map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </div>
              <div className="dd-cal-grid">
                {cells.map((d, i) =>
                  d === null ? (
                    <span key={"b" + i} />
                  ) : (
                    <span
                      key={d}
                      className={
                        "dd-cal-day" +
                        (d === today ? " is-today" : "") +
                        (spentDays.has(d) ? " has-dot" : "")
                      }
                    >
                      {d}
                    </span>
                  )
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

    </div>
  );
}

export default DashboardDesktop;
