export default function AuthIllustration() {
  return (
    <svg viewBox="0 0 260 470" className="auth-fridge" aria-hidden="true">
      {/* 몸통 */}
      <rect x="10" y="10" width="240" height="440" rx="28" fill="#F5F8FC" stroke="#C9D8EC" strokeWidth="3" />

      {/* 위 칸 */}
      <rect x="26" y="26" width="208" height="130" rx="16" fill="#fff" stroke="#DCE6F2" strokeWidth="2" />
      <rect x="46" y="50" width="100" height="56" rx="10" fill="#0F2A4A" />
      <text x="60" y="72" fill="#9DB4D3" fontSize="11">TODAY</text>
      <text x="60" y="95" fill="#fff" fontSize="16" fontWeight="700">냉장 3°C</text>
      <rect x="206" y="46" width="6" height="70" rx="3" fill="#9DB4D3" />

      {/* 아래 칸 */}
      <rect x="26" y="168" width="208" height="268" rx="16" fill="#fff" stroke="#DCE6F2" strokeWidth="2" />
      <rect x="206" y="190" width="6" height="110" rx="3" fill="#9DB4D3" />

      {/* 메모 1 */}
      <g transform="rotate(-6 105 250)">
        <rect x="40" y="212" width="130" height="78" rx="4" fill="#FEF3C7" />
        <text x="105" y="246" textAnchor="middle" fill="#7C2D12" fontSize="13" fontWeight="700">버리는 재료</text>
        <text x="105" y="266" textAnchor="middle" fill="#7C2D12" fontSize="13" fontWeight="700">0개 달성!</text>
        <circle cx="105" cy="214" r="7" fill="#1D4ED8" />
      </g>

      {/* 메모 2 */}
      <g transform="rotate(5 150 350)">
        <rect x="86" y="314" width="130" height="78" rx="4" fill="#DBEAFE" />
        <text x="151" y="348" textAnchor="middle" fill="#0F2A4A" fontSize="13" fontWeight="700">오늘 뭐 먹지?</text>
        <text x="151" y="368" textAnchor="middle" fill="#0F2A4A" fontSize="13" fontWeight="700">해결!</text>
        <circle cx="151" cy="316" r="7" fill="#EA580C" />
      </g>

      {/* 다리 */}
      <rect x="50" y="448" width="34" height="10" rx="3" fill="#93B4E8" />
      <rect x="176" y="448" width="34" height="10" rx="3" fill="#93B4E8" />
    </svg>
  );
}