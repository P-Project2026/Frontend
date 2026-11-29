import "../styles/expiring.css";

// 01 홈 — 유통기한이 임박한 식재료
// items 예시: [{ id: 1, name: "두부", emoji: "🧈", amount: "1모", dday: "D-1" }]
// 냉장고 데이터에서 임박한 식재료만 골라서 넘겨주기
export default function ExpiringList({ items = [] }) {
  return (
    <section className="expiring">
      <h2>유통기한이 임박한 식재료</h2>
      <p className="expiring-sub">먼저 사용하면 음식물 낭비를 줄일 수 있어요.</p>

      <div className="expiring-box">
        {items.length === 0 ? (
          <p className="expiring-empty">임박한 식재료가 없어요.</p>
        ) : (
          <ul className="expiring-list">
            {items.map((item) => (
              <li key={item.id} className="expiring-row">
                <div>
                  <strong className="expiring-name">
                    {item.name} <span>{item.emoji}</span>
                  </strong>
                  <span className="expiring-amount">{item.amount}</span>
                </div>
                <span className="expiring-badge">{item.dday}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}