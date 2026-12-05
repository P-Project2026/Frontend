import { Link } from "react-router-dom";

export default function RecipeCard({ recipe, best }) {
  const total = recipe.ingredients.length;
  const have = recipe.owned.length;

  return (
    <article className="rc-card">
      <div className="rc-thumb">
        {recipe.image ? (
          <img src={recipe.image} alt={recipe.name} />
        ) : (
          <span className="rc-emoji">{recipe.emoji}</span>
        )}
        {best && <span className="rc-best">BEST</span>}
      </div>

      <div className="rc-body">
        <div className="rc-top">
          <h3 className="rc-name">{recipe.name}</h3>
          <span className="rc-meta">⏱ {recipe.time}분 · {recipe.level}</span>
        </div>
        <p className="rc-desc">{recipe.desc}</p>

        <p className="rc-use">사용 재료: {recipe.owned.join(" · ")}</p>
        {recipe.missing.length > 0 ? (
          <p className="rc-miss">부족 재료: {recipe.missing.join(" · ")}</p>
        ) : (
          <p className="rc-ok">부족한 재료 없이 바로 만들 수 있어요</p>
        )}

        <div className="rc-progress">
          <div className="rc-progress-top">
            <span>냉장고 재료 활용</span>
            <b>{have}/{total}</b>
          </div>
          <div className="rc-bar">
            <div style={{ width: `${(have / total) * 100}%` }} />
          </div>
        </div>
      </div>

      {/* 추천 API의 reason, badge를 상세 페이지로 같이 넘김 */}
      <Link
        to={`/recipes/${recipe.id}`}
        state={{ reason: recipe.reason, badge: recipe.badge }}
        className="rc-link"
      >
        레시피 자세히 보기 →
      </Link>
    </article>
  );
}