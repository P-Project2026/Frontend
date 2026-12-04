import { NavLink, Link } from "react-router-dom";

// 피그마 헤더: 로고 / 메뉴 3개 / 내 냉장고·로그인·회원가입
export default function Header() {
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

        <div className="header-buttons">
          <Link to="/ingredients" className="pill">내 냉장고</Link>
          <Link to="/login" className="pill">로그인</Link>
          <Link to="/signup" className="pill primary">회원가입</Link>
        </div>
      </div>
    </header>
  );
}
