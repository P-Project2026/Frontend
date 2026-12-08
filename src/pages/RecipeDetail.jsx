import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import UsedIngredientsModal from "../components/UsedIngredientsModal.jsx";
import { fetchRecipeDetail, completeRecipe, groupIngredients } from "../api/recipes.js";
import { fetchIngredients } from "../api/ingredients.js";
import "../styles/recipe-detail.css";

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fromAi = location.state || {}; // 추천 페이지에서 넘겨준 { reason, badges }
  const { isLoggedIn } = useAuth();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [notice, setNotice] = useState("");
  const savingRef = useRef(false); // 버튼 연타로 두 번 차감되는 것 막기

  // 레시피 상세 불러오기 (보유량 비교 포함)
  const loadDetail = useCallback(async () => {
    try {
      const data = await fetchRecipeDetail(id);
      setRecipe(data);
      setLoadError("");
    } catch (err) {
      setLoadError(err.status === 404 ? "레시피를 찾을 수 없어요." : err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    setLoading(true);
    loadDetail();
  }, [isLoggedIn, loadDetail]); // eslint-disable-line react-hooks/exhaustive-deps

  function openModal() {
    setNotice("");
    setModalError("");
    setOpen(true);
  }

  async function handleConfirm(usedList) {
    if (savingRef.current) return; // 이미 차감 중이면 무시
    savingRef.current = true;
    setSaving(true); // 버튼 비활성화
    setModalError("");

    try {
      const res = await completeRecipe(recipe.recipe_id, usedList);
      setOpen(false);
      setNotice(res?.message || "식재료 차감이 완료되었어요.");
      // 냉장고 조회 API 다시 호출 + 상세(보유량) 새로고침
      await Promise.all([fetchIngredients().catch(() => null), loadDetail()]);
    } catch (err) {
      if (err.status === 409) {
        // 보유량 부족 → 최신 재고로 다시 보여주고 사용량 재확인
        await loadDetail();
        setModalError(`${err.message} 최신 보유량으로 다시 확인해 주세요.`);
      } else if (err.status === 503) {
        setModalError("다른 작업이 진행 중이에요. 잠시 후 다시 시도해 주세요.");
      } else if (!err.status) {
        // 응답 유실 → 자동으로 다시 보내지 않고 재고부터 확인
        setOpen(false);
        await loadDetail();
        setNotice("응답을 받지 못했어요. 재고가 줄었는지 확인한 뒤 다시 시도해 주세요.");
      } else {
        setModalError(err.message);
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rd-page">
        <p className="rd-notfound">레시피를 불러오는 중...</p>
      </div>
    );
  }

  if (loadError || !recipe) {
    return (
      <div className="rd-page">
        <Link to="/recipes" className="rd-back">← 추천 목록으로</Link>
        <p className="rd-notfound">{loadError || "레시피를 찾을 수 없어요."}</p>
      </div>
    );
  }

  const { owned, missing, adjustable } = groupIngredients(recipe.ingredients);
  const total = owned.length + missing.length;
  const fromRecommend = fromAi.reason || fromAi.badges?.length > 0;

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
            {recipe.thumbnail_url ? (
              <img src={recipe.thumbnail_url} alt={recipe.canonical_dish} />
            ) : (
              <span>🍽️</span>
            )}
          </div>

          <div className="rd-ing-head">
            <h2 className="rd-section">필요 재료</h2>
            <span className="rd-count">보유 {owned.length}/{total}</span>
          </div>

          {owned.length > 0 && (
            <>
              <p className="rd-group own">보유 재료</p>
              {owned.map((i) => (
                <div key={i.ingredient_id} className="rd-ing own">
                  <span><b>✓</b> {i.name}</span>
                  <span>{i.display_quantity}</span>
                </div>
              ))}
            </>
          )}

          {missing.length > 0 && (
            <>
              <p className="rd-group miss">부족 재료</p>
              {missing.map((i) => (
                <div key={i.ingredient_id} className="rd-ing miss">
                  <span><b>+</b> {i.name}</span>
                  <span>
                    {i.display_quantity}{" "}
                    <em>{Number(i.owned_quantity) > 0 ? "일부 보유" : "부족"}</em>
                  </span>
                </div>
              ))}
            </>
          )}

          {adjustable.length > 0 && (
            <>
              <p className="rd-group">양 조절 재료</p>
              <div className="rd-ing taste">
                <span><b>–</b> {adjustable.map((i) => i.name).join(" · ")}</span>
                <span>취향껏</span>
              </div>
            </>
          )}
        </div>

        {/* 오른쪽: 이름 + 설명 + 조리 방법 */}
        <div className="rd-right">
          <h2 className="rd-name">{recipe.canonical_dish}</h2>
          <div className="rd-tags">
            {fromRecommend && <span className="rd-tag ai">AI 추천</span>}
            {(fromAi.badges || []).map((b) => (
              <span key={b} className="rd-tag urgent">{b}</span>
            ))}
          </div>
          <p className="rd-summary">{fromAi.reason || "내 냉장고 재료와 비교한 레시피예요."}</p>
          <div className="rd-meta">
            <span>⏱ {recipe.cooking_time_min}분</span>
            <span>난이도 {recipe.difficulty}</span>
            <span>{recipe.servings_num}인분</span>
          </div>

          <h2 className="rd-section rd-steps-title">조리 방법</h2>
          <ol className="rd-steps">
            {(recipe.steps || []).map((s) => (
              <li key={s.step} className="rd-step">
                <span className="rd-num">{s.step}</span>
                <span className="rd-step-text">{s.desc}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* 아래 버튼 */}
        <div className="rd-actions">
          {notice && <p className="rd-notice">{notice}</p>}
          <div className="rd-btns">
            <button className="rd-done" onClick={openModal}>요리 완료! 재료 차감하기</button>
            <Link to="/recipes" className="rd-other">다른 레시피 보기</Link>
          </div>
          <p className="rd-hint">
            완료를 누르면 <b>실제로 사용한 양</b>을 확인하고 고칠 수 있어요.
          </p>
        </div>
      </div>

      <UsedIngredientsModal
        open={open}
        ingredients={recipe.ingredients}
        saving={saving}
        error={modalError}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}