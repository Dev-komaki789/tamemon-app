// PC版「設定」。中央寄せの読みやすい幅。ログアウトは実接続。
// props: username, onLogout
import "./pc.css";

function SettingsDesktop({ username = "ユーザー", onLogout, onNavigate }) {
  const rows = [
    { icon: "🏷️", label: "カテゴリの管理", hint: "", screen: "categories" },
    { icon: "🔔", label: "通知", hint: "オン" },
    { icon: "🎨", label: "テーマ", hint: "パステル" },
    { icon: "💴", label: "予算の設定", hint: "" },
    { icon: "❓", label: "ヘルプ・お問い合わせ", hint: "" },
  ];

  return (
    <div className="sed-wrap">
      <div className="pcx-head">
        <h1 className="pcx-title">設定</h1>
      </div>

      <section className="sed-profile pcx-card">
        <div className="sed-avatar">🐰</div>
        <div>
          <div className="sed-name">{username} さん</div>
          <div className="sed-level">Lv.12 育ての親</div>
        </div>
      </section>

      <section className="sed-list pcx-card">
        {rows.map((r) => (
          <button
            key={r.label}
            className="sed-row"
            onClick={() =>
              r.screen
                ? onNavigate && onNavigate(r.screen)
                : alert(`「${r.label}」は準備中です🐰`)
            }
          >
            <span className="sed-row-icon">{r.icon}</span>
            <span className="sed-row-label">{r.label}</span>
            {r.hint && <span className="sed-row-hint">{r.hint}</span>}
            <span className="sed-row-arrow">›</span>
          </button>
        ))}
      </section>

      <button className="sed-logout" onClick={onLogout}>
        ログアウト
      </button>
    </div>
  );
}

export default SettingsDesktop;
