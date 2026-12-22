// 말문클릭 3D 한국어 타운 — ❓ 스무고개 챌린지 데이터·엔진 감사 — `node tests/twentyq-audit.mjs`
//  · 단어 60개+ · 속성 16종+ · 모든 단어가 22개 속성을 빠짐없이 boolean 으로 보유
//  · 분류 속성 정확히 1개 · canEat↔isFood · isSweet→isFood · isBig·isSmall 동시 true 금지
//  · 한국어/영어 이름·질문·예문 존재 · English 문자열 한글 누출 0
//  · 엔진: filterCandidates · buildGuessOptions(항상 4개·정답 포함·중복 0·제외 반영) · pickAiQuestion · aiDecide · AI 시뮬레이션
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const dataUrl = b64(read('js/data/twentyq.js'));
const engineSrc = read('js/core/twentyq-engine.js').replace("from '../data/twentyq.js'", `from '${dataUrl}'`);
const engineUrl = b64(engineSrc);
const D = await import(dataUrl);
const E = await import(engineUrl);
const { ATTRS, ATTR_KEYS, ATTR_BY_KEY, CATS, CAT_ATTR, WORDS, WORD_BY_ID } = D;

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}
const HANGUL = /[\uac00-\ud7a3]/;

// ---------- 1) 질문 템플릿 ----------
check('질문 템플릿 16종+', ATTRS.length >= 16, `count=${ATTRS.length}`);
check('질문 키 중복 0', new Set(ATTR_KEYS).size === ATTR_KEYS.length);
for (const a of ATTRS) {
  check(`attr ${a.key}: key/icon/ko/en 존재`, !!a.key && !!a.icon && !!a.ko && !!a.en);
  check(`attr ${a.key}: 한국어는 존댓말 물음표`, a.ko.endsWith('?') && HANGUL.test(a.ko), a.ko);
  check(`attr ${a.key}: English 는 물음표로 끝 + 한글 0`, a.en.endsWith('?') && !HANGUL.test(a.en), a.en);
}

// ---------- 2) 단어 ----------
check('단어 60개+', WORDS.length >= 60, `count=${WORDS.length}`);
const CAT_KEYS = new Set(Object.values(CAT_ATTR));
check('분류 6종 완비', Object.keys(CATS).length === 6 && Object.keys(CAT_ATTR).length === 6);
for (const w of WORDS) {
  const nm = `word ${w.id}`;
  check(`${nm}: 필드(id/emoji/ko/en/cat)`, !!w.id && !!w.emoji && !!w.ko && !!w.en && !!w.cat);
  check(`${nm}: 분류 유효`, !!CATS[w.cat], w.cat);
  check(`${nm}: 한국어 이름 한글 포함`, HANGUL.test(w.ko), w.ko);
  check(`${nm}: English 이름 한글 0`, !HANGUL.test(w.en), w.en);
  check(`${nm}: 예문 ko/en 존재 + en 한글 0`, !!w.exKo && !!w.exEn && !HANGUL.test(w.exEn), `${w.exKo} / ${w.exEn}`);
  const keys = Object.keys(w.a || {});
  check(`${nm}: 속성 ${ATTR_KEYS.length}개 전부 boolean`, keys.length === ATTR_KEYS.length && ATTR_KEYS.every((k) => typeof w.a[k] === 'boolean'), `keys=${keys.length}`);
  const catTrue = Object.values(CAT_ATTR).filter((k) => w.a[k]);
  check(`${nm}: 분류 속성 정확히 1개`, catTrue.length === 1 && catTrue[0] === CAT_ATTR[w.cat], catTrue.join(','));
  check(`${nm}: canEat ↔ isFood`, w.a.canEat === w.a.isFood, `canEat=${w.a.canEat} isFood=${w.a.isFood}`);
  check(`${nm}: isSweet → isFood`, !w.a.isSweet || w.a.isFood);
  check(`${nm}: isBig·isSmall 동시 true 금지`, !(w.a.isBig && w.a.isSmall));
  check(`${nm}: isHot·isCold 동시 true 금지`, !(w.a.isHot && w.a.isCold));
  check(`${nm}: usedDaily → isObject`, !w.a.usedDaily || w.a.isObject);
  check(`${nm}: hasWheels → isVehicle`, !w.a.hasWheels || w.a.isVehicle);
  check(`${nm}: makesSound → 동물·탈것·물건·장소(놀이공원·기차역)·자연(바다·비)만`, !w.a.makesSound || w.a.isAnimal || w.a.isVehicle || w.a.isObject || w.id === 'amusement' || w.id === 'station' || w.id === 'sea' || w.id === 'rain');
  check(`${nm}: isAlive → 동물·식물(나무·꽃)`, !w.a.isAlive || w.a.isAnimal || w.id === 'tree' || w.id === 'flower');
  check(`${nm}: hasLegs → 동물·의자만`, !w.a.hasLegs || w.a.isAnimal || w.id === 'chair');
  check(`${nm}: canFly → 동물·탈것(비행기)만`, !w.a.canFly || w.a.isAnimal || (w.a.isVehicle && w.id === 'plane'));
  check(`${nm}: canWear → 물건만`, !w.a.canWear || w.a.isObject);
}
check('id 중복 0', new Set(WORDS.map((w) => w.id)).size === WORDS.length);
check('한국어 이름 중복 0', new Set(WORDS.map((w) => w.ko)).size === WORDS.length);
check('English 이름 중복 0', new Set(WORDS.map((w) => w.en)).size === WORDS.length);
check('이모지 중복 0', new Set(WORDS.map((w) => w.emoji)).size === WORDS.length);
check('WORD_BY_ID 인덱스 일치', Object.keys(WORD_BY_ID).length === WORDS.length);

// 분류별 개수 보고 + 최소 8개씩
for (const cat of Object.keys(CATS)) {
  const n = WORDS.filter((w) => w.cat === cat).length;
  check(`분류 ${cat}: 8개+`, n >= 8, `n=${n}`);
}

// 동일 속성 그룹(정보) — 4지선다로 풀 수 있도록 너무 크지 않은지
const groups = new Map();
for (const w of WORDS) {
  const sig = ATTR_KEYS.map((k) => (w.a[k] ? '1' : '0')).join('');
  if (!groups.has(sig)) groups.set(sig, []);
  groups.get(sig).push(w.id);
}
const collisions = [...groups.values()].filter((g) => g.length > 1);
const largest = Math.max(1, ...collisions.map((g) => g.length));
check('동일 속성 그룹 최대 3개 이하', largest <= 3, `largest=${largest} groups=${JSON.stringify(collisions)}`);

// ---------- 3) 엔진 ----------
const sample = WORDS.find((w) => w.id === 'apple');
const clueOf = (attr, w) => ({ attr, ans: !!w.a[attr], by: 'me' });

for (const w of WORDS) {
  const full = ATTR_KEYS.map((k) => clueOf(k, w));
  const cands = E.filterCandidates(WORDS, full);
  check(`engine ${w.id}: 전체 단서 → 자신 포함 후보만`, cands.some((x) => x.id === w.id));
  check(`engine ${w.id}: 후보는 모두 단서 일치`, cands.every((x) => full.every((c) => E.matchesClue(x, c))));
}
check('engine: hint 없음 → 전체 후보', E.filterCandidates(WORDS, []).length === WORDS.length);

// 4지선다 후보: 30개 단어 × 여러 단서 조합
let rngState = 1234567;
const rng = () => { rngState = (rngState * 1103515245 + 12345) & 0x7fffffff; return rngState / 0x7fffffff; };
for (let i = 0; i < 40; i++) {
  const ans = WORDS[i % WORDS.length];
  const nClues = i % 5;
  const clues = ATTR_KEYS.slice(0, nClues).map((k) => clueOf(k, ans));
  const opts = E.buildGuessOptions({ answer: ans, clues, words: WORDS, excluded: [], rng });
  check(`guessOptions ${ans.id} #${i}: 4개`, opts.length === 4, `len=${opts.length}`);
  check(`guessOptions ${ans.id} #${i}: 정답 포함`, opts.some((o) => o.id === ans.id));
  check(`guessOptions ${ans.id} #${i}: 중복 0`, new Set(opts.map((o) => o.id)).size === opts.length);
  for (const o of opts) check(`guessOptions ${ans.id} #${i}: 유효 단어`, !!WORD_BY_ID[o.id]);
  // 제외 단어는 다시 안 나옴
  const other = opts.find((o) => o.id !== ans.id);
  const opts2 = E.buildGuessOptions({ answer: ans, clues, words: WORDS, excluded: [other.id], rng });
  check(`guessOptions ${ans.id} #${i}: excluded 제외`, opts2.every((o) => o.id !== other.id) && opts2.length === 4 && opts2.some((o) => o.id === ans.id));
}

// AI 질문 선택: 매번 후보를 실제로 가르는 질문인지 + 사용한 질문 다시 안 물음
for (const w of WORDS.slice(0, 25)) {
  let clues = []; const used = [];
  for (let turn = 0; turn < 8; turn++) {
    const cands = E.filterCandidates(WORDS, clues);
    if (cands.length <= 1) break;
    const q = E.pickAiQuestion({ words: WORDS, clues, used, rng });
    if (!q) {
      check(`aiQuestion ${w.id}: 질문이 없을 때는 후보 3개 이하(동일 속성 그룹)`, cands.length <= 3, `cands=${cands.length}`);
      break;
    }
    check(`aiQuestion ${w.id} turn${turn}: 질문 있음`, !!ATTR_BY_KEY[q], String(q));
    check(`aiQuestion ${w.id}: 사용 안 한 질문`, !used.includes(q));
    let t = 0; for (const c of cands) if (c.a[q]) t++;
    check(`aiQuestion ${w.id} turn${turn}: 후보를 가름(${q})`, t > 0 && t < cands.length, `${t}/${cands.length}`);
    used.push(q);
    clues.push({ attr: q, ans: !!w.a[q], by: 'ai' });
    const after = E.filterCandidates(WORDS, clues);
    check(`aiQuestion ${w.id} turn${turn}: 후보가 줄어듦`, after.length < cands.length && after.some((c) => c.id === w.id), `${cands.length}→${after.length}`);
  }
}

// aiDecide + 시뮬레이션: AI가 질문으로 후보를 3개 이하까지 좁히는지
let narrowed = 0; let totalQ = 0; let maxFinal = 0; let solved1 = 0;
for (const w of WORDS) {
  const sim = E.simulateAi(w, { maxQuestions: 30, rng });
  if (sim.finalCandidates <= 3) narrowed += 1;
  if (sim.finalCandidates === 1) solved1 += 1;
  maxFinal = Math.max(maxFinal, sim.finalCandidates);
  totalQ += sim.questions;
}
check('AI 시뮬레이션: 모든 단어 후보 3개 이하로 좁힘', narrowed === WORDS.length, `${narrowed}/${WORDS.length} max=${maxFinal}`);
check('AI 평균 질문 수 12 이하', totalQ / WORDS.length <= 12, `${(totalQ / WORDS.length).toFixed(1)}`);

// aiDecide: 후보 1개면 반드시 정답 추측
{
  const w0 = WORDS[0];
  const w = sample;
  const clues = [];
  const cands = E.filterCandidates(WORDS, clues);
  const d = E.aiDecide({ words: WORDS, clues, used: [], questionsLeft: 10, rng: () => 0.99 });
  check('aiDecide: 질문 가능할 때 ask', d.action === 'ask' && !!ATTR_BY_KEY[d.attr], JSON.stringify({ a: d.action, at: d.attr }));
  const d0 = E.aiDecide({ words: WORDS, clues, used: [], questionsLeft: 0, rng: () => 0.5 });
  check('aiDecide: 질문 한도 0 → guess', d0.action === 'guess' && !!d0.guess && cands.some((c) => c.id === d0.guess.id));
  const one = E.filterCandidates(WORDS, ATTR_KEYS.filter((k) => w0.a[k]).map((k) => clueOf(k, w0)));
  const ds = E.aiDecide({ words: WORDS, clues: ATTR_KEYS.filter((k) => w0.a[k]).map((k) => clueOf(k, w0)), used: [], questionsLeft: 10, rng: () => 0.9 });
  check('aiDecide: 후보 1개 → guess', one.length === 1 ? (ds.action === 'guess' && ds.guess && ds.guess.id === w0.id) : true, `cands=${one.length}`);
}

// ---------- 결과 ----------
console.log(`\n📊 스무고개 데이터: 단어 ${WORDS.length}개 · 질문 ${ATTRS.length}종 · 분류 ${Object.keys(CATS).length}종`);
console.log(`   분류별: ${Object.keys(CATS).map((c) => `${c}=${WORDS.filter((w) => w.cat === c).length}`).join(' · ')}`);
console.log(`   동일 속성 그룹: ${collisions.length}쌍 ${collisions.length ? JSON.stringify(collisions) : ''}`);
console.log(`   AI 시뮬레이션: 3개 이하로 ${narrowed}/${WORDS.length} · 1개로 ${solved1} · 평균 ${(totalQ / WORDS.length).toFixed(1)}질문`);
if (fails.length) {
  console.log(`\n❌ FAIL ${fails.length}건 / PASS ${pass}건`);
  fails.slice(0, 40).forEach((f) => console.log('  - ' + f));
  process.exit(1);
} else {
  console.log(`\n✅ PASS ${pass}건 / FAIL 0건`);
}
