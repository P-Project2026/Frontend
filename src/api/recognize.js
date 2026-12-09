import { API_BASE, getToken } from "./client.js";

// API가 나오면 false로 바꾸고 아래 주소를 실제 주소로 맞추기
const USE_MOCK = true;
const RECOGNIZE_PATH = "/service/ingredient/recognize";

// 영수증·화면 캡처 사진 → 재료 목록 [{ type, name, quantity, unit }]
export async function recognizePhoto(file) {
  if (USE_MOCK) {
    // 화면 확인용 가짜 결과 (1초 뒤 반환)
    await new Promise((r) => setTimeout(r, 1000));
    return [
      { type: "식재료", name: "두부", quantity: 1, unit: "모" },
      { type: "식재료", name: "계란", quantity: 10, unit: "개" },
      { type: "식재료", name: "대파", quantity: 1, unit: "단" },
      { type: "조미료", name: "간장", quantity: 1, unit: "병" },
    ];
  }

  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`${API_BASE}${RECOGNIZE_PATH}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` }, // 사진은 Content-Type을 직접 넣지 않음
    body: form,
  });
  if (!res.ok) throw new Error("사진에서 재료를 찾지 못했어요. 다시 찍어 주세요.");

  const data = await res.json();
  const list = Array.isArray(data) ? data : data.items || [];
  return list.map((d) => ({
    type: d.type === "조미료" ? "조미료" : "식재료",
    name: d.name,
    quantity: Number(d.quantity) || 1,
    unit: d.unit || "개",
  }));
}