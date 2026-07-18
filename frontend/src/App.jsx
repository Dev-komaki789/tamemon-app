import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);

  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [memo, setMemo] = useState("");
  const [editingId, setEditingId] = useState(null); // ★ 編集中の支出id（null=新規追加モード）

  const loadTransactions = () => {
    fetch("http://127.0.0.1:8000/api/transactions/")
      .then((res) => res.json())
      .then((data) => setTransactions(data));
  };

  useEffect(() => {
    loadTransactions();
    fetch("http://127.0.0.1:8000/api/categories/")
      .then((res) => res.json())
      .then((data) => setCategories(data));
  }, []);

  const categoryName = (id) => {
    const found = categories.find((c) => c.id === id);
    return found ? found.name : "不明";
  };

  // フォームを空に戻す
  const resetForm = () => {
    setEditingId(null);
    setCategoryId("");
    setAmount("");
    setDate("");
    setMemo("");
  };

  // 追加 or 更新（editingId で切り替え）
  const handleSubmit = (e) => {
    e.preventDefault();
    const url = editingId
      ? `http://127.0.0.1:8000/api/transactions/${editingId}/`
      : "http://127.0.0.1:8000/api/transactions/";
    const method = editingId ? "PATCH" : "POST";

    fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: Number(categoryId),
        amount: Number(amount),
        date: date,
        memo: memo,
      }),
    })
      .then((res) => res.json())
      .then(() => {
        loadTransactions();
        resetForm();
      });
  };

  // 編集ボタン：その支出の内容をフォームに流し込む
  const handleEdit = (t) => {
    setEditingId(t.id);
    setCategoryId(t.category);
    setAmount(t.amount);
    setDate(t.date);
    setMemo(t.memo);
  };

  const handleDelete = (id) => {
    fetch(`http://127.0.0.1:8000/api/transactions/${id}/`, {
      method: "DELETE",
    }).then(() => loadTransactions());
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h1>貯めモン 支出履歴</h1>

      <form onSubmit={handleSubmit} style={{ marginBottom: "1.5rem" }}>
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
          placeholder="金額"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <input
          type="text"
          placeholder="メモ"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
        />
        <button type="submit">{editingId ? "更新" : "追加"}</button>
        {editingId && (
          <button type="button" onClick={resetForm}>
            キャンセル
          </button>
        )}
      </form>

      <ul>
        {transactions.map((t) => (
          <li key={t.id}>
            {t.date}｜{categoryName(t.category)}｜{t.amount}円
            {t.memo && `（${t.memo}）`}
            <button onClick={() => handleEdit(t)}>編集</button>
            <button onClick={() => handleDelete(t.id)}>削除</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
