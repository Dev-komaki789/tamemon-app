// 「設定」画面（Kakeibo Cozy デザイン）
// プロフィール＋設定項目。ログアウトだけ実接続（App の onLogout）。
// props: username, onLogout, onNavigate
import BottomNav from "./BottomNav";
import "./cozy.css";
import "./SettingsScreen.css";

function SettingsScreen({ username = "ユーザー", onLogout, onNavigate }) {
  // 設定項目（screen を持つ行はその画面へ遷移、それ以外は準備中）
  const rows = [
    { icon: "🏷️", label: "カテゴリの管理", hint: "", screen: "categories" },
    { icon: "🔔", label: "通知", hint: "オン" },
    { icon: "🎨", label: "テーマ", hint: "パステル" },
    { icon: "💴", label: "予算の設定", hint: "" },
    { icon: "❓", label: "ヘルプ・お問い合わせ", hint: "" },
  ];

  return (
    <div className="cozy">
      <div className="cozy-screen">
        <header className="cozy-header">
          <span className="cozy-header-icon"> </span>
          <h1 className="cozy-title">設定</h1>
          <span className="cozy-header-icon"> </span>
        </header>

        {/* プロフィールカード */}
        <section className="set-profile">
          <div className="set-avatar">🐰</div>
          <div className="set-profile-body">
            <div className="set-name">{username} さん</div>
            <div className="set-level">Lv.12 育ての親</div>
          </div>
        </section>

        {/* 設定項目リスト */}
        <section className="set-list">
          {rows.map((r) => (
            <button
              key={r.label}
              className="set-row"
              onClick={() =>
                r.screen
                  ? onNavigate && onNavigate(r.screen)
                  : alert(`「${r.label}」は準備中です🐰`)
              }
            >
              <span className="set-row-icon">{r.icon}</span>
              <span className="set-row-label">{r.label}</span>
              {r.hint && <span className="set-row-hint">{r.hint}</span>}
              <span className="set-row-arrow">›</span>
            </button>
          ))}
        </section>

        {/* ログアウト（実接続）*/}
        <button className="set-logout" onClick={onLogout}>
          ログアウト
        </button>

        <BottomNav current="settings" onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export default SettingsScreen;
