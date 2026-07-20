// 購入確認モーダル（ショップ共通）
// props:
//   item      … 確認対象の商品（null なら非表示）
//   coins     … 現在の所持コイン
//   onConfirm … 「購入する」を押したとき
//   onCancel  … 「やめる」や背景クリックで閉じる
import ModelViewer from "./ModelViewer";
import "./ConfirmModal.css";

function ConfirmModal({ item, coins, onConfirm, onCancel }) {
  if (!item) return null; // 対象が無ければ何も出さない

  const enough = coins >= item.price; // コインは足りる？
  const after = coins - item.price; // 購入後の残高

  return (
    // 背景（半透明）をクリックしても閉じる
    <div className="cm-overlay" onClick={onCancel}>
      {/* カード本体。中のクリックは背景に伝えない（閉じないように） */}
      <div className="cm-card" onClick={(e) => e.stopPropagation()}>
        {/* 3Dモデルがあればプレビュー、無ければ絵文字 */}
        {item.model ? (
          <div className="cm-preview">
            <ModelViewer src={item.model} alt={item.name} />
          </div>
        ) : (
          <div className="cm-emoji">{item.emoji}</div>
        )}
        <div className="cm-name">{item.name}</div>
        <div className="cm-price">
          🪙 {item.price.toLocaleString()} コイン
        </div>

        {enough ? (
          <div className="cm-balance">
            所持 {coins.toLocaleString()} → 購入後 {after.toLocaleString()}
          </div>
        ) : (
          <div className="cm-short">コインが足りません（所持 {coins.toLocaleString()}）</div>
        )}

        <div className="cm-question">この家具を購入しますか？</div>

        <div className="cm-actions">
          <button className="cm-cancel" onClick={onCancel}>
            やめる
          </button>
          <button className="cm-ok" disabled={!enough} onClick={onConfirm}>
            購入する
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
