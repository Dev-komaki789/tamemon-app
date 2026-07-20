// PC版「通知」。中央寄せの読みやすい幅。仮データ。
import "./pc.css";

const NOTES = [
  { id: 1, icon: "🎁", title: "デイリー報酬を受け取れます", body: "今日の支出を記録して +20 コインをGET！", time: "たった今", unread: true },
  { id: 2, icon: "⚠️", title: "食費が予算の80%に到達", body: "今月の食費が ¥12,400 / ¥15,000 です。", time: "3時間前", unread: true },
  { id: 3, icon: "🌱", title: "うさぎがおなかを空かせています", body: "記録してごはんをあげましょう。", time: "昨日", unread: false },
  { id: 4, icon: "🏆", title: "レベルアップ！", body: "Lv.12「育ての親」になりました。", time: "2日前", unread: false },
  { id: 5, icon: "🛍️", title: "新しい家具が入荷しました", body: "ショップに「ローテーブル（オーク）」が登場。", time: "3日前", unread: false },
];

function NotificationsDesktop() {
  return (
    <div className="nod-wrap">
      <div className="pcx-head">
        <h1 className="pcx-title">通知</h1>
      </div>

      <div className="nod-list">
        {NOTES.map((n) => (
          <div key={n.id} className={"nod-item" + (n.unread ? " is-unread" : "")}>
            <span className="nod-icon">{n.icon}</span>
            <div className="nod-body">
              <div className="nod-title">
                {n.title}
                {n.unread && <span className="nod-dot" />}
              </div>
              <div className="nod-text">{n.body}</div>
              <div className="nod-time">{n.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default NotificationsDesktop;
