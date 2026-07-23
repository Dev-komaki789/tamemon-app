// 「分析」画面（Kakeibo Cozy デザイン）
// モックアップ（mockup/スマホデザイン/_3）を実データで再現。
// 集計は手元の transactions からフロントで計算（月合計・カテゴリ内訳・先月比較・推移）。
// 予算の残りだけ既存API（budget-status）から取得。
// props:
//   token, transactions, categories, onNavigate
import { useEffect, useMemo, useState } from "react";
import { API } from "./config";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  Tooltip,
} from "recharts";
import BottomNav from "./BottomNav";
import MonthNav from "./MonthNav";
import { currentYm, shiftYm, ymStr, prevYmStr } from "./monthUtil";
import "./cozy.css";
import "./AnalyticsScreen.css";

// 色が未設定のカテゴリ用の予備パレット（パステル）
const PALETTE = ["#f0b26b", "#a4d1b2", "#c58c8c", "#e6c092", "#bfa2d4", "#8fb0c9"];

// "YYYY-MM-DD" → "YYYY-MM"
const toYM = (iso) => iso.slice(0, 7);

function AnalyticsScreen({ token, transactions, categories, onNavigate }) {
  const [remaining, setRemaining] = useState(null); // 予算の残り（無ければ null）
  const [ym, setYm] = useState(currentYm()); // 表示中の年月

  // 予算の残りを取得（表示中の月）
  useEffect(() => {
    if (!token) return;
    const month = ymStr(ym);
    fetch(`${API}/api/analytics/budget-status/?month=${month}`, {
      headers: { Authorization: "Token " + token },
    })
      .then((res) => res.json())
      .then((data) => {
        const list = data.budgets || [];
        if (list.length === 0) return setRemaining(null);
        setRemaining(list.reduce((s, b) => s + b.remaining, 0));
      })
      .catch(() => setRemaining(null));
  }, [token, transactions, ym]);

  // カテゴリ情報を引く
  const catInfo = (id) => categories.find((c) => c.id === id) || {};

  // ---- 手元の transactions から各種集計（重い計算なので useMemo）----
  const stats = useMemo(() => {
    const tm = ymStr(ym); // 表示中の月
    const pm = prevYmStr(ym); // その前月

    // 分析は支出のみ（収入は集計に混ぜない）
    const txs = transactions.filter((t) => (t.kind || "expense") === "expense");

    // 月ごと合計（推移グラフ用）
    const byMonth = {};
    // 表示月・前月のカテゴリ別合計
    const thisByCat = {};
    const prevByCat = {};

    for (const t of txs) {
      const mkey = toYM(t.date);
      byMonth[mkey] = (byMonth[mkey] || 0) + t.amount;
      if (mkey === tm) thisByCat[t.category] = (thisByCat[t.category] || 0) + t.amount;
      if (mkey === pm) prevByCat[t.category] = (prevByCat[t.category] || 0) + t.amount;
    }

    const total = Object.values(thisByCat).reduce((s, v) => s + v, 0);
    const prevTotal = Object.values(prevByCat).reduce((s, v) => s + v, 0);
    const diff = total - prevTotal;
    const percent = prevTotal > 0 ? Math.round((diff / prevTotal) * 100) : null;

    // ドーナツ用データ（今月・金額の多い順）
    const donut = Object.entries(thisByCat)
      .map(([id, value], i) => {
        const c = catInfo(Number(id));
        return {
          name: c.name || "不明",
          value,
          color: c.color || PALETTE[i % PALETTE.length],
          percent: total > 0 ? Math.round((value / total) * 100) : 0,
        };
      })
      .sort((a, b) => b.value - a.value);

    // 先月との比較（今月か先月に出てくるカテゴリ、今月の多い順・上位5件）
    const ids = new Set([
      ...Object.keys(thisByCat),
      ...Object.keys(prevByCat),
    ]);
    const compare = [...ids]
      .map((id) => {
        const c = catInfo(Number(id));
        const now = thisByCat[id] || 0;
        const before = prevByCat[id] || 0;
        return {
          name: c.name || "不明",
          color: c.color || "#c9b79f",
          now,
          before,
          diff: now - before,
        };
      })
      .sort((a, b) => b.now - a.now)
      .slice(0, 5);
    const compareMax = Math.max(1, ...compare.map((r) => Math.max(r.now, r.before)));

    // 推移（月順・直近6ヶ月）
    const history = Object.keys(byMonth)
      .sort()
      .slice(-6)
      .map((ym) => ({ month: ym.slice(5) + "月", total: byMonth[ym] }));

    // トレンド％（推移の最後2点）
    let trend = null;
    if (history.length >= 2) {
      const a = history[history.length - 2].total;
      const b = history[history.length - 1].total;
      if (a > 0) trend = Math.round(((b - a) / a) * 100);
    }

    // 今月の支出トップ5（金額の多い順）
    const top5 = txs
      .filter((t) => toYM(t.date) === tm)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)
      .map((t) => {
        const c = catInfo(t.category);
        return {
          id: t.id,
          name: c.name || "不明",
          color: c.color || "#8a6a3e",
          amount: t.amount,
          date: t.date,
          memo: t.memo,
        };
      });

    return { total, percent, diff, donut, compare, compareMax, history, trend, top5 };
  }, [transactions, categories, ym]);

  // マスコットのひとこと（先月比で出し分け）
  const mascotMessage = () => {
    if (stats.percent === null) return "今月のペース、いっしょに見てみよう🐻‍❄️";
    if (stats.percent <= 0)
      return `今月は先月より ${Math.abs(stats.percent)}% 抑えられているよ！ その調子♪`;
    return `今月は先月より ${stats.percent}% 増えているみたい。ムリなく見直そう🍀`;
  };

  return (
    <div className="cozy">
      <div className="cozy-screen">
        {/* ===== ヘッダー ===== */}
        <header className="cozy-header">
          <span className="as-avatar">🐻‍❄️</span>
          <h1 className="cozy-title">分析</h1>
          <span className="cozy-header-icon">🔔</span>
        </header>

        {/* 月切り替え */}
        <MonthNav
          ym={ym}
          onPrev={() => setYm(shiftYm(ym, -1))}
          onNext={() => setYm(shiftYm(ym, 1))}
        />

        {/* ===== マスコットのひとこと ===== */}
        <div className="as-bubble">{mascotMessage()}</div>

        {/* ===== 2つのサマリーピル ===== */}
        <section className="as-pills">
          <div className="as-pill">
            <span className="as-pill-label">今月の支出</span>
            <span className="as-pill-value">
              ¥{stats.total.toLocaleString()}
            </span>
          </div>
          <div className="as-pill as-pill-accent">
            <span className="as-pill-label">
              {remaining === null ? "先月の支出" : "予算の残り"}
            </span>
            <span className="as-pill-value">
              ¥
              {(remaining === null
                ? stats.total - stats.diff
                : remaining
              ).toLocaleString()}
            </span>
          </div>
        </section>

        {/* ===== 支出の内訳（ドーナツ）===== */}
        <section className="as-card">
          <h2 className="as-card-title">支出の内訳</h2>
          {stats.donut.length === 0 ? (
            <p className="as-empty">今月の支出はまだありません</p>
          ) : (
            <>
              <div className="as-donut">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={stats.donut}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={62}
                      outerRadius={92}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {stats.donut.map((d, i) => (
                        <Cell key={i} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v) => `¥${Number(v).toLocaleString()}`}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* ドーナツ中央の合計 */}
                <div className="as-donut-center">
                  <div className="as-donut-total-label">Total</div>
                  <div className="as-donut-total">
                    ¥{stats.total.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* 凡例 */}
              <div className="as-legend">
                {stats.donut.map((d, i) => (
                  <div key={i} className="as-legend-item">
                    <span
                      className="as-legend-dot"
                      style={{ background: d.color }}
                    />
                    {d.name}（{d.percent}%）
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* ===== 先月との比較 ===== */}
        {stats.compare.length > 0 && (
          <section className="as-card">
            <h2 className="as-card-title">先月との比較</h2>
            {stats.compare.map((r, i) => (
              <div key={i} className="as-cmp">
                <div className="as-cmp-head">
                  <span className="as-cmp-name">{r.name}</span>
                  <span
                    className={
                      "as-cmp-diff " + (r.diff > 0 ? "is-up" : "is-down")
                    }
                  >
                    {r.diff > 0 ? "+" : ""}¥{r.diff.toLocaleString()}
                  </span>
                </div>
                {/* 先月バー（薄い）と今月バー（濃い） */}
                <div className="as-cmp-bar">
                  <div
                    className="as-cmp-fill is-before"
                    style={{ width: (r.before / stats.compareMax) * 100 + "%" }}
                  />
                </div>
                <div className="as-cmp-bar">
                  <div
                    className="as-cmp-fill is-now"
                    style={{
                      width: (r.now / stats.compareMax) * 100 + "%",
                      background: r.color,
                    }}
                  />
                </div>
                <div className="as-cmp-foot">
                  <span>先月 ¥{r.before.toLocaleString()}</span>
                  <span>今月 ¥{r.now.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* ===== 支出トップ5 ===== */}
        {stats.top5.length > 0 && (
          <section className="as-card">
            <h2 className="as-card-title">支出トップ5</h2>
            <ol className="as-top">
              {stats.top5.map((t, i) => (
                <li key={t.id} className="as-top-row">
                  <span className="as-top-rank">{i + 1}</span>
                  <span className="as-top-dot" style={{ background: t.color }} />
                  <span className="as-top-name">
                    {t.name}
                    {t.memo ? <em className="as-top-memo">{t.memo}</em> : null}
                  </span>
                  <span className="as-top-amt">¥{t.amount.toLocaleString()}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* ===== 支出トレンド（折れ線）===== */}
        {stats.history.length >= 2 && (
          <section className="as-card">
            <div className="as-card-head">
              <h2 className="as-card-title">支出トレンド</h2>
              {stats.trend !== null && (
                <span
                  className={
                    "as-trend " + (stats.trend > 0 ? "is-up" : "is-down")
                  }
                >
                  {stats.trend > 0 ? "↗" : "↘"} {Math.abs(stats.trend)}%
                </span>
              )}
            </div>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart
                data={stats.history}
                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
              >
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#8c7f70" }}
                />
                <Tooltip
                  formatter={(v) => `¥${Number(v).toLocaleString()}`}
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#8a6a3e"
                  strokeWidth={3}
                  dot={{ r: 3, fill: "#8a6a3e" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </section>
        )}

        {/* ===== 共通の下部ナビ ===== */}
        <BottomNav current="analytics" onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export default AnalyticsScreen;
