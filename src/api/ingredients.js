import { apiFetch } from "./client.js";
import { EMOJI_MAP } from "../data/mockIngredients.js";

const PATH = "/service/ingredient";

// 백엔드 → 프론트 모양으로 변환
function toFront(d) {
  return {
    id: d.id,
    name: d.name,
    type: d.type === "조미료" ? "조미료" : "식재료",
    quantity: Number(d.quantity), // "2.00" → 2
    unit: d.unit,
    expiry: d.expires_on, // "YYYY-MM-DD"
    emoji: EMOJI_MAP[d.name] || "",
  };
}

// 프론트 → 백엔드로 보낼 값
function toBack(item) {
  return {
    name: item.name,
    quantity: Number(item.quantity) || 1,
    unit: item.unit || "개",
    expires_on: item.expiry || "2099-12-31",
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

// 추가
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

// 사용한 만큼 차감
// 수정 API가 생기면 교체. 지금은 삭제 후 남은 양으로 다시 추가
export async function deductIngredient(item, used) {
  const left = Math.round((item.quantity - used) * 100) / 100;
  await removeIngredient(item.id);
  if (left > 0) {
    return createIngredient({ ...item, quantity: left });
  }
  return null;
}