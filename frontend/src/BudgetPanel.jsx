// 予算の設定と、使いすぎアラートを表示する部品
import { useState, useEffect } from "react";

// props: token(認証), categories(選択肢＆名前), transactions(変化で再取得)
function BudgetPanel({ token, categories, transactions }) {
  const month = new Date().toISOString().slice(0, 7); // 今月 "2026-07"
  const [status, setStatus] = useState([]); // 予算状況（判定API結果）

  // 予算設定フォーム用
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");

  // 予算状況を取得
  const loadStatus = () => {
    fetch(`http://127.0.0.1:8000/api/analytics/budget-status/?month=${month}`, {
      headers: { Authorization: "Token " + token },
    })
      .then((res) => res.json())
      .then((data) => setStatus(data.budgets));
  };

  // 支出が変わるたびに、予算消化状況も取り直す
  useEffect(() => {
    if (!token) return;
    loadStatus();
  }, [token, transactions]);

  // カテゴリidから名前を引く
  const categoryName = (id) => {
    const found = categories.find((c) => c.id === id);
    return found ? found.name : "不明";
  };

  // 予算を設定（POST）
  const handleSetBudget = (e) => {
    e.preventDefault();
    fetch("http://127.0.0.1:8000/api/budgets/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Token " + token,
      },
      body: JSON.stringify({
        category: Number(categoryId),
        month: month,
        amount: Number(amount),
      }),
    })
      .then((res) => {
        if (!res.ok)
          throw new Error("設定に失敗（この月・カテゴリは既に予算があるかも）");
        return res.json();
      })
      .then(() => {
        loadStatus(); // 状況を更新
        setAmount("");
      })
      .catch((err) => alert(err.message));
  };

  return (
    <div
      style={{
        margin: "1.5rem 0",
        padding: "1rem",
        border: "1px solid #ddd",
        borderRadius: "8px",
      }}
    >
      <h2>💴 予算（{month}）</h2>

      {/* 予算設定フォーム */}
      <form onSubmit={handleSetBudget} style={{ marginBottom: "1rem" }}>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">カテゴリを選択</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          placeholder="予算額"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <button type="submit">設定</button>
      </form>

      {/* 予算消化の一覧 */}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {status.map((b) => (
          <li key={b.category} style={{ margin: "0.8rem 0" }}>
            <div>
              {categoryName(b.category)}：{b.spent.toLocaleString()} /{" "}
              {b.budget.toLocaleString()} 円
              {/* 使いすぎなら赤い警告、そうでなければ残額 */}
              {b.over ? (
                <span style={{ color: "crimson", fontWeight: "bold" }}>
                  {" "}
                  ⚠️ 使いすぎ！
                </span>
              ) : (
                <span style={{ color: "gray" }}>
                  （残り {b.remaining.toLocaleString()} 円）
                </span>
              )}
            </div>
            {/* 消化率のバー（100%で頭打ち、超過は赤） */}
            <div
              style={{
                background: "#eee",
                borderRadius: "4px",
                height: "10px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: Math.min(b.percent, 100) + "%",
                  height: "100%",
                  background: b.over ? "crimson" : "seagreen",
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default BudgetPanel;
