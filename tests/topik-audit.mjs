// 말문클릭 3D 한국어 타운 — 🏛️ TOPIK 실전 시험장 3D 데이터 감사 — `node tests/topik-audit.mjs`
//  · 2트랙 × 15문제 = 30문제 (트랙마다 듣기 5 + 읽기·빈칸 10) · ID 30개 고유 · srcId 전부 실제 korean-click-flow TOPIK 원문
//  · 실제 문제은행 원문 대조(question·passage·options·answer·tokens·why 일치)
//  · 정답 정확히 1개 · 7개국어 번역·힌트·해설 빠짐없음 · EN 필드 한글 누출 0 · EN 힌트 로마자 포함
//  · UI 사전 7개국어 + EN 한글 누출 0 + 화면에서 쓰는 키 전부 존재
//  · 시험장 경로: 시작 → 수험표 → 게이트1 → 듣기 → 게이트2 → 읽기1 → 읽기2 → 합격증 데스크 경로 존재
//  · 예상/모의 급수 경계값 · 오답노트 저장/읽기/비우기 · 라우트·홈 카드·SW 연결
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');

// 실제 TOPIK 문제은행 (korean-click-flow) — 원문 대조용
const KCF = path.resolve(ROOT, '..', 'korean-click-flow', 'src', 'data', 'koreanTopikQuestions.js');
const kcfSrc = fs.readFileSync(KCF, 'utf8');
const KCF_D = await import(b64(kcfSrc));
const REAL = {};
for (const lv of ['topik1', 'topik2']) for (const ty of Object.keys(KCF_D.TOPIK_QUESTIONS[lv] || {})) for (const q of KCF_D.TOPIK_QUESTIONS[lv][ty]) REAL[q.id] = q;

const topikSrc = read('js/data/topik.js').replace("import { getLang } from '../core/i18n.js';", "const getLang = () => (globalThis.__auditLang || 'ko');");
const D = await import(b64(topikSrc));
const {
  QUESTIONS, QUESTIONS_BY_TRACK, Q_TOTAL, Q_LISTEN, Q_READ, ZONE_IDS, ZONE_NO, ZONE_BOUNDS, ZONE_GRID, GATES, CHECKPOINTS,
  TOPIK_I18N, st, pickLang, questionFor, questionById, questionZoneInfo, questionFor: qFor,
  routeToCheckpoint, cellCenter, START_CELL, zoneAt, zoneAtWorld, worldToCell,
  computeWalls, computeCollisionBoxes, gateCollisionBox, DOOR_OPENING, findCellPath,
  estimateGrade, gradeBadgeText, loadWrongBook, saveWrongToBook, clearWrongBook, wrongBookCount, WRONGBOOK_KEY,
  completedPassage, answerOf, topikGameUrl, MAX_SCORE, SCORE_RULES, BATTLE_SECONDS,
} = D;

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}
const HANGUL = /[\uac00-\ud7a3]/;
const isSeven = (a) => Array.isArray(a) && a.length === 7 && a.every((s) => typeof s === 'string' && s.trim().length > 0);

// ---------- 1) 전체 구조 ----------
check('QUESTIONS 30개 (2트랙 × 15)', QUESTIONS.length === 30 && Q_TOTAL === 15, `count=${QUESTIONS.length}`);
check('ID 30개 고유', new Set(QUESTIONS.map((q) => q.id)).size === 30);
check('srcId 30개 고유', new Set(QUESTIONS.map((q) => q.srcId)).size === 30);
for (const tr of ['topik1', 'topik2']) {
  const list = QUESTIONS_BY_TRACK[tr];
  check(`${tr}: 15문제`, list.length === 15, list.length);
  check(`${tr}: qno 1~15 순서`, list.every((q, i) => q.qno === i + 1 && q.track === tr));
  check(`${tr}: ID tp1-/tp2- + qno`, list.every((q) => q.id === `${tr === 'topik1' ? 'tp1' : 'tp2'}-${String(q.qno).padStart(2, '0')}`));
  check(`${tr}: 듣기 5문제 (q1~q5 · zone B · game listen)`, list.slice(0, 5).every((q) => q.zone === 'B' && q.game === 'listen' && ['vocab', 'blank'].includes(q.type)));
  check(`${tr}: 읽기·빈칸 10문제 (q6~q15 · zone C · game != listen)`, list.slice(5).every((q) => q.zone === 'C' && q.game !== 'listen'));
  check(`${tr}: 읽기 데스크 1 = q6~q10 · 데스크 2 = q11~q15`, list.slice(5, 10).every((q) => questionZoneInfo(q.qno).cp.id === 'read1') && list.slice(10).every((q) => questionZoneInfo(q.qno).cp.id === 'read2'));
  check(`${tr}: 문제 유형 다양 (vocab·blank·order·main·match 전부 포함)`, ['vocab', 'blank', 'order', 'main', 'match'].every((t) => list.some((q) => q.type === t)), [...new Set(list.map((q) => q.type))].join(','));
  check(`${tr}: 읽기 10문제에 order·main·match 포함`, ['order', 'main', 'match'].every((t) => list.slice(5).some((q) => q.type === t)));
}

// ---------- 2) 실제 korean-click-flow 원문 대조 ----------
for (const q of QUESTIONS) {
  const real = REAL[q.srcId];
  check(`${q.id}: srcId 실제 문제은행에 존재 (${q.srcId})`, !!real, q.srcId);
  if (!real) continue;
  check(`${q.id}: track = 실제 level`, real.level === q.track, `${real.level} vs ${q.track}`);
  check(`${q.id}: type = 실제 type`, real.type === q.type, `${real.type} vs ${q.type}`);
  check(`${q.id}: why[0] = 실제 해설 원문`, q.why && q.why[0] === real.why);
  if (q.game !== 'listen') {
    check(`${q.id}: questionKo = 실제 question 원문`, q.questionKo === real.question, q.questionKo);
    check(`${q.id}: questionTr[0] = 실제 question 원문`, q.questionTr && q.questionTr[0] === real.question);
  }
  if (real.passage && q.game !== 'listen') {
    check(`${q.id}: passage = 실제 지문 원문`, q.passage === real.passage);
  }
  if (real.passage && q.game === 'listen') {
    const realDone = String(real.passage).replace(/\(\s*\)/, real.answer).replace(/\s+/g, ' ').trim();
    const aud = String(q.audio || '').replace(/\s+/g, ' ').trim();
    check(`${q.id}: 듣기 지문 = 실제 지문+정답 완성문`, aud === realDone, `${aud.slice(0, 60)} vs ${realDone.slice(0, 60)}`);
  }
  if (real.options) {
    check(`${q.id}: 보기 4개`, q.options && q.options.length === 4);
    check(`${q.id}: 보기 ko = 실제 보기 4개 (집합 일치)`, q.options && [...q.options.map((o) => o.ko)].sort().join('|') === [...real.options].sort().join('|'), (q.options || []).map((o) => o.ko).join(','));
    const corr = (q.options || []).filter((o) => o.correct === true);
    check(`${q.id}: 정답 정확히 1개`, corr.length === 1, `correct=${corr.length}`);
    check(`${q.id}: 정답 = 실제 answer`, corr.length === 1 && corr[0].ko === real.answer, corr[0] && corr[0].ko);
    check(`${q.id}: 보기 뜻 4개 서로 다름`, new Set((q.options || []).map((o) => o.tr && o.tr[1])).size === 4);
  }
  if (real.tokens) {
    check(`${q.id}: tokens = 실제 tokens`, JSON.stringify(q.tokens) === JSON.stringify(real.tokens));
    check(`${q.id}: answer = 실제 answer`, q.answer === real.answer, q.answer);
    check(`${q.id}: 토큰 이어붙임 = answer`, q.tokens.join('').replace(/\s/g, '') === q.answer.replace(/\s/g, ''));
  }
  if (q.game === 'listen') {
    check(`${q.id}: 듣기 지문(audio) 존재`, typeof q.audio === 'string' && HANGUL.test(q.audio), q.audio);
    check(`${q.id}: 듣기 지문 존재`, !!q.audio);
    const realOptSet = new Set(real.options || []);
    check(`${q.id}: 듣기 보기 = 실제 보기 4개`, (q.options || []).every((o) => realOptSet.has(o.ko)));
  }
  if (q.type === 'blank' && q.game !== 'listen') {
    check(`${q.id}: passage 에 ( ) 빈칸`, /\(\s*\)/.test(q.passage || ''), q.passage);
    const filled = completedPassage(q);
    const realFilled = String(real.passage).replace(/\(\s*\)/, real.answer);
    check(`${q.id}: 빈칸에 정답 넣은 문장 = 실제 정답 문장`, filled === realFilled, `${filled} vs ${realFilled}`);
  }
}

// ---------- 3) 7개국어 완비 · EN 한글 누출 0 ----------
for (const q of QUESTIONS) {
  const nm = q.id;
  if (q.game === 'listen') {
    check(`${nm}: prompt 7개국어`, isSeven(q.prompt));
    check(`${nm}: audioTr 7개국어`, isSeven(q.audioTr));
    check(`${nm}: prompt[0] 한글 포함`, HANGUL.test(q.prompt[0]));
  } else {
    check(`${nm}: questionTr 7개국어`, isSeven(q.questionTr));
    if (q.passage) check(`${nm}: passageTr 7개국어`, isSeven(q.passageTr));
  }
  check(`${nm}: hint 7개국어`, isSeven(q.hint));
  check(`${nm}: why 7개국어`, isSeven(q.why));
  check(`${nm}: EN hint 로마자(Romanization) 포함`, typeof q.hint[1] === 'string' && /Romanization/i.test(q.hint[1]), q.hint[1]);
  if (q.options) q.options.forEach((o, i) => check(`${nm}: 보기 ${i} 뜻 7개국어`, isSeven(o.tr)));
  if (q.type === 'order') check(`${nm}: answerTr 7개국어`, isSeven(q.answerTr));
  const enFields = [
    ['prompt', q.prompt], ['audioTr', q.audioTr], ['questionTr', q.questionTr], ['passageTr', q.passageTr],
    ['hint', q.hint], ['why', q.why], ['answerTr', q.answerTr],
    ...(q.options || []).map((o, i) => [`opt${i}`, o.tr]),
  ].filter(([, v]) => v);
  for (const [fname, arr] of enFields) {
    check(`${nm}: EN ${fname} 한글 누출 0`, typeof arr[1] === 'string' && !HANGUL.test(arr[1]), arr[1] && arr[1].slice(0, 50));
  }
  check(`${nm}: wz 말문클릭 웹진 key 유효`, ['basics1', 'beginner1', 'speaking', 'listening2', 'opposites10', 'words300', 'verb5'].includes(q.wz), q.wz);
}

// ---------- 4) UI 사전 ----------
for (const [k, row] of Object.entries(TOPIK_I18N)) {
  check(`i18n ${k}: 7개국어`, isSeven(row));
  check(`i18n ${k}: EN 한글 누출 0`, typeof row[1] === 'string' && !HANGUL.test(row[1]), row[1]);
  if (k.startsWith('b.') || k.startsWith('done.') || k.startsWith('quiz.') || k.startsWith('guide.')) {
    check(`i18n ${k}: JA/ZH/VI/ID/ES 비어 있지 않음`, row.slice(2).every((s) => typeof s === 'string' && s.trim().length > 0));
  }
}
const code = [read('js/screens/topik.js'), read('js/screens/topik-broadcast.js'), read('js/three/topik.js'), read('js/core/topik-map.js')].join('\n');
const used = new Set();
for (const m of code.matchAll(/\bst\(\s*'([a-zA-Z0-9_.]+)'/g)) used.add(m[1]);
for (const m of code.matchAll(/logEvent\(\s*'([a-zA-Z0-9_.]+)'/g)) used.add(m[1]);
for (const m of code.matchAll(/pushDemoLog\(\s*d\s*,\s*'([a-zA-Z0-9_.]+)'/g)) used.add(m[1]);
for (const m of code.matchAll(/'log\.([a-z]+)'/g)) used.add('log.' + m[1]);
for (const m of code.matchAll(/`type\.' \+ ([a-z0-9_]+)/g)) used.add('type.' + m[1]);
['log.arrive', 'log.pass', 'log.hint', 'log.gate', 'log.ticket', 'log.done', 'log.cert'].forEach((k) => used.add(k));
const missing = [...used].filter((k) => !(k in TOPIK_I18N) && !k.endsWith('.') && !k.includes('{') && k !== 'type.');
check('화면에서 쓰는 st()/로그 키 전부 사전에 존재', missing.length === 0, missing.join(', '));
ZONE_IDS.forEach((z) => check(`zone.${z} 키 7개국어 + EN 한글 0`, isSeven(TOPIK_I18N['zone.' + z]) && !HANGUL.test(TOPIK_I18N['zone.' + z][1])));
CHECKPOINTS.forEach((cp) => check(`cp.${cp.id} 이름 키 7개국어 + EN 한글 0`, isSeven(TOPIK_I18N[cp.nameKey]) && !HANGUL.test(TOPIK_I18N[cp.nameKey][1])));
GATES.forEach((g) => check(`gate.${g.n} 이름 키 7개국어 + EN 한글 0`, isSeven(TOPIK_I18N[g.nameKey]) && !HANGUL.test(TOPIK_I18N[g.nameKey][1])));
for (const gk of ['grade.1', 'grade.2', 'grade.3', 'grade.4', 'grade.5', 'grade.6', 'grade.below1', 'grade.below3']) check(`급수 키 ${gk} 7개국어`, isSeven(TOPIK_I18N[gk]));
for (const tk of ['vocab', 'blank', 'order', 'main', 'match', 'listen']) check(`유형 키 type.${tk} 7개국어`, isSeven(TOPIK_I18N['type.' + tk]));

// ---------- 5) 시험장 구역·게이트·경로 ----------
check('구역 3개 (A·B·C)', ZONE_IDS.join('') === 'ABC' && ZONE_NO.A === 1 && ZONE_NO.B === 2 && ZONE_NO.C === 3);
check('구역 GRID 8×6', ZONE_GRID.length === 6 && ZONE_GRID.every((r) => r.length === 8));
check('구역 BOUNDS 정합', ZONE_BOUNDS.A.x1 === -8 && ZONE_BOUNDS.A.x2 === -4 && ZONE_BOUNDS.B.z2 === 0 && ZONE_BOUNDS.C.z1 === 0 && ZONE_BOUNDS.C.x2 === 8);
check('시작 칸 = A 구역', zoneAt(START_CELL[0], START_CELL[1]) === 'A');
check('게이트 2개 (입장 v축 · 읽기 h축)', GATES.length === 2 && GATES[0].axis === 'v' && GATES[1].axis === 'h');
GATES.forEach((g) => {
  check(`게이트 ${g.n}: cellA/cellB 가 서로 다른 구역`, zoneAt(g.cellA[0], g.cellA[1]) !== zoneAt(g.cellB[0], g.cellB[1]));
});
check('체크포인트 5개 (ticket·listen·read1·read2·cert)', CHECKPOINTS.map((c) => c.id).join(',') === 'ticket,listen,read1,read2,cert');
CHECKPOINTS.forEach((cp) => check(`체크포인트 ${cp.id}: 구역 ${cp.zone} 도착점이 실제로 그 구역`, zoneAtWorld(cp.approach.x, cp.approach.z) === cp.zone, zoneAtWorld(cp.approach.x, cp.approach.z)));

// 경로: 시작 → 수험표(게이트 없음) → 게이트1 → 듣기 → 게이트2 → 읽기1 → 읽기2 → 합격증
let cur = cellCenter(START_CELL[0], START_CELL[1]);
const open = new Set();
let routeOk = true;
for (let i = 0; i < CHECKPOINTS.length; i++) {
  const cp = CHECKPOINTS[i];
  const r = routeToCheckpoint(cp, open, cur.x, cur.z);
  check(`경로 ${i + 1}: → ${cp.id} 존재 (${r ? r.points.length : 0}개 웨이포인트)`, !!r && r.points.length > 0);
  if (!r) { routeOk = false; break; }
  cur = cp.approach;
  if (cp.id === 'ticket') open.add(1);
  if (cp.id === 'listen') open.add(2);
}
check('전체 경로 순차 도달 가능', routeOk);
check('게이트 1 열리기 전에는 B 구역 갈 수 없음', !findCellPath(worldToCell(-7, 5), [4, 1], new Set()) && !!findCellPath(worldToCell(-7, 5), [4, 1], new Set([1])));
check('게이트 2 열리기 전에는 C 구역 갈 수 없음', !findCellPath([4, 1], [2, 3], new Set([1])) && !!findCellPath([4, 1], [2, 3], new Set([1, 2])));
const { vWalls, hWalls } = computeWalls();
check('내부 벽 존재 (구역 경계)', vWalls.length + hWalls.length >= 8, `v=${vWalls.length} h=${hWalls.length}`);
const boxes = computeCollisionBoxes();
check('충돌 상자 존재 (벽·기둥)', boxes.length > 10, boxes.length);
check('게이트 충돌 상자 2개 (v·h 축)', GATES.every((g) => { const b = gateCollisionBox(g); return b && b.x1 < b.x2 && b.z1 < b.z2; }));
check('게이트 개구부 상수', DOOR_OPENING > 0.8 && DOOR_OPENING < 1.6);

// ---------- 6) 점수 · 예상/모의 급수 ----------
check('점수 규칙 (100/60/20/0) · 만점 1500 · 배틀 20초', SCORE_RULES.first === 100 && SCORE_RULES.oneWrong === 60 && SCORE_RULES.revealed === 20 && MAX_SCORE === 1500 && BATTLE_SECONDS === 20);
const eg = (tr, s) => estimateGrade(tr, s);
check('TOPIK I 1500점 → 예상 2급', eg('topik1', 1500).level === 2 && eg('topik1', 1500).gradeKey === 'grade.2');
check('TOPIK I 1200점(80%) → 예상 2급', eg('topik1', 1200).level === 2);
check('TOPIK I 750점(50%) → 예상 1급', eg('topik1', 750).level === 1 && eg('topik1', 750).gradeKey === 'grade.1');
check('TOPIK I 300점 → 1급 미만', eg('topik1', 300).level === 0 && eg('topik1', 300).gradeKey === 'grade.below1');
check('TOPIK II 1460점(97%) → 예상 6급', eg('topik2', 1460).level === 6 && eg('topik2', 1460).gradeKey === 'grade.6');
check('TOPIK II 1200점(80%) → 예상 5급', eg('topik2', 1200).level === 5);
check('TOPIK II 1000점(67%) → 예상 4급', eg('topik2', 1000).level === 4);
check('TOPIK II 750점(50%) → 예상 3급', eg('topik2', 750).level === 3);
check('TOPIK II 300점 → 3급 미만', eg('topik2', 300).level === 0 && eg('topik2', 300).gradeKey === 'grade.below3');
check('모든 급수 결과는 mock:true (공식 아님)', [eg('topik1', 1500), eg('topik2', 1460), eg('topik2', 0)].every((g) => g.mock === true));
check('gradeBadgeText: TOPIK II 1460 → 6급 텍스트', gradeBadgeText('topik2', 1460).text === TOPIK_I18N['grade.6'][0]);

// ---------- 7) 오답노트 (localStorage shim) ----------
{
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  clearWrongBook();
  check('오답노트 초기 비어 있음', wrongBookCount() === 0 && Object.keys(loadWrongBook()).length === 0);
  const q1 = questionFor('topik1', 8);
  const q2 = questionFor('topik2', 13);
  saveWrongToBook(q1); saveWrongToBook(q1); saveWrongToBook(q2);
  const book = loadWrongBook();
  check('오답노트 저장 2문제 · 중복 카운트 2', wrongBookCount() === 2 && book[q1.id].count === 2 && book[q2.id].count === 1, JSON.stringify(book));
  check('오답노트 키 상수', WRONGBOOK_KEY === 'mm3d_topik_wrongbook_v1');
  clearWrongBook();
  check('오답노트 비우기', wrongBookCount() === 0);
  delete globalThis.localStorage;
}

// ---------- 8) 라우트 · 홈 카드 · SW · i18n 연결 ----------
const app = read('js/app.js');
check('app.js: #/topik 라우트', /path\.match\(\/\^\\\/topik\\\/\?\$\/\)\)\s*return\s*\{\s*name:\s*'topik'/.test(app) || (app.includes("name: 'topik'") && app.includes('/^\\/topik')));
check('app.js: #/topik-broadcast 라우트', app.includes("name: 'topik-broadcast'"));
check('app.js: mountTopik / mountTopikBroadcast 연결', app.includes('mountTopik(root') && app.includes('mountTopikBroadcast(root'));
check('app.js: ?v=20261222-topik15', app.includes('20261222-topik15'));
const places = read('js/data/places.js');
check('places.js: topik 카드 (live · NEW · #/topik · topik-hero.svg)', /id:\s*'topik'/.test(places) && places.includes("route: '#/topik'") && places.includes('isNew: true') && places.includes('assets/topik-hero.svg'));
check('topik-hero.svg 존재', fs.existsSync(path.join(ROOT, 'assets/topik-hero.svg')));
const dict = read('js/data/i18n-dict.js');
check('i18n-dict: place.topik 7개국어', dict.includes("'place.topik':") && dict.includes("'place.topikD':"));
const sw = read('sw.js');
check('sw.js: VERSION v33-scramble1', sw.includes('malmun3d-v33-2026-12-22-scramble1'));
for (const f of ['js/data/topik.js', 'js/core/topik-live.js', 'js/core/topik-map.js', 'js/three/topik.js', 'js/screens/topik.js', 'js/screens/topik-broadcast.js', 'assets/topik-hero.svg']) {
  check(`sw.js CORE: ${f}`, sw.includes(f));
}
const html = read('index.html');
check('index.html: TOPIK 제목·설명·버전', html.includes('TOPIK 실전 시험장') && html.includes('20261222-scramble1'));
check('스크린: share URL ?from=share#/topik', read('js/screens/topik.js').includes('?from=share#/topik'));
check('스크린: #/speak 링크 (AI 1분 대화)', read('js/screens/topik.js').includes('href="#/speak"'));
check('스크린: 배틀 모드 자동 이동 차단', /if \(isBattle\) return false; \/\/ 배틀·대회 모드: 자동 이동 차단/.test(read('js/screens/topik.js')));
check('스크린: 자동 안내 완주 배지', read('js/screens/topik.js').includes("st('done.autoBadge')"));
check('스크린: 청구 0.75x 느리게 듣기 버튼', read('js/screens/topik.js').includes("data-rate=\"0.75\""));
check('중계: AI 관전 데모', read('js/screens/topik-broadcast.js').includes('startDemo'));
check('topikGameUrl: korean-click-flow', topikGameUrl('topik2') === 'https://henry88587113-tech.github.io/korean-click-flow/#/topik-game/topik2', topikGameUrl('topik2'));

// ---------- 9) 다른 화면 회귀 없음 (기존 라우트 유지) ----------
check('기존 라우트 유지: restaurant/salon/twentyq/speak', ['restaurant', 'salon', 'twentyq', 'speak'].every((r) => app.includes(`name: '${r}'`)));

// ---------- 결과 ----------
console.log(`topik-audit: ${pass} PASS · ${fails.length} FAIL`);
if (fails.length) {
  console.log('FAIL 목록:');
  fails.forEach((f) => console.log('  ✗ ' + f));
  process.exit(1);
}
