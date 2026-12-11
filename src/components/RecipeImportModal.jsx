import { useEffect, useRef, useState } from "react";
import { isMock, parseRecipeFromLink, parseRecipeFromPhoto, saveMyRecipe } from "../api/recipeImport.js";
import "../styles/recipe-import.css";

const MAX_MB = 10;
// 외부 API가 필요해서 아직 지원하지 않는 링크
const UNSUPPORTED = ["instagram.com", "tiktok.com"];

// 내 레시피 등록: 링크 또는 사진 → 자동 분석 → 확인·수정 → 저장
export default function RecipeImportModal({ open, onClose }) {
  const fileRef = useRef(null);

  const [tab, setTab] = useState("link"); // link | photo
  const [url, setUrl] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [step, setStep] = useState("input"); // input | loading | edit | done
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // 열 때마다 처음 상태로
  useEffect(() => {
    if (!open) return;
    setTab("link");
    setUrl("");
    setFile(null);
    setPreview("");
    setStep("input");
    setForm(null);
    setError("");
  }, [open]);

  // 미리보기 주소 정리
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  if (!open) return null;

  function pickFile(e) {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    if (!picked.type.startsWith("image/")) return setError("사진 파일만 올릴 수 있어요.");
    if (picked.size > MAX_MB * 1024 * 1024) return setError(`${MAX_MB}MB 이하 사진만 올릴 수 있어요.`);
    setError("");
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  }

  async function handleParse() {
    setError("");
    if (tab === "link") {
      let host = "";
      try {
        host = new URL(url.trim()).hostname;
      } catch {
        return setError("올바른 링크를 붙여넣어 주세요. (https://...)");
      }
      if (UNSUPPORTED.some((d) => host.endsWith(d))) {
        return setError("인스타그램·틱톡 링크는 아직 지원하지 않아요. 화면을 캡처해서 '사진으로 등록'을 이용해 주세요.");
      }
    } else if (!file) {
      return setError("레시피 사진을 올려 주세요.");
    }

    setStep("loading");
    try {
      const result = tab === "link" ? await parseRecipeFromLink(url.trim()) : await parseRecipeFromPhoto(file);
      if (result.ingredients.length === 0) result.ingredients.push({ name: "", amount: "" });
      if (result.steps.length === 0) result.steps.push({ desc: "" });
      setForm(result);
      setStep("edit");
    } catch (err) {
      setError(err.message);
      setStep("input");
    }
  }

  // 폼 수정 도우미
  const setField = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const setListItem = (list, idx, field, value) =>
    setForm((f) => ({ ...f, [list]: f[list].map((it, i) => (i === idx ? { ...it, [field]: value } : it)) }));
  const addListItem = (list, empty) => setForm((f) => ({ ...f, [list]: [...f[list], empty] }));
  const removeListItem = (list, idx) =>
    setForm((f) => ({ ...f, [list]: f[list].filter((_, i) => i !== idx) }));

  async function handleSave() {
    if (saving) return;
    if (!form.canonical_dish.trim()) return setError("요리 이름을 입력해 주세요.");
    if (!form.ingredients.some((i) => i.name.trim())) return setError("재료를 1개 이상 입력해 주세요.");
    if (!form.steps.some((s) => s.desc.trim())) return setError("조리 순서를 1개 이상 입력해 주세요.");

    setSaving(true);
    setError("");
    try {
      await saveMyRecipe(form);
      setStep("done");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ri-overlay" onClick={saving ? undefined : onClose}>
      <div className="ri-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ri-head">
          <div>
            <h2>내 레시피 등록</h2>
            <p>링크나 레시피 화면 캡처를 올리면 재료와 순서를 자동으로 채워 줘요.</p>
          </div>
          <button type="button" className="ri-close" onClick={onClose} disabled={saving} aria-label="닫기">✕</button>
        </div>

        {/* 1) 링크 / 사진 입력 */}
        {(step === "input" || step === "loading") && (
          <>
            <div className="ri-tabs">
              <button type="button" className={tab === "link" ? "on" : ""} onClick={() => { setTab("link"); setError(""); }}>
                🔗 링크로 등록
              </button>
              <button type="button" className={tab === "photo" ? "on" : ""} onClick={() => { setTab("photo"); setError(""); }}>
                📷 사진으로 등록
              </button>
            </div>

            {tab === "link" ? (
              <input
                className="ri-input"
                placeholder="레시피 링크를 붙여넣어 주세요 (예: https://www.10000recipe.com/...)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={step === "loading"}
              />
            ) : (
              <>
                <input ref={fileRef} type="file" accept="image/*" className="ri-file" onChange={pickFile} />
                {!file ? (
                  <button type="button" className="ri-drop" onClick={() => fileRef.current?.click()}>
                    <span className="ri-drop-icon">📷</span>
                    <b>레시피 사진 올리기</b>
                    <small>블로그·SNS 레시피 화면 캡처나 요리책 사진</small>
                  </button>
                ) : (
                  <div className="ri-picked">
                    <img src={preview} alt="레시피 사진" />
                    <div>
                      <p>{file.name}</p>
                      <button type="button" className="ri-mini" onClick={() => fileRef.current?.click()} disabled={step === "loading"}>
                        다른 사진
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {error && <p className="ri-error">{error}</p>}

            <div className="ri-actions">
              <button type="button" className="ri-btn ghost" onClick={onClose}>취소</button>
              <button type="button" className="ri-btn primary" onClick={handleParse} disabled={step === "loading"}>
                {step === "loading" ? "레시피 읽는 중..." : "레시피 불러오기"}
              </button>
            </div>
          </>
        )}

        {/* 2) 분석 결과 확인·수정 */}
        {step === "edit" && form && (
          <>
            <p className="ri-guide">✨ 레시피를 불러왔어요. 틀린 부분이 있으면 고친 뒤 등록해 주세요.</p>

            <label className="ri-label">요리 이름</label>
            <input className="ri-input" value={form.canonical_dish} onChange={(e) => setField("canonical_dish", e.target.value)} />

            <div className="ri-row3">
              <div>
                <label className="ri-label">조리 시간(분)</label>
                <input className="ri-input" type="number" min="0" value={form.cooking_time_min}
                  onChange={(e) => setField("cooking_time_min", e.target.value)} />
              </div>
              <div>
                <label className="ri-label">인분</label>
                <input className="ri-input" type="number" min="0" value={form.servings_num}
                  onChange={(e) => setField("servings_num", e.target.value)} />
              </div>
              <div>
                <label className="ri-label">난이도</label>
                <select className="ri-input" value={form.difficulty} onChange={(e) => setField("difficulty", e.target.value)}>
                  <option value="">선택</option>
                  <option value="아무나">아무나</option>
                  <option value="초급">초급</option>
                  <option value="중급">중급</option>
                  <option value="고급">고급</option>
                </select>
              </div>
            </div>

            <label className="ri-label">재료</label>
            {form.ingredients.map((ing, idx) => (
              <div key={idx} className="ri-ing">
                <input className="ri-input" placeholder="재료 이름" value={ing.name}
                  onChange={(e) => setListItem("ingredients", idx, "name", e.target.value)} />
                <input className="ri-input" placeholder="양 (예: 2개, 30g, 적당량)" value={ing.amount}
                  onChange={(e) => setListItem("ingredients", idx, "amount", e.target.value)} />
                <button type="button" className="ri-del" onClick={() => removeListItem("ingredients", idx)} aria-label="재료 삭제">✕</button>
              </div>
            ))}
            <button type="button" className="ri-add" onClick={() => addListItem("ingredients", { name: "", amount: "" })}>
              + 재료 추가
            </button>

            <label className="ri-label">조리 순서</label>
            {form.steps.map((s, idx) => (
              <div key={idx} className="ri-step">
                <span className="ri-num">{idx + 1}</span>
                <textarea className="ri-input" rows={2} value={s.desc}
                  onChange={(e) => setListItem("steps", idx, "desc", e.target.value)} />
                <button type="button" className="ri-del" onClick={() => removeListItem("steps", idx)} aria-label="순서 삭제">✕</button>
              </div>
            ))}
            <button type="button" className="ri-add" onClick={() => addListItem("steps", { desc: "" })}>
              + 순서 추가
            </button>

            {error && <p className="ri-error">{error}</p>}

            <div className="ri-actions">
              <button type="button" className="ri-btn ghost" onClick={() => setStep("input")} disabled={saving}>처음으로</button>
              <button type="button" className="ri-btn primary" onClick={handleSave} disabled={saving}>
                {saving ? "등록 중..." : "레시피 등록하기"}
              </button>
            </div>
          </>
        )}

        {/* 3) 완료 */}
        {step === "done" && (
          <div className="ri-done">
            <span>🎉</span>
            <h3>레시피를 등록했어요!</h3>
            <p>관리자가 확인한 뒤 AI 추천에 반영돼요.</p>
            {isMock && <p>(지금은 화면 확인용이라 실제로 저장되지는 않았어요.)</p>}
            <button type="button" className="ri-btn primary" onClick={onClose}>확인</button>
          </div>
        )}
      </div>
    </div>
  );
}