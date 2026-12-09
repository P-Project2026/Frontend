import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AddIngredientModal from "../components/AddIngredientModal.jsx";
import { getToken } from "../api/client.js";
import { fetchIngredients, createIngredient, removeIngredient } from "../api/ingredients.js";
import { getDday, STATUS_TEXT, josa } from "../utils/dday.js";
import "../styles/ingredients.css";

const PAGE_SIZE = 5;
const URGENCY = { expired: 0, soon: 1, normal: 2 }; // 급한 순서: 경과 → 임박 → 정상

// 02 냉장고 관리
export default function Ingredients() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("식재료");      // 식재료 | 조미료
  const [filter, setFilter] = useState("전체");  // 전체 | 임박 | 경과
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState({ open: false, type: "식재료" });
  const [toast, setToast] = useState("");
  const navigate = useNavigate();

  // 처음 들어오면 서버에서 재료 불러오기 (로그인 안 했으면 로그인 화면으로)
  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }
    fetchIngredients()
      .then(setItems)
      .catch((err) => setToast(err.message))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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

  // 알림은 2.5초 뒤 사라짐
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const openModal = (type) => setModal({ open: true, type });
  const closeModal = () => setModal((m) => ({ ...m, open: false }));

  // 등록 → 서버에 저장 후, 서버가 돌려준 재료(id 포함)로 목록에 추가
  const handleAdd = async (newItem) => {
    try {
      const saved = await createIngredient(newItem);
      setItems((prev) => [...prev, saved]);
      closeModal();
      setTab(saved.type);
      setFilter("전체");
      setToast(`🧊 ${saved.name}${josa(saved.name, "이", "가")} 냉장고에 들어갔어요!`);
    } catch (err) {
      setToast(err.message);
    }
  };
  // 사진으로 여러 개 등록 → 하나씩 서버에 저장
  const handleAddMany = async (list) => {
    const saved = [];
    const failed = [];
    for (const it of list) {
      try {
        saved.push(await createIngredient(it));
      } catch {
        failed.push(it.name);
      }
    }
    if (saved.length > 0) setItems((prev) => [...prev, ...saved]);
    closeModal();
    setTab("식재료");
    setFilter("전체");
    setToast(
      `🧊 ${saved.length}개 재료가 냉장고에 들어갔어요!` +
        (failed.length > 0 ? ` (${failed.join(", ")} 등록 실패)` : "")
    );
  };
  // 삭제 → 서버에서 지운 뒤 목록에서 빼기
  const handleDelete = async (item) => {
    try {
      await removeIngredient(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setToast(`${item.name}${josa(item.name, "을", "를")} 냉장고에서 뺐어요.`);
    } catch (err) {
      setToast(err.message);
    }
  };

  return (
    <div className="ingredients">
      <div className="page-head">
        <div>
          <h1>내 냉장고</h1>
          <p className="muted">등록된 재료를 확인하고 유통기한을 관리하세요.</p>
        </div>
        <button className="btn primary lg" onClick={() => openModal(tab)}>+ 재료 추가</button>
      </div>

      {loading ? (
        <section className="card">
          <p className="muted" style={{ textAlign: "center", padding: "60px 0" }}>재료를 불러오는 중...</p>
        </section>
      ) : items.length === 0 ? (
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
                            <button className="small-btn danger" onClick={() => handleDelete(f)}>버리기</button>
                            <button className="small-btn blue" onClick={() => navigate("/recipes")}>레시피 찾기</button>
                          </>
                        ) : (
                          <button className="small-btn" onClick={() => handleDelete(f)}>삭제</button>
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
            <p className="muted small">ⓘ 조미료는 수량·유통기한 없이 있는지만 관리해요.</p>
            <div className="season-grid">
              {filteredSeasonings.map((s) => (
                <div key={s.id} className="season-card">
                  <span className="check">✓</span>
                  <span className="season-name">{s.name}</span>
                  <span className="have">있음</span>
                  <button className="icon-btn" aria-label={`${s.name} 삭제`} onClick={() => handleDelete(s)}>✕</button>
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
        onAddMany={handleAddMany}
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