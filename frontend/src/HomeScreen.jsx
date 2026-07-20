// 「ホーム」画面＝部屋（Kakeibo Cozy デザイン）
//
// ★方式：SEEDANCEで作ったループ動画を流す。3つのシチュエーションを
//   切り替えボタンで選べる。動画ファイルがまだ無い間は poster の静止画
//   （room.png）が表示されるので、いつでも安全に動く。
//
//   動画ファイルは frontend/public/room/ に置く：
//     relax.mp4 / snack.mp4 / sleep.mp4
//
// props:
//   coins      … 所持コイン
//   mood       … 気分/なつき度 %（仮）
//   onNavigate … 画面切り替え
import { useState } from "react";
import BottomNav from "./BottomNav";
import "./cozy.css";
import "./HomeScreen.css";

// 切り替えられるシチュエーション（動画）。src は public/room/ 配下
const SITUATIONS = [
  { key: "relax", emoji: "🛋️", label: "くつろぐ", src: "/room/relax.mp4" },
  { key: "walk", emoji: "🐾", label: "おさんぽ", src: "/room/walk.mp4" },
  { key: "sleep", emoji: "😴", label: "おやすみ", src: "/room/sleep.mp4" },
];

function HomeScreen({ coins = 0, mood = 85, onNavigate }) {
  const go = (key) => onNavigate && onNavigate(key);
  const [current, setCurrent] = useState(SITUATIONS[0]); // 今流している動画
  const [vloading, setVloading] = useState(true); // 動画の読み込み中フラグ

  // 右側の縦アクションボタン
  const actions = [
    { key: "character", emoji: "🧸", label: "ずかん" },
    { key: "shop", emoji: "🛍️", label: "ショップ" },
    { key: "settings", emoji: "⚙️", label: "設定" },
  ];

  return (
    <div className="cozy">
      <div className="hs-stage">
        {/* ===== 部屋＝ループ動画。読み込み中はローディング表示で覆う ===== */}
        <video
          key={current.key} /* シチュエーションを変えたら動画を貼り替え・再生し直す */
          className="hs-room"
          src={current.src}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadStart={() => setVloading(true)}
          onPlaying={() => setVloading(false)}
          onCanPlay={() => setVloading(false)}
          onError={() => setVloading(false)}
        />
        {vloading && (
          <div className="hs-room-loading">
            <span className="mv-spinner" />
            <span>読み込み中…</span>
          </div>
        )}

        {/* ===== 上部：コイン残高（本物）===== */}
        <div className="hs-top">
          <div className="hs-pill">
            <span className="hs-pill-icon">🪙</span>
            <strong>{coins.toLocaleString()}</strong>
            <small>コイン</small>
          </div>
        </div>

        {/* コインの下：うさぎのあいさつ */}
        <div className="hs-greeting">
          「今日もおつかれさま！ 記録、いっしょにがんばろ🥕」
        </div>

        {/* ===== 右：縦アクションボタン ===== */}
        <div className="hs-actions">
          {actions.map((a) => (
            <button key={a.key} className="hs-action" onClick={() => go(a.key)}>
              <span className="hs-action-icon">{a.emoji}</span>
              <span className="hs-action-label">{a.label}</span>
            </button>
          ))}
        </div>

        {/* ===== 下部：アニメ切り替え＋一言＋家計簿へ ===== */}
        <div className="hs-bottomcta">
          {/* アニメーション切り替えボタン（3シチュエーション） */}
          <div className="hs-anim-switch">
            {SITUATIONS.map((s) => (
              <button
                key={s.key}
                className={
                  "hs-anim-btn" + (current.key === s.key ? " is-active" : "")
                }
                onClick={() => setCurrent(s)}
              >
                <span>{s.emoji}</span>
                {s.label}
              </button>
            ))}
          </div>

          <button className="hs-ledger" onClick={() => go("history")}>
            📜 家計簿を見る
          </button>
        </div>
      </div>

      {/* ===== 共通の下部ナビ ===== */}
      <BottomNav current="home" onNavigate={onNavigate} />
    </div>
  );
}

export default HomeScreen;
