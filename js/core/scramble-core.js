// 말문클릭 3D 한국어 타운 — 🧩 한국어 문장 나열 (Sentence Scramble) 공용 순수 도우미
//  · 브라우저 UI·DOM에 의존하지 않는 함수만 둡니다(node 감사 테스트에서 그대로 import).
//  · 화면(js/screens/scramble.js)이 쓰는 발화 매칭 · ?verbs= 이어하기 랭킹 · 진행도 저장 · 공유/웹진 URL.
//
//  · ?verbs=eat,drink,...   (malmun-3d-town/#/verbs 완료 화면의 [🧩 방금 배운 동사로 문장 만들기] 가 넘김)
//  · ?focus=eat,drink,...   (영고학원 3D 쌍둥이와 같은 이름도 함께 허용)
//  · 나머지 쌍둥이(younggo-3d-escape #/scramble)와 같은 규칙 — graceful fallback(모르는 id·빈 값은 조용히 무시)

export const SCRAMBLE_PROGRESS_KEY = 'mm3d_scramble_progress_v1';
export const SCRAMBLE_SHARE_HASH = '#/scramble';
export const SCRAMBLE_GUIDE_ORIGIN = 'https://henry88587113-tech.github.io/korean-click-flow/';
export const SCRAMBLE_STUDY_URL = 'https://henry88587113-tech.github.io/korean-click-flow/#/my-learning';

// ---------- 뜻(tr) 배열에서 현재 언어로 보여 줄 칸 ----------
// tr = [ko, en, ja, zh, vi, id, es]. 한국어 화면(ko)에는 정답 문장(tr[0])을 그대로 보여 주면 정답 누출이므로
// 영어 뜻(tr[1], 'EN 뜻' 느낌)을 보여 줍니다. (EN 화면도 tr[1]) — 나머지 언어는 자기 언어 뜻.
export const SCRAMBLE_MEAN_IDX = { ko: 1, en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };
export function scrambleMeaningIndex(lang) {
  return SCRAMBLE_MEAN_IDX[String(lang || 'en')] ?? 1;
}
export function scrambleMeaning(sentence, lang) {
  if (!sentence) return '';
  const tr = Array.isArray(sentence.tr) ? sentence.tr : [];
  const idx = scrambleMeaningIndex(lang);
  const v = tr[idx];
  if (v != null && String(v).trim() !== '') return String(v);
  return String(sentence.ko || '');
}

// ---------- 🎤 따라 읽기 발화 매칭 (한국어 · 초등 1학년도 격려 통과하는 관대한 규칙) ----------
//  · 자모·받침 발음 변형(먹어요 → 머거요)을 조금 봐 주기 위해 공백·문장부호를 지우고 비교합니다.
const JOSA_RE = /(은|는|이|가|을|를|에|에서|에게|한테|로|으로|와|과|도|만|의|고|고서|아서|어서|여서|면|으면|ㄹ|을 거예요|거예요)?$/;
export function normKoSpeech(s) {
  return String(s || '').toLowerCase().replace(/[\s.,!?~"'…·:;\-]/g, '');
}
export function levDist(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i += 1) {
    const cur = [i];
    for (let j = 1; j <= n; j += 1) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}
export function matchSentenceSay(heard, target) {
  const h = normKoSpeech(heard);
  const g = normKoSpeech(target);
  if (!h || !g) return false;
  if (h.includes(g)) return true;
  if (g.includes(h) && h.length >= Math.max(2, g.length - 2)) return true;
  const d = levDist(h, g);
  if (1 - d / Math.max(h.length, g.length, 1) >= 0.6) return true;
  // 받침·조사 발음 여유: 앞부분 2/3 이상 같으면 통과 (예: '저는 물을 마셔요' ↔ '저는 무를 마셔요')
  const n = Math.max(2, Math.floor(g.length * 0.66));
  if (g.length >= 4 && h.length >= n && h.slice(0, n) === g.slice(0, n)) return true;
  // 어미만 살짝 다를 때: 조사를 뺀 어간이 같으면 통과
  const gs = g.replace(JOSA_RE, '');
  if (gs.length >= 3 && h.includes(gs)) return true;
  return false;
}

// ---------- ?verbs= · ?focus= 이어하기 ----------
/** 'eat, drink,<script>' → ['eat','drink'] (안전한 id만 · 중복 제거 · 최대 12개) */
export function parseVerbIds(raw) {
  const out = [];
  String(raw || '').split(',').forEach((part) => {
    const id = part.trim().toLowerCase();
    if (!/^[a-z][a-z0-9_]{1,31}$/.test(id)) return;
    if (out.includes(id)) return;
    out.push(id);
  });
  return out.slice(0, 12);
}
/** query 객체에서 오늘 배운 동사 id 목록 추출 (?verbs= 우선, 없으면 ?focus=) */
export function verbIdsFromQuery(query) {
  const q = query || {};
  const raw = q.verbs != null && String(q.verbs).trim() !== '' ? q.verbs : q.focus;
  return parseVerbIds(raw);
}

/** 문장 1개에 들어 있는 요청 동사 id 들 (sentence.verbIds 와 교집합) */
export function matchFocusVerbs(sentence, ids) {
  const want = new Set((ids || []).map((x) => String(x || '').toLowerCase()).filter(Boolean));
  const has = Array.isArray(sentence && sentence.verbIds) ? sentence.verbIds : [];
  const hits = [];
  has.forEach((id) => {
    const v = String(id || '').toLowerCase();
    if (want.has(v) && !hits.includes(v)) hits.push(v);
  });
  return hits;
}

/** 오늘 배운 동사가 들어간 문장만 — 동사가 2개 이상 들어간 문장을 먼저, 그다음 원래 순서 */
export function rankFocusSentences(sentences, ids) {
  return (sentences || [])
    .map((s, i) => ({ s, i, hits: matchFocusVerbs(s, ids) }))
    .filter((x) => x.hits.length > 0)
    .sort((a, b) => (b.hits.length - a.hits.length) || (a.i - b.i))
    .map((x) => ({ sentence: x.s, hits: x.hits }));
}

/** 문장 → 말문클릭 문장 연결 웹진(#/sentence-guide) 링크 (문장의 verbIds 를 verbs= 로 넘김) */
export function sentenceGuideUrl(verbIds) {
  const ids = (verbIds || []).map((x) => String(x || '').toLowerCase()).filter((x) => /^[a-z][a-z0-9_]{0,31}$/.test(x));
  const qs = [];
  if (ids.length) qs.push('verbs=' + ids.join(','));
  qs.push('from=malmun3d');
  return `${SCRAMBLE_GUIDE_ORIGIN}#/sentence-guide?${qs.join('&')}`;
}

/** 완료 → 친구에게 1탭 공유 (?from=share#/scramble 유입 추적) */
export function shareScrambleUrl(base) {
  const b = String(base || '').replace(/[?#].*$/, '');
  return `${b}?from=share${SCRAMBLE_SHARE_HASH}`;
}

// ---------- 진행도 저장 (익명 · localStorage) ----------
export function emptyScrambleProgress() {
  return { v: 1, levelDone: {}, sentences: {}, review: [], stats: { plays: 0 }, lastLevel: 0 };
}
function storeOf(s) {
  if (s && typeof s.getItem === 'function') return s;
  try { return (typeof localStorage !== 'undefined') ? localStorage : null; } catch (_) { return null; }
}
export function readScrambleProgress(storage) {
  const s = storeOf(storage);
  const base = emptyScrambleProgress();
  if (!s) return base;
  try {
    const o = JSON.parse(s.getItem(SCRAMBLE_PROGRESS_KEY) || '{}') || {};
    if (o.levelDone && typeof o.levelDone === 'object') base.levelDone = o.levelDone;
    if (o.sentences && typeof o.sentences === 'object') base.sentences = o.sentences;
    if (Array.isArray(o.review)) base.review = o.review.filter((r) => r && r.id).slice(0, 60);
    if (o.stats && typeof o.stats === 'object') base.stats = { plays: Math.max(0, Number(o.stats.plays) || 0) };
    base.lastLevel = Math.max(0, Number(o.lastLevel) || 0);
    return base;
  } catch (_) { return base; }
}
export function saveScrambleProgress(p, storage) {
  const s = storeOf(storage);
  if (!s) return false;
  try { s.setItem(SCRAMBLE_PROGRESS_KEY, JSON.stringify(p)); return true; } catch (_) { return false; }
}
export function resetScrambleProgress(storage) {
  const s = storeOf(storage);
  if (!s) return;
  try { s.removeItem(SCRAMBLE_PROGRESS_KEY); } catch (_) {}
}

/** 레벨 1개의 진행 통계 (완료 문장 수·첫 시도 정답·정답 확인) */
export function progressOfLevel(lv, pr) {
  const rec = (pr && pr.sentences && pr.sentences[lv.level]) || {};
  const ids = new Set((lv.sentences || []).map((s) => s.id));
  let done = 0, first = 0, reveal = 0;
  ids.forEach((id) => {
    const r = rec[id];
    if (!r) return;
    done += 1;
    if (r.first) first += 1;
    if (r.revealed) reveal += 1;
  });
  return { done, total: (lv.sentences || []).length, first, reveal, complete: !!(pr && pr.levelDone && pr.levelDone[lv.level]) };
}

// ---------- JSON 문장 검증(감사·방어용) ----------
export function validateScrambleData(data) {
  const out = [];
  if (!data || !Array.isArray(data.sentences)) return ['sentences 배열 없음'];
  const ids = new Set();
  data.sentences.forEach((s) => {
    if (!s || !s.id) { out.push('id 없음'); return; }
    if (ids.has(s.id)) out.push('중복 id ' + s.id);
    ids.add(s.id);
    if (!Array.isArray(s.words) || !s.words.length) out.push(s.id + ' words 없음');
    else if (s.ko !== s.words.join(' ')) out.push(s.id + ' ko ≠ words.join');
    if (new Set(s.words || []).size !== (s.words || []).length) out.push(s.id + ' words 안 중복');
    (s.distractors || []).forEach((d) => { if ((s.words || []).includes(d)) out.push(s.id + ' 방해 블록이 words 에 있음: ' + d); });
    if (new Set(s.distractors || []).size !== (s.distractors || []).length) out.push(s.id + ' 방해 블록 중복');
    if (!Number(s.level) || Number(s.level) < 1) out.push(s.id + ' level 이상');
    if (!Array.isArray(s.tr) || s.tr.length !== 7 || s.tr.some((x) => !String(x || '').trim())) out.push(s.id + ' tr 7개국어 아님');
    if (!Array.isArray(s.hint) || s.hint.length !== 7 || s.hint.some((x) => !String(x || '').trim())) out.push(s.id + ' hint 7개국어 아님');
    if (!s.roman) out.push(s.id + ' roman 없음');
  });
  return out;
}
