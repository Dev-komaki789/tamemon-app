// 3Dモデル表示の共通部品（Google製の <model-viewer> を使う）
import "@google/model-viewer";
import "./ModelViewer.css";

// props:
//   src … glbファイルのパス（例 "/models/robot.glb"）
//   alt … 説明（アクセシビリティ用）
function ModelViewer({ src, alt = "3Dモデル" }) {
  return (
    <model-viewer
      src={src}
      alt={alt}
      camera-controls /* ドラッグで回せる */
      auto-rotate /* ゆっくり自動回転 */
      auto-rotate-delay="500"
      rotation-per-second="20deg"
      shadow-intensity="1"
      exposure="0.85"
      tone-mapping="neutral"
      environment-image="neutral"
      touch-action="pan-y"
      loading="lazy"
      reveal="auto" /* 読み込み完了で自動的に poster を消してモデルを出す */
      style={{ width: "100%", height: "100%", backgroundColor: "transparent" }}
    >
      {/* 読み込み中に出すプレースホルダー（無関係な画像は出さない） */}
      <div slot="poster" className="mv-poster">
        <span className="mv-spinner" />
        <span className="mv-poster-text">読み込み中…</span>
      </div>
    </model-viewer>
  );
}

export default ModelViewer;
