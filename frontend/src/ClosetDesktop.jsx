// PC版「クローゼット（お着替え）」（mockup/PCデザイン/_2 を再現）
// ★仮データ。中央＝部屋＋うさぎ、右＝クローゼットパネル。
// props: onNavigate
import { useState } from "react";
import "./pc.css";

const OUTFITS = [
  { id: 1, name: "お庭の麦わら帽子", emoji: "👒", category: "head", owned: true },
  { id: 2, name: "農作業サロペット", emoji: "🧵", category: "body", owned: true },
  { id: 3, name: "きのこキャップ", emoji: "🍄", category: "head", owned: false },
  { id: 4, name: "水たまりブーツ", emoji: "🥾", category: "body", owned: true },
  { id: 5, name: "葉っぱのスカーフ", emoji: "🍃", category: "body", owned: true },
  { id: 6, name: "冒険者のバッグ", emoji: "🎒", category: "body", owned: false },
];
const TABS = [
  { key: "all", label: "すべて" },
  { key: "head", label: "ぼうし" },
  { key: "body", label: "お洋服" },
];

function ClosetDesktop() {
  const [tab, setTab] = useState("all");
  const [equipped, setEquipped] = useState([1, 2]); // 装備中のidリスト（仮）

  const items = OUTFITS.filter((o) => tab === "all" || o.category === tab);
  const toggle = (o) => {
    if (!o.owned) {
      alert(`「${o.name}」はまだ持っていません（ショップで入手予定）🐻‍❄️`);
      return;
    }
    setEquipped((cur) =>
      cur.includes(o.id) ? cur.filter((x) => x !== o.id) : [...cur, o.id]
    );
  };
  const equippedNames = OUTFITS.filter((o) => equipped.includes(o.id))
    .map((o) => o.name)
    .join(" ＆ ");

  return (
    <div className="kd-grid">
      {/* 中央：部屋＋うさぎ */}
      <div className="kd-stage">
        <div className="kd-speech">
          とっても似合ってるね！「自然愛好家」のあなたにぴったりのコーディネートだよ。さあ、もっと楽しく貯金を続けていこう！
        </div>
        <div className="kd-room">
          <video
            src="/room/relax.mp4"
            poster="/room/room.png"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        </div>
        <div className="kd-current pcx-card">
          <span className="kd-current-icon">🎽</span>
          <div>
            <div className="kd-current-label">現在のコーディネート</div>
            <div className="kd-current-names">{equippedNames || "なし"}</div>
          </div>
        </div>
      </div>

      {/* 右：クローゼット */}
      <aside className="kd-panel">
        <h1 className="pcx-title">クローゼット</h1>
        <div className="kd-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={"kd-tab" + (tab === t.key ? " is-active" : "")}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="kd-items">
          {items.map((o) => {
            const isEq = equipped.includes(o.id);
            return (
              <button
                key={o.id}
                className={
                  "kd-item" + (isEq ? " is-equipped" : "") + (!o.owned ? " is-locked" : "")
                }
                onClick={() => toggle(o)}
              >
                <span className="kd-item-emoji">{o.owned ? o.emoji : "🔒"}</span>
                <span className="kd-item-name">{o.name}</span>
                {isEq && <span className="kd-item-badge">装備</span>}
              </button>
            );
          })}
        </div>

        <div className="kd-actions">
          <button className="kd-reset" onClick={() => setEquipped([])}>
            リセット
          </button>
          <button
            className="kd-save"
            onClick={() => alert("保存は準備中です（所持品連携はこれから）🐻‍❄️")}
          >
            💾 変更を保存
          </button>
        </div>
      </aside>
    </div>
  );
}

export default ClosetDesktop;
