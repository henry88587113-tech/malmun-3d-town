// 말문클릭 3D 한국어 타운 — ❓ 스무고개 엔진 (순수 함수 · DOM 없음 · Node 감사에서 그대로 import)
//
// · 단서(clue) = { attr: 'isFood', ans: true|false, by: 'me'|'ai' }
// · 후보 필터 · 4지선다 후보(단서와 맞는 후보 + 매력적 오답) · AI 질문 선택(정보량 최대 분할) · AI 정답 추측
import { ATTR_KEYS, WORDS } from '../data/twentyq.js';

/** 단어가 그 속성을 가지는지 (true/false) */
export function wordHas(word, attr) {
  return !!(word && word.a && word.a[attr]);
}

/** 단서 하나에 단어가 맞는지 */
export function matchesClue(word, clue) {
  return wordHas(word, clue.attr) === !!clue.ans;
}

/** 모든 단서에 맞는 단어만 고르기 */
export function filterCandidates(words, clues) {
  const list = clues || [];
  return (words || WORDS).filter((w) => list.every((c) => matchesClue(w, c)));
}

/** Fisher–Yates 셔플 (새 배열) */
export function shuffle(arr, rng = Math.random) {
  const a = (arr || []).slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 단서에 얼마나 가까운 오답인지 (많이 맞출수록 매력적인 오답) */
export function nearScore(word, clues) {
  return (clues || []).reduce((n, c) => n + (matchesClue(word, c) ? 1 : 0), 0);
}

/**
 * 정답 맞히기 4지선다 후보 만들기
 *  · 정답 1개 + 단서에 모두 맞는 다른 후보(있으면) + 단서에 가장 가까운 오답(매력적 오답)들
 *  · excluded(이미 틀려서 제외된 단어 id) 는 다시 넣지 않음
 *  · 항상 최대 4개, 중복 0, 정답 포함
 */
export function buildGuessOptions({ answer, clues = [], words = WORDS, excluded = [], rng = Math.random, count = 4 }) {
  if (!answer) return [];
  const ex = new Set(excluded || []);
  const picked = [];
  const seen = new Set();
  const push = (w) => {
    if (!w || seen.has(w.id) || picked.length >= count) return;
    seen.add(w.id);
    picked.push(w);
  };
  push(answer);
  // 1) 단서와 모두 맞는 다른 후보 (후보가 여럿일 때)
  const consistent = shuffle(words.filter((w) => w.id !== answer.id && !ex.has(w.id) && seenSafe(w, clues)), rng);
  for (const w of consistent) push(w);
  // 2) 매력적 오답: 단서에 많이 맞는 순 (동점은 약간의 랜덤)
  if (picked.length < count) {
    const rest = words
      .filter((w) => !seen.has(w.id) && !ex.has(w.id))
      .map((w) => ({ w, s: nearScore(w, clues) + rng() * 0.9 }))
      .sort((a, b) => b.s - a.s);
    for (const r of rest) push(r.w);
  }
  return shuffle(picked, rng);
}

function seenSafe(w, clues) {
  return (clues || []).every((c) => matchesClue(w, c));
}

/**
 * AI 똑똑이 친구의 다음 질문 고르기
 *  · 아직 안 물어본 질문 중, 현재 후보를 가장 반반(정보량 최대)으로 나누는 질문 1개
 *  · 후보를 전혀 가르지 못하면 null (이때 AI는 정답을 추측)
 */
export function pickAiQuestion({ words = WORDS, clues = [], used = [], rng = Math.random }) {
  const cands = filterCandidates(words, clues);
  if (cands.length <= 1) return null;
  const usedSet = new Set(used || []);
  let best = null;
  let bestScore = -1;
  for (const attr of ATTR_KEYS) {
    if (usedSet.has(attr)) continue;
    let t = 0;
    for (const w of cands) if (wordHas(w, attr)) t += 1;
    if (t === 0 || t === cands.length) continue; // 아무것도 가르지 못하는 질문은 건너뜀
    const score = Math.min(t, cands.length - t) + rng() * 0.01;
    if (score > bestScore) { bestScore = score; best = attr; }
  }
  return best;
}

/** AI 정답 추측: 남은 후보 중 하나 (후보가 1개면 100% 정답) */
export function pickAiGuess(candidates, rng = Math.random) {
  const list = candidates && candidates.length ? candidates : [];
  if (!list.length) return null;
  return list[Math.floor(rng() * list.length)];
}

/** 1:1 대결에서 AI가 지금 추측할지 질문할지 결정 */
export function aiDecide({ words = WORDS, clues = [], used = [], questionsLeft = 10, rng = Math.random }) {
  const cands = filterCandidates(words, clues);
  if (cands.length <= 1) return { action: 'guess', candidates: cands, guess: pickAiGuess(cands.length ? cands : words, rng) };
  if (questionsLeft <= 0) return { action: 'guess', candidates: cands, guess: pickAiGuess(cands, rng) };
  const attr = pickAiQuestion({ words, clues, used, rng });
  if (!attr) return { action: 'guess', candidates: cands, guess: pickAiGuess(cands, rng) };
  // 후보가 2개로 좁혀지면 확률적으로 바로 추측(똑똑이 친구답게) — 아니면 반반 질문을 더 함
  if (cands.length === 2 && rng() < 0.7) return { action: 'guess', candidates: cands, guess: pickAiGuess(cands, rng) };
  return { action: 'ask', attr, candidates: cands };
}

/** 한 판 시뮬레이션용(감사·밸런스 테스트): AI가 answer 단어의 후보를 몇 개까지 좁히는지 */
export function simulateAi(waitWord, { maxQuestions = 20, rng = Math.random } = {}) {
  let clues = [];
  const used = [];
  let asked = 0;
  while (asked < maxQuestions) {
    const cands = filterCandidates(WORDS, clues);
    if (cands.length <= 1) return { won: true, questions: asked, finalCandidates: cands.length };
    const attr = pickAiQuestion({ words: WORDS, clues, used, rng });
    if (!attr) {
      const rest = filterCandidates(WORDS, clues);
      return { won: rest.length <= 1, questions: asked, finalCandidates: rest.length };
    }
    used.push(attr);
    clues.push({ attr, ans: wordHas(waitWord, attr), by: 'ai' });
    asked += 1;
  }
  return { won: filterCandidates(WORDS, clues).length <= 1, questions: asked, finalCandidates: filterCandidates(WORDS, clues).length };
}
