import { useEffect, useState } from "react";
import { parseAmount } from "../utils/recipeMatch.js";

// 소수점 정리 (0.30000004 → 0.3)
function round(n) {
  return Math.round(n * 100) / 100;
}

export default function UsedIngredientsModal({ open, owned, missing, taste, saving, onClose, onConfirm }) {
  const [used, setUsed] = useState({});

  // 열릴 때 레시피 양으로 기본값 채우기 (보유량보다 많으면 보유량까지)
  useEffect(() => {
    if (!open) return;
    const init = {};
    owned.forEach((o) => {
      init[o.name] = round(Math.min(parseAmount(o.amount), o.item.quantity));
    });
    setUsed(init);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;

  function stepOf(o) {
    return o.item.unit === "g" || o.item.unit === "ml" ? 10 : 1;
  }

  function change(o, value) {
    const v = Math.max(0, Math.min(o.item.quantity, Number(value) || 0));
    setUsed((prev) => ({ ...prev, [o.name]: round(v) }));
  }

  return (
    <div className="ud-overlay" onClick={saving ? undefined : onClose}>
      <div className="ud-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ud-head">
          <h2 className="ud-title">사용한 재료 확인</h2>
          <button className="ud-close" onClick={onClose} disabled={saving} aria-label="닫기">✕</button>
        </div>
        <p className="ud-sub">실제로 사용한 만큼만 냉장고에서 빼 드려요.</p>

        {owned.length > 0 && (
          <div className="ud-cols">
            <span>재료</span>
            <span>사용량</span>
            <span>남는 양</span>
          </div>
        )}

        {owned.map((o) => {
          const u = used[o.name] ?? 0;
          const left = round(o.item.quantity - u);
          return (
            <div key={o.name} className="ud-row">
              <div>
                <p className="ud-name">{o.item.emoji} {o.name}</p>
                <p className="ud-have">보유 {o.item.quantity}{o.item.unit}</p>
              </div>

              <div className="ud-stepper">
                <button type="button" onClick={() => change(o, u - stepOf(o))} disabled={u <= 0 || saving}>−</button>
                <input type="number" value={u} onChange={(e) => change(o, e.target.value)} disabled={saving} />
                <span className="ud-unit">{o.item.unit}</span>
                <button type="button" onClick={() => change(o, u + stepOf(o))} disabled={u >= o.item.quantity || saving}>+</button>
              </div>

              <span className={left <= 0 ? "ud-left all" : "ud-left"}>
                {left <= 0 ? "다 써요" : `${left}${o.item.unit} 남음`}
              </span>
            </div>
          );
        })}

        {(missing.length > 0 || taste.length > 0) && (
          <>
            <p className="ud-skip-title">차감하지 않는 재료</p>
            {missing.map((m) => (
              <div key={m.name} className="ud-skip miss">
                <span><b>+ {m.name}</b><small>냉장고에 없는 재료</small></span>
                <span className="ud-skip-right">차감 안 함</span>
              </div>
            ))}
            {taste.length > 0 && (
              <div className="ud-skip taste">
                <span><b>– {taste.map((t) => t.name).join(" · ")}</b></span>
                <span className="ud-skip-right">취향껏 · 차감 안 함</span>
              </div>
            )}
          </>
        )}

        <div className="ud-actions">
          <button className="ud-cancel" onClick={onClose} disabled={saving}>취소</button>
          <button
            className="ud-ok"
            onClick={() => onConfirm(used)}
            disabled={saving || owned.length === 0}
          >
            {saving ? "빼는 중..." : "냉장고에서 빼기"}
          </button>
        </div>
      </div>
    </div>
  );
}