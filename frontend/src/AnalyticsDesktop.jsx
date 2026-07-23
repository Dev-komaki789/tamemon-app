// PC版「分析（お庭の分析）」（mockup/PCデザイン/_4 を再現）
// 実データ：手元の transactions から集計。予算の使用状況だけ budget-status API。
// props: token, transactions, categories, onNavigate
import { useEffect, useMemo, useState } from "react";
import { API } from "./config";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  LabelList,
} from "recharts";
import MonthNav from "./MonthNav";
import { currentYm, shiftYm, ymStr, prevYmStr } from "./monthUtil";
import "./pc.css";

const PALETTE = ["#3e674e", "#8a6a3e", "#c58c8c", "#e6c092", "#a4d1b2", "#bfa2d4"];
const toYM = (iso) => iso.slice(0, 7);

function AnalyticsDesktop({ token, transactions, categories }) {
  const [budgets, setBudgets] = useState([]);
  const [ym, setYm] = useState(currentYm()); // 表示中の年月

  useEffect(() => {
    if (!token) return;
    const month = ymStr(ym);
    fetch(`${API}/api/analytics/budget-status/?month=${month}`, {
      headers: { Authorization: "Token " + token },
    })
      .then((r) => r.json())
      .then((d) => setBudgets(d.budgets || []))
      .catch(() => {});
  }, [token, transactions, ym]);

  const catInfo = (id) => categories.find((c) => c.id === id) || {};

  const stats = useMemo(() => {
    const tm = ymStr(ym);
    const pm = prevYmStr(ym);
    // 分析は支出のみ（収入は集計に混ぜない）
    const txs = transactions.filter((t) => (t.kind || "expense") === "expense");
    const byMonth = {};
    const thisByCat = {};
    let prevTotal = 0;
    for (const t of txs) {
      const mkey = toYM(t.date);
      byMonth[mkey] = (byMonth[mkey] || 0) + t.amount;
      if (mkey === tm) thisByCat[t.category] = (thisByCat[t.category] || 0) + t.amount;
      if (mkey === pm) prevTotal += t.amount;
    }
    const total = Object.values(thisByCat).reduce((s, v) => s + v, 0);
    const percent = prevTotal > 0 ? Math.round(((total - prevTotal) / prevTotal) * 100) : null;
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

    // 曜日別の支出（今月）: 0=日 … 6=土
    const WD = ["日", "月", "火", "水", "木", "金", "土"];
    const wdSum = [0, 0, 0, 0, 0, 0, 0];
    for (const t of txs) {
      // 変動費のみ（家賃などの固定費 is_fixed は除いて、使い方の傾向を見る）
      if (toYM(t.date) === tm && !t.is_fixed)
        wdSum[new Date(t.date).getDay()] += t.amount;
    }
    const weekday = WD.map((w, i) => ({ day: w, total: wdSum[i] }));

    // カテゴリ別の月推移（直近6ヶ月 × 全カテゴリを積み上げ）
    const monthsList = Object.keys(byMonth).sort().slice(-6);
    const catTotal = {};
    for (const t of txs) catTotal[t.category] = (catTotal[t.category] || 0) + t.amount;
    // 金額の多い順に全カテゴリを対象化（key は衝突しない文字列にする）
    const trendCats = Object.entries(catTotal)
      .sort((a, b) => b[1] - a[1])
      .map(([id], i) => {
        const c = catInfo(Number(id));
        return {
          id: Number(id),
          key: "c" + id,
          name: c.name || "不明",
          color: c.color || PALETTE[i % PALETTE.length],
        };
      });
    const idxByMonth = {};
    const catTrendData = monthsList.map((mm, i) => {
      idxByMonth[mm] = i;
      const row = { month: mm.slice(5) + "月" };
      for (const tc of trendCats) row[tc.key] = 0;
      return row;
    });
    for (const t of txs) {
      const mm = toYM(t.date);
      if (!(mm in idxByMonth)) continue;
      const tc = trendCats.find((x) => x.id === t.category);
      if (tc) catTrendData[idxByMonth[mm]][tc.key] += t.amount;
    }
    // ホバーしなくても見えるよう、各月の合計を行に持たせる（棒の上にラベル表示）
    for (const row of catTrendData) {
      row.total = trendCats.reduce((s, tc) => s + (row[tc.key] || 0), 0);
    }

    return {
      total,
      percent,
      prevTotal,
      diff: total - prevTotal,
      donut,
      top5,
      weekday,
      trendCats,
      catTrendData,
    };
  }, [transactions, categories, ym]);

  const message =
    stats.percent === null
      ? "今月の支出を見てみましょう。"
      : stats.percent <= 0
      ? `先月より ${Math.abs(stats.percent)}% 節約できています！ この調子でいきましょう。`
      : `先月より ${stats.percent}% 増えています。少し見直してみましょう。`;

  return (
    <div>
      <div className="pcx-head">
        <h1 className="pcx-title">分析</h1>
        <p className="pcx-lead">月ごとの支出をふりかえってみましょう。</p>
      </div>

      {/* 月切り替え */}
      <MonthNav
        ym={ym}
        onPrev={() => setYm(shiftYm(ym, -1))}
        onNext={() => setYm(shiftYm(ym, 1))}
      />

      {/* メイン：円グラフを主役に大きく＋右にサマリー */}
      <div className="an-main">
        {/* 大きいカテゴリ別ドーナツ */}
        <section className="pcx-card an-donut-card">
          <h2 className="pcx-card-title">カテゴリ別内訳</h2>
          {stats.donut.length === 0 ? (
            <p className="pcx-muted">今月の支出はまだありません</p>
          ) : (
            <div className="an-donut-wrap">
              <div className="an-donut an-donut-lg">
                <ResponsiveContainer width="100%" height={340}>
                  <PieChart>
                    <Pie
                      data={stats.donut}
                      dataKey="value"
                      innerRadius={86}
                      outerRadius={132}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {stats.donut.map((d, i) => (
                        <Cell key={i} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `¥${Number(v).toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="an-donut-center">
                  <span>合計</span>
                  <strong>¥{stats.total.toLocaleString()}</strong>
                </div>
              </div>
              {/* 凡例：全カテゴリを金額つきで（大きい円の相棒） */}
              <div className="an-legend an-legend-lg">
                {stats.donut.map((d, i) => (
                  <div key={i} className="an-legend-row">
                    <span className="an-dot" style={{ background: d.color }} />
                    <span className="an-legend-name">{d.name}</span>
                    <span className="an-legend-amt">¥{d.value.toLocaleString()}</span>
                    <span className="an-legend-pct">{d.percent}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 右サイド：ふりかえり＋先月比 */}
        <aside className="an-side">
          <div className="an-update pcx-card">
            <div className="an-update-av">🌱</div>
            <div className="an-update-body">
              <h2>今月のふりかえり</h2>
              <p>「{message}」</p>
            </div>
          </div>
          <div className="an-tile is-pink">
            <span className="an-tile-label">先月の支出</span>
            <span className="an-tile-big">
              ¥{stats.prevTotal.toLocaleString()}
            </span>
            <span className="an-tile-sub">
              {stats.percent === null
                ? "先月のデータがありません"
                : `今月は先月より ¥${Math.abs(stats.diff).toLocaleString()} ${
                    stats.diff <= 0 ? "少ない" : "多い"
                  }（${(stats.percent > 0 ? "+" : "") + stats.percent}%）`}
            </span>
          </div>
        </aside>
      </div>

      {/* カテゴリ別の月推移（全カテゴリ積み上げ・各月の合計をラベル表示） */}
      <section className="pcx-card an-stack">
        <h2 className="pcx-card-title">カテゴリ別の月推移</h2>
        {stats.catTrendData.length === 0 ? (
          <p className="pcx-muted">データがまだありません</p>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.catTrendData} margin={{ top: 34 }}>
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#8c7f70" }}
                />
                <Tooltip formatter={(v) => `¥${Number(v).toLocaleString()}`} />
                {/* 金額が少ない順に下→多い順に上へ積む。合計ラベルは一番上＝
                    毎月必ず値がある最大カテゴリの棒に付け、どの月でも必ず表示させる */}
                {[...stats.trendCats].reverse().map((tc, i, arr) => (
                  <Bar
                    key={tc.key}
                    dataKey={tc.key}
                    name={tc.name}
                    stackId="a"
                    fill={tc.color}
                  >
                    {i === arr.length - 1 && (
                      <LabelList
                        dataKey="total"
                        position="top"
                        formatter={(v) => `¥${Number(v).toLocaleString()}`}
                        style={{ fontSize: 14, fontWeight: 800, fill: "#4a3e35" }}
                      />
                    )}
                  </Bar>
                ))}
              </BarChart>
            </ResponsiveContainer>
            <div className="an-legend-inline">
              {stats.trendCats.map((tc) => (
                <span key={tc.key} className="an-legend-chip">
                  <span className="an-dot" style={{ background: tc.color }} />
                  {tc.name}
                </span>
              ))}
            </div>
          </>
        )}
      </section>

      {/* 支出トップ5 ＋ 曜日別の支出 */}
      <div className="an-lower">
        <section className="pcx-card">
          <h2 className="pcx-card-title">支出トップ5</h2>
          {stats.top5.length === 0 ? (
            <p className="pcx-muted">今月の支出はまだありません</p>
          ) : (
            <ol className="an-top">
              {stats.top5.map((t, i) => (
                <li key={t.id} className="an-top-row">
                  <span className="an-top-rank">{i + 1}</span>
                  <span className="an-dot" style={{ background: t.color }} />
                  <span className="an-top-name">
                    {t.name}
                    {t.memo ? <em className="an-top-memo">{t.memo}</em> : null}
                  </span>
                  <span className="an-top-date">
                    {t.date.slice(5).replace("-", "/")}
                  </span>
                  <span className="an-top-amt">¥{t.amount.toLocaleString()}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="pcx-card">
          <h2 className="pcx-card-title">曜日別の支出</h2>
          <p className="an-note">※ 家賃などの固定費を除いた変動費のみ</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.weekday}>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#8c7f70" }}
              />
              <Tooltip formatter={(v) => `¥${Number(v).toLocaleString()}`} />
              <Bar dataKey="total" fill="#c58c8c" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>
      </div>

      {/* 予算の使用状況（全幅） */}
      <section className="pcx-card an-budget">
        <h2 className="pcx-card-title">予算の使用状況</h2>
        {budgets.length === 0 ? (
          <p className="pcx-muted">予算はまだ設定されていません</p>
        ) : (
          budgets.map((b) => {
            const c = catInfo(b.category);
            const pct = b.budget > 0 ? Math.min((b.spent / b.budget) * 100, 100) : 0;
            return (
              <div key={b.category} className="an-health">
                <div className="an-health-row">
                  <span>{c.name || "カテゴリ"}</span>
                  <span>
                    ¥{b.spent.toLocaleString()} / ¥{b.budget.toLocaleString()}
                  </span>
                </div>
                <div className="an-health-bar">
                  <div
                    className={"an-health-fill" + (b.over ? " is-over" : "")}
                    style={{ width: pct + "%" }}
                  />
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}

export default AnalyticsDesktop;
