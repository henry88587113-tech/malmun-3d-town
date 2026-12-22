// 말문클릭 3D 한국어 타운 — 🍽️ 식당 미로 15문제 데이터 감사 — `node tests/restaurant-audit.mjs` (deno run 도 가능)
//  · QUESTIONS 15개 · ID 15개 고유 · 문 5개 × 구역 3문제 · 전역 번호 1~15
//  · 미니게임 5종(meaning/blank/order/listen/type) 골고루 3개씩 · 구역마다 3종 서로 다름
//  · 모든 문제 정답 정확히 1개 (객관식 1 correct · 빈칸 문장과 일치 · 나열 타일 순서 유일 · 타이핑 accept 일치)
//  · 7개국어 번역 빠짐없음 · EN 뜻/힌트/보기에 한글 누출 0 + EN 로마자 발음 포함 · UI 사전 EN 한글 누출 0
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');

const restSrc = read('js/data/restaurant.js').replace("import { getLang } from '../core/i18n.js';", "const getLang = () => 'ko';");
const D = await import(b64(restSrc));
const { QUESTIONS, Q_TOTAL, Q_PER_ZONE, ZONE_IDS, ZONE_NO, ZONE_QUESTIONS, DOORS, questionsForDoor, questionAt, zoneAt, isTypingCorrect, normalizeKoAnswer, REST_I18N } = D;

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
check('ID = rest-<zone><qi>', QUESTIONS.every((q) => q.id === `rest-${q.zone}${q.qi}`));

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
for (const [k, row] of Object.entries(REST_I18N)) {
  check(`i18n ${k}: 7개국어`, isSeven(row));
  check(`i18n ${k}: EN 한글 누출 0`, typeof row[1] === 'string' && !HANGUL.test(row[1]), row[1]);
}
// 화면 코드에서 쓰는 키가 사전에 있는지
const code = read('js/screens/restaurant.js') + '\n' + read('js/screens/restaurant-broadcast.js') + '\n' + read('js/three/restaurant.js');
const used = new Set();
for (const m of code.matchAll(/\bst\(\s*'([a-zA-Z0-9_.]+)'/g)) used.add(m[1]);
for (const m of code.matchAll(/logEvent\(\s*'([a-zA-Z0-9_.]+)'/g)) used.add(m[1]);
for (const m of code.matchAll(/pushDemoLog\(\s*d\s*,\s*'([a-zA-Z0-9_.]+)'/g)) used.add(m[1]);
used.add('log.arrive'); used.add('log.pass'); used.add('log.hint'); used.add('log.open');
const missing = [...used].filter((k) => !(k in REST_I18N) && !/\.$/.test(k));
check('화면에서 쓰는 st()/로그 키 전부 사전에 존재', missing.length === 0, missing.join(', '));
check('zone.A~E 키 존재', ZONE_IDS.every((z) => isSeven(REST_I18N['zone.' + z])));
check('zone.A~E EN 한글 0', ZONE_IDS.every((z) => !HANGUL.test(REST_I18N['zone.' + z][1])));

// ---------- 6) 미로 검증: 문 5개를 차례로 열면 시작→EXIT 까지 경로 존재 ----------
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
check('문 1→5 차례로 열면 시작에서 EXIT까지 경로 존재', reachAll);

// ---------- 결과 ----------
console.log(`restaurant-audit: ${pass} PASS · ${fails.length} FAIL`);
if (fails.length) {
  console.log('FAIL 목록:');
  fails.forEach((f) => console.log('  ✗ ' + f));
  process.exit(1);
}
console.log('✅ 15문제 · ID 15개 고유 · 정답 1개 · 7개국어 · EN 한글 누출 0');
