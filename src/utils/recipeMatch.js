import { getDday } from "./dday.js";

const TASTE = ["취향껏", "약간", "적당량", "조금"];

// 양을 정하지 않는 재료인지 (소금, 후추 등)
export function isTaste(ing) {
  return TASTE.includes(ing.amount);
}

// "1/2모" → 0.5, "30g" → 30, "2개" → 2
export function parseAmount(str = "") {
  const frac = String(str).match(/^(\d+)\s*\/\s*(\d+)/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const n = parseFloat(str);
  return isNaN(n) ? 1 : n;
}

// 남은 날 (유통기한이 없으면 null → 임박 계산에서 빠짐)
export function daysLeft(item) {
  return getDday(item.expiry)?.diff ?? null;
}
// 레시피 재료를 보유 / 부족 / 양 조절로 나누기
export function splitIngredients(recipe, items) {
  const byName = new Map(items.map((it) => [it.name, it]));
  const owned = [];
  const missing = [];
  const taste = [];

  recipe.ingredients.forEach((ing) => {
    if (isTaste(ing)) taste.push(ing);
    else if (byName.has(ing.name)) owned.push({ ...ing, item: byName.get(ing.name) });
    else missing.push(ing);
  });

  return { owned, missing, taste };
}

// 보유 재료 중 유통기한이 가장 급한 것 (D-0 ~ D-3)
export function mostUrgent(owned) {
  return (
    owned
      .map((o) => ({ name: o.name, diff: daysLeft(o.item) }))
      .filter((o) => o.diff !== null && o.diff >= 0 && o.diff <= 3)
      .sort((a, b) => a.diff - b.diff)[0] || null
  );
}