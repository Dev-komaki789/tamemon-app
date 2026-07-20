// APIの接続先。本番は環境変数 VITE_API_URL（Renderのバックエンド）を使う。
// ローカルは未設定なので開発サーバー（127.0.0.1:8000）にフォールバック。
export const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
