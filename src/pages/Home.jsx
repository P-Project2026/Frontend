import TodayMenuFridge from "../components/TodayMenuFridge.jsx";
import ExpiringList from "../components/ExpiringList.jsx";

// 01 홈
// 지금은 오른쪽 아래 '오늘 뭐 먹지?' 냉장고만 있음
// 왼쪽에 '유통기한이 임박한 식재료', 위에 냉장고 디스플레이 패널 추가 예정
export default function Home() {
  return (
    <div>
      <div style={{ paddingBottom: 24, marginBottom: 32, borderBottom: "1px solid var(--border)" }}>
        <h1 style={{ margin: "0 0 8px", fontSize: 32 }}>안녕하세요! 오늘의 냉장고를 확인하세요</h1>
        <p style={{ margin: 0, color: "var(--gray)" }}>식재료의 신선도부터 저녁 메뉴 추천까지 한눈에 관리합니다.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 380px", gap: 24, alignItems: "start" }}>
        <ExpiringList />
        <TodayMenuFridge />
      </div>
    </div>
  );
}