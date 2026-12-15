import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import UsedIngredientsModal from "../components/UsedIngredientsModal.jsx";
import SavingsPopup from "../components/SavingsPopup.jsx";
import { fetchRecipeDetail, completeRecipe, groupIngredients, newRequestId } from "../api/recipes.js";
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
  const [result, setResult] = useState(null); // 차감 성공 결과 → 절약액 팝업
  const savingRef = useRef(false); // 버튼 연타로 두 번 차감되는 것 막기
  const pendingRef = useRef(null); // 아직 성공 못 한 요리 완료 작업 { requestId, key }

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
    setResult(null);
    setModalError("");
    setOpen(true);
  }

  async function handleConfirm(usedList) {
    if (savingRef.current) return; // 이미 차감 중이면 무시
    savingRef.current = true;
    setSaving(true); // 버튼 비활성화
    setModalError("");

    // 같은 내용으로 다시 보내는 거면 같은 request_id, 내용이 바뀌었으면 새 request_id
    const key = JSON.stringify(usedList);
    if (!pendingRef.current || pendingRef.current.key !== key) {
      pendingRef.current = { requestId: newRequestId(), key };
    }
    const { requestId } = pendingRef.current;

    try {
      let res;
      for (let attempt = 1; ; attempt++) {
        try {
          res = await completeRecipe(recipe.recipe_id, usedList, requestId);
          break;
        } catch (err) {
          // 네트워크 오류·503은 같은 request_id로 한 번 더 자동 재시도 (중복 차감 안 됨)
          const retryable = !err.status || err.status === 503;
          if (retryable && attempt < 2) {
            await new Promise((r) => setTimeout(r, 1000));
            continue;
          }
          throw err;
        }
      }

      pendingRef.current = null; // 성공 → 다음 요리는 새 request_id
      setOpen(false);
      setResult(res);
      // 냉장고 조회 API 다시 호출 + 상세(보유량) 새로고침
      await Promise.all([fetchIngredients().catch(() => null), loadDetail()]);
    } catch (err) {
      if (err.status === 409) {
        // 보유량 부족 등 → 최신 재고로 다시 보여주고 사용량 재확인 (내용이 바뀌면 새 request_id)
        pendingRef.current = null;
        await loadDetail();
        setModalError(`${err.message} 최신 보유량으로 다시 확인해 주세요.`);
      } else if (!err.status || err.status === 503) {
        // request_id를 그대로 두고, 다시 누르면 같은 요청으로 재시도
        setModalError("연결이 불안정해요. 다시 눌러 주세요. (두 번 차감되지 않아요)");
      } else {
        pendingRef.current = null;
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

      {/* 요리 완료 후 절약액 팝업 (성공 응답 1번에 1번만 뜸) */}
      <SavingsPopup
        open={!!result}
        savings={result?.savings}
        dishName={recipe.canonical_dish}
        onClose={() => {
          setResult(null);
          setNotice("사용한 재료를 냉장고에서 뺐어요.");
        }}
      />
    </div>
  );
}