import { apiFetch } from "./client.js";
import { EMOJI_MAP } from "../data/mockIngredients.js";

const PATH = "/service/ingredient";

// 백엔드 → 프론트 모양으로 변환
function toFront(d) {
  return {
    id: d.id,
    name: d.name,
    type: d.type === "조미료" ? "seasoning" : "food",
    quantity: Number(d.quantity),          // "2.00" → 2
    unit: d.unit,
    expiry: d.expires_on,                  // "YYYY-MM-DD"
    emoji: EMOJI_MAP[d.name] || "",
  };
}

// 프론트 → 백엔드로 보낼 값
function toBack(item) {
  return {
    name: item.name,
    quantity: Number(item.quantity) || 1,  // 비워두면 1
    unit: item.unit,
    expires_on: item.expiry,
  };
}

// 전체 조회
export async function fetchIngredients() {
  const data = await apiFetch(PATH);
  return (data || []).map(toFront);
}

// 단일 조회
export async function fetchIngredient(id) {
  const data = await apiFetch(`${PATH}/${id}`);
  return toFront(data);
}

export async function createIngredient(item) {
  const data = await apiFetch(PATH, {
    method: "POST",
    body: JSON.stringify(toBack(item)),
  });
  return toFront(data);
}

// 삭제
export async function removeIngredient(id) {
  await apiFetch(`${PATH}/delete?item_id=${id}`, { method: "DELETE" });
}