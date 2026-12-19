// 말문클릭 3D 한국어 타운 — 장소(탈출 테마) 목록
export const PLACES = [
  {
    id: 'cafe', emoji: '☕', nameKey: 'place.cafe', descKey: 'place.cafeD',
    img: 'assets/cafe-hero.jpg', status: 'live', color: '#8a5428',
    scenes: ['실사 한국 카페', '우드 바닥 · 벽돌벽 · 에스프레소 머신', '한국어 메뉴판 · 출구 EXIT 문'],
  },
  {
    id: 'restaurant', emoji: '🍽️', nameKey: 'place.restaurant', descKey: 'place.restaurantD',
    img: 'assets/restaurant-hero.jpg', status: 'preview', color: '#b23a2e',
  },
  {
    id: 'airport', emoji: '✈️', nameKey: 'place.airport', descKey: 'place.airportD',
    img: 'assets/airport-hero.jpg', status: 'preview', color: '#2563eb',
  },
  {
    id: 'convenience', emoji: '🏪', nameKey: 'place.convenience', descKey: 'place.convenienceD',
    img: 'assets/convenience-hero.jpg', status: 'soon', color: '#0c8a55',
  },
  {
    id: 'hospital', emoji: '🏥', nameKey: 'place.hospital', descKey: 'place.hospitalD',
    img: 'assets/hospital-hero.jpg', status: 'soon', color: '#0e7490',
  },
  {
    id: 'subway', emoji: '🚇', nameKey: 'place.subway', descKey: 'place.subwayD',
    img: 'assets/subway-hero.jpg', status: 'soon', color: '#4f5bd5',
  },
];

export function getPlace(id) {
  return PLACES.find((p) => p.id === id) || PLACES[0];
}
