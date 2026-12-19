// 말문클릭 3D 한국어 타운 — 관리자 샘플(데모) 학생 데이터
// 실제 기록과 섞이지 않도록 모든 샘플 기록에 demo:true 를 붙이며, [샘플 초기화] 로 언제든 지울 수 있다.
import * as store from './store.js';
import { NUMBER_ITEMS, DAY_ITEMS, COLOR_ITEMS, BASIC_ITEMS, CAFE_ITEMS, INTER_QUESTIONS } from '../data/quiz.js';

export const SAMPLE_KEY = 'mm3d_sample_v1';
const SAMPLE_SIZE = 20;

const STUDENTS = [
  { name: '김민수', level: 'beginner', base: 0.90, weak: ['day', 'color'], plays: 4, speech: 91, lastH: 1 },
  { name: '이서연', level: 'beginner', base: 0.84, weak: ['number'], plays: 3, speech: 86, lastH: 2 },
  { name: '박지훈', level: 'inter', base: 0.88, weak: ['request', 'order'], plays: 4, speech: 90, lastH: 3 },
  { name: '최유진', level: 'beginner', base: 0.93, weak: ['cafe'], plays: 3, speech: 95, lastH: 5 },
  { name: '정다은', level: 'beginner', base: 0.80, weak: ['day', 'basic'], plays: 2, speech: 82, lastH: 7 },
  { name: '강하준', level: 'beginner', base: 0.74, weak: ['color', 'cafe'], plays: 2, speech: 76, lastH: 9 },
  { name: '윤서아', level: 'inter', base: 0.82, weak: ['place', 'request'], plays: 3, speech: 84, lastH: 12 },
  { name: '임도현', level: 'beginner', base: 0.90, weak: ['day'], plays: 3, speech: 92, lastH: 15 },
  { name: '한지아', level: 'beginner', base: 0.79, weak: ['number', 'color'], plays: 2, speech: 80, lastH: 20 },
  { name: '오시우', level: 'beginner', base: 0.68, weak: ['day', 'color', 'basic'], plays: 2, speech: 69, lastH: 26 },
  { name: '응우옌 린', level: 'beginner', base: 0.87, weak: ['basic'], plays: 3, speech: 85, lastH: 30 },
  { name: '사리 데위', level: 'beginner', base: 0.81, weak: ['cafe', 'day'], plays: 2, speech: 79, lastH: 36 },
  { name: '유키', level: 'inter', base: 0.91, weak: ['sentence'], plays: 3, speech: 93, lastH: 42 },
  { name: '아미라', level: 'beginner', base: 0.72, weak: ['number', 'basic'], plays: 2, speech: 71, lastH: 49 },
  { name: '카를로스', level: 'beginner', base: 0.83, weak: ['color'], plays: 2, speech: 84, lastH: 55 },
  { name: '메이', level: 'inter', base: 0.85, weak: ['order', 'place'], plays: 2, speech: 88, lastH: 62 },
  { name: '아난', level: 'beginner', base: 0.89, weak: ['day'], plays: 2, speech: 87, lastH: 70 },
  { name: '데비', level: 'beginner', base: 0.78, weak: ['basic', 'cafe'], plays: 1, speech: 81, lastH: 77 },
  { name: '파티마', level: 'beginner', base: 0.65, weak: ['day', 'number', 'color'], plays: 1, speech: 66, lastH: 86 },
  { name: '레오', level: 'inter', base: 0.77, weak: ['request', 'sentence'], plays: 2, speech: 78, lastH: 95 },
];

function rng32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const BEGINNER_POOLS = [
  ['number', NUMBER_ITEMS], ['day', DAY_ITEMS], ['color', COLOR_ITEMS], ['basic', BASIC_ITEMS], ['cafe', CAFE_ITEMS],
];

function buildBeginnerAnswers(rng) {
  // 초보 실제 출제 규칙과 동일: 숫자·요일·색상·기본 단어 각 1개 + 무작위 6개 (중복 0)
  const chosen = [];
  const used = new Set();
  const takeFrom = (cat, items) => {
    const it = items.find((x) => !used.has(x.id));
    if (!it) return;
    used.add(it.id);
    chosen.push({ qid: it.id, cat, label: it.ko });
  };
  BEGINNER_POOLS.slice(0, 4).forEach(([cat, items]) => takeFrom(cat, shuffle(items, rng)));
  const bag = [];
  BEGINNER_POOLS.forEach(([cat, items]) => { items.forEach(() => bag.push(cat)); });
  shuffle(bag, rng).forEach((cat) => {
    if (chosen.length >= 10) return;
    const pool = BEGINNER_POOLS.find(([c]) => c === cat)[1];
    takeFrom(cat, shuffle(pool, rng));
  });
  return chosen.slice(0, 10);
}

function buildInterAnswers(rng) {
  return shuffle(INTER_QUESTIONS, rng).slice(0, 10).map((q) => ({ qid: q.id, cat: q.cat, label: q.options[q.answer] }));
}

/** 샘플 학생 20명의 플레이 기록을 만든다 (결정적 난수 → 새로고침해도 같은 데이터) */
export function buildSamplePlays(now = Date.now()) {
  const rng = rng32(20261220);
  const plays = [];
  STUDENTS.slice(0, SAMPLE_SIZE).forEach((st, si) => {
    for (let k = 0; k < st.plays; k++) {
      const isQuizOnly = false;
      const qs = st.level === 'inter' ? buildInterAnswers(rng) : buildBeginnerAnswers(rng);
      const progress = 1 + k * 0.035; // 연습할수록 조금씩 상승
      const graded = qs.map((q) => {
        const pen = st.weak.includes(q.cat) ? -0.34 : 0.05;
        const p = Math.max(0.12, Math.min(0.98, (st.base + pen) * progress));
        return { ...q, correct: rng() < p };
      });
      const completed = k === st.plays - 1 ? rng() < 0.78 : true; // 최근 판은 일부 미완주
      const total = completed ? 10 : Math.min(10, 4 + Math.floor(rng() * 5)); // 진행한 문제 수
      const answers = graded.slice(0, total);
      const correct = answers.filter((a) => a.correct).length;
      const stamps = completed ? 10 : total;
      const durBase = st.level === 'inter' ? 200 : 120;
      const durationMs = Math.round((durBase + rng() * 150 + (completed ? 40 : 0)) * 1000);
      const speechAcc = Math.max(45, Math.min(99, Math.round(st.speech + (rng() * 8 - 4) - k * 1.5)));
      const ended = now - (st.lastH * 3600_000 + k * (26 + si % 5) * 3600_000 + Math.floor(rng() * 1200_000));
      const started = ended - durationMs;
      plays.push({
        id: 'sd' + si.toString(36) + k.toString(36) + Math.floor(rng() * 1e5).toString(36),
        roomCode: 'SAMPLE', learner: st.name, level: st.level, place: 'cafe', goal: 10, mode: isQuizOnly ? 'quiz' : 'escape',
        stamps, score: correct * 10, correct, total,
        durationMs, completed,
        startedAt: new Date(started).toISOString(), endedAt: new Date(ended).toISOString(),
        answers: answers.map((a) => ({ qid: a.qid, cat: a.cat, label: a.label, correct: a.correct })),
        attempts: Math.max(0, Math.round(((100 - speechAcc) / 100) * stamps * 1.4)),
        speechAcc, demo: true,
      });
    }
  });
  return plays.sort((a, b) => new Date(b.endedAt) - new Date(a.endedAt));
}

/** 자동 시드 — 아직 한 번도 시드/초기화하지 않았으면 샘플 20명을 채운다 */
export function seedSampleIfNeeded() {
  let flag = null;
  try { flag = localStorage.getItem(SAMPLE_KEY); } catch (_) {}
  if (flag) return false;
  seedSamplePlays();
  return true;
}
export function seedSamplePlays() {
  const plays = buildSamplePlays(Date.now());
  store.savePlaysBulk(plays);
  try { localStorage.setItem(SAMPLE_KEY, 'seeded'); } catch (_) {}
  return plays.length;
}
export function clearSamplePlays() {
  store.clearDemoPlays();
  try { localStorage.setItem(SAMPLE_KEY, 'cleared'); } catch (_) {}
}
export function sampleCleared() {
  try { return localStorage.getItem(SAMPLE_KEY) === 'cleared'; } catch (_) { return false; }
}
export function resetSampleFlag() {
  try { localStorage.removeItem(SAMPLE_KEY); } catch (_) {}
}
