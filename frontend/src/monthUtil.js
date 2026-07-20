// 月（年月）を扱う共通ヘルパー
export const pad2 = (n) => String(n).padStart(2, "0");

// {y, m} → "2026-07"
export const ymStr = (ym) => `${ym.y}-${pad2(ym.m)}`;

// 今月の {y, m}
export const currentYm = () => {
  const n = new Date();
  return { y: n.getFullYear(), m: n.getMonth() + 1 };
};

// {y, m} を delta ヶ月ずらす（-1で先月、+1で来月）
export const shiftYm = (ym, delta) => {
  const d = new Date(ym.y, ym.m - 1 + delta, 1);
  return { y: d.getFullYear(), m: d.getMonth() + 1 };
};

// 先月の "2026-06"
export const prevYmStr = (ym) => ymStr(shiftYm(ym, -1));
