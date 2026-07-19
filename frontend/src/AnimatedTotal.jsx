// 合計金額を 0 から目標値へカウントアップ表示する部品
import { useEffect } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";

// props で親から total（合計金額）を受け取る
function AnimatedTotal({ total }) {
  // count: アニメーションできる特別な数値（最初は0）
  const count = useMotionValue(0);
  // rounded: count を「整数＋カンマ区切り」の表示用文字列に変換
  const rounded = useTransform(count, (v) => Math.round(v).toLocaleString());

  // total が変わるたびに、count を今の値から total まで滑らかに動かす
  useEffect(() => {
    const controls = animate(count, total, { duration: 0.8 });
    return () => controls.stop(); // 途中で変わったら前のアニメを止める（お掃除）
  }, [total]);

  return (
    <div style={{ fontSize: "2rem", fontWeight: "bold" }}>
      今月の支出：<motion.span>{rounded}</motion.span> 円
    </div>
  );
}

export default AnimatedTotal;
