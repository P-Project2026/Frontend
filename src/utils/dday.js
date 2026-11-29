// 유통기한 D-day 계산 도우미

const DAY = 24 * 60 * 60 * 1000;

// Date → "2026-11-29" 형식 문자열
export function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// 오늘부터 n일 뒤 날짜 문자열 (+3일, +7일 버튼에서 사용)
export function addDays(n) {
  const date = new Date();
  date.setDate(date.getDate() + n);
  return toDateString(date);
}

// "2026-11-30" → { diff: 1, label: "D-1", status: "soon" }
// status: expired(경과) / soon(3일 이내 임박) / normal(정상)
export function getDday(expiry) {
  if (!expiry) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = expiry.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  const diff = Math.round((target - today) / DAY);

  let status = "normal";
  if (diff < 0) status = "expired";
  else if (diff <= 3) status = "soon";

  const label = diff === 0 ? "D-Day" : diff > 0 ? `D-${diff}` : `D+${-diff}`;
  return { diff, label, status };
}

export const STATUS_TEXT = { expired: "경과", soon: "임박", normal: "정상" };

// 받침 있으면 "이", 없으면 "가" (예: 두부가 / 양파가 / 계란이)
export function josa(word, withBatchim, withoutBatchim) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return withoutBatchim;
  return code % 28 === 0 ? withoutBatchim : withBatchim;
}
