// カテゴリ名から統一アイコン（Phosphor）を表示する部品。
// 絵文字の代わりに使い、丸背景の中に白/茶の線アイコンとして置く。
import {
  ForkKnife,
  Bus,
  GameController,
  House,
  TShirt,
  Basket,
  Coffee,
  FirstAidKit,
  Sparkle,
  Users,
  GraduationCap,
  Wallet,
} from "@phosphor-icons/react";

// 名前に含まれる語 → アイコン（部分一致・上から順に判定）
const TABLE = [
  [["食", "ごはん", "グルメ"], ForkKnife],
  [["交通", "バス", "電車", "通信"], Bus],
  [["娯楽", "遊", "ゲーム", "趣味"], GameController],
  [["住", "家賃", "光熱", "水道"], House],
  [["衣", "服"], TShirt],
  [["日用", "雑貨"], Basket],
  [["嗜好", "カフェ", "コーヒー", "お酒"], Coffee],
  [["医療", "健康", "病院"], FirstAidKit],
  [["美容", "コスメ"], Sparkle],
  [["交際"], Users],
  [["教養", "教育"], GraduationCap],
];

function pick(name = "") {
  for (const [keys, Icon] of TABLE) {
    if (keys.some((k) => name.includes(k))) return Icon;
  }
  return Wallet; // 該当なし
}

// props: name, size, color, weight
function CategoryIcon({ name = "", size = 22, color = "#4a3e35", weight = "bold" }) {
  const Icon = pick(name);
  return <Icon size={size} color={color} weight={weight} />;
}

export default CategoryIcon;
