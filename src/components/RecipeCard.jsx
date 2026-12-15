import { Link } from "react-router-dom";
import { groupIngredients } from "../api/recipes.js";

// AI 추천 카드 1개 (recipe = 추천 API의 recommendations[] 한 개)
export default function RecipeCard({ recipe, best }) {
  // 조미료는 빼고 주재료만 보유/부족 계산
  const main = (recipe.ingredients || []).filter((i) => !i.is_seasoning);
  const { owned, missing } = groupIngredients(main);
  const total = owned.length + missing.length;
  const percent = total ? (owned.length / total) * 100 : 0;

  return (
    <article className="rc-card">
      <div className="rc-thumb">
        {recipe.thumbnail_url ? (
          <img
            src={recipe.thumbnail_url}
            alt={recipe.canonical_dish}
            onError={(e) => (e.currentTarget.style.display = "none")}
          />
        ) : (
          <span className="rc-emoji">🍽️</span>
        )}
        {best && <span className="rc-best">BEST</span>}
      </div>

      <div className="rc-body">
        <div className="rc-top">
          <h3 className="rc-name">{recipe.canonical_dish}</h3>
          <span className="rc-meta">
            ⏱ {recipe.cooking_time_min}분 · {recipe.difficulty}
          </span>
        </div>

        {recipe.badges?.length > 0 && (
          <div className="rc-badges">
            {recipe.badges.map((b) => (
              <span key={b} className="rc-badge">{b}</span>
            ))}
          </div>
        )}

        <p className="rc-use">사용 재료: {owned.map((i) => i.name).join(" · ") || "없음"}</p>
        {missing.length > 0 ? (
          <p className="rc-miss">부족 재료: {missing.map((i) => i.name).join(" · ")}</p>
        ) : (
          <p className="rc-ok">부족한 재료 없이 바로 만들 수 있어요</p>
        )}

        <div className="rc-progress">
          <div className="rc-progress-top">
            <span>냉장고 재료 활용</span>
            <b>{owned.length}/{total}</b>
          </div>
          <div className="rc-bar">
            <div style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>

      {/* 추천 이유·배지는 DB에 없어서 상세 페이지로 같이 넘김 */}
      <Link
        to={`/recipes/${recipe.recipe_id}`}
        state={{ reason: recipe.reason, badges: recipe.badges }}
        className="rc-link"
      >
        레시피 자세히 보기 →
      </Link>
    </article>
  );
}