// PC版の共通枠（左サイドバー＋メイン領域）
// props: current(選択中の画面キー), onNavigate, children(メインの中身)
import {
  House,
  BookOpen,
  CalendarBlank,
  ChartPieSlice,
  Storefront,
  Cube,
  GearSix,
  Plus,
} from "@phosphor-icons/react";
import "./cozy.css";
import "./pc.css";

// サイドバーのナビ（実装済み画面に対応）
const NAV = [
  { key: "home", Icon: House, label: "ホーム" },
  { key: "history", Icon: BookOpen, label: "家計簿" },
  { key: "calendar", Icon: CalendarBlank, label: "カレンダー" },
  { key: "analytics", Icon: ChartPieSlice, label: "分析" },
  { key: "shop", Icon: Storefront, label: "ショップ" },
  { key: "character", Icon: Cube, label: "ずかん" },
];

function DesktopShell({ current, onNavigate, children }) {
  const go = (key) => onNavigate && onNavigate(key);

  return (
    <div className="cozy pc-shell">
      {/* ===== 左サイドバー ===== */}
      <aside className="pc-sidebar">
        <div className="pc-logo">
          Kakeibo <span>Garden</span>
        </div>

        {/* レベルカード */}
        <div className="pc-level">
          <div className="pc-level-av">🐰</div>
          <div>
            <div className="pc-level-t">レベル12</div>
            <div className="pc-level-s">節約家</div>
          </div>
        </div>

        {/* ナビ */}
        <nav className="pc-nav">
          {NAV.map((n) => {
            const active = current === n.key;
            const Icon = n.Icon;
            return (
              <button
                key={n.key}
                className={"pc-nav-item" + (active ? " is-active" : "")}
                onClick={() => go(n.key)}
              >
                <span className="pc-nav-emoji">
                  <Icon size={20} weight={active ? "fill" : "regular"} />
                </span>
                {n.label}
              </button>
            );
          })}
        </nav>

        {/* 下部：支出を記録＋設定 */}
        <div className="pc-side-bottom">
          <button className="pc-cta" onClick={() => go("entry")}>
            <Plus size={18} weight="bold" />
            <span>支出を記録</span>
          </button>
          <button
            className={
              "pc-nav-item" + (current === "settings" ? " is-active" : "")
            }
            onClick={() => go("settings")}
          >
            <span className="pc-nav-emoji">
              <GearSix
                size={20}
                weight={current === "settings" ? "fill" : "regular"}
              />
            </span>
            設定
          </button>
        </div>
      </aside>

      {/* ===== メイン領域 ===== */}
      <main className="pc-main">{children}</main>
    </div>
  );
}

export default DesktopShell;
