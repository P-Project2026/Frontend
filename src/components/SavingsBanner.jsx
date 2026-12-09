import "../styles/savings.css";

// 홈 상단: 지금까지 절약한 금액
// 누적 절약 금액 API amount에 그 값 넣기
export default function SavingsBanner({ amount = 0, isLoggedIn }) {
  return (
    <div className="savings-banner">
      <span className="savings-emoji">💰</span>
      {isLoggedIn ? (
        <div>
          <p className="savings-title">
            지금까지 <b>{amount.toLocaleString("ko-KR")}원</b>을 절약했어요! 🎉
          </p>
          <p className="savings-sub">냉장고 재료로 요리할 때마다 사 먹는 가격과 비교해서 쌓여요.</p>
        </div>
      ) : (
        <div>
          <p className="savings-title">요리할수록 절약 금액이 쌓여요! 🎉</p>
          <p className="savings-sub">로그인하고 지금까지 아낀 금액을 확인해 보세요.</p>
        </div>
      )}
    </div>
  );
}