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

// 요리 완료 작업마다 새로 만드는 고유 ID (UUID)
// crypto.randomUUID는 https·localhost에서만 되므로, 안 되면 직접 만들기
export function newRequestId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  const b = window.crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

// 요리 완료 → 사용한 재료 차감 + 절약액 기록
// usedList: [{ ingredient_id, used_quantity, unit }]
// requestId: 같은 작업을 다시 보낼 때는 같은 값 (중복 차감 방지)
// → { recipe_id, message, deducted_ingredients, savings }
export function completeRecipe(recipeId, usedList, requestId) {
  return apiFetch(`/service/recipes/${recipeId}/complete`, {
    method: "POST",
    body: JSON.stringify({ request_id: requestId, ingredients: usedList }),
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