// 月切り替えバー（‹ 2026年7月 ›）。分析・家計簿など複数画面で共通利用。
// props: ym {y,m}, onPrev, onNext
import { CaretLeft, CaretRight } from "@phosphor-icons/react";

function MonthNav({ ym, onPrev, onNext }) {
  return (
    <div className="month-nav">
      <button className="month-nav-btn" onClick={onPrev} aria-label="前の月">
        <CaretLeft size={18} weight="bold" />
      </button>
      <span className="month-nav-label">
        {ym.y}年{ym.m}月
      </span>
      <button className="month-nav-btn" onClick={onNext} aria-label="次の月">
        <CaretRight size={18} weight="bold" />
      </button>
    </div>
  );
}

export default MonthNav;
