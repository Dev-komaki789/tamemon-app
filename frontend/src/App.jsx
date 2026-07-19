import { useState, useEffect } from "react";
import CategoryPieChart from "./CategoryPieChart"; // ← 追加：作ったグラフ部品
import AnimatedTotal from "./AnimatedTotal";
import Analytics from "./Analytics";
import BudgetPanel from "./BudgetPanel"; // ← 追加

import "./App.css";

function App() {
  // ===== 認証（トークン）の状態 =====
  // トークンは localStorage（ブラウザの保存領域）に入れ、リロードしても消えないようにする
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // ===== 家計簿データの状態 =====
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);

  // ===== 入力フォームの状態 =====
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [memo, setMemo] = useState("");
  const [editingId, setEditingId] = useState(null);

  // 全リクエストに添える「入館証」ヘッダー（トークン認証）
  const authHeaders = () => ({ Authorization: "Token " + token });

  // 支出一覧を取得（トークン付き）
  const loadTransactions = () => {
    fetch("http://127.0.0.1:8000/api/transactions/", { headers: authHeaders() })
      .then((res) => res.json())
      .then((data) => setTransactions(data));
  };

  // カテゴリ一覧を取得（トークン付き）
  const loadCategories = () => {
    fetch("http://127.0.0.1:8000/api/categories/", { headers: authHeaders() })
      .then((res) => res.json())
      .then((data) => setCategories(data));
  };

  // トークンがある時（＝ログイン済み）だけデータを読み込む
  useEffect(() => {
    if (!token) return;
    loadTransactions();
    loadCategories();
  }, [token]);

  // ===== ログイン処理 =====
  const handleLogin = (e) => {
    e.preventDefault();
    fetch("http://127.0.0.1:8000/api/auth/login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: loginUsername,
        password: loginPassword,
      }),
    })
      .then((res) => {
        if (!res.ok)
          throw new Error("ログイン失敗（ユーザー名かパスワードが違います）");
        return res.json();
      })
      .then((data) => {
        setToken(data.token); // 状態に保存 → 画面がアプリ本体に切り替わる
        localStorage.setItem("token", data.token); // ブラウザに保存 → リロードしてもログイン維持
        setLoginPassword("");
      })
      .catch((err) => alert(err.message));
  };

  // ===== ログアウト処理 =====
  const handleLogout = () => {
    setToken(""); // 状態を空に → ログイン画面へ戻る
    localStorage.removeItem("token"); // 保存も消す
    setTransactions([]);
    setCategories([]);
  };

  const categoryName = (id) => {
    const found = categories.find((c) => c.id === id);
    return found ? found.name : "不明";
  };

  const resetForm = () => {
    setEditingId(null);
    setCategoryId("");
    setAmount("");
    setDate("");
    setMemo("");
  };

  // 追加 or 更新（トークン付き）
  const handleSubmit = (e) => {
    e.preventDefault();
    const url = editingId
      ? `http://127.0.0.1:8000/api/transactions/${editingId}/`
      : "http://127.0.0.1:8000/api/transactions/";
    const method = editingId ? "PATCH" : "POST";

    fetch(url, {
      method: method,
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(), // JSONの宣言に加えて、トークンも一緒に送る
      },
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

  const handleEdit = (t) => {
    setEditingId(t.id);
    setCategoryId(t.category);
    setAmount(t.amount);
    setDate(t.date);
    setMemo(t.memo);
  };

  // 削除（トークン付き）
  const handleDelete = (id) => {
    fetch(`http://127.0.0.1:8000/api/transactions/${id}/`, {
      method: "DELETE",
      headers: authHeaders(),
    }).then(() => loadTransactions());
  };

  // ===== 未ログインなら「ログイン画面」を表示してここで終了 =====
  if (!token) {
    return (
      <div style={{ padding: "2rem" }}>
        <h1>ログイン</h1>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="ユーザー名"
            value={loginUsername}
            onChange={(e) => setLoginUsername(e.target.value)}
          />
          <input
            type="password"
            placeholder="パスワード"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
          />
          <button type="submit">ログイン</button>
        </form>
      </div>
    );
  }

  // ===== ログイン済みなら「家計簿本体」を表示 =====
  return (
    <div style={{ padding: "2rem" }}>
      <button onClick={handleLogout} style={{ float: "right" }}>
        ログアウト
      </button>
      <h1>貯めモン 支出履歴</h1>

      {/* 全支出の合計を計算して、カウントアップ表示に渡す */}
      <AnimatedTotal
        total={transactions.reduce((sum, t) => sum + t.amount, 0)}
      />

      {/* カテゴリ別の円グラフ（transactions と categories を渡す） */}
      <CategoryPieChart transactions={transactions} categories={categories} />

      {/* 分析（前月比・予測・月別推移）。token と transactions を渡す */}
      <Analytics token={token} transactions={transactions} />

      {/* 予算設定＋使いすぎアラート */}
      <BudgetPanel
        token={token}
        categories={categories}
        transactions={transactions}
      />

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
