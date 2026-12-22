// 말문클릭 3D 한국어 타운 — 7개국어(i18n) 엔진 (KO · EN · JA · ZH · VI · ID · ES)
import { DICT, LANGS } from '../data/i18n-dict.js?v=20261222-overlapfix';
import { pickDefaultLangFromNavigator } from './lang-default.js?v=20261222-overlapfix';

const IDX = { en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };
const LS_KEY = 'mm3d_lang_v1';
const listeners = new Set();

export { LANGS };

function detectLang() {
  try {
    const saved = localStorage.getItem(LS_KEY);
    if (saved && LANGS.some((l) => l.code === saved)) return saved;
  } catch (_) {}
  // 🌐 2026-12-22: 사용자가 직접 고른 언어가 없으면 브라우저 언어로 자동 감지
  //   — 한국어 브라우저면 ko, 지원 언어(ja/zh/vi/id/es)면 그 언어, 그 밖의 모든 외국어는 en(영어)!
  try { return pickDefaultLangFromNavigator(typeof navigator !== 'undefined' ? navigator : null); } catch (_) {}
  return 'en';
}
let lang = detectLang();

export function getLang() { return lang; }
export function langInfo(code = lang) { return LANGS.find((l) => l.code === code) || LANGS[0]; }
export function setLang(code) {
  if (!LANGS.some((l) => l.code === code)) return;
  lang = code;
  try { localStorage.setItem(LS_KEY, code); } catch (_) {}
  document.documentElement.lang = langInfo().htmlLang;
  applyDocTitle();
  listeners.forEach((fn) => { try { fn(code); } catch (e) { console.error(e); } });
}
// 문서 제목(브라우저 탭)도 현재 언어로 — EN 등에서 한국어 제목 누출 방지
export function applyDocTitle() {
  try { document.title = t('doc.title'); } catch (_) {}
}
// 숫자 + 단위 표기: 한국어·일본어·중국어는 붙여 쓰고, 그 밖의 언어는 띄어 쓴다 ("10stamps" → "10 stamps")
export function numUnit(n, key) {
  const sep = (lang === 'ko' || lang === 'ja' || lang === 'zh') ? '' : ' ';
  return `${n}${sep}${t(key)}`;
}
export function onLangChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

// 한 줄 번역. vars 로 {name} 치환.
export function t(key, vars) {
  const row = DICT[key];
  let s = row ? (lang === 'ko' ? row[0] : (row[IDX[lang]] ?? row[0])) : key;
  if (vars) s = String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}
// 배열로 주어진 [ko,en,...] 값에서 현재 언어 고르기 (액션 번역 등 데이터용)
export function pick(arr) {
  if (!arr) return '';
  if (typeof arr === 'string') return arr;
  if (lang === 'ko') return arr[0];
  return arr[IDX[lang]] ?? arr[0] ?? '';
}
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

try { applyDocTitle(); } catch (_) {}
