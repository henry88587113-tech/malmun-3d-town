// 말문클릭 3D 한국어 타운 — ✈️ 인천공항 3D 15문제 데이터 감사 — `node tests/airport-audit.mjs` (deno run 도 가능)
//  · QUESTIONS 15개 · ID 15개 고유 · 문 5개 × 구역 3문제 · 전역 번호 1~15
//  · 미니게임 5종(meaning/blank/order/listen/type) 골고루 3개씩 · 구역마다 3종 서로 다름
//  · 모든 문제 정답 정확히 1개 (객관식 1 correct · 빈칸 문장과 일치 · 나열 타일 순서 유일 · 타이핑 accept 일치)
//  · 7개국어 번역 빠짐없음 · EN 뜻/힌트/보기에 한글 누출 0 + EN 로마자 발음 포함 · UI 사전 EN 한글 누출 0
//  · 라우트(#/airport · #/airport-broadcast) · 홈 카드 LIVE+NEW · SW v35 airport15 · 완료 배너 2곳
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s, 'utf8').toString('base64');

const airSrc = read('js/data/airport.js').replace("import { getLang } from '../core/i18n.js';", "const getLang = () => 'ko';");
const D = await import(b64(airSrc));
const { QUESTIONS, Q_TOTAL, Q_PER_ZONE, ZONE_IDS, ZONE_NO, ZONE_QUESTIONS, DOORS, questionsForDoor, questionAt, zoneAt, isTypingCorrect, normalizeKoAnswer, AIRPORT_I18N } = D;

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}
const HANGUL = /[\uac00-\ud7a3]/;
const GAMES = ['meaning', 'blank', 'order', 'listen', 'type'];
const isSeven = (a) => Array.isArray(a) && a.length === 7 && a.every((s) => typeof s === 'string' && s.trim().length > 0);

// ---------- 1) 전체 구조 ----------
check('QUESTIONS 15개', QUESTIONS.length === 15 && Q_TOTAL === 15, `count=${QUESTIONS.length} total=${Q_TOTAL}`);
check('ID 15개 고유', new Set(QUESTIONS.map((q) => q.id)).size === 15);
check('전역 번호 n = 1~15 순서', QUESTIONS.every((q, i) => q.n === i + 1));
check('구역 5개 × 3문제', ZONE_IDS.length === 5 && ZONE_IDS.every((z) => ZONE_QUESTIONS[z].length === 3 && ZONE_NO[z] >= 1 && ZONE_NO[z] <= 5));
check('구역 안 qi = 1,2,3', ZONE_IDS.every((z) => ZONE_QUESTIONS[z].map((q) => q.qi).join(',') === '1,2,3'));
check('ID = airport-<zone><qi>', QUESTIONS.every((q) => q.id === `airport-${q.zone}${q.qi}`));

// ---------- 2) 문 ↔ 구역 연결 ----------
check('문 5개', DOORS.length === 5);
DOORS.forEach((d) => {
  check(`문 ${d.n}: zone = 문 앞 칸(cellA) 구역`, zoneAt(d.cellA[0], d.cellA[1]) === d.zone, `${d.zone} vs ${zoneAt(d.cellA[0], d.cellA[1])}`);
  check(`문 ${d.n}: 문제 3개`, questionsForDoor(d.n).length === 3);
  check(`문 ${d.n}: 문제 1/3 = questionAt(${d.n},1)`, questionAt(d.n, 1) === questionsForDoor(d.n)[0]);
});
check('문 1~5 구역 = A~E', DOORS.map((d) => d.zone).join('') === 'ABCDE');

// ---------- 3) 미니게임 5종 배분 ----------
const gameCount = {};
QUESTIONS.forEach((q) => { gameCount[q.game] = (gameCount[q.game] || 0) + 1; });
GAMES.forEach((g) => check(`게임 ${g} 3문제`, gameCount[g] === 3, `count=${gameCount[g]}`));
check('모르는 게임 타입 0', Object.keys(gameCount).every((g) => GAMES.includes(g)));
ZONE_IDS.forEach((z) => {
  const gs = ZONE_QUESTIONS[z].map((q) => q.game);
  check(`구역 ${z}: 3문제 게임 종류 서로 다름`, new Set(gs).size === 3, gs.join(','));
});

// ---------- 4) 문제별 정확성 ----------
for (const q of QUESTIONS) {
  const nm = q.id;
  check(`${nm}: ko/say 한글 존재`, !!q.ko && q.ko === q.say && HANGUL.test(q.ko), q.ko);
  check(`${nm}: meaning 7개국어`, isSeven(q.meaning), JSON.stringify(q.meaning));
  check(`${nm}: meaning[0] === ko`, q.meaning && q.meaning[0] === q.ko);
  check(`${nm}: EN meaning 한글 0`, q.meaning && !HANGUL.test(q.meaning[1]), q.meaning && q.meaning[1]);
  check(`${nm}: hint 7개국어`, isSeven(q.hint));
  check(`${nm}: EN hint 로마자 포함 (Romanization + →)`, /Romanization:/.test(q.hint[1]) && q.hint[1].includes('→'), q.hint[1]);

  if (q.game === 'meaning' || q.game === 'listen' || q.game === 'blank') {
    check(`${nm}: options 3개`, Array.isArray(q.options) && q.options.length === 3);
    const corrects = q.options.filter((o) => o.correct === true);
    check(`${nm}: 정답 정확히 1개`, corrects.length === 1, `correct=${corrects.length}`);
    q.options.forEach((o, i) => {
      check(`${nm}: option ${i} tr 7개국어`, isSeven(o.tr));
      if (q.game === 'blank' || q.game === 'listen') check(`${nm}: option ${i} ko 존재`, typeof o.ko === 'string' && o.ko.length > 0);
      if (q.game === 'blank' || q.game === 'listen') check(`${nm}: option ${i} EN tr 한글 0`, !HANGUL.test(o.tr[1]), o.tr[1]);
      if (q.game === 'meaning') check(`${nm}: option ${i} EN tr 한글 0`, !HANGUL.test(o.tr[1]), o.tr[1]);
    });
    check(`${nm}: 보기 뜻(tr) 3개 서로 다름`, new Set(q.options.map((o) => o.tr[1])).size === 3);
    if (q.game === 'meaning') {
      check(`${nm}: 정답 옵션 번역 === meaning`, corrects[0] && corrects[0].tr.every((s, i) => s === q.meaning[i]));
    }
    if (q.game === 'listen') {
      check(`${nm}: 보기 ko 3개 서로 다름`, new Set(q.options.map((o) => o.ko)).size === 3);
      check(`${nm}: 정답 보기 ko === ko`, corrects[0] && corrects[0].ko === q.ko);
    }
    if (q.game === 'blank') {
      check(`${nm}: show 에 [ ___ ]`, /\[\s*___\s*\]/.test(q.show), q.show);
      check(`${nm}: 보기 ko 3개 서로 다름`, new Set(q.options.map((o) => o.ko)).size === 3);
      check(`${nm}: 정답 보기 ko 로 만든 문장 === ko`, corrects[0] && q.show.replace(/\[\s*___\s*\]/, corrects[0].ko) === q.ko, q.show.replace(/\[\s*___\s*\]/, corrects[0] && corrects[0].ko));
      if (q.note) check(`${nm}: note 7개국어 + EN 한글 0`, isSeven(q.note) && !HANGUL.test(q.note[1]));
    }
  }
  if (q.game === 'order') {
    check(`${nm}: tiles 2개 이상`, Array.isArray(q.tiles) && q.tiles.length >= 2);
    check(`${nm}: 타일 글자 서로 달라 순서 유일`, new Set(q.tiles).size === q.tiles.length, q.tiles && q.tiles.join(','));
    check(`${nm}: 타일 이어붙이면 ko`, q.tiles.join('').replace(/\s/g, '') === q.ko.replace(/\s/g, ''), q.tiles.join('|'));
  }
  if (q.game === 'type') {
    check(`${nm}: accept 1개 이상`, Array.isArray(q.accept) && q.accept.length >= 1);
    check(`${nm}: ko 가 정답으로 인정`, isTypingCorrect(q, q.ko));
    check(`${nm}: 오답 입력 거부`, !isTypingCorrect(q, q.ko.slice(0, -1)));
    check(`${nm}: chips 로 글자 구성 가능`, q.chips && [...q.chips].sort().join('') === [...normalizeKoAnswer(q.ko)].sort().join(''), (q.chips || []).join(''));
    check(`${nm}: hint2 7개국어`, isSeven(q.hint2));
    check(`${nm}: EN hint2 한글 0`, !HANGUL.test(q.hint2[1]), q.hint2[1]);
  }
}

// ---------- 5) UI 사전 ----------
for (const [k, row] of Object.entries(AIRPORT_I18N)) {
  check(`i18n ${k}: 7개국어`, isSeven(row));
  check(`i18n ${k}: EN 한글 누출 0`, typeof row[1] === 'string' && !HANGUL.test(row[1]), row[1]);
}
const code = read('js/screens/airport.js') + '\n' + read('js/screens/airport-broadcast.js') + '\n' + read('js/three/airport.js');
const used = new Set();
for (const m of code.matchAll(/\bst\(\s*'([a-zA-Z0-9_.]+)'/g)) used.add(m[1]);
for (const m of code.matchAll(/logEvent\(\s*'([a-zA-Z0-9_.]+)'/g)) used.add(m[1]);
for (const m of code.matchAll(/pushDemoLog\(\s*d\s*,\s*'([a-zA-Z0-9_.]+)'/g)) used.add(m[1]);
used.add('log.arrive'); used.add('log.pass'); used.add('log.hint'); used.add('log.open'); used.add('log.autoArrive'); used.add('log.autoOff'); used.add('log.autoOn'); used.add('log.autoBadge'); used.add('log.done'); used.add('log.demo'); used.add('log.timeout');
const missing = [...used].filter((k) => !(k in AIRPORT_I18N) && !/\.$/.test(k));
check('화면에서 쓰는 st()/로그 키 전부 사전에 존재', missing.length === 0, missing.join(', '));
check('zone.A~E 키 존재', ZONE_IDS.every((z) => isSeven(AIRPORT_I18N['zone.' + z])));
check('zone.A~E EN 한글 0', ZONE_IDS.every((z) => !HANGUL.test(AIRPORT_I18N['zone.' + z][1])));
check('done.cert / done.speak / done.next 키 7개국어 + EN 한글 0', ['done.cert', 'done.speak', 'done.next'].every((k) => isSeven(AIRPORT_I18N[k]) && !HANGUL.test(AIRPORT_I18N[k][1])));

// ---------- 6) 미로 검증: 문 5개를 차례로 열면 시작→도착 출구까지 경로 존재 ----------
const { START_CELL, routeToDoor, cellCenter } = D;
let cur = cellCenter(START_CELL[0], START_CELL[1]);
let reachAll = true;
const open = new Set();
for (let n = 1; n <= 5; n++) {
  const r = routeToDoor(DOORS[n - 1], open, cur.x, cur.z);
  if (!r || !r.points.length) reachAll = false;
  cur = DOORS[n - 1].approach;
  open.add(n);
}
check('문 1→5 차례로 열면 시작에서 도착 출구까지 경로 존재', reachAll);

// ---------- 7) 배선: 라우트 · 홈 카드 · SW · 완료 배너 ----------
const app = read('js/app.js');
check('app.js: #/airport 라우트 + mountAirport', app.includes('/^\\/airport\\/?$/') && app.includes("name: 'airport'") && app.includes('mountAirport') && app.includes("screens/airport.js?v=20261223-airport15"));
check('app.js: #/airport-broadcast 라우트 + mountAirportBroadcast', app.includes('/^\\/airport-broadcast\\/?$/') && app.includes("name: 'airport-broadcast'") && app.includes('mountAirportBroadcast') && app.includes("screens/airport-broadcast.js?v=20261223-airport15"));
const places = read('js/data/places.js');
check('places.js: airport LIVE · #/airport · isNew', /id: 'airport'[\s\S]*?status: 'live', route: '#\/airport', isNew: true/.test(places));
check('places.js: 미용실·식당·카페·편의점·병원·지하철 LIVE 유지', ['salon', 'restaurant', 'cafe', 'convenience', 'hospital', 'subway'].every((id) => new RegExp(`id: '${id}'[\\s\\S]*?status: 'live'`).test(places)));
const sw = read('sw.js');
check('sw.js: VERSION v35-2026-12-23-airport15', sw.includes("'malmun3d-v35-2026-12-23-airport15'") && sw.includes("const V = '20261223-airport15'"));
['data/airport.js?v=${V}', 'core/airport-live.js?v=${V}', 'core/airport-map.js?v=${V}', 'three/airport.js?v=${V}', 'screens/airport.js?v=${V}', 'screens/airport-broadcast.js?v=${V}', 'assets/airport-hero.jpg'].forEach((f) => check(`sw.js CORE: ${f}`, sw.includes(f)));
const html = read('index.html');
check('index.html: 인천공항 3D 제목·설명 + airport15 버전', html.includes('인천공항 3D 탈출') && html.includes('style.css?v=20261223-airport15') && html.includes('app.js?v=20261223-airport15'));
const screen = read('js/screens/airport.js');
check('airport.js: 완료 모달 + 완료 패널 와디즈 배너 2곳', (screen.match(/wadizBannerHtml\(\{ testid: 'wadiz-banner-airport' \}\)/g) || []).length === 2);
check('airport.js: 완료 → #/speak · 다음 미션 #/topik 링크', screen.includes('href="#/speak"') && screen.includes('href="#/topik"') && screen.includes('airport-done-speak') && screen.includes('airport-done-next'));
check('airport.js: 빛나는 미션 버튼(sal-btn-glow) + 초1·70대 가이드', screen.includes('sal-btn-glow') && screen.includes('airport-goto'));
check('airport.js: 수료 인증서 줄(airport-certificate)', screen.includes('data-testid="airport-certificate"') && screen.includes("done.cert"));
check('airport.js: ?mode=battle 배틀 모드 · 자동 이동 차단 유지', screen.includes("q.mode === 'battle'") && screen.includes('if (isBattle) return false; // 배틀·대회 모드: 자동 이동 호출 차단'));
const dict = read('js/data/i18n-dict.js');
check('i18n-dict: place.airport / place.airportD 인천공항 3D + 15문제', /'place\.airport': \['✈️ 인천공항 3D 탈출'/.test(dict) && dict.includes('place.airportD') && dict.includes('체크인·수하물 위탁→보안 검색대→출국심사·면세점→탑승구·게이트 안내→기내·입국/수하물 찾기'));

// ---------- 결과 ----------
console.log(`airport-audit: ${pass} PASS · ${fails.length} FAIL`);
if (fails.length) {
  console.log('FAIL 목록:');
  fails.forEach((f) => console.log('  ✗ ' + f));
  process.exit(1);
}
console.log('✅ 인천공항 3D: 15문제 · ID 15개 고유 · 정답 1개 · 7개국어 · EN 한글 누출 0 · 라우트/홈카드/SW 배선 OK');
