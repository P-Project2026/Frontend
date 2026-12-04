import { Link } from "react-router-dom";
import { getDday } from "../utils/dday.js";
import "../styles/expiring.css";

export default function ExpiringList({ items = [], loading = false }) {
  const list = items
    .map((it) => ({ ...it, diff: getDday(it.expiry).diff }))
    .filter((it) => it.diff <= 3)
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 4);

  function badgeText(diff) {
    if (diff < 0) return `D+${-diff}`;
    if (diff === 0) return "D-Day";
    return `D-${diff}`;
  }

  return (
    <div className="exp-card">
      {loading && <p className="exp-empty">불러오는 중...</p>}

      {!loading && list.length === 0 && (
        <p className="exp-empty">임박한 식재료가 없어요.</p>
      )}

      {!loading &&
        list.map((it) => (
          <div key={it.id} className="exp-row">
            <div>
              <p className="exp-name">{it.name} {it.emoji}</p>
              <p className="exp-amount">{it.quantity}{it.unit}</p>
            </div>
            <span className={`exp-badge ${it.diff < 0 ? "expired" : "soon"}`}>
              {badgeText(it.diff)}
            </span>
          </div>
        ))}

      <Link to="/ingredients" className="exp-more">냉장고 전체 보기 →</Link>
    </div>
  );
}