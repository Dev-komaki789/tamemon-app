// PC版「ショップ」。実データ：商品は /api/shop/items/、購入は /api/shop/purchase/。
// props: token, coins, onCoinsChange, onNavigate
import { useEffect, useState } from "react";
import { API } from "./config";
import ConfirmModal from "./ConfirmModal";
import "./pc.css";

const THUMB_COLORS = ["#ffe6c2", "#d9f0e0", "#ffdada", "#eaddf3", "#e3eef3"];
const TABS = [
  { key: "all", label: "すべて" },
  { key: "animal", label: "どうぶつ" },
  { key: "plant", label: "しょくぶつ" },
  { key: "robot", label: "ロボット" },
  { key: "other", label: "その他" },
];

function ShopDesktop({ token, coins = 0, onCoinsChange }) {
  const [tab, setTab] = useState("all");
  const [items, setItems] = useState([]);
  const [pending, setPending] = useState(null); // 購入確認中の商品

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

  const shown = items.filter((it) => tab === "all" || it.category === tab);

  // カードを押したら購入確認モーダルを開く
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
        if (onCoinsChange) onCoinsChange(data.coins);
        loadItems();
      })
      .catch((err) => alert(err.message))
      .finally(() => setPending(null)); // モーダルを閉じる
  };

  return (
    <div>
      <div className="pcx-head shd-head">
        <h1 className="pcx-title">ショップ</h1>
        <div className="shd-coins">
          🪙 <strong>{coins.toLocaleString()}</strong> <small>コイン</small>
        </div>
      </div>

      <div className="shd-mascot pcx-card">
        <span className="shd-mascot-av">🐻‍❄️</span>
        <p>「貯まったコインで、お部屋を素敵にしませんか？」</p>
      </div>

      <div className="shd-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={"shd-tab" + (tab === t.key ? " is-active" : "")}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="shd-grid">
        {shown.map((it, i) => (
          <button key={it.id} className="shd-card" onClick={() => askBuy(it)}>
            <div
              className="shd-thumb"
              style={{ background: THUMB_COLORS[i % THUMB_COLORS.length] }}
            >
              <span className="shd-thumb-emoji">{it.emoji}</span>
              {it.owned && <span className="shd-badge is-owned">購入済み</span>}
            </div>
            <div className="shd-name">{it.name}</div>
            <div className="shd-price">🪙 {it.price.toLocaleString()}</div>
          </button>
        ))}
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

export default ShopDesktop;
