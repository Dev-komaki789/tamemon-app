// 「ミッション」画面（Kakeibo Cozy デザイン）
// モックアップ（mockup/スマホデザイン/_4）を再現。レベル・XP・報酬。
// ★まだバックエンド無し → レベルやミッションは仮データ。将来 API 化する。
import { useState } from "react";
import BottomNav from "./BottomNav";
import "./cozy.css";
import "./MissionsScreen.css";

// 仮：プレイヤーのレベル
const LEVEL = { level: 12, title: "育ての親", xp: 125, next: 300 };

// 仮：ミッション（タブごと）
const MISSIONS = {
  daily: [
    { id: 1, icon: "💳", title: "今日の支出を入力しよう", rewards: ["+20 Coins", "+10 XP"], progress: 1, goal: 1 },
    { id: 2, icon: "📅", title: "3日連続でログイン", rewards: ["+50 Coins"], progress: 2, goal: 3 },
    { id: 3, icon: "🌱", title: "予算内で1週間過ごす", rewards: ["+100 Coins", "+50 XP"], progress: 4, goal: 7, unit: "日" },
  ],
  weekly: [
    { id: 4, icon: "📝", title: "今週7件記録する", rewards: ["+80 Coins"], progress: 5, goal: 7 },
    { id: 5, icon: "☕", title: "カフェ代を先週より減らす", rewards: ["+120 Coins", "+40 XP"], progress: 0, goal: 1 },
  ],
  achievement: [
    { id: 6, icon: "🏆", title: "はじめての記録", rewards: ["+30 Coins"], progress: 1, goal: 1 },
    { id: 7, icon: "🔥", title: "30日連続ログイン", rewards: ["+300 Coins", "+150 XP"], progress: 12, goal: 30, unit: "日" },
  ],
};

const TABS = [
  { key: "daily", label: "デイリー" },
  { key: "weekly", label: "ウィークリー" },
  { key: "achievement", label: "アチーブメント" },
];

function MissionsScreen({ onNavigate }) {
  const [tab, setTab] = useState("daily");
  const list = MISSIONS[tab];
  const xpPercent = Math.min((LEVEL.xp / LEVEL.next) * 100, 100);

  return (
    <div className="cozy">
      <div className="cozy-screen">
        {/* ===== ヘッダー ===== */}
        <header className="cozy-header">
          <span className="ms-avatar">🐻‍❄️</span>
          <h1 className="cozy-title">ミッション</h1>
          <span className="cozy-header-icon">🔔</span>
        </header>

        {/* ===== レベルカード ===== */}
        <section className="ms-level">
          <div className="ms-level-label">現在のレベル</div>
          <div className="ms-level-row">
            <span className="ms-level-num">Lv. {LEVEL.level}</span>
            <span className="ms-level-title">{LEVEL.title}</span>
          </div>
          <div className="ms-xp-bar">
            <div className="ms-xp-fill" style={{ width: xpPercent + "%" }} />
          </div>
          <div className="ms-xp-text">
            次のレベルまで {LEVEL.xp} / {LEVEL.next} XP
          </div>
        </section>

        {/* ===== タブ ===== */}
        <section className="ms-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={"ms-tab" + (tab === t.key ? " is-active" : "")}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </section>

        {/* ===== ミッション一覧 ===== */}
        <section className="ms-list">
          {list.map((m) => {
            const done = m.progress >= m.goal; // 達成したか
            const percent = Math.min((m.progress / m.goal) * 100, 100);
            return (
              <div key={m.id} className="ms-card">
                <div className="ms-card-head">
                  <span className="ms-card-icon">{m.icon}</span>
                  <span className="ms-card-title">{m.title}</span>
                </div>

                {/* 報酬ピル */}
                <div className="ms-rewards">
                  {m.rewards.map((r, i) => (
                    <span key={i} className="ms-reward">
                      {r}
                    </span>
                  ))}
                </div>

                {/* 進捗 */}
                <div className="ms-progress-row">
                  <span>進捗状況</span>
                  <span>
                    {m.progress}/{m.goal}
                    {m.unit || ""}
                  </span>
                </div>
                <div className="ms-progress-bar">
                  <div
                    className="ms-progress-fill"
                    style={{ width: percent + "%" }}
                  />
                </div>

                {/* ボタン：達成なら受け取る、未達なら挑戦中 */}
                <button
                  className={"ms-claim" + (done ? " is-ready" : "")}
                  disabled={!done}
                  onClick={() =>
                    alert("報酬の受け取りは準備中です（コイン/XP連携はこれから）🐻‍❄️")
                  }
                >
                  {done ? "受け取る 🎁" : "挑戦中"}
                </button>
              </div>
            );
          })}
        </section>

        <BottomNav current="missions" onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export default MissionsScreen;
