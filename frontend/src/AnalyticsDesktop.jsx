// PC版「分析（お庭の分析）」（mockup/PCデザイン/_4 を再現）
// 実データ：手元の transactions から集計。予算の健康度だけ budget-status API。
// props: token, transactions, categories, onNavigate
import { useEffect, useMemo, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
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
    fetch(`http://127.0.0.1:8000/api/analytics/budget-status/?month=${month}`, {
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
    const byMonth = {};
    const thisByCat = {};
    let prevTotal = 0;
    for (const t of transactions) {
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
    const history = Object.keys(byMonth)
      .sort()
      .slice(-7)
      .map((mm) => ({ month: mm.slice(5) + "月", total: byMonth[mm] }));
    return { total, percent, donut, history };
  }, [transactions, categories, ym]);

  const message =
    stats.percent === null
      ? "今月のあなたの家計のお庭の育ち具合を見てみましょう。"
      : stats.percent <= 0
      ? `今週はとても綺麗に咲いています！ 先月より ${Math.abs(stats.percent)}% 節約できて、お庭に十分な日光が届いています。`
      : `先月より ${stats.percent}% 増えています。少し剪定して、お庭を整えていきましょう。`;

  return (
    <div>
      <div className="pcx-head">
        <h1 className="pcx-title">お庭の分析</h1>
        <p className="pcx-lead">月ごとの家計のお庭の成長具合を見てみましょう。</p>
      </div>

      {/* 月切り替え */}
      <MonthNav
        ym={ym}
        onPrev={() => setYm(shiftYm(ym, -1))}
        onNext={() => setYm(shiftYm(ym, 1))}
      />

      {/* 成長アップデート */}
      <section className="ad-update pcx-card">
        <div className="ad-update-av">🌱</div>
        <div className="ad-update-body">
          <h2>成長アップデート！</h2>
          <p>「{message}」</p>
          <div className="ad-pills">
            <span className="ad-pill is-green">+120 お庭XP</span>
            <span className="ad-pill is-pink">節約マスターバッジ</span>
          </div>
        </div>
      </section>

      {/* 支出の推移 */}
      <section className="pcx-card ad-trend">
        <div className="pcx-card-head">
          <h2>支出の推移</h2>
        </div>
        {stats.history.length === 0 ? (
          <p className="pcx-muted">データがまだありません</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.history}>
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#8c7f70" }}
              />
              <Tooltip formatter={(v) => `¥${Number(v).toLocaleString()}`} />
              <Bar dataKey="total" fill="#8a6a3e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>

      {/* 下段3カード */}
      <div className="ad-bottom">
        {/* カテゴリ別内訳 */}
        <section className="pcx-card">
          <h2 className="pcx-card-title">カテゴリ別内訳</h2>
          {stats.donut.length === 0 ? (
            <p className="pcx-muted">今月の支出はまだありません</p>
          ) : (
            <>
              <div className="ad-donut">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={stats.donut}
                      dataKey="value"
                      innerRadius={52}
                      outerRadius={78}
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
                <div className="ad-donut-center">
                  <span>合計</span>
                  <strong>¥{stats.total.toLocaleString()}</strong>
                </div>
              </div>
              <div className="ad-legend">
                {stats.donut.slice(0, 4).map((d, i) => (
                  <div key={i} className="ad-legend-row">
                    <span className="ad-dot" style={{ background: d.color }} />
                    <span className="ad-legend-name">{d.name}</span>
                    <span className="ad-legend-pct">{d.percent}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* 予算の健康度 */}
        <section className="pcx-card">
          <h2 className="pcx-card-title">予算の健康度</h2>
          {budgets.length === 0 ? (
            <p className="pcx-muted">予算はまだ設定されていません</p>
          ) : (
            budgets.map((b) => {
              const c = catInfo(b.category);
              const pct = b.budget > 0 ? Math.min((b.spent / b.budget) * 100, 100) : 0;
              return (
                <div key={b.category} className="ad-health">
                  <div className="ad-health-row">
                    <span>{c.name || "カテゴリ"}</span>
                    <span>
                      ¥{b.spent.toLocaleString()} / ¥{b.budget.toLocaleString()}
                    </span>
                  </div>
                  <div className="ad-health-bar">
                    <div
                      className={"ad-health-fill" + (b.over ? " is-over" : "")}
                      style={{ width: pct + "%" }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </section>

        {/* セーフティネット＋タイル */}
        <section className="ad-tiles">
          <div className="ad-safety">
            <span className="ad-safety-label">セーフティネット</span>
            <strong className="ad-safety-value">¥1,200,000</strong>
            <span className="ad-safety-sub">6ヶ月分の蓄え</span>
          </div>
          <div className="ad-tilerow">
            <div className="ad-tile is-pink">
              <span className="ad-tile-big">
                {stats.percent === null
                  ? "—"
                  : (stats.percent > 0 ? "+" : "") + stats.percent + "%"}
              </span>
              <span className="ad-tile-label">先月比</span>
            </div>
            <div className="ad-tile is-orange">
              <span className="ad-tile-big">🌸</span>
              <span className="ad-tile-label">レベル12</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AnalyticsDesktop;
