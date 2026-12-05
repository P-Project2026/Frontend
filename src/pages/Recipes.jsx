import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth.js";
import useIngredients from "../hooks/useIngredients.js";
import LoginRequired from "../components/LoginRequired.jsx";
import RecipeCard from "../components/RecipeCard.jsx";
import { mockRecipes } from "../data/mockRecipes.js";
import { recommendRecipes } from "../utils/recommend.js";
import "../styles/recipes.css";

const CHIPS = ["임박 재료 먼저", "15분 요리", "한 그릇 요리", "남은 재료로만"];

export default function Recipes() {
  const { isLoggedIn } = useAuth();
  const { items, loading } = useIngredients(isLoggedIn);

  const [text, setText] = useState("");
  const [chips, setChips] = useState([]);
  const [result, setResult] = useState(null);
  const [thinking, setThinking] = useState(false);

  // 재료 불러오면 처음 추천 한 번 보여주기
  useEffect(() => {
    if (isLoggedIn && !loading) {
      setResult(recommendRecipes(mockRecipes, items, { chips: [] }));
    }
  }, [isLoggedIn, loading, items]);

  function toggleChip(c) {
    setChips((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  function handleRecommend(e) {
    e.preventDefault();
    if (!isLoggedIn) return;
    setThinking(true);
    // TODO(백엔드 연결): AI 추천 API 나오면 여기서 호출
    setTimeout(() => {
      setResult(recommendRecipes(mockRecipes, items, { text, chips }));
      setThinking(false);
    }, 700);
  }

  return (
    <div className="recipes-page">
      <div className="rcp-head">
        <h1 className="rcp-title">AI 레시피 추천</h1>
        <p className="rcp-sub">내 냉장고 재료를 바탕으로 AI가 직접 메뉴를 추천합니다.</p>
      </div>

      {/* 질문 박스 */}
      <form className="ask-box" onSubmit={handleRecommend}>
        <h2 className="ask-title">👨‍🍳 오늘은 어떤 요리가 좋을까요?</h2>
        <div className="ask-row">
          <input
            className="ask-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="두부와 계란을 먼저 쓰고 싶어. 간단한 저녁 메뉴 추천해 줘."
          />
          <button className="ask-btn" type="submit" disabled={thinking || !isLoggedIn}>
            {thinking ? "추천 중..." : "추천받기"}
          </button>
        </div>
        <div className="chips">
          {CHIPS.map((c) => (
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

      {/* 결과 */}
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
            {result && (
              <div className="bubble-wrap">
                <span className="bubble-chef">👨‍🍳</span>
                <div className="bubble">
                  <b>{result.title}</b>
                  {result.detail && <span>{result.detail}</span>}
                </div>
              </div>
            )}
          </div>

          {loading || !result ? (
            <div className="rc-empty">재료를 불러오는 중...</div>
          ) : result.list.length === 0 ? (
            <div className="rc-empty">추천할 요리가 없어요. 냉장고에 재료를 추가해 보세요.</div>
          ) : (
            <div className="rc-grid">
              {result.list.map((r, i) => (
                <RecipeCard key={r.id} recipe={r} best={i === 0} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}