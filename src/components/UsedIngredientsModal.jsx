import { useEffect, useState } from "react";

// 소수 2자리까지 (0.30000004 → 0.3)
function round(n) {
  return Math.round(n * 100) / 100;
}

// 단위별 +/− 간격
function stepOf(unit) {
  if (unit === "g" || unit === "ml") return 10;
  if (unit === "개") return 1;
  return 0.5; // 모, 컵 등
}

// 사용한 재료 확인 팝업
// ingredients: 레시피 상세 API의 ingredients[] 그대로
export default function UsedIngredientsModal({ open, ingredients = [], saving, error, onClose, onConfirm }) {
  const [used, setUsed] = useState({});

  // 차감 대상: 보유량 > 0 이고 조미료가 아닌 재료
  const targets = ingredients.filter((i) => Number(i.owned_quantity) > 0 && !i.is_seasoning);
  const notOwned = ingredients.filter(
    (i) => !i.is_seasoning && Number(i.owned_quantity) <= 0 && i.status !== "adjustable"
  );
  const seasonings = ingredients.filter(
    (i) => !targets.includes(i) && !notOwned.includes(i)
  );

  // 열릴 때(또는 최신 재고로 바뀔 때) 초기 사용량 = min(보유량, 필요량)
  useEffect(() => {
    if (!open) return;
    const init = {};
    targets.forEach((i) => {
      const have = Number(i.display_owned_quantity);
      const need = Number(i.display_required_quantity);
      init[i.ingredient_id] = round(Math.min(have, need));
    });
    setUsed(init);
  }, [open, ingredients]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;

  function change(i, value) {
    const have = Number(i.display_owned_quantity);
    const v = Math.max(0, Math.min(have, Number(value) || 0));
    setUsed((prev) => ({ ...prev, [i.ingredient_id]: round(v) }));
  }

  // 서버로 보낼 목록 (사용량 0은 빼기)
  const usedList = targets
    .filter((i) => (used[i.ingredient_id] || 0) > 0)
    .map((i) => ({
      ingredient_id: i.ingredient_id,
      used_quantity: used[i.ingredient_id],
      unit: i.display_unit,
    }));

  return (
    <div className="ud-overlay" onClick={saving ? undefined : onClose}>
      <div className="ud-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ud-head">
          <h2 className="ud-title">사용한 재료 확인</h2>
          <button className="ud-close" onClick={onClose} disabled={saving} aria-label="닫기">✕</button>
        </div>
        <p className="ud-sub">레시피대로 채워 뒀어요. 실제로 쓴 만큼 고쳐 주세요.</p>

        {targets.length > 0 && (
          <div className="ud-cols">
            <span>재료</span>
            <span>사용량</span>
            <span>남는 양</span>
          </div>
        )}

        {targets.map((i) => {
          const have = Number(i.display_owned_quantity);
          const need = Number(i.display_required_quantity);
          const u = used[i.ingredient_id] ?? 0;
          const left = round(have - u);
          return (
            <div key={i.ingredient_id} className="ud-row">
              <div>
                <p className="ud-name">{i.name}</p>
                <p className="ud-have">
                  레시피 {need}{i.display_unit} · 보유 {have}{i.display_unit}
                </p>
                {need > have && <p className="ud-warn">보유량만큼만 뺄 수 있어요</p>}
              </div>

              <div className="ud-stepper">
                <button type="button" onClick={() => change(i, u - stepOf(i.display_unit))} disabled={u <= 0 || saving}>−</button>
                <input type="number" value={u} onChange={(e) => change(i, e.target.value)} disabled={saving} />
                <span className="ud-unit">{i.display_unit}</span>
                <button type="button" onClick={() => change(i, u + stepOf(i.display_unit))} disabled={u >= have || saving}>+</button>
              </div>

              <span className={left <= 0 ? "ud-left all" : "ud-left"}>
                {left <= 0 ? "다 써요" : `${left}${i.display_unit} 남음`}
              </span>
            </div>
          );
        })}

        {(notOwned.length > 0 || seasonings.length > 0) && (
          <>
            <p className="ud-skip-title">차감하지 않는 재료</p>
            {notOwned.map((i) => (
              <div key={i.ingredient_id} className="ud-skip miss">
                <span><b>+ {i.name}</b><small>냉장고에 없는 재료</small></span>
                <span className="ud-skip-right">차감 안 함</span>
              </div>
            ))}
            {seasonings.length > 0 && (
              <div className="ud-skip taste">
                <span><b>– {seasonings.map((i) => i.name).join(" · ")}</b></span>
                <span className="ud-skip-right">조미료·취향껏 · 차감 안 함</span>
              </div>
            )}
          </>
        )}

        {error && <p className="ud-error">{error}</p>}

        <div className="ud-actions">
          <button className="ud-cancel" onClick={onClose} disabled={saving}>취소</button>
          <button
            className="ud-ok"
            onClick={() => onConfirm(usedList)}
            disabled={saving || usedList.length === 0}
          >
            {saving ? "빼는 중..." : "냉장고에서 빼기"}
          </button>
        </div>
      </div>
    </div>
  );
}