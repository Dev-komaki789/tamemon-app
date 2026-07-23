// 「入力」画面（Kakeibo Cozy デザイン）
// モックアップ（mockup/スマホデザイン/入力スマホ）を再現。電卓UIで金額を打ち、
// カテゴリ・日付・メモを選んで支出を1件登録する。登録は実API（POST）。
// props:
//   categories … カテゴリ一覧（チップに表示）
//   onSubmit   … 支出を登録する関数。{category, amount, date, memo} を受け取り Promise を返す
//   onNavigate … 下部ナビで画面を切り替える関数
//   onDone     … 登録成功後に呼ぶ（履歴画面へ戻すなど）
import { useState } from "react";
import BottomNav from "./BottomNav";
import CategoryIcon from "./CategoryIcon";
import "./cozy.css";
import "./EntryScreen.css";

// "2026-07-20" → "2026年7月20日(日)" のラベル
const WEEK = ["日", "月", "火", "水", "木", "金", "土"];
const formatDate = (iso) => {
  const d = new Date(iso + "T00:00:00");
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日(${
    WEEK[d.getDay()]
  })`;
};

function EntryScreen({ categories, onSubmit, onNavigate, onDone }) {
  const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  const [amount, setAmount] = useState("0"); // 電卓で組み立てる金額（文字列）
  const [categoryId, setCategoryId] = useState(""); // 選んだカテゴリ
  const [date, setDate] = useState(today);
  const [memo, setMemo] = useState("");
  const [saving, setSaving] = useState(false); // 二重送信ぼうし
  const [toast, setToast] = useState(false); // 「記録しました！」表示
  const [kind, setKind] = useState("expense"); // 収入/支出の切替（既定は支出）

  // 選んだ種別のカテゴリだけ表示（kind が無い旧データは支出扱い）
  const shownCategories = categories.filter(
    (c) => (c.kind || "expense") === kind
  );

  // 種別を切り替えたら選択中カテゴリはリセット（別リストになるため）
  const switchKind = (k) => {
    setKind(k);
    setCategoryId("");
  };

  // 電卓のキーを押したときの処理
  const pressKey = (key) => {
    setAmount((prev) => {
      if (key === "del") {
        // 1文字消す。空になったら "0"
        const next = prev.slice(0, -1);
        return next === "" ? "0" : next;
      }
      // 先頭の "0" は置き換える（"0" のあと 5 を押したら "5"）
      if (prev === "0") return key === "00" ? "0" : key;
      // 桁が増えすぎないよう上限（9桁）
      if (prev.length >= 9) return prev;
      return prev + key;
    });
  };

  // 登録できる状態か（金額>0 かつ カテゴリ選択済み）
  const canSubmit = Number(amount) > 0 && categoryId !== "" && !saving;

  // 「庭に追加する」＝支出を登録
  const handleAdd = () => {
    if (!canSubmit) return;
    setSaving(true);
    onSubmit({
      category: Number(categoryId),
      amount: Number(amount),
      date,
      memo,
    })
      .then(() => {
        // 成功：トーストを一瞬見せてフォームをリセット
        setToast(true);
        setAmount("0");
        setMemo("");
        setCategoryId("");
        setTimeout(() => {
          setToast(false);
          if (onDone) onDone(); // 履歴画面へ戻すなど
        }, 900);
      })
      .catch(() => alert("登録に失敗しました"))
      .finally(() => setSaving(false));
  };

  const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "del"];

  return (
    <div className="cozy">
      <div className="cozy-screen">
        {/* ===== ヘッダー ===== */}
        <header className="cozy-header">
          <span className="es-avatar">🐻‍❄️</span>
          <h1 className="cozy-title">{kind === "income" ? "収入を記録" : "支出を記録"}</h1>
          <span className="cozy-header-icon">⚙️</span>
        </header>

        {/* 収入 / 支出 の切り替え */}
        <div className="es-kind">
          <button
            className={"es-kind-btn" + (kind === "expense" ? " is-active" : "")}
            onClick={() => switchKind("expense")}
          >
            支出
          </button>
          <button
            className={
              "es-kind-btn is-income" + (kind === "income" ? " is-active" : "")
            }
            onClick={() => switchKind("income")}
          >
            収入
          </button>
        </div>

        {/* 成功トースト */}
        {toast && <div className="es-toast">🌱 そっと記録しました</div>}

        {/* ===== 金額表示カード ===== */}
        <section className="es-amount-card">
          <div className="es-amount-label">金額を入力してください</div>
          <div className="es-amount-value">
            <span className="es-yen">¥</span>
            {Number(amount).toLocaleString()}
          </div>
        </section>

        {/* ===== カテゴリ選択（横スクロールのチップ）===== */}
        <section className="es-chips">
          {shownCategories.map((c) => {
            const active = String(c.id) === String(categoryId);
            return (
              <button
                key={c.id}
                className={"es-chip" + (active ? " is-active" : "")}
                onClick={() => setCategoryId(c.id)}
              >
                <span
                  className="es-chip-icon"
                  style={{ background: c.color || "#ffd8a8" }}
                >
                  <CategoryIcon name={c.name} />
                </span>
                <span className="es-chip-name">{c.name}</span>
              </button>
            );
          })}
        </section>

        {/* ===== 日付 ===== */}
        <label className="es-field">
          <span className="es-field-icon">📅</span>
          <span className="es-field-body">
            <span className="es-field-label">日付</span>
            <span className="es-field-value">{formatDate(date)}</span>
          </span>
          {/* 見た目はピル、実体は date input（ネイティブのカレンダーを使う） */}
          <input
            type="date"
            className="es-date-input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>

        {/* ===== メモ ===== */}
        <div className="es-field">
          <span className="es-field-icon">📝</span>
          <span className="es-field-body">
            <span className="es-field-label">メモ</span>
            <input
              type="text"
              className="es-memo-input"
              placeholder={kind === "income" ? "何の収入ですか？" : "何に使いましたか？"}
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
            />
          </span>
        </div>

        {/* ===== 電卓キーパッド ===== */}
        <section className="es-keypad">
          {KEYS.map((k) => (
            <button
              key={k}
              className={"es-key" + (k === "del" ? " es-key-del" : "")}
              onClick={() => pressKey(k)}
            >
              {k === "del" ? "⌫" : k}
            </button>
          ))}
        </section>

        {/* ===== 追加ボタン ===== */}
        <button
          className="es-submit"
          disabled={!canSubmit}
          onClick={handleAdd}
        >
          🌱 そっと記録する
        </button>

        {/* ===== 共通の下部ナビ ===== */}
        <BottomNav current="entry" onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export default EntryScreen;
