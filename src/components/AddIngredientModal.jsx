import { useEffect, useRef, useState } from "react";
import { addDays } from "../utils/dday.js";
import { QUICK_SEASONINGS, EMOJI_MAP } from "../data/mockIngredients.js";
import PhotoUpload from "./PhotoUpload.jsx";

// 03 재료 추가 팝업 (식재료 모드 / 조미료 모드)
export default function AddIngredientModal({ open, initialType = "식재료", onClose, onAdd, onAddMany }) {
  const [type, setType] = useState(initialType);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");
  const [expiry, setExpiry] = useState("");
  const [error, setError] = useState("");

  const datePickerRef = useRef(null);

  // 숫자만 쳐도 2026-12-05 형식으로 자동 변환
  const formatDate = (value) => {
    const d = value.replace(/\D/g, "").slice(0, 8);
    if (d.length <= 4) return d;
    if (d.length <= 6) return `${d.slice(0, 4)}-${d.slice(4)}`;
    return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`;
  };

  // 팝업이 열릴 때마다 입력값 초기화
  useEffect(() => {
    if (!open) return;
    setType(initialType);
    setName("");
    setEmoji("");
    setQuantity("");
    setUnit("");
    setExpiry("");
    setError("");
  }, [open, initialType]);

  // Esc 키로 닫기
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isFood = type === "식재료";

  const pickQuickFood = (food) => {
    setName(food.name);
    setEmoji(food.emoji);
    setUnit(food.unit);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return setError(`${isFood ? "식재료" : "조미료"} 이름을 입력해 주세요.`);

    if (!isFood) {
      onAdd({ type: "조미료", name: trimmed });
      return;
    }
    if (!(Number(quantity) > 0)) return setError("수량을 1 이상으로 입력해 주세요.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(expiry)) return setError("유통기한을 YYYY-MM-DD 형식으로 입력해 주세요.");

    onAdd({
      type: "식재료",
      name: trimmed,
      emoji: EMOJI_MAP[trimmed] || "",
      quantity: Number(quantity),
      unit,
      expiry,
    });
  };

  return (
    // 바깥 어두운 배경을 누르면 닫힘
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="modal-head">
        <PhotoUpload onAddMany={onAddMany} />
          <div>
            <h2>재료 추가</h2>
            <p className="muted">냉장고에 보관할 재료를 등록하세요.</p>
          </div>
          <button type="button" className="icon-btn" aria-label="닫기" onClick={onClose}>✕</button>
        </div>

        <label className="field-label">종류</label>
        <div className="segmented">
          {["식재료", "조미료"].map((t) => (
            <button
              key={t}
              type="button"
              className={type === t ? "seg active" : "seg"}
              onClick={() => { setType(t); setError(""); }}
            >
              {t === "식재료" ? "🥕 식재료" : "🧂 조미료"}
            </button>
          ))}
        </div>

        <label className="field-label" htmlFor="ing-name">{isFood ? "식재료 이름" : "조미료 이름"}</label>
        <input
          id="ing-name"
          className="input"
          placeholder={isFood ? "예: 두부" : "예: 간장"}
          value={name}
          onChange={(e) => { setName(e.target.value); setEmoji(""); }}
          autoFocus
        />

        {!isFood && (
          <>
            <p className="hint">많이 쓰는 조미료</p>
            <div className="chips">
              {QUICK_SEASONINGS.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => setName(s)}>
                  {s}
                </button>
              ))}
            </div>
          </>
        )}

        {isFood ? (
          <>
            <div className="row-2">
              <div>
                <label className="field-label" htmlFor="ing-qty">수량</label>
                <input
                  id="ing-qty"
                  className="input"
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="ing-unit">단위</label>
                <input
                  id="ing-unit"
                  className="input"
                  placeholder="개 / 팩 / g / kg"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                />
              </div>
            </div>

            <div className="label-row">
              <label className="field-label" htmlFor="ing-expiry">유통기한</label>
              {[3, 7, 14].map((n) => (
                <button key={n} type="button" className="mini-btn" onClick={() => setExpiry(addDays(n))}>
                  +{n}일
                </button>
              ))}
            </div>
            <div className="date-wrap">
              <input
                id="ing-expiry"
                className="input"
                placeholder="YYYY-MM-DD"
                inputMode="numeric"
                value={expiry}
                onChange={(e) => setExpiry(formatDate(e.target.value))}
              />
              <button
                type="button"
                className="date-btn"
                aria-label="달력에서 날짜 고르기"
                onClick={() => datePickerRef.current?.showPicker?.()}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
                  <path d="M3.5 10h17M8 3v4M16 3v4" />
                </svg>
              </button>
              {/* 화면엔 안 보이는 진짜 달력 */}
              <input
                ref={datePickerRef}
                className="date-hidden"
                type="date"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(e) => setExpiry(e.target.value)}
              />
            </div>
          </>
        ) : (
          <p className="info-box">ⓘ 조미료는 수량·유통기한 없이 있는지만 체크해요.</p>
        )}

        {error && <p className="error">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={onClose}>취소</button>
          <button type="submit" className="btn primary">등록하기</button>
        </div>
      </form>
    </div>
  );
}
