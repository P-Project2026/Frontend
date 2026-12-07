// 레시피 API 나오면 이 데이터 대신 사용
export const mockRecipes = [
  {
    id: 1, name: "두부 계란찜", emoji: "🍲", time: 15, level: "쉬움",
    desc: "두부와 계란을 함께 활용",
    tags: [],
    ingredients: [
      { name: "두부", amount: "1/2모" }, { name: "계란", amount: "3개" },
      { name: "대파", amount: "20g" }, { name: "간장", amount: "1큰술" },
    ],
  },
  {
    id: 2, name: "두부 스크램블", emoji: "🍳", time: 10, level: "쉬움",
    desc: "간단하게 만드는 한 끼",
    tags: [],
    ingredients: [
      { name: "두부", amount: "1모" }, { name: "계란", amount: "2개" },
      { name: "양파", amount: "1/4개" }, { name: "우유", amount: "50ml" },
    ],
  },
  {
    id: 3, name: "계란 양파 덮밥", emoji: "🍚", time: 20, level: "보통",
    desc: "빠르게 완성하는 저녁",
    tags: ["한 그릇"],
    ingredients: [
      { name: "계란", amount: "2개" }, { name: "양파", amount: "1/2개" },
      { name: "대파", amount: "20g" }, { name: "밥", amount: "1공기" },
      { name: "간장", amount: "2큰술" },
    ],
  },
  {
    id: 4, name: "김치볶음밥", emoji: "🍛", time: 15, level: "쉬움",
    desc: "남은 김치로 뚝딱",
    tags: ["한 그릇"],
    ingredients: [
      { name: "김치", amount: "1컵" }, { name: "밥", amount: "1공기" },
      { name: "계란", amount: "1개" }, { name: "대파", amount: "20g" },
    ],
  },
  {
    id: 5, name: "시금치 나물", emoji: "🥬", time: 10, level: "쉬움",
    desc: "가볍게 곁들이는 반찬",
    tags: [],
    ingredients: [
      { name: "시금치", amount: "200g" }, { name: "참기름", amount: "1큰술" },
      { name: "소금", amount: "약간" },
    ],
  },
  {
    id: 6, name: "된장찌개", emoji: "🥘", time: 25, level: "보통",
    desc: "냉장고 채소 정리하기 좋은 국물",
    tags: [],
    ingredients: [
      { name: "두부", amount: "1/2모" }, { name: "애호박", amount: "1/3개" },
      { name: "양파", amount: "1/4개" }, { name: "대파", amount: "20g" },
      { name: "된장", amount: "2큰술" },
    ],
  },
  {
    id: 7, name: "감자채볶음", emoji: "🥔", time: 15, level: "쉬움",
    desc: "도시락 반찬으로 딱",
    tags: [],
    ingredients: [
      { name: "감자", amount: "2개" }, { name: "양파", amount: "1/4개" },
      { name: "소금", amount: "약간" },
    ],
  },
];