// 「ショップ」画面（Kakeibo Cozy デザイン）
// 実データ：商品は /api/shop/items/、購入は /api/shop/purchase/。
// props:
//   token        … 認証トークン
//   coins        … 所持コイン（App が持つ本物の残高）
//   onCoinsChange … 購入後に残高を更新するための関数（新しいコイン数を渡す）
//   onNavigate   … 下部ナビ用
import { useEffect, useState } from "react";
import { API } from "./config";
import BottomNav from "./BottomNav";
import ConfirmModal from "./ConfirmModal";
import "./cozy.css";
import "./ShopScreen.css";

// サムネの背景に使うパステル色（順番に使う）
const THUMB_COLORS = ["#ffe6c2", "#d9f0e0", "#ffdada", "#eaddf3", "#e3eef3"];

// フィルタのタブ
const TABS = [
  { key: "all", label: "すべて" },
  { key: "animal", label: "どうぶつ" },
  { key: "plant", label: "しょくぶつ" },
  { key: "robot", label: "ロボット" },
  { key: "other", label: "その他" },
];

function ShopScreen({ token, coins = 0, onCoinsChange, onNavigate }) {
  const [tab, setTab] = useState("all");
  const [items, setItems] = useState([]); // APIから取得した商品一覧
  const [pending, setPending] = useState(null); // 購入確認中の商品（モーダル表示用）

  // 商品一覧を取得（購入済みフラグ付き）
  const loadItems = () => {
    fetch(`${API}/api/shop/items/`, {
      headers: { Authorization: "Token " + token },
    })
      .then((res) => res.json())
      .then((data) => setItems(data))
      .catch(() => {});
  };

  useEffect(() => {
    if (token) loadItems();
  }, [token]);

  // フィルタ適用
  const shown = items.filter((it) => tab === "all" || it.category === tab);

  // カードを押したら購入確認モーダルを開く（購入済みは無視）
  const askBuy = (it) => {
    if (it.owned) return;
    setPending(it);
  };

  // 実際の購入処理（モーダルで「購入する」を押したとき）
  const doPurchase = (it) => {
    fetch(`${API}/api/shop/purchase/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Token " + token,
      },
      body: JSON.stringify({ item: it.id }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "購入できませんでした");
        return data;
      })
      .then((data) => {
        if (onCoinsChange) onCoinsChange(data.coins); // 残高を更新
        loadItems(); // 購入済み表示に更新
      })
      .catch((err) => alert(err.message)) // コイン不足などはここで通知
      .finally(() => setPending(null)); // モーダルを閉じる
  };

  return (
    <div className="cozy">
      <div className="cozy-screen">
        {/* ===== ヘッダー：コイン残高 ===== */}
        <header className="cozy-header">
          <div className="shop-coins">
            <span>🪙</span>
            <strong>{coins.toLocaleString()}</strong>
            <small>コイン</small>
          </div>
          <span className="cozy-header-icon">？</span>
        </header>

        {/* ===== マスコットのひとこと ===== */}
        <section className="shop-mascot">
          <div className="shop-mascot-avatar">🐻‍❄️</div>
          <div className="shop-mascot-bubble">
            「おつかれさま！ 貯まったコインで、お部屋を素敵にしませんか？」
          </div>
        </section>

        {/* ===== フィルタタブ ===== */}
        <section className="shop-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={"shop-tab" + (tab === t.key ? " is-active" : "")}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </section>

        {/* ===== 商品グリッド ===== */}
        <section className="shop-grid">
          {shown.map((it, i) => (
            <button
              key={it.id}
              className="shop-card"
              onClick={() => askBuy(it)}
            >
              {/* サムネ（絵文字＋パステル背景）*/}
              <div
                className="shop-thumb"
                style={{ background: THUMB_COLORS[i % THUMB_COLORS.length] }}
              >
                <span className="shop-thumb-emoji">{it.emoji}</span>
                {/* 購入済みバッジ */}
                {it.owned && (
                  <span className="shop-badge is-owned">購入済み</span>
                )}
              </div>

              <div className="shop-name">{it.name}</div>

              <div className="shop-price">
                <span>🪙</span>
                {it.price.toLocaleString()}
              </div>
            </button>
          ))}
        </section>

        {/* ===== 共通の下部ナビ ===== */}
        <BottomNav current="shop" onNavigate={onNavigate} />
      </div>

      {/* 購入確認モーダル */}
      <ConfirmModal
        item={pending}
        coins={coins}
        onConfirm={() => doPurchase(pending)}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}

export default ShopScreen;
