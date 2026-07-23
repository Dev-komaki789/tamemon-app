// PC版「支出入力」（mockup/PCデザイン/入力PC を再現）
// 左＝部屋＋うさぎの一言、右＝入力フォーム。登録は実API（onSubmit）。
// props: categories, onSubmit, onNavigate, onDone
import { useState } from "react";
import CategoryIcon from "./CategoryIcon";
import "./pc.css";

function InputDesktop({ categories, onSubmit, onDone }) {
  const today = new Date().toISOString().slice(0, 10);
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(today);
  const [memo, setMemo] = useState("");
  const [saving, setSaving] = useState(false);
  const [kind, setKind] = useState("expense"); // 収入/支出の切替（既定は支出）

  // 選んだ種別のカテゴリだけ表示（kind が無い旧データは支出扱い）
  const shownCategories = categories.filter(
    (c) => (c.kind || "expense") === kind
  );
  const switchKind = (k) => {
    setKind(k);
    setCategoryId("");
  };

  const canSubmit = Number(amount) > 0 && categoryId !== "" && !saving;

  const reset = () => {
    setAmount("");
    setMemo("");
    setCategoryId("");
    setDate(today);
  };

  const handleSave = () => {
    if (!canSubmit) return;
    setSaving(true);
    onSubmit({
      category: Number(categoryId),
      amount: Number(amount),
      date,
      memo,
    })
      .then(() => {
        reset();
        if (onDone) onDone(); // ダッシュボードへ戻すなど
      })
      .catch(() => alert("登録に失敗しました"))
      .finally(() => setSaving(false));
  };

  return (
    <div className="id-wrap">
      <div className="pcx-head">
        <h1 className="pcx-title">
          {kind === "income" ? "収入入力" : "支出入力"}{" "}
          <span className="pcx-sub">PC版</span>
        </h1>
      </div>

      <div className="id-grid">
        {/* 左：部屋＋ひとこと（待機ループ動画。無い間は poster の静止画）*/}
        <div className="id-room">
          <video
            src="/room/relax.mp4"
            poster="/room/room.png"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
          <div className="id-speech">
            今日は何にお金を使ったのかな？ いっしょに記録しよう！🥕
          </div>
        </div>

        {/* 右：フォーム */}
        <div className="id-form pcx-card">
          {/* 収入 / 支出 の切り替え */}
          <div className="id-kind">
            <button
              className={"id-kind-btn" + (kind === "expense" ? " is-active" : "")}
              onClick={() => switchKind("expense")}
            >
              支出
            </button>
            <button
              className={
                "id-kind-btn is-income" + (kind === "income" ? " is-active" : "")
              }
              onClick={() => switchKind("income")}
            >
              収入
            </button>
          </div>

          <label className="id-label">金額</label>
          <div className="id-amount">
            <span>¥</span>
            <input
              type="number"
              inputMode="numeric"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <label className="id-label">カテゴリー</label>
          <div className="id-cats">
            {shownCategories.map((c) => {
              const active = String(c.id) === String(categoryId);
              return (
                <button
                  key={c.id}
                  className={"id-cat" + (active ? " is-active" : "")}
                  onClick={() => setCategoryId(c.id)}
                >
                  <span
                    className="id-cat-icon"
                    style={{ background: c.color || "#ffd8a8" }}
                  >
                    <CategoryIcon name={c.name} />
                  </span>
                  {c.name}
                </button>
              );
            })}
          </div>

          <div className="id-row2">
            <div>
              <label className="id-label">日付</label>
              <input
                type="date"
                className="id-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            {kind === "expense" && (
              <div>
                <label className="id-label">支払い方法</label>
                <select className="id-input" defaultValue="cash">
                  <option value="cash">現金</option>
                  <option value="card">カード</option>
                  <option value="emoney">電子マネー</option>
                </select>
              </div>
            )}
          </div>

          <label className="id-label">メモ / タグ</label>
          <textarea
            className="id-textarea"
            placeholder={
              kind === "income"
                ? "詳細を入力（例：7月分の給料）"
                : "詳細を入力（例：スーパーで夕食の買い物）"
            }
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
          />

          <div className="id-actions">
            <button className="id-cancel" onClick={reset}>
              キャンセル
            </button>
            <button
              className="id-save"
              disabled={!canSubmit}
              onClick={handleSave}
            >
              🌱 そっと記録する
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InputDesktop;
