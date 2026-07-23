// ログイン／新規登録画面（Kakeibo Cozy デザイン）
// props:
//   onLogin(username, password)    … ログイン。失敗時は reject（Errorのmessageを表示）
//   onRegister(username, password) … 新規登録。同上
import { useState } from "react";
import "./LoginScreen.css";

function LoginScreen({ onLogin, onRegister }) {
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!username || !password) return;
    setError("");
    setBusy(true);
    const fn = mode === "login" ? onLogin : onRegister;
    fn(username, password)
      .catch((err) => setError(err.message))
      .finally(() => setBusy(false));
  };

  return (
    <div className="login">
      <div className="login-card">
        <div className="login-mascot">🐻‍❄️</div>
        <h1 className="login-title">貯めモン</h1>
        <p className="login-sub">節約するほど育つ家計簿</p>

        {/* ログイン / 新規登録 切り替え */}
        <div className="login-tabs">
          <button
            type="button"
            className={mode === "login" ? "is-active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            ログイン
          </button>
          <button
            type="button"
            className={mode === "register" ? "is-active" : ""}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            新規登録
          </button>
        </div>

        <form onSubmit={submit}>
          <input
            className="login-input"
            type="text"
            placeholder="ユーザー名"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
          <input
            className="login-input"
            type="password"
            placeholder="パスワード"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />

          {error && <div className="login-error">{error}</div>}

          <button className="login-submit" type="submit" disabled={busy}>
            {busy
              ? "処理中…"
              : mode === "login"
              ? "ログイン"
              : "登録してはじめる"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginScreen;
