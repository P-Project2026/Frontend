export const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/+$/, "");

const TOKEN_KEY = "accessToken";
const USER_KEY = "userName";

// 로그인/로그아웃하면 헤더·홈에 알려주는 신호
function notifyAuthChange() {
  window.dispatchEvent(new Event("auth-change"));
}

// 토큰
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
  notifyAuthChange();
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  notifyAuthChange();
}

// 사용자 이름
export function getUserName() {
  return localStorage.getItem(USER_KEY) || "사용자";
}
export function setUserName(name) {
  localStorage.setItem(USER_KEY, name);
}

// 서버 오류 → 화면에 보여줄 문장
function errorMessage(text) {
  try {
    const detail = JSON.parse(text).detail;
    if (typeof detail === "string") return detail; // 예: "두부의 보유량이 부족합니다..."
    if (Array.isArray(detail)) return "입력한 내용을 다시 확인해 주세요.";
  } catch {
    // JSON이 아니면 아래 기본 문구
  }
  return "요청에 실패했어요. 잠시 후 다시 시도해 주세요.";
}

// 토큰을 헤더에 넣어서 요청하는 함수
export async function apiFetch(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 401) {
    clearToken(); // 토큰 만료 → 다시 로그인 필요
    const err = new Error("로그인이 필요합니다.");
    err.status = 401;
    throw err;
  }
  if (!res.ok) {
    const err = new Error(errorMessage(await res.text()));
    err.status = res.status; // 409, 503 등 상태 코드로 화면 처리 나누기
    throw err;
  }

  const text = await res.text(); // 삭제(204)처럼 내용이 없으면 null
  return text ? JSON.parse(text) : null;
}
