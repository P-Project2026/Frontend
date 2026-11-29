import { useState } from "react";

// 백엔드(민기님) 로컬 서버 — 포트 8000
const API_BASE = "http://localhost:8000";
const LOGIN_URL = `${API_BASE}/service/auth/login`;       // { email, password }
const REGISTER_URL = `${API_BASE}/service/auth/register`; // { email, username, password }

// initialMode: 헤더의 로그인 버튼 → "login", 회원가입 버튼 → "signup"
export default function AuthPage({ initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode); // "login" | "signup"
  const [form, setForm] = useState({ email: "", username: "", password: "" });
  const [result, setResult] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // 폼 제출 시 페이지 새로고침 막기

    // 로그인: email, password / 회원가입: email, username, password (전부 string)
    const body =
      mode === "login"
        ? { email: form.email, password: form.password }
        : { email: form.email, username: form.username, password: form.password };

    try {
      const res = await fetch(mode === "login" ? LOGIN_URL : REGISTER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const text = await res.text(); // 응답 형식을 몰라서 일단 글자로 받기
      setResult(`${res.status} ${res.ok ? "성공" : "실패"}\n${text}`);
    } catch (err) {
      setResult(`요청 실패: ${err.message}\n(서버가 켜져 있는지, CORS 설정이 되어 있는지 확인)`);
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: "60px auto", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button type="button" onClick={() => setMode("login")} disabled={mode === "login"}>
          로그인
        </button>
        <button type="button" onClick={() => setMode("signup")} disabled={mode === "signup"}>
          회원가입
        </button>
      </div>

      <h2>{mode === "login" ? "로그인" : "회원가입"}</h2>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <label>
          이메일
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            style={{ width: "100%" }}
          />
        </label>
        {mode === "signup" && (
          <label>
            사용자 이름
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              required
              style={{ width: "100%" }}
            />
          </label>
        )}
        <label>
          비밀번호
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
            style={{ width: "100%" }}
          />
        </label>
        <button type="submit">{mode === "login" ? "로그인" : "가입하기"}</button>
      </form>

      {/* 테스트용: 서버 응답 그대로 보여주기 */}
      {result && (
        <pre style={{ marginTop: 16, padding: 12, background: "#f3f3f3", whiteSpace: "pre-wrap" }}>
          {result}
        </pre>
      )}
    </div>
  );
}
