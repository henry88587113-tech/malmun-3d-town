// 말문클릭 3D 한국어 타운 — 🏷️ 유입 꼬리표(?from= · ?ref=) 90일 기억
// · drive-tikitaka/beacon.js 의 captureFrom/getFrom 패턴을 그대로 옮긴 최소 구현
// · 주소창(search) 또는 해시 라우트 쿼리(#/restaurant?from=youtube)의 from · ref 값을
//   영숫자·._-·한글만 남겨 40자로 줄여 localStorage(mm3d_ref_from_v1)에 { v, at }로 저장
// · 90일이 지난 값은 무시 · 서버 전송 없음 · 실패해도 조용히 무시
const KEY = 'mm3d_ref_from_v1';
const KEEP_MS = 90 * 24 * 60 * 60 * 1000;

function sanitize(v) {
  return String(v || '').trim().toLowerCase().replace(/[^a-z0-9._\-가-힣]/g, '').slice(0, 40);
}

export function readRefFromUrl() {
  try {
    const sp = new URLSearchParams(location.search || '');
    let v = sp.get('from') || sp.get('ref') || '';
    const hash = location.hash || '';
    const qi = hash.indexOf('?');
    if (!v && qi >= 0) {
      const hs = new URLSearchParams(hash.slice(qi + 1));
      v = hs.get('from') || hs.get('ref') || '';
    }
    return sanitize(v);
  } catch (_) { return ''; }
}

export function getRef() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.v && Date.now() - Number(saved.at || 0) < KEEP_MS) return sanitize(saved.v);
  } catch (_) {}
  return '';
}

export function captureRef() {
  const v = readRefFromUrl();
  if (!v) return getRef();
  try { localStorage.setItem(KEY, JSON.stringify({ v, at: Date.now() })); } catch (_) {}
  return v;
}
