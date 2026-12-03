import { Link } from "react-router-dom";
import "../styles/login-required.css";

export default function LoginRequired() {
  return (
    <div className="login-required">
      <div className="lr-icon">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1D4ED8" strokeWidth="2">
          <rect x="4" y="10" width="16" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>
      </div>
      <h3 className="lr-title">로그인이 필요합니다</h3>
      <p className="lr-desc">로그인하면 내 냉장고 속 유통기한 임박 재료를 확인할 수 있어요.</p>
      <Link to="/login" className="lr-btn">로그인</Link>
      <p className="lr-sub">
        계정이 없으신가요? <Link to="/signup">회원가입</Link>
      </p>
    </div>
  );
}