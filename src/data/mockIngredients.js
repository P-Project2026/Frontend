import { addDays } from "../utils/dday.js";

// 백엔드 API가 나오기 전까지 쓰는 가짜 데이터
// 유통기한은 "오늘 기준 며칠 뒤"로 만들어서 언제 실행해도 D-day가 피그마처럼 보이게 함
export const mockIngredients = [
  { id: 1, type: "식재료", name: "두부", emoji: "🧈", quantity: 1, unit: "모", expiry: addDays(1) },
  { id: 2, type: "식재료", name: "계란", emoji: "🥚", quantity: 6, unit: "개", expiry: addDays(2) },
  { id: 3, type: "식재료", name: "시금치", emoji: "🥬", quantity: 200, unit: "g", expiry: addDays(3) },
  { id: 4, type: "식재료", name: "돼지고기", emoji: "🥩", quantity: 300, unit: "g", expiry: addDays(5) },
  { id: 5, type: "식재료", name: "당근", emoji: "🥕", quantity: 2, unit: "개", expiry: addDays(7) },
  { id: 6, type: "식재료", name: "양파", emoji: "🧅", quantity: 2, unit: "개", expiry: addDays(13) },
  { id: 7, type: "식재료", name: "대파", emoji: "🌿", quantity: 1, unit: "단", expiry: addDays(15) },
  { id: 8, type: "식재료", name: "김치", emoji: "🌶️", quantity: 1, unit: "통", expiry: addDays(30) },
  { id: 9, type: "식재료", name: "우유", emoji: "🥛", quantity: 1, unit: "팩", expiry: addDays(-1) },

  // 조미료: 수량,유통기한 없이 "있는지"만 관리
  { id: 10, type: "조미료", name: "간장" },
  { id: 11, type: "조미료", name: "소금" },
  { id: 12, type: "조미료", name: "설탕" },
  { id: 13, type: "조미료", name: "고추장" },
  { id: 14, type: "조미료", name: "참기름" },
];

// 재료 추가 팝업의 "많이 쓰는 조미료"
export const QUICK_SEASONINGS = ["간장", "소금", "설탕", "고추장", "참기름", "식용유"];

// 재료 이름 → 이모티콘 (목록에 없으면 이모티콘 없이 표시)
export const EMOJI_MAP = {
  두부: "🧈", 계란: "🥚", 달걀: "🥚", 우유: "🥛", 양파: "🧅", 대파: "🌿", 파: "🌿",
  시금치: "🥬", 배추: "🥬", 상추: "🥬", 당근: "🥕", 감자: "🥔", 고구마: "🍠",
  토마토: "🍅", 오이: "🥒", 버섯: "🍄", 마늘: "🧄", 고추: "🌶️", 김치: "🌶️",
  돼지고기: "🥩", 소고기: "🥩", 닭고기: "🍗", 생선: "🐟", 새우: "🦐",
  치즈: "🧀", 빵: "🍞", 밥: "🍚", 사과: "🍎", 바나나: "🍌",
};
