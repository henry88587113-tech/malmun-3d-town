// 말문클릭 3D 한국어 타운 — 장소(탈출 테마) 목록
// theme: 방(room).place 에 저장되는 테마 코드 (cafe | conv | hospital | subway) — 3D 빌더·문제은행과 1:1
export const PLACES = [
  {
    id: 'scramble', emoji: '🧩', nameKey: 'place.scramble', descKey: 'place.scrambleD',
    img: 'assets/scramble-hero.svg', status: 'live', route: '#/scramble', isNew: true, color: '#2563eb', createHidden: true,
    scenes: ['Lv 1~5 · 30문장 · 큰 블록 톡톡 나열', '🔊 듣기 · 🐢 0.75x 천천히 듣기 · 2회 틀림 힌트→정답', '🎤 2회 반복 따라 읽기 · 7개국어'],
  },
  {
    id: 'topik', emoji: '🏛️', nameKey: 'place.topik', descKey: 'place.topikD',
    img: 'assets/topik-hero.svg?v=20261224-userblock1', status: 'live', route: '#/topik', isNew: true, color: '#1d4e89', createHidden: true,
    scenes: ['3D 시험장 · 수험표 → 듣기 5 → 읽기·빈칸 10', '실제 TOPIK I·II 문제 15개 · 7개국어', '예상/모의 급수 · 16:9 실시간 중계화면'],
  },
  {
    id: 'speak', emoji: '🎙️', nameKey: 'place.speak', descKey: 'place.speakD',
    img: 'assets/speak-hero.svg', status: 'live', route: '#/speak', isNew: true, color: '#0e7490', createHidden: true,
    scenes: ['무료 AI 대화 + 말로 바로 교정', '초보 기본 0.8x · 한국어/English', '말하기 성장 이력 · 스트릭 · 복습 노트'],
  },
  {
    id: 'twentyq', emoji: '❓', nameKey: 'place.twentyq', descKey: 'place.twentyqD',
    img: 'assets/twentyq-hero.svg', status: 'live', route: '#/twentyq', isNew: true, color: '#6d28d9', createHidden: true,
    scenes: ['질문 블록 1탭 · 네/아니요 단서', '혼자 도전 + 1:1 AI 대결', '88단어 · 한국어/English · 0원'],
  },
  {
    id: 'salon', emoji: '💇', nameKey: 'place.salon', descKey: 'place.salonD',
    img: 'assets/salon-hero.jpg', status: 'live', route: '#/salon', isNew: true, color: '#b24d5c',
    scenes: ['3D 미로 미용실 5구역', '문 5개 · 미니게임 5종', '16:9 실시간 중계화면'],
  },
  {
    id: 'cafe', theme: 'cafe', emoji: '☕', nameKey: 'place.cafe', descKey: 'place.cafeD',
    img: 'assets/cafe-hero.jpg', status: 'live', color: '#8a5428',
    scenes: ['실사 한국 카페', '우드 바닥 · 벽돌벽 · 에스프레소 머신', '한국어 메뉴판 · 출구 EXIT 문'],
  },
  {
    id: 'restaurant', emoji: '🍽️', nameKey: 'place.restaurant', descKey: 'place.restaurantD',
    img: 'assets/restaurant-hero.jpg', status: 'live', route: '#/restaurant', isNew: true, color: '#b23a2e', createHidden: true,
    scenes: ['3D 미로 식당 5구역', '문 5개 · 미니게임 5종', '16:9 실시간 중계화면'],
  },
  {
    id: 'airport', emoji: '✈️', nameKey: 'place.airport', descKey: 'place.airportD',
    img: 'assets/airport-hero.jpg', status: 'live', route: '#/airport', isNew: true, color: '#2563eb',
    scenes: ['3D 인천공항 미로 5구역', '문 게이트 5개 · 미니게임 5종', '16:9 실시간 중계화면'],
  },
  {
    id: 'convenience', theme: 'conv', emoji: '🏪', nameKey: 'place.convenience', descKey: 'place.convenienceD',
    img: 'assets/convenience-hero.jpg', status: 'live', color: '#0c8a55',
  },
  {
    id: 'hospital', theme: 'hospital', emoji: '🏥', nameKey: 'place.hospital', descKey: 'place.hospitalD',
    img: 'assets/hospital-hero.jpg', status: 'live', color: '#0e7490',
  },
  {
    id: 'subway', theme: 'subway', emoji: '🚇', nameKey: 'place.subway', descKey: 'place.subwayD',
    img: 'assets/subway-hero.jpg', status: 'live', color: '#4f5bd5',
  },
];

export function getPlace(id) {
  return PLACES.find((p) => p.id === id || p.theme === id) || PLACES[0];
}

// 방(room).place 코드 → 장소 카드의 theme 코드
export function normalizePlace(code) {
  if (code === 'convenience') return 'conv';
  if (code === 'cafe' || code === 'conv' || code === 'hospital' || code === 'subway') return code;
  const hit = PLACES.find((p) => p.id === code);
  return (hit && hit.theme) || 'cafe';
}

// 테마 코드 → 장소 이름 i18n 키 (cafe → place.cafe, conv → place.convenience ...)
export function placeTitleKey(code) {
  const t = normalizePlace(code);
  const hit = PLACES.find((p) => p.theme === t);
  return hit ? hit.nameKey : 'place.cafe';
}
