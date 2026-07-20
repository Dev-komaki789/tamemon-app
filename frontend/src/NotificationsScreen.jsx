// 「通知」画面（Kakeibo Cozy デザイン）
// お知らせ一覧。★仮データ。将来 API 化。
// props: onNavigate
import BottomNav from "./BottomNav";
import "./cozy.css";
import "./NotificationsScreen.css";

// 仮：通知データ（unread=未読）
const NOTES = [
  { id: 1, icon: "🎁", title: "デイリー報酬を受け取れます", body: "今日の支出を記録して +20 コインをGET！", time: "たった今", unread: true },
  { id: 2, icon: "⚠️", title: "食費が予算の80%に到達", body: "今月の食費が ¥12,400 / ¥15,000 です。", time: "3時間前", unread: true },
  { id: 3, icon: "🌱", title: "うさぎがおなかを空かせています", body: "記録してごはんをあげましょう。", time: "昨日", unread: false },
  { id: 4, icon: "🏆", title: "レベルアップ！", body: "Lv.12「育ての親」になりました。", time: "2日前", unread: false },
  { id: 5, icon: "🛍️", title: "新しい家具が入荷しました", body: "ショップに「ローテーブル（オーク）」が登場。", time: "3日前", unread: false },
];

function NotificationsScreen({ onNavigate }) {
  return (
    <div className="cozy">
      <div className="cozy-screen">
        <header className="cozy-header">
          <span className="cozy-header-icon"> </span>
          <h1 className="cozy-title">通知</h1>
          <span className="cozy-header-icon"> </span>
        </header>

        <section className="nt-list">
          {NOTES.map((n) => (
            <div
              key={n.id}
              className={"nt-item" + (n.unread ? " is-unread" : "")}
            >
              <span className="nt-icon">{n.icon}</span>
              <div className="nt-body">
                <div className="nt-title">
                  {n.title}
                  {n.unread && <span className="nt-dot" />}
                </div>
                <div className="nt-text">{n.body}</div>
                <div className="nt-time">{n.time}</div>
              </div>
            </div>
          ))}
        </section>

        <BottomNav current="notifications" onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export default NotificationsScreen;
