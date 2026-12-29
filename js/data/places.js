// 말문클릭 3D 한국어 타운 — 장소(탈출 테마) 목록
// theme: 방(room).place 에 저장되는 테마 코드 (cafe | conv | hospital | subway) — 3D 빌더·문제은행과 1:1
export const PLACES = [
  // ── 🎮 2026-12-26 새 게임 공간 5곳 (13종 + 방탈출) — 홈의 '🎮 새 게임 공간 5곳' 섹션에 큰 카드로 1탭 직행 ──
  {
    id: 'studio', emoji: '🎧', nameKey: 'place.studio', descKey: 'place.studioD',
    img: 'assets/studio-hero.svg?v=20261229-roulettecourse1', status: 'live', route: '#/studio', isNew: true, color: '#0e7490', createHidden: true, newZone: true,
    scenes: ['3D 방송국 · 듣기 부스 → 받아쓰기 데스크', '① 듣기 게임 · ② 받아쓰기', 'ON AIR 간판 · 방음 유리 부스 · 믹싱 콘솔'],
  },
  {
    id: 'classroom', emoji: '📚', nameKey: 'place.classroom', descKey: 'place.classroomD',
    img: 'assets/classroom-hero.svg?v=20261229-roulettecourse1', status: 'live', route: '#/classroom', isNew: true, color: '#2f7f6f', createHidden: true, newZone: true,
    scenes: ['3D 도서관·교실 3자리', '③ 빈칸 채우기 · ④ 문장 변환 · ⑤ 틀린 문장 찾기', '초록 칠판 · 책장 · 창가 교탁'],
  },
  {
    id: 'arcade', emoji: '⌨️', nameKey: 'place.arcade', descKey: 'place.arcadeD',
    img: 'assets/arcade-hero.svg?v=20261229-roulettecourse1', status: 'live', route: '#/arcade', isNew: true, color: '#6a2ea8', createHidden: true, newZone: true,
    scenes: ['3D PC방·오락실 3자리', '⑥ 타이핑(초·중·고) · ⑦ 동사 활용 타이핑 · ⑧ 워드 러시 60초', '게이밍 모니터 · 네온 간판 · 아케이드 캐비닛'],
  },
  {
    id: 'gallery', emoji: '🖼️', nameKey: 'place.gallery', descKey: 'place.galleryD',
    img: 'assets/gallery-hero.svg?v=20261229-roulettecourse1', status: 'live', route: '#/gallery', isNew: true, color: '#b0563c', createHidden: true, newZone: true,
    scenes: ['3D 갤러리·퍼즐방 3자리', '⑨ 단어 짝 맞추기 · ⑩ 초성 단어 퍼즐 · ⑪ 이미지 단어 타이핑', '단어 액자 · 중앙 퍼즐 테이블 · 나무 이젤'],
  },
  {
    id: 'escape', emoji: '🔐', nameKey: 'place.escape', descKey: 'place.escapeD',
    img: 'assets/escape-hero.svg?v=20261229-roulettecourse1', status: 'live', route: '#/escape', isNew: true, color: '#8c1f15', createHidden: true, newZone: true,
    scenes: ['3D 방탈출 — 잠긴 문 3~5개 · 코스 4개(입문·초급·중급·TOPIK)', '객관식 · 빈칸 · 타이핑 · 문장 조합 · 👑 보스 3연속', '키패드 · 힌트 메모판 · 카운트다운 · 빛나는 출구'],
  },
  {
    id: 'scramble', emoji: '🧩', nameKey: 'place.scramble', descKey: 'place.scrambleD',
    img: 'assets/scramble-hero.svg', status: 'live', route: '#/scramble', isNew: true, color: '#2563eb', createHidden: true,
    scenes: ['Lv 1~5 · 30문장 · 큰 블록 톡톡 나열', '🔊 듣기 · 🐢 0.75x 천천히 듣기 · 2회 틀림 힌트→정답', '🎤 2회 반복 따라 읽기 · 7개국어'],
  },
  {
    id: 'topik', emoji: '🏛️', nameKey: 'place.topik', descKey: 'place.topikD',
    img: 'assets/topik-hero.svg?v=20261229-roulettecourse1', status: 'live', route: '#/topik', isNew: true, color: '#1d4e89', createHidden: true,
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
