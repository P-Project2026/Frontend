import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthIllustration from "../components/AuthIllustration.jsx";
import { setToken, setUserName } from "../api/client.js";
import "../styles/auth.css";

const API = "https://backend-production-a7e5ed21.up.railway.app/service/auth";

export default function AuthPage({ initialMode = "login" }) {
  const isSignup = initialMode === "signup";
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 로그인 ↔ 회원가입 이동하면 입력값 초기화
  useEffect(() => {
    setForm({ username: "", email: "", password: "" });
    setMessage("");
  }, [initialMode]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const body = isSignup
      ? { email: form.email, username: form.username, password: form.password }
      : { email: form.email, password: form.password };

    try {
      const res = await fetch(`${API}/${isSignup ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const text = await res.text();

      // 실패하면 서버 메시지 보여주기
      if (!res.ok) {
  setMessage(
    isSignup
      ? "회원가입에 실패했어요. 입력한 내용을 다시 확인해 주세요."
      : "이메일 또는 비밀번호가 올바르지 않아요."
  );
  return;
}

      // 회원가입 성공 → 로그인 화면으로
      if (isSignup) {
        alert("가입 완료! 로그인해 주세요.");
        navigate("/login");
        return;
      }

      // 로그인 성공 → 토큰 + 이름 저장
      const data = JSON.parse(text);
      const token = data.access_token || data.accessToken || data.token;
      if (!token) {
        setMessage("토큰을 못 찾았어요: " + text);
        return;
      }
      setUserName(data.username || data.user?.username || data.user_name || "사용자");
      setToken(token);
      navigate("/");
    } catch {
      setMessage("서버에 연결할 수 없어요. 백엔드가 켜져 있는지 확인해 주세요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        {/* 왼쪽 광고 영역 */}
        <section className="auth-promo">
          <p className="auth-promo-tag">FreshAI 스마트 냉장고</p>
          <h2 className="auth-promo-title">
            냉장고 속 재료로,<br />버리는 것 없이.
          </h2>
          <p className="auth-promo-desc">유통기한 관리부터 오늘 뭐 먹을지까지 한 번에.</p>
          <AuthIllustration />
        </section>

        {/* 오른쪽 폼 영역 */}
        <section className="auth-form-side">
          <h1 className="auth-title">{isSignup ? "회원가입" : "로그인"}</h1>
          <p className="auth-sub">
            {isSignup ? "FreshAI를 시작해 보세요." : "다시 만나서 반가워요!"}
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isSignup && (
              <div className="auth-field">
                <label htmlFor="username">아이디</label>
                <input id="username" name="username" value={form.username}
                  onChange={handleChange} placeholder="아이디를 입력하세요" required />
              </div>
            )}

            {!isSignup && (
              <div className="auth-field">
                <label htmlFor="email">이메일</label>
                <input id="email" name="email" type="email" value={form.email}
                  onChange={handleChange} placeholder="example@email.com" required />
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="password">비밀번호</label>
              <input id="password" name="password" type="password" value={form.password}
                onChange={handleChange} placeholder="비밀번호를 입력하세요" required />
            </div>

            {isSignup && (
              <div className="auth-field">
                <label htmlFor="email">이메일</label>
                <input id="email" name="email" type="email" value={form.email}
                  onChange={handleChange} placeholder="example@email.com" required />
              </div>
            )}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "처리 중..." : isSignup ? "가입하기" : "로그인"}
            </button>
          </form>

          {message && <div className="auth-message">{message}</div>}

          <p className="auth-switch">
            {isSignup ? "이미 계정이 있으신가요?" : "계정이 없으신가요?"}
            <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "로그인" : "회원가입"}</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
