import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/fridge.css";

// ⚠️ 가짜 메뉴 데이터 — 나중에 AI 추천 API 결과로 바꾸기
const MENUS = [
  { id: 101, name: "두부조림" },
  { id: 102, name: "계란말이" },
  { id: 103, name: "시금치 된장국" },
  { id: 104, name: "마파두부" },
  { id: 105, name: "양파 계란덮밥" },
  { id: 106, name: "대파 계란볶음밥" },
  { id: 107, name: "우유 계란찜" },
];

const pickRandom = (exceptId) => {
  const pool = MENUS.filter((m) => m.id !== exceptId);
  return pool[Math.floor(Math.random() * pool.length)];
};

// 01 홈 — '오늘 뭐 먹지?' 냉장고
// 처음엔 문이 닫혀 있고, 문을 누르면 열리면서 랜덤 메뉴가 보임
// '다른 메뉴 뽑기'를 누르면 문이 닫혔다가 다른 메뉴로 다시 열림
export default function TodayMenuFridge() {
  const [menu, setMenu] = useState(() => pickRandom());
  const [open, setOpen] = useState(false);
  const timer = useRef(null);
  const navigate = useNavigate();

  useEffect(() => () => clearTimeout(timer.current), []);

  const reroll = () => {
    clearTimeout(timer.current);
    if (!open) {
      setOpen(true);
      return;
    }
    setOpen(false); // 문 닫기
    timer.current = setTimeout(() => {
      setMenu((prev) => pickRandom(prev.id)); // 메뉴 바꾸고
      setOpen(true);                          // 다시 열기
    }, 650);
  };

  return (
    <section className="fridge-card">
      <h2>오늘 뭐 먹지?</h2>
      <p className="fridge-sub">냉장고에 있는 재료로 AI가 추천해 드려요!</p>

      <div className="fridge-wrap">
        <div className="fridge">
          {/* 위칸: 냉동실 */}
          <div className="freezer">
            <div className="display">
              <span className="display-small">TODAY</span>
              <span className="display-big">냉장 3°C</span>
            </div>
            <span className="handle" />
          </div>

          {/* 아래칸: 냉장실 (안쪽 + 문) */}
          <div className="main">
            <div className="inside">
              <span className="shelf top" />
              <div className={open ? "menu-card show" : "menu-card"}>
                <span className="menu-tag">오늘은 이거!</span>
                <strong>{menu.name}</strong>
              </div>
              <span className="shelf bottom" />
            </div>

            <button
              type="button"
              className={open ? "door open" : "door"}
              onClick={() => setOpen(true)}
              aria-label="냉장고 문 열기"
              tabIndex={open ? -1 : 0}
            >
              <span className="handle door-handle" />
              <span className="memo">
                오늘의 추천이
                <br />
                들어 있어요!
              </span>
              <span className="door-hint">눌러서 열기</span>
            </button>
          </div>
        </div>
        <div className="feet" aria-hidden="true">
          <span />
          <span />
        </div>
      </div>

      <div className="fridge-actions">
        <button type="button" className="f-btn ghost" onClick={reroll}>다른 메뉴 뽑기</button>
        <button type="button" className="f-btn primary" onClick={() => navigate(`/recipes/${menu.id}`)}>
          레시피 보기
        </button>
      </div>
    </section>
  );
}
