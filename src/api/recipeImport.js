import { API_BASE, apiFetch, getToken } from "./client.js";

//API가 나오면 false로 바꾸고 주소를 실제 주소로 맞추기
const USE_MOCK = true;
const PATH_LINK = "/service/recipes/import/link";   // 링크 → 레시피 분석
const PATH_PHOTO = "/service/recipes/import/photo"; // 사진 → 레시피 분석
const PATH_SAVE = "/service/recipes";               // 내 레시피 저장

export const isMock = USE_MOCK;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 화면 확인용 가짜 분석 결과
const MOCK_RECIPE = {
  canonical_dish: "두부 계란찜",
  cooking_time_min: 15,
  servings_num: 2,
  difficulty: "초급",
  ingredients: [
    { name: "두부", amount: "1/2모" },
    { name: "계란", amount: "2개" },
    { name: "대파", amount: "30g" },
    { name: "소금", amount: "적당량" },
  ],
  steps: [
    { desc: "두부를 으깨고 계란을 풀어 섞습니다." },
    { desc: "대파를 잘게 썰어 넣습니다." },
    { desc: "전자레인지에 5분 돌려 완성합니다." },
  ],
};

// 서버 응답 → 화면 폼 모양으로 맞추기
function toForm(d) {
  return {
    canonical_dish: d.canonical_dish || d.title || "",
    cooking_time_min: d.cooking_time_min ?? "",
    servings_num: d.servings_num ?? "",
    difficulty: d.difficulty || "",
    ingredients: (d.ingredients || []).map((i) => ({
      name: i.name || "",
      amount: i.amount || i.display_quantity || "",
    })),
    steps: (d.steps || []).map((s) => ({ desc: s.desc || "" })),
  };
}

// 링크로 레시피 불러오기
export async function parseRecipeFromLink(url) {
  if (USE_MOCK) {
    await sleep(1000);
    return toForm(MOCK_RECIPE);
  }
  const data = await apiFetch(PATH_LINK, { method: "POST", body: JSON.stringify({ url }) });
  return toForm(data);
}

// 사진(레시피 화면 캡처)으로 레시피 불러오기
export async function parseRecipeFromPhoto(file) {
  if (USE_MOCK) {
    await sleep(1000);
    return toForm(MOCK_RECIPE);
  }
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`${API_BASE}${PATH_PHOTO}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` },
    body: form,
  });
  if (!res.ok) throw new Error("사진에서 레시피를 읽지 못했어요. 다른 사진으로 시도해 주세요.");
  return toForm(await res.json());
}

// 내 레시피 저장 → { recipe_id }
export async function saveMyRecipe(recipe) {
  const body = {
    canonical_dish: recipe.canonical_dish.trim(),
    cooking_time_min: Number(recipe.cooking_time_min) || null,
    servings_num: Number(recipe.servings_num) || null,
    difficulty: recipe.difficulty || null,
    ingredients: recipe.ingredients
      .filter((i) => i.name.trim())
      .map((i) => ({ name: i.name.trim(), amount: i.amount.trim() })),
    steps: recipe.steps
      .filter((s) => s.desc.trim())
      .map((s, idx) => ({ step: idx + 1, desc: s.desc.trim() })),
  };
  if (USE_MOCK) {
    await sleep(600);
    return { recipe_id: null };
  }
  return apiFetch(PATH_SAVE, { method: "POST", body: JSON.stringify(body) });
}