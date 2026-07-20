// 「ずかん」＝3Dモデルを回して見る。
// PC：左にモデル表示、右にモデル選択リスト。スマホ：縦積み。
// props: characters … [{ key, src, name, description }]
import { useState } from "react";
import ModelViewer from "./ModelViewer";
import "./CharacterViewer.css";

function CharacterViewer({ characters = [] }) {
  const [i, setI] = useState(0);
  const c = characters[i] || {};

  // まだ何も買っていない時
  if (characters.length === 0) {
    return (
      <div className="cv-empty">
        <div className="cv-empty-icon">🛍️</div>
        <p className="cv-empty-title">まだモデルがありません</p>
        <p className="cv-empty-text">
          ショップでコインを使って3Dモデルを買うと、ここで回して見られます。
        </p>
      </div>
    );
  }

  return (
    <div className="cv">
      {/* 左：3D表示 */}
      <div className="cv-stage">
        <ModelViewer
          key={c.src} /* 切り替えたら読み直す */
          src={c.src}
          alt={c.name}
          poster="/room/room.png"
        />
        <div className="cv-hint">🖱️ ドラッグで回せます</div>
      </div>

      {/* 右：概要＋モデル選択 */}
      <aside className="cv-side">
        <div className="cv-info">
          <div className="cv-name">{c.name}</div>
          <div className="cv-desc">{c.description}</div>
        </div>

        <div className="cv-picker">
          {characters.map((ch, idx) => (
            <button
              key={ch.key || idx}
              className={"cv-pick" + (idx === i ? " is-active" : "")}
              onClick={() => setI(idx)}
            >
              {ch.name}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}

export default CharacterViewer;
