import { API_BASE, getToken, clearToken } from "./client.js";

// 영수증·화면 캡처 OCR (명세: POST /service/ingredient/ocr, multipart/form-data, 필드 image)
const OCR_PATH = "/service/ingredient/ocr";

// 실패 상태 코드 → 화면 문구
const MESSAGES = {
  400: "사진 파일이 비어 있거나 손상됐어요. 다른 사진을 올려 주세요.",
  413: "사진이 너무 커요. 10MB 이하로 올려 주세요.",
  415: "JPG, PNG, WebP 사진만 올릴 수 있어요.",
  422: "사진에서 글자를 찾지 못했어요. 영수증이 잘 보이게 다시 찍어 주세요.",
  429: "지금 사진 인식 요청이 많아요. 잠시 후 다시 시도해 주세요.",
  502: "사진 인식 중 오류가 났어요. 다시 시도해 주세요.",
  503: "지금은 사진 인식 기능을 쓸 수 없어요. 잠시 후 다시 시도해 주세요.",
  504: "사진 인식 시간이 초과됐어요. 다시 시도해 주세요.",
};

// 사진 → 재료 목록 [{ type, name, quantity, unit }]
// quantity가 null(용량 확인 불가)이면 "" 로 바꿔서 사용자가 직접 입력하게 함
export async function recognizePhoto(file) {
  const form = new FormData();
  form.append("image", file);

  const token = getToken();
  let res;
  try {
    res = await fetch(`${API_BASE}${OCR_PATH}`, {
      method: "POST",
      // 사진을 보낼 때는 Content-Type을 직접 넣지 않음 (브라우저가 boundary까지 자동으로 넣어줌)
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    });
  } catch {
    throw new Error("서버에 연결할 수 없어요. 백엔드가 켜져 있는지 확인해 주세요.");
  }

  if (res.status === 401) {
    clearToken();
    throw new Error("로그인이 필요합니다.");
  }
  if (!res.ok) {
    throw new Error(MESSAGES[res.status] || "사진을 인식하지 못했어요. 다시 시도해 주세요.");
  }

  const data = await res.json();
  return (data.items || []).map((d) => ({
    type: d.type === "조미료" ? "조미료" : "식재료",
    name: d.name,
    quantity: d.quantity == null ? "" : Number(d.quantity),
    unit: d.unit || "개",
  }));
}