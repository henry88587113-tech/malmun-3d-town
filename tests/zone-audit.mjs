// 2026-12-26 🎮 말문클릭 3D 타운 — 새 게임 공간 5곳(방송국·도서관·PC방·갤러리·방탈출) + 카페 토크 테이블 · 게임 13종 감사
//   node tests/zone-audit.mjs
//  · 문제은행 단일 정답 · 빈 보기/중복 0 · 문장 변환 5형태 모두 다름 · 방탈출 466+60 정답 1개
//  · 7개국어 문구(ZI·HOWTO) 누락 0 · 새 공간/게임 안내 카드(어떻게 하는지) 모두 존재
//  · 라우트(#/studio…#/talk·#/escape)·SW 버전·CORE·vendor(three.module.min.js) 무수정
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
let pass = 0; let fail = 0;
const check = (name, ok, detail = '') => { if (ok) { pass += 1; } else { fail += 1; console.log('FAIL ' + name + (detail ? ' — ' + String(detail).slice(0, 300) : '')); } };

const bank = JSON.parse(read('js/data/zone-bank.json'));
const esc = JSON.parse(read('js/data/escape-bank.json'));

// ---------- ① 문제은행 정제·단일 정답 ----------
const uniq4 = (arr) => Array.isArray(arr) && arr.length === 4 && new Set(arr).size === 4 && arr.every((x) => String(x || '').trim());
check('① zone-bank meta counts', bank.meta && bank.meta.counts && bank.listening.beginner.length > 0, bank.meta);
for (const lv of ['beginner', 'intermediate', 'advanced']) {
  for (const q of bank.listening[lv]) check('listening ' + q.id, uniq4(q.o) && q.o.includes(q.s), q.id);
  for (const q of bank.dictation[lv]) check('dictation ' + q.id, !!q.s && !!q.m, q.id);
  for (const q of bank.fillblank[lv]) { const o = [q.key, ...q.wr]; check('fillblank ' + q.id, uniq4(o) && q.st.includes('___') && q.full.includes(q.key), q.id); }
  for (const q of bank.wrong[lv]) check('wrong ' + q.id, uniq4(q.o) && q.o.includes(q.a), q.id);
  for (const q of bank.tikitaka[lv]) check('tikitaka ' + q.id, uniq4(q.o) && q.o.includes(q.a), q.id);
  for (const q of bank.typing[lv]) check('typing ' + q.id, !!q.w && !!q.m, q.id);
  for (const q of bank.verbtyping[lv]) check('verbtyping ' + q.id, !!q.a && !!q.p && !(q.acc || []).includes(q.a), q.id);
}
for (const q of [...bank.wordmatch.beginner, ...bank.wordmatch.intermediate_advanced]) check('wordmatch ' + q.id, q.pairs.length === 5 && new Set(q.pairs.map((p) => p.en)).size === 5 && new Set(q.pairs.map((p) => p.ko)).size === 5, q.id);
for (const q of bank.transform) {
  const forms = [q.cur, q.past, q.fut, q.nan, q.nmot];
  check('transform ' + q.id, forms.every(Boolean) && new Set(forms).size === 5 && ['past', 'future', 'negative_an', 'negative_mot', 'current'].includes(q.rt), q.id);
}
for (const q of bank.puzzle) check('puzzle ' + q.id, !!q.w && !!q.ini && q.h2.includes('글자'), q.id);
for (const q of bank.imageword) check('imageword ' + q.id, /^https:\/\//.test(q.img) && q.w.length >= 4 && q.tc >= 1, q.id);
check('wordrush 120개 (영·한 중복 0)', bank.wordrush.length === 120 && new Set(bank.wordrush.map((x) => x.en)).size === 120 && new Set(bank.wordrush.map((x) => x.ko)).size === 120, bank.wordrush.length);
check('chainStarter 14개', bank.chainStarter.length === 14 && bank.chainStarter.every((x) => x.ko && x.en));

// ---------- ② 방탈출 문제은행 (466 + 60) ----------
check('② escape-bank 총 466문항 (초급190·중급165·고급111)', esc.questions.length === 466 && esc.meta.levels['초급'] === 190 && esc.meta.levels['중급'] === 165 && esc.meta.levels['고급'] === 111, esc.meta);
for (const q of esc.questions) check('escape q ' + q.id, q.o.length >= 2 && new Set(q.o).size === q.o.length && q.o.filter((o) => o === q.a).length === 1 && !!q.q && !!q.why, q.id);
check('escape typing 30 · order 30', esc.typing.length === 30 && esc.order.length === 30);
const sq = (s) => String(s || '').normalize('NFC').replace(/[.,!?;:。、]/g, '').replace(/\s+/g, ' ').trim();
for (const q of esc.order) check('escape order ' + q.id, q.tokens.length >= 2 && sq(q.tokens.join(' ')) === sq(q.a) && new Set(q.tokens).size === q.tokens.length, q.id);
for (const q of esc.typing) check('escape typing ' + q.id, !!q.a && !!q.prompt && !(q.acc || []).some((a) => sq(a) === sq(q.a)), q.id);

// ---------- ③ 7개국어 문구 ----------
const ziSrc = read('js/data/zone-i18n.js');
const ziBody = ziSrc.replace(/import[^;]+;/g, '').replace(/export const ZI =/, 'const ZI =').replace(/export function zt[\s\S]*$/, '');
const ZI = new Function(ziBody + '; return ZI;')();
const SAME_OK = new Set(['e.course.topik', 'e.timeLeft']); // 고유명사 · 숫자 시간 표기
let ziBad = [];
for (const [k, row] of Object.entries(ZI)) {
  if (!Array.isArray(row) || row.length !== 7 || row.some((s) => !String(s || '').trim())) ziBad.push(k);
  if (!SAME_OK.has(k) && row.slice(1).some((s) => s === row[0])) ziBad.push(k + ':same');
}
check('③ ZI 7개국어 누락 0', ziBad.length === 0, ziBad.slice(0, 10));
const HANGUL = /[\uAC00-\uD7A3]/;
for (const k of Object.keys(ZI)) {
  // 한국어 문제 내용이 아닌 UI 문구 — 영어 등 외국어에 한글 누출 금지
  //  예외: {words} 예시 문구(c.ph·c.hintNext) · 문법 형태를 가르치는 tf.*(–을 거예요 · 안 · 못)
  if (k === 'c.ph' || k === 'c.hintNext' || k.startsWith('tf.')) continue;
  const row = ZI[k];
  check('③ ZI EN 한글 누락 ' + k, !HANGUL.test(row[1]), row[1]);
}
// 코드가 쓰는 zt('key') 가 모두 ZI 에 있는지 (동적 키 'c.fallback'+n · 'gn.'+game 은 접두사로 제외)
const codeSrc = ['js/screens/zone.js', 'js/core/zone-games.js', 'js/screens/escape.js', 'js/three/zone-rooms.js', 'js/screens/more.js'].map(read).join('\n');
const usedKeys = new Set();
for (const m of codeSrc.matchAll(/zt\('([a-zA-Z0-9_.]+)'(\s*\+)?/g)) { if (!m[2] && !m[1].endsWith('.')) usedKeys.add(m[1]); }
const lvKeys = new Set();
for (const m of codeSrc.matchAll(/'(z\.level\.[bia])'/g)) lvKeys.add(m[1]);
for (const m of codeSrc.matchAll(/TYPE_LABEL\s*=\s*\{([^}]+)\}/g)) for (const mm of m[1].matchAll(/'(e\.[a-z]+)'/g)) lvKeys.add(mm[1]);
const missingKeys = [...usedKeys, ...lvKeys].filter((k) => !(k in ZI));
check('③ 코드가 쓰는 zt() 키가 ZI 에 모두 존재 (' + (usedKeys.size + lvKeys.size) + '개)', missingKeys.length === 0, missingKeys.join(','));

const zdSrc = read('js/data/zone-data.js');
const ZD = new Function(zdSrc.replace(/export const /g, 'const ').replace(/export function howtoKeys[^}]+}/, '') + '; return { SPACES, GAMES, HOWTO, HOWTO_STORAGE_PREFIX };')();
const { SPACES, GAMES, HOWTO, HOWTO_STORAGE_PREFIX } = ZD;
check('③ HOWTO_STORAGE_PREFIX', HOWTO_STORAGE_PREFIX === 'malmun3d.howto.v1.');
check('③ 게임 13종', Object.keys(GAMES).length === 13, Object.keys(GAMES).length);
const stationGames = Object.values(SPACES).flatMap((s) => s.stations.map((x) => x.game));
check('③ 자리 13곳 = 게임 13종 (중복 0)', stationGames.length === 13 && new Set(stationGames).size === 13 && Object.keys(GAMES).every((g) => stationGames.includes(g)), stationGames);
for (const g of Object.keys(GAMES)) check('③ 게임 첫 안내 game.' + g, !!HOWTO['game.' + g] && HOWTO['game.' + g].steps.length === 3, g);
for (const sp of Object.keys(SPACES)) check('③ 공간 첫 안내 space.' + sp, !!HOWTO['space.' + sp] && HOWTO['space.' + sp].steps.length === 3, sp);
check('③ 방탈출 공간 첫 안내 space.escape', !!HOWTO['space.escape'] && HOWTO['space.escape'].steps.length === 3);
const howtoKeys = Object.keys(HOWTO);
check('③ HOWTO 20개 (공간 6 + 게임 13 + 싹 정리 1)', howtoKeys.length === 20, howtoKeys.length);
let hBad = [];
for (const [k, h] of Object.entries(HOWTO)) {
  if (!Array.isArray(h.title) || h.title.length !== 7 || h.title.some((s) => !String(s || '').trim())) hBad.push(k + ':title');
  if (h.title.slice(1).some((s) => HANGUL.test(s))) hBad.push(k + ':titleHangul');
  if (!Array.isArray(h.steps) || h.steps.length !== 3) hBad.push(k + ':steps');
  for (const [i, st] of (h.steps || []).entries()) {
    if (!Array.isArray(st.text) || st.text.length !== 7 || st.text.some((s) => !String(s || '').trim())) hBad.push(k + ':step' + i);
    if (st.text.slice(1).some((s) => HANGUL.test(s))) hBad.push(k + ':step' + i + 'Hangul');
    if (!st.icon) hBad.push(k + ':icon' + i);
  }
}
check('③ HOWTO 7개국어·제목 1줄·3단계 카드·외국어 한글 누출 0', hBad.length === 0, hBad.slice(0, 10));
for (const sp of Object.values(SPACES)) {
  check('③ 공간 문구 ' + sp.id, !!ZI[sp.titleKey] && sp.stations.every((x) => !!ZI[x.labelKey] && GAMES[x.game] && !!ZI[GAMES[x.game].nameKey]));
}

// ---------- ④ 라우트·SW·화면 연결 ----------
const appSrc = read('js/app.js');
for (const r of ['studio', 'classroom', 'arcade', 'gallery', 'talk']) check('④ app.js 라우트 #/' + r, appSrc.includes('(studio|classroom|arcade|gallery|talk)') && appSrc.includes('mountZone'));
check('④ app.js 라우트 #/escape', /\\\/escape/.test(appSrc) && appSrc.includes("route.name === 'escape'") && appSrc.includes('mountEscape'));
const sw = read('sw.js');
check('④ sw.js VERSION malmun3d-v54-2026-12-29-roulettecourse1', sw.includes("'malmun3d-v54-2026-12-29-roulettecourse1'") && sw.includes("const V = '20261229-roulettecourse1'"));
for (const f of ['screens/zone.js', 'screens/escape.js', 'three/zone-rooms.js', 'three/escape.js', 'core/zone-stage.js', 'core/zone-games.js', 'core/howto-card.js', 'data/zone-data.js', 'data/zone-i18n.js', 'data/escape-data.js', 'data/zone-bank.json', 'data/escape-bank.json']) {
  check('④ sw.js CORE 에 ' + f, sw.includes(f));
}
const html = read('index.html');
check('④ index.html style/app zones1', html.includes('style.css?v=20261229-roulettecourse1') && html.includes('app.js?v=20261229-roulettecourse1'));
check('④ 홈: 새 게임 공간 5곳 섹션', read('js/screens/home.js').includes('new-zones-section') && read('js/screens/home.js').includes('cafe-talk-badge'));
check('④ #/more: 새 공간 목록', read('js/screens/more.js').includes('more-new-zones'));
check('④ 카페 상단 토크 테이블 버튼', read('js/screens/play.js').includes('play-talk-btn') && read('js/three/cafe.js').includes('토크 테이블'));
const placesSrc = read('js/data/places.js');
for (const id of ['studio', 'classroom', 'arcade', 'gallery', 'escape']) check('④ places.js 카드 ' + id, placesSrc.includes("id: '" + id + "'") && placesSrc.includes("route: '#/" + id + "'"));
const dict = read('js/data/i18n-dict.js');
for (const k of ['place.studio', 'place.classroom', 'place.arcade', 'place.gallery', 'place.escape', 'home.newZonesTitle', 'home.talkBadge', 'more.newTitle']) check('④ i18n-dict ' + k, dict.includes("'" + k + "'") || dict.includes('"' + k + '"'));
const howtoSrc = read('js/core/howto-card.js');
check('④ 안내 카드 testid (tutorial-skip · tutorial-start)', howtoSrc.includes('data-testid="tutorial-skip"') && howtoSrc.includes('data-testid="tutorial-start"'));

// ---------- ⑤ vendor(three.module.min.js) 무수정 ----------
const three = read('js/vendor/three.module.min.js');
check('⑤ three.module.min.js 무수정 (zones1·gostop1·새 버전 태그 0)', !three.includes('zones1') && !three.includes('20261226') && !three.includes('userblock1'));
check('⑤ three.module.min.js 원형 코드 ?v=.5/e 보존', three.includes('?v=.5/e'));
const gitDiff = (() => { try { return read('.git/HEAD'); } catch (_) { return ''; } })();
check('⑤ tests/cache-buster-audit.mjs 존재', fs.existsSync(path.join(ROOT, 'tests/cache-buster-audit.mjs')));
const css = read('css/style.css');
for (const c of ['.howto-backdrop', '.howto-card', '.howto-start', '.zn-clickhere', '.sal-wm-cols', '.es-course', '.sal-chain', '.sal-initials', '.sal-img-word']) check('⑤ CSS ' + c, css.includes(c));

console.log(`\nZONE AUDIT (새 공간 5곳 · 게임 13종 · 방탈출 · 안내 카드): PASS ${pass} · FAIL ${fail}`);
if (fail) process.exit(1);
