// 全画面で共通の下部ナビ（Phosphorアイコンで統一）
// props:
//   current    … 今表示している画面のキー
//   onNavigate … 押したときに呼ぶ関数。画面キーを渡す
import { House, CalendarBlank, Plus, ChartPieSlice, GearSix } from "@phosphor-icons/react";

const ITEMS = [
  { key: "home", Icon: House, label: "ホーム" },
  { key: "calendar", Icon: CalendarBlank, label: "カレンダー" },
  { key: "entry", Icon: Plus, label: "入力", center: true },
  { key: "analytics", Icon: ChartPieSlice, label: "分析" },
  { key: "settings", Icon: GearSix, label: "設定" },
];

function BottomNav({ current, onNavigate }) {
  return (
    <nav className="cozy-nav">
      {ITEMS.map((item) => {
        const active = current === item.key;
        const cls =
          "cozy-nav-item" +
          (item.center ? " cozy-nav-add" : "") +
          (active ? " is-active" : "");
        const Icon = item.Icon;
        return (
          <button
            key={item.key}
            className={cls}
            onClick={() => onNavigate && onNavigate(item.key)}
          >
            {item.center ? (
              <Icon size={26} weight="bold" />
            ) : (
              <>
                <Icon
                  size={23}
                  weight={active ? "fill" : "regular"}
                  className="cozy-nav-emoji"
                />
                {item.label}
              </>
            )}
          </button>
        );
      })}
    </nav>
  );
}

export default BottomNav;
