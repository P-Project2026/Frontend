import { NavLink, Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import { clearToken } from "../api/client.js";

// 피그마 헤더: 로고 / 메뉴 3개 / (로그인 전) 내 냉장고·로그인·회원가입, (로그인 후) 사용자님·로그아웃
export default function Header() {
  const { isLoggedIn, userName } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    clearToken();
    navigate("/");
  }

  // NavLink는 지금 주소와 같으면 isActive가 true → 선택된 메뉴 스타일(파란 배경)
  const menuClass = ({ isActive }) => (isActive ? "nav-item active" : "nav-item");

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          <span className="logo-title">FreshAI</span>
          <span className="logo-sub">스마트 냉장고</span>
        </Link>

        <nav className="nav">
          <NavLink to="/" end className={menuClass}>홈</NavLink>
          <NavLink to="/ingredients" className={menuClass}>냉장고 관리</NavLink>
          <NavLink to="/recipes" className={menuClass}>AI 레시피 추천</NavLink>
        </nav>

        {isLoggedIn ? (
          // 로그인 후
          <div className="user-area">
            <div className="user-info">
              <span className="user-avatar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#1D4ED8">
                  <circle cx="12" cy="8" r="4.5" />
                  <path d="M3.5 21c0-4.4 3.8-7.5 8.5-7.5s8.5 3.1 8.5 7.5z" />
                </svg>
              </span>
              <span className="user-name">{userName}<span>님</span></span>
            </div>
            <span className="user-divider" />
            <button className="logout-btn" onClick={handleLogout}>로그아웃</button>
          </div>
        ) : (
          // 로그인 전
          <div className="header-buttons">
            <Link to="/ingredients" className="pill">내 냉장고</Link>
            <Link to="/login" className="pill">로그인</Link>
            <Link to="/signup" className="pill primary">회원가입</Link>
          </div>
        )}
      </div>
    </header>
  );
}