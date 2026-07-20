// 3Dモデル表示の共通部品（Google製の <model-viewer> を使う）
// import した時点で <model-viewer> というHTMLタグが使えるようになる。
import "@google/model-viewer";

// props:
//   src    … glbファイルのパス（例 "/models/bear.glb"）
//   alt    … 説明（アクセシビリティ用）
//   poster … 読み込み中に表示する画像（任意）
function ModelViewer({ src, alt = "3Dモデル", poster }) {
  return (
    <model-viewer
      src={src}
      alt={alt}
      poster={poster}
      camera-controls /* ドラッグで回せる */
      auto-rotate /* ゆっくり自動回転 */
      auto-rotate-delay="500"
      rotation-per-second="20deg"
      shadow-intensity="1"
      exposure="0.85" /* 明るさを少し抑える＝ハイライト（テカり）を弱める */
      tone-mapping="neutral" /* 反射を穏やかに */
      environment-image="neutral" /* 均一なライティング＝映り込みを減らす */
      touch-action="pan-y"
      loading="lazy" /* 表示されるまで読み込まない＝軽い */
      style={{ width: "100%", height: "100%", backgroundColor: "transparent" }}
    ></model-viewer>
  );
}

export default ModelViewer;
