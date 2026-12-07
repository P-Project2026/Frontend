import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AddIngredientModal from "../components/AddIngredientModal.jsx";
import { createIngredient, fetchIngredients, removeIngredient } from "../api/ingredients.js";
import useAuth from "../hooks/useAuth.js";
import LoginRequired from "../components/LoginRequired.jsx";
import { getDday, STATUS_TEXT, josa } from "../utils/dday.js";
import "../styles/ingredients.css";

const PAGE_SIZE = 5;
const URGENCY = { expired: 0, soon: 1, normal: 2 }; // 급한 순서: 경과 → 임박 → 정상

// API의 종류 값을 현재 냉장고 화면에서 사용하는 한글 값으로 맞춥니다.
function toPageItem(item) {
  return { ...item, type: (item.type === "seasoning" || item.type === "조미료") ? "조미료" : "식재료" };
}

// 서버의 오류 본문에서 사용자에게 표시할 메시지를 꺼냅니다.
function errorMessage(error) {
  try {
    const { detail } = JSON.parse(error.message);
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map((entry) => entry.msg).join(" / ");
  } catch { /* 일반 문자열 오류는 그대로 표시합니다. */ }
  return error.message || "요청을 처리하지 못했습니다.";
}

// 02 냉장고 관리
export default function Ingredients() {
  const { isLoggedIn } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [tab, setTab] = useState("식재료");      // 식재료 | 조미료
  const [filter, setFilter] = useState("전체");  // 전체 | 임박 | 경과
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState({ open: false, type: "식재료" });
  const [toast, setToast] = useState("");
  const navigate = useNavigate();

  // 로그인한 사용자의 보유 목록을 불러오고 화면을 떠난 요청의 결과는 무시합니다.
  useEffect(() => {
    let active = true;
    setItems([]);
    setLoadError("");
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchIngredients()
      .then((data) => { if (active) setItems(data.map(toPageItem)); })
      .catch((error) => { if (active) setLoadError(errorMessage(error)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isLoggedIn]);

  // 식재료: D-day 계산 + 급한 순서로 정렬
  const foods = useMemo(
    () =>
      items
        .filter((i) => i.type === "식재료" && i.expiry)
        .map((i) => ({ ...i, dday: getDday(i.expiry) }))
        .sort((a, b) => URGENCY[a.dday.status] - URGENCY[b.dday.status] || a.dday.diff - b.dday.diff),
    [items]
  );
  const seasonings = items.filter((i) => i.type === "조미료");

  const counts = {
    전체: foods.length,
    임박: foods.filter((f) => f.dday.status === "soon").length,
    경과: foods.filter((f) => f.dday.status === "expired").length,
  };

  const keyword = search.trim();
  const filteredFoods = foods.filter(
    (f) => (filter === "전체" || STATUS_TEXT[f.dday.status] === filter) && f.name.includes(keyword)
  );
  const filteredSeasonings = seasonings.filter((s) => s.name.includes(keyword));

  const totalPages = Math.max(1, Math.ceil(filteredFoods.length / PAGE_SIZE));
  const pageFoods = filteredFoods.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // 탭·필터·검색이 바뀌면 1페이지로
  useEffect(() => setPage(1), [tab, filter, search]);

  // 마지막 페이지의 항목을 삭제한 경우 남아 있는 페이지로 이동합니다.
  useEffect(() => setPage((current) => Math.min(current, totalPages)), [totalPages]);

  // 알림은 2.5초 뒤 사라짐
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const openModal = (type) => setModal({ open: true, type });
  const closeModal = () => setModal((m) => ({ ...m, open: false }));

  // 서버 저장 성공 후 반환된 실제 ID와 원본 수량으로 목록에 추가합니다.
  const handleAdd = async (newItem) => {
    if (pending.current) throw new Error("이전 요청을 처리 중입니다.");
    pending.current = true;
    setBusy(true);
    try {
      const saved = toPageItem(await createIngredient(newItem));
      setItems((prev) => [...prev, saved]);
      closeModal();
      setTab(saved.type);
      setFilter("전체");
      setSearch("");
      setToast(`🧊 ${saved.name}${josa(saved.name, "이", "가")} 냉장고에 들어갔어요!`);
    } catch (error) {
      throw new Error(errorMessage(error));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  // 서버 삭제 성공 시에만 화면에서 제거하고 실패하면 목록을 유지합니다.
  const handleDelete = async (item) => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      await removeIngredient(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setToast(`${item.name}${josa(item.name, "을", "를")} 냉장고에서 뺐어요.`);
    } catch (error) {
      setToast(errorMessage(error));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  if (!isLoggedIn) return <LoginRequired />;
  if (loading) return <p role="status">냉장고 목록을 불러오는 중입니다.</p>;
  if (loadError) return <p role="alert">{loadError}</p>;

  return (
    <div className="ingredients">
      <div className="page-head">
        <div>
          <h1>내 냉장고</h1>
          <p className="muted">등록된 재료를 확인하고 유통기한을 관리하세요.</p>
        </div>
        <button disabled={busy} className="btn primary lg" onClick={() => openModal(tab)}>+ 재료 추가</button>
      </div>

      {items.length === 0 ? (
        // 재료가 하나도 없을 때: 첫 등록 화면
        <section className="card">
          <EmptyFridge onAdd={() => openModal("식재료")} />
        </section>
      ) : (
      <section className="card">
        {/* 탭 + 검색 */}
        <div className="toolbar">
          <div className="tabs" role="tablist">
            {[
              { key: "식재료", label: "🥕 식재료", count: foods.length },
              { key: "조미료", label: "🧂 조미료", count: seasonings.length },
            ].map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                className={tab === t.key ? "tab active" : "tab"}
                onClick={() => setTab(t.key)}
              >
                {t.label} <span className="tab-count">{t.count}</span>
              </button>
            ))}
          </div>

          <input
            className="input search"
            placeholder={tab === "식재료" ? "⌕ 식재료 검색" : "⌕ 조미료 검색"}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {tab === "식재료" && (
            <div className="filters">
              {["전체", "임박", "경과"].map((f) => (
                <button
                  key={f}
                  className={`filter ${f} ${filter === f ? "active" : ""}`}
                  onClick={() => setFilter(f)}
                >
                  {f} <b>{counts[f]}</b>
                </button>
              ))}
            </div>
          )}
        </div>

        {tab === "식재료" ? (
          foods.length === 0 ? (
            <EmptyFridge onAdd={() => openModal("식재료")} />
          ) : (
            <>
              <table className="table">
                <thead>
                  <tr>
                    <th>식재료</th>
                    <th>수량</th>
                    <th>유통기한</th>
                    <th>상태</th>
                    <th aria-label="관리" />
                  </tr>
                </thead>
                <tbody>
                  {pageFoods.map((f) => (
                    <tr key={f.id} className={`row ${f.dday.status}`}>
                      <td className="name">
                        <span className="emoji">{f.emoji}</span> {f.name}
                      </td>
                      <td className="muted">{f.quantity}{f.unit}</td>
                      <td>
                        <span className="muted">{f.expiry}</span>
                        <span className={`dday ${f.dday.status}`}>{f.dday.label}</span>
                      </td>
                      <td>
                        <span className={`badge ${f.dday.status}`}>{STATUS_TEXT[f.dday.status]}</span>
                      </td>
                      <td className="actions">
                        {f.dday.status === "expired" ? (
                          <>
                            <button disabled={busy} className="small-btn danger" onClick={() => handleDelete(f)}>버리기</button>
                            <button className="small-btn blue" onClick={() => navigate("/recipes")}>레시피 찾기</button>
                          </>
                        ) : (
                          <button disabled={busy} className="small-btn" onClick={() => handleDelete(f)}>삭제</button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {pageFoods.length === 0 && (
                    <tr>
                      <td colSpan={5} className="empty-row">조건에 맞는 식재료가 없어요.</td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className="table-foot">
                <span className="muted small">
                  총 {foods.length}개 식재료 중 {filteredFoods.length}개 표시
                </span>
                <div className="pagination">
                  <button disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="이전">‹</button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button key={n} className={n === page ? "active" : ""} onClick={() => setPage(n)}>{n}</button>
                  ))}
                  <button disabled={page === totalPages} onClick={() => setPage(page + 1)} aria-label="다음">›</button>
                </div>
              </div>
            </>
          )
        ) : (
          <>
            <p className="muted small">조미료도 수량과 유통기한을 입력해 등록합니다.</p>
            <div className="season-grid">
              {filteredSeasonings.map((s) => (
                <div key={s.id} className="season-card">
                  <span className="check">✓</span>
                  <span className="season-name">{s.name}</span>
                  <span className="have">있음</span>
                  <button disabled={busy} className="icon-btn" aria-label={`${s.name} 삭제`} onClick={() => handleDelete(s)}>✕</button>
                </div>
              ))}
              <button className="season-card add" onClick={() => openModal("조미료")}>+ 조미료 추가</button>
            </div>
            <p className="muted small">총 {seasonings.length}개 조미료</p>
          </>
        )}
      </section>
      )}

      <AddIngredientModal
        open={modal.open}
        initialType={modal.type}
        onClose={closeModal}
        onAdd={handleAdd}
      />

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function EmptyFridge({ onAdd }) {
  return (
    <div className="empty">
      <div className="empty-fridge" aria-hidden="true">
        <div className="ef-top"><span className="ef-handle" /></div>
        <div className="ef-bottom">
          <span className="ef-handle long" />
          <span className="ef-q">?</span>
        </div>
      </div>
      <h3>냉장고가 비어 있어요</h3>
      <p className="muted">첫 재료를 넣어 볼까요?</p>
      <button className="btn primary" onClick={onAdd}>+ 식재료 추가</button>
    </div>
  );
}
