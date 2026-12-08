import { apiFetch } from "./client.js";

// 랜덤 레시피 1개 (홈 '오늘 뭐 먹지?')
// → { recipe_id, canonical_dish }
export function fetchRandomRecipe() {
  return apiFetch("/service/recipes/random");
}

// 레시피 상세 (재료 보유 비교 + 조리 단계)
export function fetchRecipeDetail(recipeId) {
  return apiFetch(`/service/recipes/${recipeId}`);
}

// AI 맞춤 추천 (냉장고 목록은 백엔드가 알아서 조회)
// → [{ recipe_id, canonical_dish, reason, badges, ingredients, ... }]
export async function fetchAiRecommendations(userQuery = "") {
  const data = await apiFetch("/service/ai/recommendations", {
    method: "POST",
    body: JSON.stringify({ user_query: userQuery.slice(0, 500) }),
  });
  return data?.recommendations || [];
}

// 요리 완료 → 사용한 재료 차감
// usedList: [{ ingredient_id, used_quantity, unit }]
export function completeRecipe(recipeId, usedList) {
  return apiFetch(`/service/recipes/${recipeId}/complete`, {
    method: "POST",
    body: JSON.stringify({ ingredients: usedList }),
  });
}

// 재료를 상태별로 나누기 (상세·카드 공통)
// owned: 보유 / missing: 부족 / adjustable: 양 조절(취향껏)
export function groupIngredients(ingredients = []) {
  const owned = ingredients.filter((i) => i.status === "owned");
  const missing = ingredients.filter((i) => i.status === "missing");
  const adjustable = ingredients.filter((i) => i.status === "adjustable");
  return { owned, missing, adjustable };
}