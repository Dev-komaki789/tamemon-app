// 「お着替え」画面（Kakeibo Cozy デザイン）
// うさぎの見た目を着替える想定。★仮データ。将来 API 化。
// props: onNavigate
import { useState } from "react";
import BottomNav from "./BottomNav";
import "./cozy.css";
import "./ClosetScreen.css";

// 仮：着替えアイテム（owned=所持, locked=未所持）
const OUTFITS = [
  { id: 1, name: "デフォルト", emoji: "🐻‍❄️", category: "base", owned: true },
  { id: 2, name: "花かんむり", emoji: "🌸", category: "head", owned: true },
  { id: 3, name: "麦わら帽子", emoji: "👒", category: "head", owned: true },
  { id: 4, name: "リボン", emoji: "🎀", category: "head", owned: false },
  { id: 5, name: "マフラー", emoji: "🧣", category: "body", owned: true },
  { id: 6, name: "エプロン", emoji: "🍳", category: "body", owned: false },
  { id: 7, name: "メガネ", emoji: "👓", category: "face", owned: true },
  { id: 8, name: "王冠", emoji: "👑", category: "head", owned: false },
];

const TABS = [
  { key: "all", label: "すべて" },
  { key: "head", label: "あたま" },
  { key: "body", label: "からだ" },
  { key: "face", label: "かお" },
];

function ClosetScreen({ onNavigate }) {
  const [tab, setTab] = useState("all");
  const [equipped, setEquipped] = useState(2); // 装備中のアイテムid（仮）

  const items = OUTFITS.filter((o) => tab === "all" || o.category === tab);
  const current = OUTFITS.find((o) => o.id === equipped);

  const handlePick = (o) => {
    if (!o.owned) {
      alert(`「${o.name}」はまだ持っていません（ショップで入手予定）🐻‍❄️`);
      return;
    }
    setEquipped(o.id);
  };

  return (
    <div className="cozy">
      <div className="cozy-screen">
        <header className="cozy-header">
          <span className="cozy-header-icon"> </span>
          <h1 className="cozy-title">お着替え</h1>
          <span className="cozy-header-icon"> </span>
        </header>

        {/* プレビュー（うさぎ＋装備中アイテム）*/}
        <section className="cl-preview">
          <div className="cl-preview-char">
            🐻‍❄️
            <span className="cl-preview-item">{current ? current.emoji : ""}</span>
          </div>
          <div className="cl-preview-name">
            {current ? current.name : "デフォルト"}
          </div>
        </section>

        {/* タブ */}
        <section className="cl-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={"cl-tab" + (tab === t.key ? " is-active" : "")}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </section>

        {/* アイテムグリッド */}
        <section className="cl-grid">
          {items.map((o) => (
            <button
              key={o.id}
              className={
                "cl-card" +
                (equipped === o.id ? " is-equipped" : "") +
                (!o.owned ? " is-locked" : "")
              }
              onClick={() => handlePick(o)}
            >
              <span className="cl-card-emoji">{o.owned ? o.emoji : "🔒"}</span>
              <span className="cl-card-name">{o.name}</span>
              {equipped === o.id && <span className="cl-card-badge">装備中</span>}
            </button>
          ))}
        </section>

        <BottomNav current="closet" onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export default ClosetScreen;
