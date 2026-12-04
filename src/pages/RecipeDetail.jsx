import { useParams, Link } from "react-router-dom";

// 05 레시피 상세 — 다음 단계에서 피그마대로 채울 예정 (지금은 연결 확인용)
export default function RecipeDetail() {
  const { id } = useParams(); // 주소 /recipes/101 이면 id = "101"

  return (
    <div>
      <Link to="/recipes" style={{ color: "var(--gray)" }}>← 추천 목록으로</Link>
      <h1>레시피 상세 #{id}</h1>
      <p style={{ color: "var(--gray)" }}>재료, 조리 방법, 요리 완료 → 사용한 재료 확인 팝업</p>
    </div>
  );
}
