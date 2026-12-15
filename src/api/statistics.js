import { apiFetch } from "./client.js";

// 이번 달 누적 절약액
// → { year, month, total_saved_krw, cooking_count }
export function fetchMonthlySavings() {
  return apiFetch("/service/statistics/savings/monthly");
}