import { useEffect, useState } from "react";
import { recognizePhoto } from "../api/recognize.js";

let rowKey = 0;
const newRow = (item = {}) => ({
  key: ++rowKey,
  checked: true,
  type: item.type || "식재료",
  name: item.name || "",
  quantity: item.quantity ?? "", // 용량 확인 못 한 재료는 빈칸 → 사용자가 입력
  unit: item.unit || "개",
  expiry: "",
});

// 사진으로 재료 등록: 인식 결과 확인 → 유통기한만 입력 → 한 번에 등록
export default function PhotoRegisterModal({ file, onRetake, onClose, onAddMany }) {
  const [preview] = useState(() => URL.createObjectURL(file));
  const [status, setStatus] = useState("loading"); // loading | done | error
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // 미리보기 주소 정리
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  // 사진 인식
  useEffect(() => {
    let alive = true;
    setStatus("loading");
    recognizePhoto(file)
      .then((items) => {
        if (!alive) return;
        setRows(items.map(newRow));
        setStatus("done");
      })
      .catch((err) => {
        if (!alive) return;
        setError(err.message);
        setStatus("error");
      });
    return () => {
      alive = false;
    };
  }, [file]);

  function update(key, field, value) {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, [field]: value } : r)));
  }

  const selected = rows.filter((r) => r.checked);
  const needExpiry = (r) => r.type === "식재료" && !r.expiry;
  const needQty = (r) => !(Number(r.quantity) > 0);

  async function handleSubmit() {
    if (saving) return;
    if (selected.length === 0) return setError("등록할 재료를 선택해 주세요.");
    if (selected.some((r) => !r.name.trim())) return setError("재료 이름을 입력해 주세요.");
    if (selected.some(needQty)) return setError("수량을 입력해 주세요.");
    if (selected.some(needExpiry)) return setError("식재료의 유통기한을 입력해 주세요.");

    setSaving(true);
    setError("");
    try {
      await onAddMany(
        selected.map((r) => ({
          type: r.type,
          name: r.name.trim(),
          quantity: Number(r.quantity),
          unit: r.unit.trim() || "개",
          expiry: r.type === "식재료" ? r.expiry : "",
        }))
      );
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="pr-overlay" onClick={saving ? undefined : onClose}>
      <div className="pr-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pr-head">
          <h2>사진으로 재료 등록</h2>
          <button type="button" className="icon-btn" aria-label="닫기" onClick={onClose} disabled={saving}>✕</button>
        </div>

        <div className="pr-photo">
          <img src={preview} alt="올린 사진" />
          <div>
            {status === "loading" && <p className="pr-state">🔍 사진에서 재료를 찾는 중이에요...</p>}
            {status === "done" && rows.length > 0 && (
              <p className="pr-state">
                <b>{rows.length}개</b> 재료를 찾았어요. <b>유통기한</b>만 입력해 주세요.
                {rows.some((r) => r.quantity === "") && (
                  <span className="pr-sub">용량을 확인하지 못한 재료는 수량도 입력해 주세요.</span>
                )}
              </p>
            )}
            {status === "done" && rows.length === 0 && (
              <p className="pr-state">사진에서 등록할 재료를 찾지 못했어요. 아래에서 직접 추가해 주세요.</p>
            )}
            {status === "error" && <p className="pr-state error-text">{error}</p>}
            <button type="button" className="mini-btn" onClick={onRetake} disabled={saving}>다른 사진 올리기</button>
          </div>
        </div>

        {status === "done" && (
          <>
            <div className="pr-cols">
              <span />
              <span>종류</span>
              <span>이름</span>
              <span>수량</span>
              <span>단위</span>
              <span>유통기한</span>
            </div>

            <div className="pr-list">
              {rows.map((r) => (
                <div key={r.key} className={r.checked ? "pr-row" : "pr-row off"}>
                  <input
                    type="checkbox"
                    checked={r.checked}
                    onChange={(e) => update(r.key, "checked", e.target.checked)}
                    aria-label={`${r.name} 등록`}
                  />
                  <select className="input" value={r.type} onChange={(e) => update(r.key, "type", e.target.value)}>
                    <option value="식재료">식재료</option>
                    <option value="조미료">조미료</option>
                  </select>
                  <input className="input" value={r.name} onChange={(e) => update(r.key, "name", e.target.value)} />
                  <input
                    className={(r.checked && error && needQty(r)) || r.quantity === "" ? "input need" : "input"}
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder="수량"
                    value={r.quantity}
                    onChange={(e) => update(r.key, "quantity", e.target.value)}
                  />
                  <input className="input" value={r.unit} onChange={(e) => update(r.key, "unit", e.target.value)} />
                  {r.type === "식재료" ? (
                    <input
                      className={r.checked && error && needExpiry(r) ? "input need" : "input"}
                      type="date"
                      value={r.expiry}
                      onChange={(e) => update(r.key, "expiry", e.target.value)}
                    />
                  ) : (
                    <span className="pr-none">필요 없음</span>
                  )}
                </div>
              ))}
            </div>

            <button type="button" className="pr-add" onClick={() => setRows((prev) => [...prev, newRow()])}>
              + 직접 추가
            </button>
          </>
        )}

        {status === "done" && error && <p className="error">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={onClose} disabled={saving}>취소</button>
          <button
            type="button"
            className="btn primary"
            onClick={handleSubmit}
            disabled={status !== "done" || saving || selected.length === 0}
          >
            {saving ? "등록 중..." : `${selected.length}개 등록하기`}
          </button>
        </div>
      </div>
    </div>
  );
}