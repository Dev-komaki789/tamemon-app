// カテゴリ別の支出を円グラフで表示する部品
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// props で親（App）から transactions と categories を受け取る
function CategoryPieChart({ transactions, categories }) {
  // カテゴリごとに支出額を合計して、グラフ用のデータに変換する
  const data = categories
    .map((c) => {
      // このカテゴリに属する支出だけ集めて、金額を合計
      const total = transactions
        .filter((t) => t.category === c.id) // このカテゴリの支出だけ
        .reduce((sum, t) => sum + t.amount, 0); // 金額を足し合わせる
      return { name: c.name, value: total, color: c.color };
    })
    .filter((d) => d.value > 0); // 支出0のカテゴリはグラフに出さない

  // 支出がまだ無いときの表示
  if (data.length === 0) {
    return <p>まだ支出データがありません</p>;
  }

  return (
    <div style={{ width: "100%", height: 300 }}>
      {/* ResponsiveContainer: 親の幅に合わせてグラフを伸縮させる */}
      <ResponsiveContainer>
        <PieChart>
          {/* data を渡すだけで円グラフになる。dataKey=値, nameKey=名前 */}
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            outerRadius={100}
            label
          >
            {/* 各スライスに、カテゴリの色を割り当てる */}
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip /> {/* マウスを乗せると金額が出る */}
          <Legend /> {/* 下にカテゴリ名の凡例を出す */}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default CategoryPieChart;
