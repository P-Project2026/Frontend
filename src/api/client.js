export const API_BASE = "https://backend-production-a7e5ed21.up.railway.app";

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
    throw new Error("로그인이 필요합니다.");
  }
  if (!res.ok) {
    throw new Error(await res.text());
  }

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}
