// 말문클릭 3D 한국어 타운 — 🌐 브라우저 언어 → 기본 UI 언어 자동 감지 (2026-12-22)
// · localStorage 에 사용자가 직접 고른 언어가 없을 때만 사용합니다.
// · 한국어 브라우저 → ko, 지원 언어(ja/zh/vi/id/es) → 해당 언어, 그 밖의 모든 외국어 → en (외국인 기본 영어)
export function pickDefaultLang(navLang) {
  const s = String(navLang || '').toLowerCase();
  if (s.startsWith('ko')) return 'ko';
  if (s.startsWith('ja')) return 'ja';
  if (s.startsWith('zh')) return 'zh';
  if (s.startsWith('vi')) return 'vi';
  if (s.startsWith('id')) return 'id';
  if (s.startsWith('es')) return 'es';
  return 'en';
}

export function pickDefaultLangFromNavigator(nav) {
  try {
    const list = (nav && nav.languages) || [];
    for (let i = 0; i < list.length; i++) {
      if (list[i]) return pickDefaultLang(list[i]);
    }
    return pickDefaultLang(nav && nav.language);
  } catch (_) { return 'en'; }
}
