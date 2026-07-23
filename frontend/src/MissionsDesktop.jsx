// PC版「ミッションセンター」（mockup/PCデザイン/pc を再現）
// ★仮データ（レベル・ミッション・報酬履歴）。将来 API 化。
// props: onNavigate
import { useState } from "react";
import "./pc.css";

const LEVEL = { level: 12, title: "熟練の家計師", xp: 125, next: 300 };
const MISSIONS = {
  daily: [
    { id: 1, icon: "📝", title: "今日の支出を記録", desc: "その日のうちに入力して、記憶が新しいうちに整理しましょう。", reward: "+50 EXP", progress: 0, goal: 1 },
    { id: 2, icon: "🌱", title: "3分間の瞑想", desc: "お金の悩みから離れて、深呼吸で心を整えましょう。", reward: "水やり権 x1", progress: 1, goal: 1 },
    { id: 3, icon: "🛒", title: "今週の食費を予算内に", desc: "設定した食費予算の80%以下で1週間を過ごしましょう。", reward: "金の種 x3", progress: 12400, goal: 15000, money: true },
  ],
  weekly: [
    { id: 4, icon: "📖", title: "今週7件記録する", desc: "こまめな記録が習慣になります。", reward: "+120 EXP", progress: 5, goal: 7 },
  ],
  achievement: [
    { id: 5, icon: "🔥", title: "30日連続ログイン", desc: "継続は力なり。", reward: "+300 EXP", progress: 12, goal: 30 },
  ],
};
const REWARDS = [
  { icon: "⭐", label: "3分間瞑想 報酬", value: "+20 EXP" },
  { icon: "🌱", label: "週次予算ボーナス", value: "金の種x1" },
  { icon: "🌸", label: "家計簿レベルアップ", value: "+100 EXP" },
];
const TABS = [
  { key: "daily", label: "デイリー" },
  { key: "weekly", label: "ウィークリー" },
  { key: "achievement", label: "アチーブメント" },
];

function MissionsDesktop() {
  const [tab, setTab] = useState("daily");
  const list = MISSIONS[tab];
  const xpPct = Math.min((LEVEL.xp / LEVEL.next) * 100, 100);

  return (
    <div>
      <div className="pcx-head">
        <h1 className="pcx-title">ミッションセンター</h1>
      </div>

      <div className="md-grid">
        {/* 左：ミッション */}
        <div>
          <div className="md-tabs">
            {TABS.map((t) => (
              <button
                key={t.key}
                className={"md-tab" + (tab === t.key ? " is-active" : "")}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="md-cards">
            {list.map((m) => {
              const done = m.progress >= m.goal;
              const pct = Math.min((m.progress / m.goal) * 100, 100);
              const progText = m.money
                ? `¥${m.progress.toLocaleString()} / ¥${m.goal.toLocaleString()}`
                : `${m.progress} / ${m.goal}`;
              return (
                <div key={m.id} className="md-card pcx-card">
                  <div className="md-card-top">
                    <span className="md-card-icon">{m.icon}</span>
                    <span className="md-reward">報酬: {m.reward}</span>
                  </div>
                  <h3 className="md-card-title">{m.title}</h3>
                  <p className="md-card-desc">{m.desc}</p>
                  <div className="md-prog-row">
                    <span>{done ? "完了！" : "進捗"}</span>
                    <span>{progText}</span>
                  </div>
                  <div className="md-prog-bar">
                    <div className="md-prog-fill" style={{ width: pct + "%" }} />
                  </div>
                  <button
                    className={"md-claim" + (done ? " is-ready" : "")}
                    disabled={!done}
                    onClick={() => alert("報酬の受け取りは準備中です🐻‍❄️")}
                  >
                    {done ? "報酬を受け取る" : "挑戦中"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 右：ランク＆報酬履歴 */}
        <aside className="md-side pcx-card">
          <div className="md-rank">
            <div className="md-rank-badge">🏅</div>
            <div className="md-rank-lv">{LEVEL.level}</div>
          </div>
          <h2 className="md-rank-title">{LEVEL.title}</h2>
          <p className="md-rank-sub">次のランクまで {LEVEL.next - LEVEL.xp} EXP</p>
          <div className="md-xp-bar">
            <div className="md-xp-fill" style={{ width: xpPct + "%" }} />
          </div>

          <div className="md-stats">
            <div className="md-stat">
              <span className="md-stat-num">148</span>
              <span className="md-stat-label">合計ミッション</span>
            </div>
            <div className="md-stat">
              <span className="md-stat-num">12日</span>
              <span className="md-stat-label">連続記録</span>
            </div>
          </div>

          <h3 className="md-rewards-title">最近の報酬履歴</h3>
          {REWARDS.map((r, i) => (
            <div key={i} className="md-reward-row">
              <span className="md-reward-icon">{r.icon}</span>
              <span className="md-reward-label">{r.label}</span>
              <span className="md-reward-val">{r.value}</span>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}

export default MissionsDesktop;
