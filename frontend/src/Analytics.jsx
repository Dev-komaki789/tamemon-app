// 分析結果（前月比・来月予測・月別履歴）を表示する部品
import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// props: token(認証用) と transactions(変化したら再取得するため)
function Analytics({ token, transactions }) {
  const [summary, setSummary] = useState(null); // サマリーAPIの結果
  const [forecast, setForecast] = useState(null); // 予測APIの結果

  useEffect(() => {
    if (!token) return;
    const headers = { Authorization: "Token " + token };
    // 2つの分析APIを叩く
    fetch("http://127.0.0.1:8000/api/analytics/summary/", { headers })
      .then((res) => res.json())
      .then(setSummary);
    fetch("http://127.0.0.1:8000/api/analytics/forecast/", { headers })
      .then((res) => res.json())
      .then(setForecast);
  }, [token, transactions]); // 支出が変わるたびに分析も取り直す

  // まだ読み込めていない時
  if (!summary || !forecast) return <p>分析を読み込み中...</p>;

  return (
    <div
      style={{
        margin: "1.5rem 0",
        padding: "1rem",
        border: "1px solid #ddd",
        borderRadius: "8px",
      }}
    >
      <h2>📊 分析</h2>

      {/* 今月の合計 */}
      <p>
        {summary.month} の支出：
        <strong>{summary.total.toLocaleString()} 円</strong>
      </p>

      {/* 前月比（増えたら赤、減ったら緑。前月0なら非表示） */}
      {summary.percent !== null && (
        <p style={{ color: summary.diff > 0 ? "crimson" : "seagreen" }}>
          前月比：{summary.diff > 0 ? "+" : ""}
          {summary.diff.toLocaleString()} 円 （{summary.percent > 0 ? "+" : ""}
          {summary.percent}%）
        </p>
      )}

      {/* 来月の予測 */}
      <p>
        来月の予測：<strong>{forecast.forecast.toLocaleString()} 円</strong>
      </p>

      {/* 月別の推移（棒グラフ） */}
      <div style={{ width: "100%", height: 250 }}>
        <ResponsiveContainer>
          <BarChart data={forecast.history}>
            <XAxis dataKey="month" /> {/* 横軸＝月 */}
            <YAxis /> {/* 縦軸＝金額 */}
            <Tooltip />
            <Bar dataKey="total" fill="#8884d8" /> {/* 棒＝月ごとの合計 */}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default Analytics;
