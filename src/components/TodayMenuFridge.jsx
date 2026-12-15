import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import { fetchRandomRecipe } from "../api/recipes.js";
import "../styles/fridge.css";

// 01 홈 — '오늘 뭐 먹지?' 냉장고
// 처음엔 문이 닫혀 있고, 문을 누르면 열리면서 랜덤 레시피가 보임
// '다른 메뉴 뽑기'를 누르면 문이 닫혔다가 다른 레시피로 다시 열림
export default function TodayMenuFridge() {
  const { isLoggedIn } = useAuth();
  const [menu, setMenu] = useState(null); // { recipe_id, canonical_dish }
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const timer = useRef(null);
  const navigate = useNavigate();

  useEffect(() => () => clearTimeout(timer.current), []);

  // 랜덤 레시피 API 호출
  async function loadRandom() {
    try {
      const data = await fetchRandomRecipe();
      setMenu(data);
      setMessage("");
    } catch (err) {
      setMenu(null);
      setMessage(err.status === 404 ? "추천할 레시피가 없어요" : "불러오지 못했어요");
    }
  }

  // 로그인했으면 처음 한 번 뽑아 두기
  useEffect(() => {
    if (isLoggedIn) loadRandom();
    else {
      setMenu(null);
      setMessage("로그인하면 추천해 드려요");
    }
  }, [isLoggedIn]);

  const reroll = async () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    if (busy) return;
    clearTimeout(timer.current);
    if (!open) {
      setOpen(true);
      return;
    }
    setBusy(true);
    setOpen(false); // 문 닫기
    // 문 닫히는 시간(0.65초)과 API 응답을 둘 다 기다린 뒤 다시 열기
    await Promise.all([loadRandom(), new Promise((r) => (timer.current = setTimeout(r, 650)))]);
    setOpen(true);
    setBusy(false);
  };

  const goRecipe = () => {
    if (!isLoggedIn) navigate("/login");
    else if (menu) navigate(`/recipes/${menu.recipe_id}`);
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
                <strong>{menu ? menu.canonical_dish : message || "불러오는 중..."}</strong>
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
        <button type="button" className="f-btn ghost" onClick={reroll} disabled={busy}>
          다른 메뉴 뽑기
        </button>
        <button type="button" className="f-btn primary" onClick={goRecipe} disabled={isLoggedIn && !menu}>
          레시피 보기
        </button>
      </div>
    </section>
  );
}