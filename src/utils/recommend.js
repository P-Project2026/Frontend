import { getDday } from "./dday.js";

export function recommendRecipes(recipes, items, { text = "", chips = [] } = {}) {
  const have = new Set(items.map((it) => it.name));

  // 임박 재료(D-0 ~ D-3) 이름 → 남은 날
  const soonMap = new Map();
    items.forEach((it) => {
    const d = daysLeft(it);
    if (d !== null && d >= 0 && d <= 3) soonMap.set(it.name, d);
  });

  const urgentFirst = chips.includes("임박 재료 먼저");

  let list = recipes.map((r) => {
    const names = r.ingredients.map((i) => i.name);
    const owned = names.filter((n) => have.has(n));
    const missing = names.filter((n) => !have.has(n));
    const soonUsed = owned.filter((n) => soonMap.has(n));
    const textHit = names.filter((n) => text.includes(n)).length + (text.includes(r.name) ? 3 : 0);

    const score =
      owned.length * 2 - missing.length +
      soonUsed.length * (urgentFirst ? 4 : 2) +
      textHit * 3;

    return { ...r, owned, missing, soonUsed, score };
  });

  if (chips.includes("15분 요리")) list = list.filter((r) => r.time <= 15);
  if (chips.includes("한 그릇 요리")) list = list.filter((r) => r.tags.includes("한 그릇"));
  if (chips.includes("남은 재료로만")) list = list.filter((r) => r.missing.length === 0);

  list = list
    .filter((r) => r.owned.length > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  // 말풍선 문구
  let title = "";
  let detail = "";
  const soonNames = [...new Set(list.flatMap((r) => r.soonUsed))];

  if (list.length === 0) {
    title = "조건에 맞는 요리를 찾지 못했어요.";
    detail = "조건을 줄이거나 냉장고에 재료를 추가해 보세요.";
  } else if (soonNames.length > 0) {
    title = `${soonNames.slice(0, 2).join("·")} 먼저 쓰는 요리 ${list.length}가지를 골랐어요!`;
    const first = list[0].soonUsed.sort((a, b) => soonMap.get(a) - soonMap.get(b))[0];
    if (first) {
      const d = soonMap.get(first);
      detail = `${first}의 유통기한이 ${d === 0 ? "오늘까지라서" : `${d}일 남아서`} 첫 번째 요리를 가장 추천해요.`;
    }
  } else {
    title = `냉장고 재료로 만들 수 있는 요리 ${list.length}가지를 골랐어요!`;
    detail = "가지고 있는 재료가 많은 순서로 골랐어요.";
  }

  return { list, title, detail };
}