import { getDday } from "../utils/dday.js";
import "../styles/summary.css";

export default function SummaryBar({ items = [], isLoggedIn }) {
  const diffs = items.map((it) => getDday(it.expiry).diff);
  const total = items.length;
  const expired = diffs.filter((d) => d < 0).length;
  const soon = diffs.filter((d) => d >= 0 && d <= 3).length;

  // 신선도: 정상 1점, 임박 0.5점, 경과 0점 → 100점 만점
  const score = total ? Math.round(((total - expired - soon) + soon * 0.5) / total * 100) : 0;
  const dots = Math.round(score / 20);

  const show = (v) => (isLoggedIn ? v : "-");

  return (
    <div className="summary-bar">
      <div className="summary-item">
        <p className="summary-label">❄ 냉장 온도</p>
        <p className="summary-value">3°C</p>
      </div>
      <div className="summary-item">
        <p className="summary-label">보유 식재료</p>
        <p className="summary-value">{show(`${total}개`)}</p>
      </div>
      <div className="summary-item">
        <p className="summary-label">유통기한 임박</p>
        <p className="summary-value warn">{show(`${soon}개`)}</p>
      </div>
      <div className="summary-item">
        <p className="summary-label">기한 경과</p>
        <p className="summary-value danger">{show(`${expired}개`)}</p>
      </div>
      <div className="summary-item">
        <p className="summary-label">신선도</p>
        <div className="summary-score">
          <p className="summary-value">{show(`${score}점`)}</p>
          {isLoggedIn && (
            <div className="summary-dots">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className={i < dots ? "dot on" : "dot"} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}