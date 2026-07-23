// カテゴリ編集UI（追加・名前/色の編集・削除）。
// バックエンドは既存の /api/categories/（CRUD対応）をそのまま使う。
// props:
//   token      … 認証トークン
//   categories … 現在のカテゴリ一覧
//   onChanged  … 変更後に一覧を取り直す関数（App の loadCategories）
import { useState } from "react";
import { API } from "./config";
import CategoryIcon from "./CategoryIcon";
import "./CategoryManager.css";

// 選べる色（パステル）
const SWATCHES = [
  "#f0b26b", "#e6c092", "#a4d1b2", "#8fb0c9", "#bfa2d4",
  "#c58c8c", "#e59ab0", "#7fb0a0", "#cdb4db", "#b8b0a4",
];

const CAT_API = `${API}/api/categories/`;

function CategoryManager({ token, categories, onChanged }) {
  // 新規追加フォーム
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(SWATCHES[0]);
  const [newKind, setNewKind] = useState("expense"); // 収入/支出
  // 編集中の行（id）と、その一時値
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState(SWATCHES[0]);

  const authJson = {
    "Content-Type": "application/json",
    Authorization: "Token " + token,
  };

  // 追加
  const handleAdd = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    fetch(CAT_API, {
      method: "POST",
      headers: authJson,
      body: JSON.stringify({ name: newName.trim(), color: newColor, kind: newKind }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("追加に失敗しました");
        return res.json();
      })
      .then(() => {
        setNewName("");
        onChanged && onChanged();
      })
      .catch((err) => alert(err.message));
  };

  // 編集開始
  const startEdit = (c) => {
    setEditId(c.id);
    setEditName(c.name);
    setEditColor(c.color || SWATCHES[0]);
  };

  // 編集保存（PATCH）
  const handleSave = (id) => {
    if (!editName.trim()) return;
    fetch(`${CAT_API}${id}/`, {
      method: "PATCH",
      headers: authJson,
      body: JSON.stringify({ name: editName.trim(), color: editColor }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("更新に失敗しました");
        return res.json();
      })
      .then(() => {
        setEditId(null);
        onChanged && onChanged();
      })
      .catch((err) => alert(err.message));
  };

  // 削除（このカテゴリの支出も一緒に消えるので警告する）
  const handleDelete = (c) => {
    if (
      !window.confirm(
        `「${c.name}」を削除しますか？\n※このカテゴリの記録データも全て一緒に削除されます。`
      )
    )
      return;
    fetch(`${CAT_API}${c.id}/`, {
      method: "DELETE",
      headers: { Authorization: "Token " + token },
    })
      .then((res) => {
        if (!res.ok) throw new Error("削除に失敗しました");
        onChanged && onChanged();
      })
      .catch((err) => alert(err.message));
  };

  // 色スウォッチの共通描画
  const swatchRow = (selected, onPick) => (
    <div className="cm-swatches">
      {SWATCHES.map((color) => (
        <button
          key={color}
          type="button"
          className={"cm-swatch" + (selected === color ? " is-on" : "")}
          style={{ background: color }}
          onClick={() => onPick(color)}
        />
      ))}
    </div>
  );

  return (
    <div className="cmgr">
      {/* 追加フォーム */}
      <form className="cm-add" onSubmit={handleAdd}>
        <div className="cm-add-title">カテゴリを追加</div>
        {/* 収入 / 支出 の切り替え */}
        <div className="cm-kind">
          <button
            type="button"
            className={"cm-kind-btn" + (newKind === "expense" ? " is-on" : "")}
            onClick={() => setNewKind("expense")}
          >
            支出
          </button>
          <button
            type="button"
            className={"cm-kind-btn" + (newKind === "income" ? " is-on" : "")}
            onClick={() => setNewKind("income")}
          >
            収入
          </button>
        </div>
        <input
          className="cm-input"
          type="text"
          placeholder="カテゴリ名（例：ペット）"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        {swatchRow(newColor, setNewColor)}
        <button className="cm-add-btn" type="submit">
          ＋ 追加する
        </button>
      </form>

      {/* 一覧（上のトグルで選んだ種別のカテゴリだけ表示）*/}
      {[newKind].map((k) => {
        const list = categories.filter((c) => (c.kind || "expense") === k);
        if (list.length === 0) return null;
        return (
          <div key={k} className="cm-group">
            <div className="cm-group-title">
              {k === "income" ? "収入カテゴリ" : "支出カテゴリ"}
            </div>
            <div className="cm-list">
              {list.map((c) =>
                editId === c.id ? (
                  // 編集中の行
                  <div key={c.id} className="cm-row is-editing">
                    <input
                      className="cm-input"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                    {swatchRow(editColor, setEditColor)}
                    <div className="cm-row-actions">
                      <button className="cm-btn" onClick={() => setEditId(null)}>
                        やめる
                      </button>
                      <button
                        className="cm-btn is-primary"
                        onClick={() => handleSave(c.id)}
                      >
                        保存
                      </button>
                    </div>
                  </div>
                ) : (
                  // 通常の行
                  <div key={c.id} className="cm-row">
                    <span
                      className="cm-dot"
                      style={{ background: c.color || "#ccc" }}
                    >
                      <CategoryIcon name={c.name} />
                    </span>
                    <span className="cm-name">{c.name}</span>
                    <button className="cm-icon-btn" onClick={() => startEdit(c)}>
                      ✏️
                    </button>
                    <button
                      className="cm-icon-btn"
                      onClick={() => handleDelete(c)}
                    >
                      🗑️
                    </button>
                  </div>
                )
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default CategoryManager;
