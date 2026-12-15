import { josa } from "../utils/dday.js";
import "../styles/savings-popup.css";

const won = (n) => `${n.toLocaleString("ko-KR")}원`;

// 요리 완료 후 절약액 팝업 (요리 완료 API 응답의 savings 그대로 사용)
// savings: { canonical_dish, market_price_krw, home_cost_krw, saved_krw, usage_ratio } 또는 null
export default function SavingsPopup({ open, savings, dishName, onClose }) {
  if (!open) return null;

  const dish = savings?.canonical_dish || dishName || "오늘 요리";
  const market = savings?.market_price_krw;
  const home = savings?.home_cost_krw;
  const saved = savings?.saved_krw; // null = 계산 불가, 0 = 정상 값

  return (
    <div className="sp-overlay" onClick={onClose}>
      <div className="sp-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="sp-close" onClick={onClose} aria-label="닫기">✕</button>

        {/* 동전 아이콘 */}
        <div className="sp-icon" aria-hidden="true">
          <span className="sp-plus left">+</span>
          <span className="sp-coin">₩</span>
          <span className="sp-plus right">+</span>
        </div>

        {saved == null ? (
          <>
            <h2 className="sp-title">요리 완료! 맛있게 드세요 🍽️</h2>
            <p className="sp-text">
              사용한 재료를 냉장고에서 뺐어요.
              <br />
              가격 정보가 부족해서 이번 요리의 절약액은 계산할 수 없어요.
            </p>
          </>
        ) : (
          <>
            <h2 className="sp-title">오늘도 알뜰하게 한 끼!</h2>
            {market != null && home != null && (
              <>
                <p className="sp-text">밖에서 사 먹으면 {won(market)}이었을</p>
                <p className="sp-strong">
                  {dish}{josa(dish, "을", "를")} {won(home)}에 만들었어요!
                </p>
              </>
            )}
            <div className="sp-box">
              <p className="sp-box-label">오늘의 절약 금액</p>
              <p className="sp-box-money">{won(saved)}</p>
            </div>
            <p className="sp-note">AI 추정 가격과 식재료 사용량을 기반으로 계산한 예상 금액입니다.</p>
          </>
        )}

        <button type="button" className="sp-ok" onClick={onClose}>확인</button>
      </div>
    </div>
  );
}