import { useState, useEffect } from "react";
import { API } from "./config";
import CategoryPieChart from "./CategoryPieChart"; // ← 追加：作ったグラフ部品
import AnimatedTotal from "./AnimatedTotal";
import Analytics from "./Analytics";
import BudgetPanel from "./BudgetPanel"; // ← 追加
import HomeScreen from "./HomeScreen"; // ← 追加：新デザインのホーム（部屋）
import HistoryScreen from "./HistoryScreen"; // ← 追加：新デザインの履歴画面
import EntryScreen from "./EntryScreen"; // ← 追加：新デザインの入力画面
import AnalyticsScreen from "./AnalyticsScreen"; // ← 追加：新デザインの分析画面
import ShopScreen from "./ShopScreen"; // ← 追加：新デザインのショップ画面
import MissionsScreen from "./MissionsScreen"; // ← 追加：ミッション画面
import CalendarScreen from "./CalendarScreen"; // ← 追加：カレンダー画面
import SettingsScreen from "./SettingsScreen"; // ← 追加：設定画面
import NotificationsScreen from "./NotificationsScreen"; // ← 追加：通知画面
import CharacterViewer from "./CharacterViewer"; // ← 追加：3Dビューア（ずかん）
import CategoryManager from "./CategoryManager"; // ← 追加：カテゴリ編集UI
import BudgetManager from "./BudgetManager"; // ← 追加：予算設定UI
import DesktopShell from "./DesktopShell"; // ← 追加：PC版の共通枠（サイドバー）
import DashboardDesktop from "./DashboardDesktop"; // ← 追加：PC版ダッシュボード
import InputDesktop from "./InputDesktop"; // ← 追加：PC版 入力
import AnalyticsDesktop from "./AnalyticsDesktop"; // ← 追加：PC版 分析
import CalendarDesktop from "./CalendarDesktop"; // ← 追加：PC版 カレンダー
import MissionsDesktop from "./MissionsDesktop"; // ← 追加：PC版 ミッション
import LedgerDesktop from "./LedgerDesktop"; // ← 追加：PC版 家計簿（履歴）
import ShopDesktop from "./ShopDesktop"; // ← 追加：PC版 ショップ
import SettingsDesktop from "./SettingsDesktop"; // ← 追加：PC版 設定
import NotificationsDesktop from "./NotificationsDesktop"; // ← 追加：PC版 通知
import ComingSoon from "./ComingSoon"; // ← 追加：未実装画面のプレースホルダー（保険）
import BottomNav from "./BottomNav"; // ← 追加：ずかん画面のナビ用
import LoginScreen from "./LoginScreen"; // ← 追加：cozyなログイン/新規登録画面

import "./App.css";

// ずかんは「購入したモデルだけ」を API（/api/shop/items/ の owned）から取得して表示する

function App() {
  // ===== 認証（トークン）の状態 =====
  // トークンは localStorage（ブラウザの保存領域）に入れ、リロードしても消えないようにする
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // ===== 家計簿データの状態 =====
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [coins, setCoins] = useState(0); // 所持コイン（/api/profile/ から取得）
  const [ownedModels, setOwnedModels] = useState([]); // 購入済みモデル（ずかん用）
  // 初回読み込み中フラグ。リロード時にトークンがあれば最初から読み込み中にして
  // 「空の画面 → データがパッと出る」のチラつきを防ぐ
  const [loading, setLoading] = useState(
    () => !!localStorage.getItem("token")
  );

  // ===== 入力フォームの状態 =====
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [memo, setMemo] = useState("");
  const [editingId, setEditingId] = useState(null);

  // 新デザインを表示するか（デフォルトON＝新デザインが本体）
  const [showNewDesign, setShowNewDesign] = useState(true);
  // 新デザイン内で今どの画面か（下部ナビ／サイドバーで切り替える）
  const [screen, setScreen] = useState("home");
  // 画面幅でPC版（サイドバー）かスマホ版（下部ナビ）かを切り替える
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== "undefined" && window.innerWidth >= 1024
  );
  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // 全リクエストに添える「入館証」ヘッダー（トークン認証）
  const authHeaders = () => ({ Authorization: "Token " + token });

  // 支出一覧を取得（トークン付き）
  const loadTransactions = () => {
    return fetch(`${API}/api/transactions/`, { headers: authHeaders() })
      .then((res) => {
        if (!res.ok) throw new Error("transactions取得失敗"); // 500等はここで弾く
        return res.json();
      })
      // 配列のときだけ反映（エラー応答で0件表示になるのを防ぐ）
      .then((data) => { if (Array.isArray(data)) setTransactions(data); })
      .catch((e) => console.warn(e)); // 失敗時は既存の一覧を残す（空で上書きしない）
  };

  // カテゴリ一覧を取得（トークン付き）
  const loadCategories = () => {
    return fetch(`${API}/api/categories/`, { headers: authHeaders() })
      .then((res) => {
        if (!res.ok) throw new Error("categories取得失敗");
        return res.json();
      })
      .then((data) => { if (Array.isArray(data)) setCategories(data); })
      .catch((e) => console.warn(e));
  };

  // 自分の財布（コイン）を取得
  const loadProfile = () => {
    return fetch(`${API}/api/profile/`, { headers: authHeaders() })
      .then((res) => res.json())
      .then((data) => setCoins(data.coins))
      .catch(() => {});
  };

  // ずかん用のモデル一覧を取得（デモ版なので全モデルを開放して表示）
  const loadOwned = () => {
    return fetch(`${API}/api/shop/items/`, { headers: authHeaders() })
      .then((res) => res.json())
      .then((items) => {
        const models = items.map((it) => ({
          key: it.id,
          src: it.model,
          name: it.name,
          description: "",
        }));
        setOwnedModels(models);
      })
      .catch(() => {});
  };

  // 購入成功時：残高更新＋ずかんの所持モデルを取り直す
  const handlePurchased = (newCoins) => {
    setCoins(newCoins);
    loadOwned();
  };

  // トークンがある時（＝ログイン済み）だけデータを読み込む。
  // 初回は「読み込み中」画面を出す（無料サーバーの起動待ちで固まって見えないように）
  useEffect(() => {
    if (!token) return;
    setLoading(true);
    Promise.allSettled([
      loadTransactions(),
      loadCategories(),
      loadProfile(), // コイン残高も取得
      loadOwned(), // 購入済みモデルも取得
    ]).finally(() => setLoading(false));
  }, [token]);

  // ログイン成功時の共通処理（トークン保存＋ユーザー名記憶）
  const applyAuth = (data, username) => {
    setLoading(true); // すぐ「読み込み中」画面へ（起動待ちで空に見えないように）
    setToken(data.token);
    localStorage.setItem("token", data.token);
    setLoginUsername(username);
  };

  // ===== ログイン（Promiseを返す：失敗時は reject）=====
  const doLogin = (username, password) =>
    fetch(`${API}/api/auth/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    }).then(async (res) => {
      if (!res.ok)
        throw new Error("ユーザー名かパスワードが違います");
      applyAuth(await res.json(), username);
    });

  // ===== 新規登録（成功するとそのままログイン状態に）=====
  const doRegister = (username, password) =>
    fetch(`${API}/api/auth/register/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    }).then(async (res) => {
      if (!res.ok) {
        // Djangoのエラーは英語なので、日本語の分かりやすい文言に置き換える
        throw new Error("登録できませんでした（その名前は既に使われているかもしれません）");
      }
      applyAuth(await res.json(), username);
    });

  // ===== ログアウト処理 =====
  const handleLogout = () => {
    setToken(""); // 状態を空に → ログイン画面へ戻る
    localStorage.removeItem("token"); // 保存も消す
    setTransactions([]);
    setCategories([]);
    setCoins(0);
    setOwnedModels([]);
  };

  // ===== 自動ログアウト（一定時間 操作が無かったらログアウト）=====
  // ログイン中だけ有効。操作のたびに最終操作時刻を更新し、30分無操作で自動ログアウト。
  useEffect(() => {
    if (!token) return;
    const IDLE_LIMIT = 30 * 60 * 1000; // 30分（ミリ秒）
    let last = Date.now();
    const mark = () => {
      last = Date.now();
    };
    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    // 30秒ごとに「最後の操作からどれだけ経ったか」をチェック
    const iv = setInterval(() => {
      if (Date.now() - last > IDLE_LIMIT) {
        handleLogout();
        alert("しばらく操作がなかったため、自動的にログアウトしました。");
      }
    }, 30 * 1000);
    return () => {
      clearInterval(iv);
      events.forEach((e) => window.removeEventListener(e, mark));
    };
  }, [token]);

  const categoryName = (id) => {
    const found = categories.find((c) => c.id === id);
    return found ? found.name : "不明";
  };

  const resetForm = () => {
    setEditingId(null);
    setCategoryId("");
    setAmount("");
    setDate("");
    setMemo("");
  };

  // 追加 or 更新（トークン付き）
  const handleSubmit = (e) => {
    e.preventDefault();
    const url = editingId
      ? `${API}/api/transactions/${editingId}/`
      : `${API}/api/transactions/`;
    const method = editingId ? "PATCH" : "POST";

    fetch(url, {
      method: method,
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(), // JSONの宣言に加えて、トークンも一緒に送る
      },
      body: JSON.stringify({
        category: Number(categoryId),
        amount: Number(amount),
        date: date,
        memo: memo,
      }),
    })
      .then((res) => res.json())
      .then(() => {
        loadTransactions();
        resetForm();
      });
  };

  const handleEdit = (t) => {
    setEditingId(t.id);
    setCategoryId(t.category);
    setAmount(t.amount);
    setDate(t.date);
    setMemo(t.memo);
  };

  // 新デザインの入力画面用：支出を1件登録して一覧を更新する（Promiseを返す）
  const createTransaction = (payload) => {
    return fetch(`${API}/api/transactions/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error("登録に失敗しました");
        return res.json();
      })
      .then(() => {
        loadTransactions(); // 登録後に一覧を取り直す
        loadProfile(); // 記録でコインが増えるので残高も取り直す
      });
  };

  // 削除（トークン付き）
  const handleDelete = (id) => {
    fetch(`${API}/api/transactions/${id}/`, {
      method: "DELETE",
      headers: authHeaders(),
    }).then(() => loadTransactions());
  };

  // ===== 未ログインなら cozy なログイン/新規登録画面 =====
  if (!token) {
    return <LoginScreen onLogin={doLogin} onRegister={doRegister} />;
  }

  // ===== ログイン直後の初回読み込み中（無料サーバーの起動待ち対策）=====
  if (loading) {
    return (
      <div className="cozy app-loading">
        <div className="app-spinner" />
        <p className="app-loading-main">読み込み中…</p>
        <p className="app-loading-sub">
          無料サーバーのため、しばらく使っていないと初回だけ起動に少し時間がかかります🐻‍❄️
        </p>
      </div>
    );
  }

  // ===== 新デザイン（Cozy）を表示するモード（＝これがデフォルト）=====
  if (showNewDesign) {
    const go = (key) => setScreen(key); // ナビ押下 → 画面切替

    // ===== PC版（画面が広いとき）：サイドバー＋メイン =====
    if (isDesktop) {
      let dcontent;
      if (screen === "home") {
        dcontent = (
          <DashboardDesktop
            token={token}
            transactions={transactions}
            categories={categories}
            onNavigate={go}
          />
        );
      } else if (screen === "entry") {
        dcontent = (
          <InputDesktop
            categories={categories}
            onSubmit={createTransaction}
            onNavigate={go}
            onDone={() => setScreen("home")}
          />
        );
      } else if (screen === "analytics") {
        dcontent = (
          <AnalyticsDesktop
            token={token}
            transactions={transactions}
            categories={categories}
            onNavigate={go}
          />
        );
      } else if (screen === "calendar") {
        dcontent = (
          <CalendarDesktop
            token={token}
            transactions={transactions}
            categories={categories}
            onNavigate={go}
          />
        );
      } else if (screen === "missions") {
        dcontent = <MissionsDesktop onNavigate={go} />;
      } else if (screen === "character") {
        // ずかん（3Dビューア）
        dcontent = (
          <div>
            <div className="pcx-head">
              <h1 className="pcx-title">ずかん</h1>
            </div>
            <CharacterViewer characters={ownedModels} />
          </div>
        );
      } else if (screen === "categories") {
        // カテゴリ編集
        dcontent = (
          <div>
            <div className="pcx-head">
              <h1 className="pcx-title">カテゴリ編集</h1>
            </div>
            <CategoryManager
              token={token}
              categories={categories}
              onChanged={loadCategories}
            />
          </div>
        );
      } else if (screen === "budgets") {
        // 予算の設定
        dcontent = (
          <div>
            <div className="pcx-head">
              <h1 className="pcx-title">予算の設定</h1>
            </div>
            <BudgetManager
              token={token}
              categories={categories}
              transactions={transactions}
            />
          </div>
        );
      } else if (screen === "history") {
        dcontent = (
          <LedgerDesktop
            token={token}
            transactions={transactions}
            categories={categories}
            onNavigate={go}
          />
        );
      } else if (screen === "shop") {
        dcontent = (
          <ShopDesktop
            token={token}
            coins={coins}
            onCoinsChange={handlePurchased}
            onNavigate={go}
          />
        );
      } else if (screen === "notifications") {
        dcontent = <NotificationsDesktop onNavigate={go} />;
      } else if (screen === "settings") {
        dcontent = (
          <SettingsDesktop
            username={loginUsername}
            onLogout={handleLogout}
            onNavigate={go}
          />
        );
      } else {
        // 未知のキーだけ保険でプレースホルダー
        dcontent = (
          <div className="pc-soon">
            <strong>この画面のPC版は準備中です</strong>
            ウィンドウ幅を狭めるとスマホ版でご覧いただけます🐻‍❄️
          </div>
        );
      }
      return (
        <DesktopShell current={screen} onNavigate={go} onLogout={handleLogout}>
          {dcontent}
        </DesktopShell>
      );
    }

    // ===== スマホ版 =====
    let content;
    if (screen === "entry") {
      // 入力画面：登録関数を渡し、成功したら履歴（home）へ戻す
      content = (
        <EntryScreen
          categories={categories}
          onSubmit={createTransaction}
          onNavigate={go}
          onDone={() => setScreen("home")}
        />
      );
    } else if (screen === "home") {
      // ホーム＝部屋（世界観の核。将来ここに Spline）
      content = <HomeScreen coins={coins} onNavigate={go} />;
    } else if (screen === "history") {
      // 家計簿（履歴）。ホームの「📜家計簿を見る」から開くサブ画面
      content = (
        <HistoryScreen
          token={token}
          transactions={transactions}
          categories={categories}
          onNavigate={go}
        />
      );
    } else if (screen === "analytics") {
      // 分析画面（実データを集計して表示）
      content = (
        <AnalyticsScreen
          token={token}
          transactions={transactions}
          categories={categories}
          onNavigate={go}
        />
      );
    } else if (screen === "character") {
      // ずかん（3Dビューア）
      content = (
        <div className="cozy">
          <div className="cozy-screen">
            <header className="cozy-header">
              <span className="cozy-header-icon"> </span>
              <h1 className="cozy-title">ずかん</h1>
              <span className="cozy-header-icon"> </span>
            </header>
            <CharacterViewer characters={ownedModels} />
            <BottomNav current="character" onNavigate={go} />
          </div>
        </div>
      );
    } else if (screen === "categories") {
      // カテゴリ編集
      content = (
        <div className="cozy">
          <div className="cozy-screen">
            <header className="cozy-header">
              <span className="cozy-header-icon"> </span>
              <h1 className="cozy-title">カテゴリ編集</h1>
              <span className="cozy-header-icon"> </span>
            </header>
            <CategoryManager
              token={token}
              categories={categories}
              onChanged={loadCategories}
            />
            <BottomNav current="settings" onNavigate={go} />
          </div>
        </div>
      );
    } else if (screen === "budgets") {
      // 予算の設定
      content = (
        <div className="cozy">
          <div className="cozy-screen">
            <header className="cozy-header">
              <span className="cozy-header-icon"> </span>
              <h1 className="cozy-title">予算の設定</h1>
              <span className="cozy-header-icon"> </span>
            </header>
            <BudgetManager
              token={token}
              categories={categories}
              transactions={transactions}
            />
            <BottomNav current="settings" onNavigate={go} />
          </div>
        </div>
      );
    } else if (screen === "shop") {
      // ショップ画面（実データ：商品一覧＋購入）
      content = (
        <ShopScreen
          token={token}
          coins={coins}
          onCoinsChange={handlePurchased}
          onNavigate={go}
        />
      );
    } else if (screen === "calendar") {
      // カレンダー画面（実データ：日別支出）
      content = (
        <CalendarScreen
          transactions={transactions}
          categories={categories}
          onNavigate={go}
        />
      );
    } else if (screen === "missions") {
      content = <MissionsScreen onNavigate={go} />;
    } else if (screen === "notifications") {
      content = <NotificationsScreen onNavigate={go} />;
    } else if (screen === "settings") {
      // 設定（ログアウトは実接続）
      content = (
        <SettingsScreen
          username={loginUsername}
          onLogout={handleLogout}
          onNavigate={go}
        />
      );
    } else {
      // 保険：未知の画面キーはプレースホルダー
      content = <ComingSoon current={screen} title="準備中" onNavigate={go} />;
    }

    return content;
  }

  // ===== ログイン済みなら「家計簿本体」を表示 =====
  return (
    <div style={{ padding: "2rem", maxWidth: 720, margin: "0 auto" }}>
      <button onClick={handleLogout} style={{ float: "right" }}>
        ログアウト
      </button>
      <button
        onClick={() => {
          setScreen("home"); // 毎回ホームから開始
          setShowNewDesign(true);
        }}
        style={{ float: "right", marginRight: "0.5rem" }}
      >
        🎨 新デザイン
      </button>
      <h1>貯めモン 支出履歴</h1>

      {/* 全支出の合計を計算して、カウントアップ表示に渡す */}
      <AnimatedTotal
        total={transactions.reduce((sum, t) => sum + t.amount, 0)}
      />

      {/* カテゴリ別の円グラフ（transactions と categories を渡す） */}
      <CategoryPieChart transactions={transactions} categories={categories} />

      {/* 分析（前月比・予測・月別推移）。token と transactions を渡す */}
      <Analytics token={token} transactions={transactions} />

      {/* 予算設定＋使いすぎアラート */}
      <BudgetPanel
        token={token}
        categories={categories}
        transactions={transactions}
      />

      <form onSubmit={handleSubmit} style={{ marginBottom: "1.5rem" }}>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">カテゴリを選択</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          placeholder="金額"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <input
          type="text"
          placeholder="メモ"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
        />
        <button type="submit">{editingId ? "更新" : "追加"}</button>
        {editingId && (
          <button type="button" onClick={resetForm}>
            キャンセル
          </button>
        )}
      </form>

      <ul>
        {transactions.map((t) => (
          <li key={t.id}>
            {t.date}｜{categoryName(t.category)}｜{t.amount}円
            {t.memo && `（${t.memo}）`}
            <button onClick={() => handleEdit(t)}>編集</button>
            <button onClick={() => handleDelete(t.id)}>削除</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
