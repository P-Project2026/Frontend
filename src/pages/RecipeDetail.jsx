import { useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import useIngredients from "../hooks/useIngredients.js";
import UsedIngredientsModal from "../components/UsedIngredientsModal.jsx";
import { mockRecipes } from "../data/mockRecipes.js";
import { splitIngredients, mostUrgent } from "../utils/recipeMatch.js";
import { deductIngredient } from "../api/ingredients.js";
import "../styles/recipe-detail.css";

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fromAi = location.state || {}; // 추천 페이지에서 넘겨준 { reason, badge }
  const { isLoggedIn } = useAuth();
  const { items, reload } = useIngredients(isLoggedIn);

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const savingRef = useRef(false); // 버튼 연타로 두 번 차감되는 것 막기

  const recipe = mockRecipes.find((r) => String(r.id) === String(id));

  if (!recipe) {
    return (
      <div className="rd-page">
        <Link to="/recipes" className="rd-back">← 추천 목록으로</Link>
        <p className="rd-notfound">레시피를 찾을 수 없어요.</p>
      </div>
    );
  }

  const { owned, missing, taste } = splitIngredients(recipe, items);
  const urgent = mostUrgent(owned);
  const total = owned.length + missing.length;

  function handleComplete() {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    setNotice("");
    setOpen(true);
  }

  async function handleConfirm(usedMap) {
    if (savingRef.current) return; // 이미 차감 중이면 무시
    savingRef.current = true;
    setSaving(true); // 버튼 비활성화

    try {
      for (const o of owned) {
        const u = usedMap[o.name] || 0;
        if (u > 0) await deductIngredient(o.item, u);
      }
      setOpen(false);
      setNotice("사용한 재료를 냉장고에서 뺐어요.");
    } catch (err) {
      setNotice(err.message);
    } finally {
      await reload(); // 냉장고 조회 API 다시 호출 → 바뀐 수량 반영
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <div className="rd-page">
      <Link to="/recipes" className="rd-back">← 추천 목록으로</Link>
      <div className="rd-head">
        <h1 className="rd-title">레시피 상세</h1>
        <p className="rd-sub">AI가 추천한 요리의 재료와 조리 순서를 확인하세요.</p>
      </div>

      <div className="rd-card">
        {/* 왼쪽: 사진 + 필요 재료 */}
        <div className="rd-left">
          <div className="rd-thumb">
            {recipe.image ? <img src={recipe.image} alt={recipe.name} /> : <span>{recipe.emoji}</span>}
          </div>

          <div className="rd-ing-head">
            <h2 className="rd-section">필요 재료</h2>
            {isLoggedIn && <span className="rd-count">보유 {owned.length}/{total}</span>}
          </div>

          {owned.length > 0 && (
            <>
              <p className="rd-group own">보유 재료</p>
              {owned.map((o) => (
                <div key={o.name} className="rd-ing own">
                  <span><b>✓</b> {o.name}</span>
                  <span>{o.amount}</span>
                </div>
              ))}
            </>
          )}

          {missing.length > 0 && (
            <>
              <p className="rd-group miss">부족 재료</p>
              {missing.map((m) => (
                <div key={m.name} className="rd-ing miss">
                  <span><b>+</b> {m.name}</span>
                  <span>{m.amount} <em>부족</em></span>
                </div>
              ))}
            </>
          )}

          {taste.length > 0 && (
            <>
              <p className="rd-group">양 조절 재료</p>
              <div className="rd-ing taste">
                <span><b>–</b> {taste.map((t) => t.name).join(" · ")}</span>
                <span>취향껏</span>
              </div>
            </>
          )}
        </div>

        {/* 오른쪽: 이름 + 설명 + 조리 방법 */}
        <div className="rd-right">
          <h2 className="rd-name">{recipe.name}</h2>
          <div className="rd-tags">
            <span className="rd-tag ai">AI 추천</span>
            {fromAi.badge ? (
              <span className="rd-tag urgent">{fromAi.badge}</span>
            ) : (
              urgent && (
                <span className="rd-tag urgent">
                  {urgent.diff === 0 ? "D-Day" : `D-${urgent.diff}`} {urgent.name} 사용
                </span>
              )
            )}
          </div>
          <p className="rd-summary">{fromAi.reason || recipe.summary}</p>
          <div className="rd-meta">
            <span>⏱ {recipe.time}분</span>
            <span>난이도 {recipe.level}</span>
            <span>{recipe.servings}인분</span>
          </div>

          <h2 className="rd-section rd-steps-title">조리 방법</h2>
          <ol className="rd-steps">
            {(recipe.steps || []).map((s, i) => (
              <li key={i} className="rd-step">
                <span className="rd-num">{i + 1}</span>
                <span className="rd-step-text">{s.text}</span>
                {s.min && <span className="rd-timer">⏱ {s.min}분</span>}
              </li>
            ))}
          </ol>
        </div>

        {/* 아래 버튼 */}
        <div className="rd-actions">
          {notice && <p className="rd-notice">{notice}</p>}
          <div className="rd-btns">
            <button className="rd-done" onClick={handleComplete}>요리 완료! 재료 차감하기</button>
            <Link to="/recipes" className="rd-other">다른 레시피 보기</Link>
          </div>
          <p className="rd-hint">
            완료를 누르면 <b>실제로 사용한 양</b>을 확인하고 고칠 수 있어요.
          </p>
        </div>
      </div>

      <UsedIngredientsModal
        open={open}
        owned={owned}
        missing={missing}
        taste={taste}
        saving={saving}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}