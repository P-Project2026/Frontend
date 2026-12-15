import { useEffect, useRef, useState } from "react";
import useAuth from "../hooks/useAuth.js";
import LoginRequired from "../components/LoginRequired.jsx";
import RecipeCard from "../components/RecipeCard.jsx";
import { fetchAiRecommendations } from "../api/recipes.js";
import "../styles/recipes.css";
import RecipeImportModal from "../components/RecipeImportModal.jsx";

// 칩을 누르면 요청 문장에 붙는 말
const CHIPS = {
  "임박 재료 먼저": "유통기한이 임박한 재료를 먼저 쓰는",
  "15분 요리": "15분 안에 만들 수 있는",
  "한 그릇 요리": "한 그릇으로 먹을 수 있는",
  "남은 재료로만": "지금 냉장고에 있는 재료로만 만드는",
};

export default function Recipes() {
  const { isLoggedIn } = useAuth();

  const [text, setText] = useState("");
  const [chips, setChips] = useState([]);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [importOpen, setImportOpen] = useState(false); // 내 레시피 등록 창
  const requestId = useRef(0); // 늦게 도착한 예전 응답 무시용

  // 입력 문장 + 칩 → user_query
  function buildQuery() {
    const parts = [text.trim(), ...chips.map((c) => CHIPS[c])].filter(Boolean);
    if (chips.length > 0 && !text.trim()) parts.push("요리 추천해줘");
    return parts.join(" ");
  }

  async function recommend(query) {
    const myId = ++requestId.current;
    setLoading(true);
    setError("");
    try {
      const result = await fetchAiRecommendations(query);
      if (myId === requestId.current) setList(result);
    } catch (err) {
      if (myId !== requestId.current) return;
      setList([]);
      if (err.status === 503 || err.status === 504) setError("AI 서버가 바빠요. 잠시 후 다시 시도해 주세요.");
      else if (err.status === 502) setError("추천을 불러오지 못했어요. 다시 시도해 주세요.");
      else setError(err.message);
    } finally {
      if (myId === requestId.current) setLoading(false);
    }
  }

  // 처음 들어오면 냉장고 재료 기준으로 한 번 추천
  useEffect(() => {
    if (isLoggedIn) recommend("");
  }, [isLoggedIn]); // eslint-disable-line react-hooks/exhaustive-deps

  function toggleChip(c) {
    setChips((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!isLoggedIn || loading) return;
    recommend(buildQuery());
  }

  return (
    <div className="recipes-page">
      <div className="rcp-head rcp-head-row">
        <div>
          <h1 className="rcp-title">AI 레시피 추천</h1>
          <p className="rcp-sub">내 냉장고 재료를 바탕으로 AI가 직접 메뉴를 추천합니다.</p>
        </div>
        {isLoggedIn && (
          <button type="button" className="rcp-add-btn" onClick={() => setImportOpen(true)}>
            + 내 레시피 등록
          </button>
        )}
      </div>

      <form className="ask-box" onSubmit={handleSubmit}>
        <h2 className="ask-title">👨‍🍳 오늘은 어떤 요리가 좋을까요?</h2>
        <div className="ask-row">
          <input
            className="ask-input"
            value={text}
            maxLength={500}
            onChange={(e) => setText(e.target.value)}
            placeholder="두부와 계란을 먼저 쓰고 싶어. 간단한 저녁 메뉴 추천해 줘."
          />
          <button className="ask-btn" type="submit" disabled={loading || !isLoggedIn}>
            {loading ? "추천 중..." : "추천받기"}
          </button>
        </div>
        <div className="chips">
          {Object.keys(CHIPS).map((c) => (
            <button
              key={c}
              type="button"
              className={chips.includes(c) ? "chip on" : "chip"}
              onClick={() => toggleChip(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </form>

      {!isLoggedIn ? (
        <div style={{ marginTop: 40 }}>
          <LoginRequired />
        </div>
      ) : (
        <>
          <div className="result-head">
            <div>
              <h2 className="result-title">AI가 추천하는 요리</h2>
              <p className="result-sub">현재 보유한 재료와 유통기한을 고려한 추천입니다.</p>
            </div>
            {!loading && list.length > 0 && (
              <div className="bubble-wrap">
                <span className="bubble-chef">👨‍🍳</span>
                <div className="bubble">
                  <b>요리 {list.length}가지를 골랐어요!</b>
                  {list[0].reason && <span>{list[0].reason}</span>}
                </div>
              </div>
            )}
          </div>

          {loading ? (
            <div className="rc-empty">AI가 레시피를 고르는 중이에요...</div>
          ) : error ? (
            <div className="rc-empty">
              {error}
              <br />
              <button type="button" className="chip" style={{ marginTop: 14 }} onClick={() => recommend(buildQuery())}>
                다시 시도
              </button>
            </div>
          ) : list.length === 0 ? (
            <div className="rc-empty">조건에 맞는 요리가 없어요. 요청을 바꾸거나 냉장고에 재료를 추가해 보세요.</div>
          ) : (
            <div className="rc-grid">
              {list.map((r, i) => (
                <RecipeCard key={r.recipe_id} recipe={r} best={i === 0} />
              ))}
            </div>
          )}
        </>
      )}
      <RecipeImportModal open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}