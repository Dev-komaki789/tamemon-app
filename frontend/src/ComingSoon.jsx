// まだ作っていない画面用のプレースホルダー（下部ナビの整合性を保つため）
// props: current(いま選ばれているナビキー), title(表示名), onNavigate
import BottomNav from "./BottomNav";
import "./cozy.css";

function ComingSoon({ current, title, onNavigate }) {
  return (
    <div className="cozy">
      <div className="cozy-screen">
        <header className="cozy-header">
          <span className="cozy-header-icon"> </span>
          <h1 className="cozy-title">{title}</h1>
          <span className="cozy-header-icon"> </span>
        </header>

        <div
          style={{
            textAlign: "center",
            color: "var(--muted)",
            padding: "80px 20px",
          }}
        >
          <div style={{ fontSize: 56, marginBottom: 12 }}>🚧</div>
          <p style={{ fontWeight: 700, color: "var(--text)" }}>
            この画面はまだ準備中です
          </p>
          <p style={{ fontSize: 13 }}>近いうちに Cozy デザインで作ります🐻‍❄️</p>
        </div>

        <BottomNav current={current} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export default ComingSoon;
