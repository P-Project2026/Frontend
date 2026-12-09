import useAuth from "../hooks/useAuth.js";
import useIngredients from "../hooks/useIngredients.js";
import ExpiringList from "../components/ExpiringList.jsx";
import SavingsBanner from "../components/SavingsBanner.jsx";
import LoginRequired from "../components/LoginRequired.jsx";
import TodayMenuFridge from "../components/TodayMenuFridge.jsx";
import "../styles/home.css";

export default function Home() {
  const { isLoggedIn, userName } = useAuth();
  const { items, loading } = useIngredients(isLoggedIn);

  return (
    <div className="home">
      <div className="home-head">
        <h1 className="home-title">
          안녕하세요{isLoggedIn ? `, ${userName}님` : ""}! 오늘의 냉장고를 확인하세요
        </h1>
        <p className="home-sub">식재료의 신선도부터 저녁 메뉴 추천까지 한눈에 관리합니다.</p>
      </div>

      <SavingsBanner amount={0} isLoggedIn={isLoggedIn} />

      <div className="home-grid">
        <section>
          <h2 className="section-title">유통기한이 임박한 식재료</h2>
          <p className="section-sub">먼저 사용하면 음식물 낭비를 줄일 수 있어요.</p>
          {isLoggedIn ? <ExpiringList items={items} loading={loading} /> : <LoginRequired />}
        </section>

        <TodayMenuFridge />
      </div>
    </div>
  );
}