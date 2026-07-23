// 予算の設定画面（スマホ/PC 共通で使う）
// カテゴリごとに、選んだ月の予算を設定・変更・解除できる。
// バックエンドは既存の /api/budgets/（CRUD）を使用。支出（消化状況）は
// 手元の transactions からその月ぶんを集計して表示する。
// props: token（認証）, categories（カテゴリ一覧）, transactions（支出。変化で消化バーが更新）
import { useState, useEffect, useMemo } from "react";
import { API } from "./config";
import MonthNav from "./MonthNav";
import { currentYm, shiftYm, ymStr } from "./monthUtil";
import { emojiForCategory } from "./categoryIcon";
import "./BudgetManager.css";

function BudgetManager({ token, categories, transactions }) {
  const [ym, setYm] = useState(currentYm()); // 表示中の年月
  const [budgets, setBudgets] = useState([]); // 全予算（全月ぶん）
  const [drafts, setDrafts] = useState({}); // { カテゴリid: "入力中の金額文字列" }
  const [savingId, setSavingId] = useState(null); // 保存中のカテゴリid

  const month = ymStr(ym); // "2026-07"

  // 予算一覧を取得
  const loadBudgets = () => {
    fetch(`${API}/api/budgets/`, {
      headers: { Authorization: "Token " + token },
    })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setBudgets(data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (token) loadBudgets();
  }, [token]);

  // 今月ぶんの予算を カテゴリid → {id, amount} に
  const budgetByCat = useMemo(() => {
    const map = {};
    for (const b of budgets) if (b.month === month) map[b.category] = b;
    return map;
  }, [budgets, month]);

  // 今月の支出を カテゴリid → 合計 に（消化バー用）
  const spentByCat = useMemo(() => {
    const map = {};
    for (const t of transactions) {
      if (t.date.slice(0, 7) === month)
        map[t.category] = (map[t.category] || 0) + t.amount;
    }
    return map;
  }, [transactions, month]);

  // 月や予算が変わったら、入力欄をその月の予算値で初期化
  useEffect(() => {
    const d = {};
    for (const c of categories) {
      const b = budgetByCat[c.id];
      d[c.id] = b ? String(b.amount) : "";
    }
    setDrafts(d);
  }, [month, budgets, categories]);

  // 数字だけ受け付ける
  const setDraft = (id, v) =>
    setDrafts((prev) => ({ ...prev, [id]: v.replace(/[^0-9]/g, "") }));

  // 保存（新規=POST / 変更=PATCH / 空欄=DELETE）
  const saveBudget = (cat) => {
    const raw = drafts[cat.id];
    const existing = budgetByCat[cat.id];
    const done = () => {
      setSavingId(null);
      loadBudgets();
    };
    const fail = (m) => {
      setSavingId(null);
      alert(m);
    };
    setSavingId(cat.id);

    // 空欄で保存 → 予算を解除（既にあれば削除）
    if (!raw) {
      if (!existing) {
        setSavingId(null);
        return;
      }
      fetch(`${API}/api/budgets/${existing.id}/`, {
        method: "DELETE",
        headers: { Authorization: "Token " + token },
      })
        .then((r) => {
          if (!r.ok) throw new Error();
          done();
        })
        .catch(() => fail("解除に失敗しました"));
      return;
    }

    const amount = Number(raw);
    const opts = existing
      ? {
          url: `${API}/api/budgets/${existing.id}/`,
          method: "PATCH",
          body: { amount },
        }
      : {
          url: `${API}/api/budgets/`,
          method: "POST",
          body: { category: cat.id, month, amount },
        };
    fetch(opts.url, {
      method: opts.method,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Token " + token,
      },
      body: JSON.stringify(opts.body),
    })
      .then((r) => {
        if (!r.ok) throw new Error();
        done();
      })
      .catch(() => fail("保存に失敗しました"));
  };

  return (
    <div className="bm">
      <MonthNav
        ym={ym}
        onPrev={() => setYm(shiftYm(ym, -1))}
        onNext={() => setYm(shiftYm(ym, 1))}
      />
      <p className="bm-lead">
        カテゴリごとに、この月の予算を決めましょう。空欄で保存すると予算を解除します。
      </p>

      <div className="bm-list">
        {categories
          .filter((c) => (c.kind || "expense") === "expense")
          .map((c) => {
          const spent = spentByCat[c.id] || 0;
          const b = budgetByCat[c.id];
          const budget = b ? b.amount : 0;
          const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
          const over = budget > 0 && spent > budget;
          return (
            <div key={c.id} className="bm-row">
              <div className="bm-row-head">
                <span
                  className="bm-emoji"
                  style={{ background: (c.color || "#ffd8a8") + "33" }}
                >
                  {emojiForCategory(c.name)}
                </span>
                <span className="bm-name">{c.name}</span>
                <span className="bm-spent">使用 ¥{spent.toLocaleString()}</span>
              </div>

              <div className="bm-input-row">
                <span className="bm-yen">¥</span>
                <input
                  className="bm-input"
                  inputMode="numeric"
                  placeholder="予算未設定"
                  value={drafts[c.id] ?? ""}
                  onChange={(e) => setDraft(c.id, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveBudget(c);
                  }}
                />
                <button
                  className="bm-save"
                  onClick={() => saveBudget(c)}
                  disabled={savingId === c.id}
                >
                  {savingId === c.id ? "…" : "保存"}
                </button>
              </div>

              {budget > 0 && (
                <div className="bm-bar">
                  <div
                    className={"bm-fill" + (over ? " is-over" : "")}
                    style={{ width: pct + "%" }}
                  />
                </div>
              )}
              {over && (
                <p className="bm-over">
                  ⚠️ 予算を ¥{(spent - budget).toLocaleString()} 超えています
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default BudgetManager;
