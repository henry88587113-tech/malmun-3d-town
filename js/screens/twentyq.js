// 말문클릭 3D 한국어 타운 — ❓ 스무고개(20 Questions) 학습 게임 (#/twentyq)
//
// · ① 🙋 혼자 도전하기(Solo): 질문 블록 1탭 → 네/아니요 단서가 위 단서 보드에 차곡차곡 → [💡 정답 맞히기!] 4지선다(틀리면 기회 -1, 3번)
// · ② 🤖 1:1 AI 대결(Duel): 같은 숨은 단어로 나 1번 → AI 똑똑이 친구 1번 번갈아 질문. 먼저 정답 맞히는 쪽 승! (오답 시 5초 잠금)
// · 질문 한도 10개 / 20개 토글 · 한국어 / English 즉시 전환(그 밖의 언어는 English 로 표시 — 한글 누출 0)
// · 정답 공개 카드: 단어·예문 듣기 0.75x / 1.0x · 📤 친구에게 공유하기(?from=share) · 🎉 축하 폭죽
// · 외부 비용 0원: 질문/응답은 전부 로컬 데이터(twentyq.js) · TTS 는 0원 성우 서버 + 브라우저 음성 폴백
import { header, bindHeader, footer, bindSource } from './common.js';
import { getLang, esc } from '../core/i18n.js';
import { toast, copyText, siteBase } from '../core/ui.js';
import * as sfx from '../core/sfx.js';
import { neuralSpeak, stopNeural, cleanForSpeech } from '../core/neural-tts.js';
import { ATTRS, ATTR_BY_KEY, WORDS, WORD_BY_ID, CATS, wordName, wordExample, catLabel } from '../data/twentyq.js?v=20261222-twentyq1';
import { filterCandidates, buildGuessOptions, aiDecide } from '../core/twentyq-engine.js?v=20261222-twentyq1';

const V = '20261222-twentyq1';
const KEY_REC = 'mm3d_twentyq_v1';
const SOLO_CHANCES = 3;
const DUEL_LOCK_MS = 5000;
const AI_THINK_MS = 1500;

// ---------- 한국어 / English 문구 (그 밖의 언어는 English) ----------
const TXT = {
  title: ['❓ 스무고개 챌린지', '❓ 20 Questions Challenge'],
  heroH1: ['질문으로 숨은 단어를 찾아라!', 'Find the hidden word with yes/no questions!'],
  heroLead: ['질문 블록을 1탭! → 네/아니요 단서를 모아요 → 정답을 맞혀요. 초1도 3분이면 완주!', 'Tap a question block → collect Yes/No clues → guess the word. Easy enough for a 1st grader!'],
  limitLabel: ['질문 한도', 'Question limit'],
  limitN: ['{n}개', '{n}'],
  modeSoloTitle: ['🙋 혼자 도전하기', '🙋 Solo Challenge'],
  modeSoloDesc: ['질문을 골라 단서를 모으고, 질문 한도 안에 정답을 맞혀요! (기회 3번)', 'Pick questions, collect clues, and guess within the limit! (3 chances)'],
  modeSoloGo: ['혼자 시작하기 →', 'Start solo →'],
  modeDuelTitle: ['🤖 1:1 AI 대결', '🤖 1:1 AI Duel'],
  modeDuelDesc: ['똑똑이 AI 친구와 번갈아 질문! 먼저 정답을 맞히는 쪽이 이겨요!', 'Take turns asking with the smart AI friend! First to guess wins!'],
  modeDuelGo: ['AI 대결 시작 →', 'Start AI duel →'],
  stepsTitle: ['이렇게 해요', 'How to play'],
  step1: ['질문 블록 1탭', 'Tap a question block'],
  step2: ['네/아니요 단서 확인', 'Check the Yes/No clue'],
  step3: ['💡 정답 맞히기!', '💡 Guess the answer!'],
  recordLine: ['🏆 혼자 승리 {sw} · 1:1 승리 {dw} · 패배 {l}', '🏆 Solo wins {sw} · 1:1 wins {dw} · Losses {l}'],
  duelNote: ['👥 친구와 실시간 1:1 / 2:2 / 3:3 배틀룸은 오늘 밤 23:00 배틀링고 테스트 뒤 2차로 열려요!', '👥 Live 1:1 / 2:2 / 3:3 rooms with friends open in phase 2 after tonight’s 23:00 BattleLingo test!'],
  fromShare: ['🎉 친구가 추천한 스무고개 챌린지예요!', '🎉 Your friend shared 20 Questions Challenge with you!'],
  backMenu: ['← 모드 선택', '← Modes'],
  soloBadge: ['🙋 혼자 도전', '🙋 Solo'],
  duelBadge: ['🤖 1:1 AI 대결', '🤖 1:1 AI Duel'],
  qCount: ['질문 {n}/{m}', 'Questions {n}/{m}'],
  chancesAria: ['남은 기회', 'Chances left'],
  duelScoreMe: ['🙋 나', '🙋 You'],
  duelScoreAi: ['🤖 AI 똑똑이', '🤖 AI Brain'],
  turnMe: ['👉 내 차례! 질문 블록을 하나 골라요', '👉 Your turn! Pick one question block'],
  turnAi: ['🤖 AI 똑똑이 친구가 생각 중…', '🤖 The smart AI friend is thinking…'],
  turnAiLock: ['🤖 AI 친구가 {s}초 쉬는 중…', '🤖 AI friend is resting for {s}s…'],
  lockBanner: ['⏳ 5초 잠금! {s}초 뒤에 다시 할 수 있어요', '⏳ Locked for 5 seconds! Try again in {s}s'],
  boardTitle: ['🔍 단서 보드', '🔍 Clue Board'],
  boardEmpty: ['아직 단서가 없어요. 아래 질문 블록을 1탭 해 보세요!', 'No clues yet. Tap a question block below!'],
  clueYes: ['네! ✅', 'Yes! ✅'],
  clueNo: ['아니요! ❌', 'No! ❌'],
  guidePick: ['👇 질문 블록을 1탭 하세요!', '👇 Tap one question block!'],
  guideGuess: ['👇 이제 정답을 맞혀 볼까요?', '👇 Time to guess the answer!'],
  qbankTitle: ['❓ 질문 블록 — 1탭으로 물어봐요', '❓ Question Blocks — one tap to ask'],
  qbankNote: ['한 번 물어본 질문은 회색으로 바뀌어요 · 질문 한도 {m}개', 'Asked questions turn gray · Limit: {m} questions'],
  noQuestionsLeft: ['질문을 다 썼어요! 이제 정답만 맞혀 보세요', 'No questions left! Time to guess the answer'],
  guessBtn: ['💡 정답 맞히기!', '💡 Guess the answer!'],
  guessTitle: ['💡 정답은 무엇일까요?', '💡 What is the answer?'],
  guessSubSolo: ['1탭으로 정답에 도전! 틀리면 기회 -1', 'One tap to guess! A wrong guess costs 1 chance'],
  guessSubDuel: ['1탭으로 정답에 도전! 틀리면 5초 잠금', 'One tap to guess! A wrong guess locks you for 5s'],
  guessCancel: ['↩ 질문 더 하기', '↩ Ask more questions'],
  toastWrongSolo: ['아니에요! 기회가 1 줄었어요', 'Nope! You lost 1 chance'],
  toastWrongDuel: ['아니에요! 5초 잠금!', 'Nope! Locked for 5 seconds!'],
  aiWrong: ['🤖 AI: 「{w}」 아니에요!', '🤖 AI: “{w}”? Nope!'],
  winSolo: ['🎉 정답! 대단해요!', '🎉 Correct! Awesome!'],
  winDuel: ['🎉 내가 이겼어요!', '🎉 You win!'],
  loseSolo: ['😢 아쉬워요! 정답은…', '😢 So close! The answer is…'],
  loseDuel: ['🤖 AI 친구가 먼저 맞혔어요!', '🤖 The AI friend guessed first!'],
  resultQ: ['질문 {n}개 만에 맞혔어요!', 'Solved with {n} questions!'],
  resultReveal: ['정답 공개!', 'The answer is…'],
  resultMeta: ['질문 한도 {m}개 · 사용한 질문 {n}개', 'Limit {m} · Questions asked {n}'],
  listenWord: ['🔊 단어 듣기', '🔊 Listen to the word'],
  listenSent: ['📖 예문 듣기', '📖 Listen to the sentence'],
  share: ['📤 친구에게 공유하기', '📤 Share with friends'],
  again: ['🔁 다시 도전하기', '🔁 Play again'],
  menu: ['🏠 모드 선택', '🏠 Choose mode'],
  shareTitle: ['말문 월드 · 스무고개 챌린지', 'Malmun World · 20 Questions Challenge'],
  shareText: ['🎉 스무고개에서 「{word}」를 맞혔어요! 너도 해 보세요 → {url}', '🎉 I guessed “{word}” in 20 Questions! Try it → {url}'],
  shareCopied: ['링크가 복사됐어요! 친구에게 붙여 넣어 보세요', 'Link copied! Paste it to a friend'],
};

function isKo() { return getLang() === 'ko'; }
function tx(key, vars) {
  const row = TXT[key] || [key, key];
  let s = isKo() ? row[0] : row[1];
  if (vars) s = String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

// ---------- 세션 (화면을 다시 그려도 유지 — 언어 전환 시 현재 판 계속) ----------
let S = null;
let ttsSeq = 0;

function freshState(prev = null) {
  return {
    view: 'menu',
    mode: prev && prev.mode === 'duel' ? 'duel' : 'solo',
    limit: prev && Number(prev.limit) === 20 ? 20 : 10,
    wordId: null,
    clues: [],          // [{ attr, ans, by }]
    usedAttrs: [],      // 물어본 질문 attr
    qCount: 0,
    chances: SOLO_CHANCES,
    excluded: [],       // 이미 틀려서 제외된 단어 id
    turn: 'me',         // duel: 'me' | 'ai'
    aiPhase: 'idle',    // 'idle' | 'think' | 'locked'
    aiLockUntil: 0,
    lockUntil: 0,       // duel: 내 오답 5초 잠금
    status: 'playing',  // 'playing' | 'won' | 'lost'
    winner: null,       // 'me' | 'ai' | 'solo' | null
    guessOpen: false,
    guessOptions: [],
    lastWrong: null,
    aiLastGuess: null,
    startedAt: 0,
  };
}

function readRec() {
  try {
    const r = JSON.parse(localStorage.getItem(KEY_REC) || '{}') || {};
    return { soloWin: Number(r.soloWin) || 0, soloLose: Number(r.soloLose) || 0, duelWin: Number(r.duelWin) || 0, duelLose: Number(r.duelLose) || 0 };
  } catch (_) { return { soloWin: 0, soloLose: 0, duelWin: 0, duelLose: 0 }; }
}
function bumpRec(won) {
  const r = readRec();
  const k = S.mode === 'solo' ? (won ? 'soloWin' : 'soloLose') : (won ? 'duelWin' : 'duelLose');
  r[k] += 1;
  try { localStorage.setItem(KEY_REC, JSON.stringify(r)); } catch (_) {}
}

function randomWord() {
  return WORDS[Math.floor(Math.random() * WORDS.length)];
}
function wName(w) { return wordName(w, isKo() ? 'ko' : 'en'); }
function wEx(w) { return wordExample(w, isKo() ? 'ko' : 'en'); }
function qText(attr) { const a = ATTR_BY_KEY[attr]; return a ? (isKo() ? a.ko : a.en) : ''; }

// ---------- 음성 (한국어 성우 ko-KR / 영어 성우 en-US → 브라우저 음성 폴백) ----------
function stopTts() {
  ttsSeq += 1;
  try { stopNeural(); } catch (_) {}
  try { if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
}
function browserSpeakLang(clean, langTag, rate) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices() || [];
    const re = langTag === 'ko-KR' ? /^ko([-_]|$)/i : /^en([-_]|$)/i;
    const v = voices.find((x) => re.test(x.lang) && /female|yuna|heami|sora|jenny|aria|zira|samantha/i.test(x.name)) || voices.find((x) => re.test(x.lang)) || null;
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = langTag;
    if (v) u.voice = v;
    u.rate = Number(rate) || 1;
    u.pitch = 1.03;
    window.speechSynthesis.speak(u);
  } catch (_) {}
}
function tqSpeak(text, { rate = 1 } = {}) {
  const clean = cleanForSpeech(text);
  if (!clean) return;
  const korean = isKo();
  const langTag = korean ? 'ko-KR' : 'en-US';
  const my = ++ttsSeq;
  const meta = { text: clean, lang: korean ? 'ko' : 'en', rate: Number(rate) || 1, engine: '', ts: Date.now() };
  try { window.__tqLastTts = meta; } catch (_) {}
  try { stopNeural(); } catch (_) {}
  try { if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
  (async () => {
    let result = 'failed';
    try { result = await neuralSpeak(clean, { lang: langTag, rate: meta.rate, onPlay: () => { if (my === ttsSeq) meta.engine = 'neural'; } }); } catch (_) { result = 'failed'; }
    if (my !== ttsSeq || result === 'cancelled' || result === 'neural' || result === 'empty') return;
    meta.engine = 'browser';
    browserSpeakLang(clean, langTag, meta.rate);
  })();
}
function speakClue(attr, ans) {
  const q = qText(attr);
  const a = isKo() ? (ans ? '네!' : '아니요!') : (ans ? 'Yes!' : 'No!');
  tqSpeak(`${q} ${a}`, { rate: 1 });
}

// ---------- 게임 동작 ----------
export function mountTwentyQ(root, { rerender, query = {} } = {}) {
  let dead = false;
  const timers = new Set();
  let ticker = 0;
  let aiTicket = 0;
  let shownView = null;

  function later(fn, ms) {
    const id = setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms);
    timers.add(id);
    return id;
  }
  if (!S) S = freshState();
  const cameFromShare = (() => { try { return new URLSearchParams(location.search).get('from') === 'share'; } catch (_) { return false; } })();

  // ----- 새 판 -----
  function startGame(mode, opts = {}) {
    const prev = S || {};
    const limit = Number(opts.limit) === 20 ? 20 : Number(opts.limit) === 10 ? 10 : (prev.limit === 20 ? 20 : 10);
    const word = (opts.wordId && WORD_BY_ID[opts.wordId]) || randomWord();
    aiTicket += 1;
    S = freshState({ ...prev, mode, limit });
    S.view = 'play';
    S.mode = mode === 'duel' ? 'duel' : 'solo';
    S.limit = limit;
    S.wordId = word.id;
    S.startedAt = Date.now();
    stopTts();
    try { sfx.sfxTap(); } catch (_) {}
    renderAll();
    if (S.mode === 'duel') beginAiTurnIfNeeded();
  }

  function backToMenu() {
    aiTicket += 1;
    stopTts();
    S = freshState(S);
    S.view = 'menu';
    renderAll();
  }

  // ----- 질문 1탭 -----
  function onAsk(attr) {
    if (!S || S.view !== 'play' || S.status !== 'playing') return;
    if (S.mode === 'duel' && (S.turn !== 'me' || S.aiPhase === 'think')) return;
    if (Date.now() < (S.lockUntil || 0)) return;
    if (!ATTR_BY_KEY[attr] || S.usedAttrs.includes(attr) || S.qCount >= S.limit) return;
    const word = WORD_BY_ID[S.wordId];
    const ans = !!word.a[attr];
    S.clues.push({ attr, ans, by: 'me' });
    S.usedAttrs.push(attr);
    S.qCount += 1;
    S.lastWrong = null;
    try { sfx.sfxStamp(); } catch (_) {}
    speakClue(attr, ans);
    if (S.mode === 'duel') {
      S.turn = 'ai';
      S.aiPhase = 'idle';
      renderAll();
      beginAiTurnIfNeeded();
    } else {
      renderAll();
    }
  }

  // ----- 정답 맞히기 열기 -----
  function openGuess() {
    if (!S || S.view !== 'play' || S.status !== 'playing') return;
    if (S.mode === 'duel' && (S.turn !== 'me' || S.aiPhase === 'think')) return;
    if (Date.now() < (S.lockUntil || 0)) return;
    const word = WORD_BY_ID[S.wordId];
    S.guessOptions = buildGuessOptions({ answer: word, clues: S.clues, words: WORDS, excluded: S.excluded }).map((w) => w.id);
    S.guessOpen = true;
    try { sfx.sfxTap(); } catch (_) {}
    renderAll();
    later(() => { const el = root.querySelector('#tq-guess-panel'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30);
  }
  function closeGuess() {
    if (!S || !S.guessOpen) return;
    S.guessOpen = false;
    renderAll();
  }

  // ----- 4지선다 1탭 -----
  function onPickGuess(id) {
    if (!S || S.view !== 'play' || S.status !== 'playing' || !S.guessOpen) return;
    if (S.mode === 'duel' && (S.turn !== 'me' || S.aiPhase === 'think')) return;
    if (Date.now() < (S.lockUntil || 0)) return;
    if (S.excluded.includes(id)) return;
    const word = WORD_BY_ID[S.wordId];
    if (id === S.wordId) {
      S.guessOpen = false;
      S.status = 'won';
      S.winner = S.mode === 'solo' ? 'solo' : 'me';
      bumpRec(true);
      aiTicket += 1;
      try { sfx.sfxFanfare(); } catch (_) {}
      tqSpeak(wName(word), { rate: 1 });
      S.view = 'result';
      renderAll();
      return;
    }
    // ----- 오답 -----
    S.excluded.push(id);
    S.lastWrong = id;
    try { sfx.sfxWrong(); } catch (_) {}
    if (S.mode === 'solo') {
      S.chances = Math.max(0, S.chances - 1);
      if (S.chances <= 0) {
        S.guessOpen = false;
        S.status = 'lost';
        S.winner = null;
        bumpRec(false);
        S.view = 'result';
        renderAll();
        return;
      }
      toast(tx('toastWrongSolo'));
      renderAll();
    } else {
      S.guessOpen = false;
      S.lockUntil = Date.now() + DUEL_LOCK_MS;
      toast(tx('toastWrongDuel'));
      S.turn = 'ai';
      S.aiPhase = 'idle';
      renderAll();
      beginAiTurnIfNeeded();
    }
  }

  // ----- AI 똑똑이 친구 차례 -----
  function beginAiTurnIfNeeded() {
    if (!S || S.view !== 'play' || S.mode !== 'duel' || S.status !== 'playing' || S.turn !== 'ai') return;
    const ticket = ++aiTicket;
    const now = Date.now();
    const lockLeft = (S.aiLockUntil || 0) - now;
    if (lockLeft > 0) {
      S.aiPhase = 'locked';
      renderAll();
      later(() => { if (ticket === aiTicket && !dead) beginAiTurnIfNeeded(); }, lockLeft + 80);
      return;
    }
    S.aiPhase = 'think';
    renderAll();
    later(() => { if (ticket === aiTicket && !dead) aiAct(); }, AI_THINK_MS);
  }

  function aiAct() {
    if (!S || S.view !== 'play' || S.status !== 'playing' || S.turn !== 'ai') return;
    const word = WORD_BY_ID[S.wordId];
    const qLeft = S.limit - S.qCount;
    const d = aiDecide({ words: WORDS, clues: S.clues, used: S.usedAttrs, questionsLeft: qLeft, rng: Math.random });
    S.aiPhase = 'idle';
    if (d.action === 'guess' && d.guess) {
      const g = d.guess;
      S.excluded.push(g.id);
      S.aiLastGuess = { id: g.id, ok: g.id === S.wordId };
      if (g.id === S.wordId) {
        S.status = 'lost';
        S.winner = 'ai';
        bumpRec(false);
        aiTicket += 1;
        S.turn = 'me';
        S.view = 'result';
        renderAll();
        return;
      }
      // AI 오답 → AI 5초 잠금
      S.aiLockUntil = Date.now() + DUEL_LOCK_MS;
      S.turn = 'me';
      try { sfx.sfxWrong(); } catch (_) {}
      toast(tx('aiWrong', { w: wName(g) }));
      renderAll();
      return;
    }
    // AI 질문
    const attr = d.attr && ATTR_BY_KEY[d.attr] ? d.attr : null;
    if (!attr) { S.turn = 'me'; renderAll(); return; }
    const ans = !!word.a[attr];
    S.clues.push({ attr, ans, by: 'ai' });
    S.usedAttrs.push(attr);
    S.qCount += 1;
    S.turn = 'me';
    try { sfx.sfxTap(); } catch (_) {}
    speakClue(attr, ans);
    renderAll();
  }

  // ----- 결과 화면: 단어·예문 듣기 / 공유 -----
  function onListen(kind, rate) {
    const word = WORD_BY_ID[S.wordId];
    if (!word) return;
    try { sfx.sfxTap(); } catch (_) {}
    const r = Number(rate) || 1;
    if (kind === 'sent') tqSpeak(wEx(word), { rate: r });
    else tqSpeak(wName(word), { rate: r });
  }
  async function onShare() {
    const word = WORD_BY_ID[S.wordId];
    if (!word) return;
    const url = `${siteBase()}?from=share#/twentyq`;
    const title = tx('shareTitle');
    const text = tx('shareText', { word: wName(word), url });
    try { sfx.sfxTap(); } catch (_) {}
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try { await navigator.share({ title, text, url }); return; } catch (err) { if (err && err.name === 'AbortError') return; }
    }
    const copied = await copyText(text);
    toast(copied ? tx('shareCopied') : url, copied ? 2600 : 4000);
  }

  // ----- 잠금 카운트다운 -----
  function ensureTicker() {
    if (ticker) { clearInterval(ticker); ticker = 0; }
    if (!S || S.view !== 'play' || S.status !== 'playing') return;
    const aiLockedNow = () => S.turn === 'ai' && S.aiPhase === 'locked' && S.aiLockUntil > Date.now();
    if (!(S.lockUntil > Date.now()) && !aiLockedNow()) return;
    ticker = setInterval(() => {
      if (dead || !S) { clearInterval(ticker); ticker = 0; return; }
      const now = Date.now();
      const pLeft = Math.max(0, S.lockUntil - now);
      const aLeft = Math.max(0, S.aiLockUntil - now);
      const lockEl = root.querySelector('#tq-lock');
      if (lockEl) {
        if (pLeft > 0) { lockEl.hidden = false; lockEl.textContent = tx('lockBanner', { s: Math.ceil(pLeft / 1000) }); }
        else lockEl.hidden = true;
      }
      const turnEl = root.querySelector('#tq-turn');
      if (turnEl && S.turn === 'ai' && S.aiPhase === 'locked' && aLeft > 0) turnEl.textContent = tx('turnAiLock', { s: Math.ceil(aLeft / 1000) });
      if (S.lockUntil > 0 && pLeft <= 0) {
        S.lockUntil = 0;
        clearInterval(ticker); ticker = 0;
        renderAll();
        return;
      }
      if (!(S.lockUntil > now) && !aiLockedNow()) { clearInterval(ticker); ticker = 0; }
    }, 250);
  }

  // ----- 화면 그리기 -----
  function menuHtml() {
    const rec = readRec();
    const losses = rec.soloLose + rec.duelLose;
    const hasRec = rec.soloWin + rec.duelWin + losses > 0;
    const lim = S.limit === 20 ? 20 : 10;
    return `
    <section class="tq-hero" data-testid="tq-hero">
      <span class="tq-hero-badge">${esc(tx('title'))} · NEW</span>
      <h1>${esc(tx('heroH1'))}</h1>
      <p>${esc(tx('heroLead'))}</p>
      ${cameFromShare ? `<div class="tq-from-share" data-testid="tq-from-share">${esc(tx('fromShare'))}</div>` : ''}
    </section>

    <section class="tq-limit-row" aria-label="${esc(tx('limitLabel'))}">
      <span class="tq-limit-label">${esc(tx('limitLabel'))}</span>
      <button type="button" class="tq-limit-btn ${lim === 10 ? 'on' : ''}" data-limit="10" data-testid="tq-limit-10" aria-pressed="${lim === 10}">${esc(tx('limitN', { n: 10 }))}</button>
      <button type="button" class="tq-limit-btn ${lim === 20 ? 'on' : ''}" data-limit="20" data-testid="tq-limit-20" aria-pressed="${lim === 20}">${esc(tx('limitN', { n: 20 }))}</button>
    </section>

    <div class="tq-modes">
      <button type="button" class="tq-mode tq-mode-solo" data-mode="solo" data-testid="tq-mode-solo">
        <span class="tq-mode-emoji" aria-hidden="true">🙋</span>
        <b class="tq-mode-title">${esc(tx('modeSoloTitle'))}</b>
        <span class="tq-mode-desc">${esc(tx('modeSoloDesc'))}</span>
        <span class="tq-mode-go">${esc(tx('modeSoloGo'))}</span>
      </button>
      <button type="button" class="tq-mode tq-mode-duel" data-mode="duel" data-testid="tq-mode-duel">
        <span class="tq-mode-emoji" aria-hidden="true">🤖</span>
        <b class="tq-mode-title">${esc(tx('modeDuelTitle'))}</b>
        <span class="tq-mode-desc">${esc(tx('modeDuelDesc'))}</span>
        <span class="tq-mode-go">${esc(tx('modeDuelGo'))}</span>
      </button>
    </div>

    <div class="tq-steps" aria-label="${esc(tx('stepsTitle'))}">
      <span class="tq-step"><i>1</i>${esc(tx('step1'))}</span>
      <span class="tq-step-arrow" aria-hidden="true">→</span>
      <span class="tq-step"><i>2</i>${esc(tx('step2'))}</span>
      <span class="tq-step-arrow" aria-hidden="true">→</span>
      <span class="tq-step"><i>3</i>${esc(tx('step3'))}</span>
    </div>

    ${hasRec ? `<div class="tq-record" data-testid="tq-record">${esc(tx('recordLine', { sw: rec.soloWin, dw: rec.duelWin, l: losses }))}</div>` : ''}
    <p class="tq-duel-note">${esc(tx('duelNote'))}</p>`;
  }

  function clueHtml(c) {
    const a = ATTR_BY_KEY[c.attr];
    return `
      <div class="tq-clue ${c.ans ? 'yes' : 'no'}" data-testid="tq-clue" data-attr="${esc(c.attr)}" data-ans="${c.ans ? '1' : '0'}" data-by="${esc(c.by || 'me')}">
        <span class="tq-clue-who" aria-hidden="true">${c.by === 'ai' ? '🤖' : '🙋'}</span>
        <span class="tq-clue-ico" aria-hidden="true">${a ? a.icon : '❓'}</span>
        <span class="tq-clue-q">${esc(qText(c.attr))}</span>
        <span class="tq-clue-a">${esc(c.ans ? tx('clueYes') : tx('clueNo'))}</span>
      </div>`;
  }

  function playHtml() {
    const now = Date.now();
    const duel = S.mode === 'duel';
    const myTurn = !duel || S.turn === 'me';
    const thinking = duel && S.turn === 'ai' && S.aiPhase === 'think';
    const aiLocked = duel && S.turn === 'ai' && S.aiPhase === 'locked';
    const lockLeft = Math.max(0, (S.lockUntil || 0) - now);
    const aiLockLeft = Math.max(0, (S.aiLockUntil || 0) - now);
    const locked = lockLeft > 0;
    const qLeft = S.limit - S.qCount;
    const exhausted = qLeft <= 0;
    const canAct = S.status === 'playing' && myTurn && !locked && !thinking && !aiLocked;
    const canAsk = canAct && !exhausted;
    const canGuess = canAct;
    const guidePick = S.clues.length === 0 && canAsk;
    const guideGuess = canGuess && (exhausted || S.clues.length >= 3 || !!S.lastWrong);
    const hearts = `${'❤️'.repeat(S.chances)}${'🤍'.repeat(Math.max(0, SOLO_CHANCES - S.chances))}`;

    const qButtons = ATTRS.map((a) => {
      const used = S.usedAttrs.includes(a.key);
      const clue = used ? S.clues.find((c) => c.attr === a.key) : null;
      const dis = used || !canAsk;
      return `<button type="button" class="tq-qbtn${used ? (clue && clue.ans ? ' used-yes' : ' used-no') : ''}" data-attr="${a.key}" data-testid="tq-q-${a.key}" ${dis ? 'disabled' : ''} aria-pressed="${used}">
        <span class="tq-qico" aria-hidden="true">${a.icon}</span>
        <span class="tq-qtxt">${esc(isKo() ? a.ko : a.en)}</span>
        ${used ? `<span class="tq-qmark" aria-hidden="true">${clue && clue.ans ? '✅' : '❌'}</span>` : ''}
      </button>`;
    }).join('');

    const turnBanner = duel
      ? `<div class="tq-turn ${S.turn === 'me' ? 'me' : 'ai'}" id="tq-turn" data-testid="tq-turn">${esc(S.turn === 'me' ? tx('turnMe') : (aiLocked ? tx('turnAiLock', { s: Math.max(1, Math.ceil(aiLockLeft / 1000)) }) : tx('turnAi')))}</div>`
      : '';

    const duelBar = duel
      ? `<div class="tq-duelbar">
          <span class="tq-side me ${S.turn === 'me' ? 'on' : ''}">${esc(tx('duelScoreMe'))}</span>
          <span class="tq-vs" aria-hidden="true">VS</span>
          <span class="tq-side ai ${S.turn === 'ai' ? 'on' : ''}">${esc(tx('duelScoreAi'))}</span>
        </div>` : '';

    const guessPanel = S.guessOpen ? `
      <div class="tq-guess-panel" id="tq-guess-panel" data-testid="tq-guess-panel" role="dialog" aria-label="${esc(tx('guessTitle'))}">
        <div class="tq-guess-card">
          <h3>${esc(tx('guessTitle'))}</h3>
          <p class="tq-guess-sub">${esc(duel ? tx('guessSubDuel') : tx('guessSubSolo'))}</p>
          <div class="tq-guess-grid">
            ${S.guessOptions.map((id) => {
              const w = WORD_BY_ID[id];
              if (!w) return '';
              const wrong = S.excluded.includes(id);
              return `<button type="button" class="tq-guess-opt${wrong ? ' wrong' : ''}" data-guess="${w.id}" data-testid="tq-guess-opt" ${wrong || !canGuess ? 'disabled' : ''}>
                <span class="tq-go-emoji" aria-hidden="true">${w.emoji}</span>
                <span class="tq-go-name">${esc(wName(w))}</span>
                ${wrong ? '<span class="tq-go-x" aria-hidden="true">❌</span>' : ''}
              </button>`;
            }).join('')}
          </div>
          <button type="button" class="tq-mini-btn" id="tq-guess-cancel" data-testid="tq-guess-cancel">${esc(tx('guessCancel'))}</button>
        </div>
      </div>` : '';

    return `
    <div class="tq-topbar">
      <button type="button" class="tq-mini-btn" id="tq-back" data-testid="tq-back">${esc(tx('backMenu'))}</button>
      <div class="tq-badges">
        <span class="tq-badge ${duel ? 'duel' : 'solo'}">${esc(duel ? tx('duelBadge') : tx('soloBadge'))}</span>
        <span class="tq-badge tq-badge-q" data-testid="tq-qcount">${esc(tx('qCount', { n: S.qCount, m: S.limit }))}</span>
        ${duel ? '' : `<span class="tq-hearts" data-testid="tq-hearts" aria-label="${esc(tx('chancesAria'))}">${hearts}</span>`}
      </div>
    </div>
    ${duelBar}
    ${turnBanner}
    <div class="tq-lock" id="tq-lock" data-testid="tq-lock" role="status" ${locked ? '' : 'hidden'}>${esc(tx('lockBanner', { s: Math.max(1, Math.ceil(lockLeft / 1000)) }))}</div>

    <section class="tq-board" data-testid="tq-clueboard" aria-live="polite">
      <div class="tq-board-head"><h2>${esc(tx('boardTitle'))}</h2><span class="tq-board-n" data-testid="tq-clue-count">${S.clues.length}</span></div>
      <div class="tq-clue-list" id="tq-clue-list">
        ${S.clues.length ? [...S.clues].reverse().map(clueHtml).join('') : `<p class="tq-board-empty">${esc(tx('boardEmpty'))}</p>`}
      </div>
    </section>

    <div class="tq-guess-wrap">
      ${guideGuess && !S.guessOpen ? `<div class="tq-guide" data-testid="tq-guide-guess">${esc(tx('guideGuess'))}</div>` : ''}
      <button type="button" class="tq-guess-btn${guideGuess && !S.guessOpen ? ' tq-glow' : ''}" id="tq-guess-btn" data-testid="tq-guess-btn" ${canGuess ? '' : 'disabled'}>${esc(tx('guessBtn'))}</button>
    </div>
    ${guessPanel}

    <section class="tq-qbank" data-testid="tq-qbank">
      <h2 class="tq-qbank-title">${esc(tx('qbankTitle'))}</h2>
      ${guidePick ? `<div class="tq-guide" data-testid="tq-guide-pick">${esc(tx('guidePick'))}</div>` : ''}
      <div class="tq-qgrid${guidePick ? ' tq-glow' : ''}" id="tq-qgrid">${qButtons}</div>
      <p class="tq-note">${esc(exhausted ? tx('noQuestionsLeft') : tx('qbankNote', { m: S.limit }))}</p>
    </section>`;
  }

  function resultHtml() {
    const word = WORD_BY_ID[S.wordId];
    const won = S.status === 'won';
    const duel = S.mode === 'duel';
    const title = won ? (duel ? tx('winDuel') : tx('winSolo')) : (duel ? tx('loseDuel') : tx('loseSolo'));
    const sub = won ? tx('resultQ', { n: S.qCount }) : tx('resultReveal');
    const mainWord = wordName(word, isKo() ? 'ko' : 'en');
    const subWord = isKo() ? word.en : '';
    const ex = wEx(word);
    const cat = catLabel(word.cat, isKo() ? 'ko' : 'en');
    return `
    <div class="tq-result ${won ? 'won' : 'lost'}" id="tq-result" data-testid="tq-result">
      <div class="tq-confetti" id="tq-confetti" aria-hidden="true"></div>
      <div class="tq-result-badge">${esc(title)}</div>
      <div class="tq-result-sub">${esc(sub)}</div>
      <div class="tq-result-emoji" aria-hidden="true">${word.emoji}</div>
      <div class="tq-result-word">${esc(mainWord)}${subWord ? ` <small>${esc(subWord)}</small>` : ''}</div>
      <div class="tq-result-cat">${esc(cat)}</div>
      <div class="tq-result-ex" data-testid="tq-example">“${esc(ex)}”</div>

      <div class="tq-listen-row" data-testid="tq-listen-word">
        <span class="tq-listen-label">${esc(tx('listenWord'))}</span>
        <button type="button" class="tq-listen-btn" data-listen="word" data-rate="0.75" data-testid="tq-listen-word-075">🐢 0.75x</button>
        <button type="button" class="tq-listen-btn" data-listen="word" data-rate="1" data-testid="tq-listen-word-100">🔊 1.0x</button>
      </div>
      <div class="tq-listen-row" data-testid="tq-listen-sent">
        <span class="tq-listen-label">${esc(tx('listenSent'))}</span>
        <button type="button" class="tq-listen-btn" data-listen="sent" data-rate="0.75" data-testid="tq-listen-sent-075">🐢 0.75x</button>
        <button type="button" class="tq-listen-btn" data-listen="sent" data-rate="1" data-testid="tq-listen-sent-100">🔊 1.0x</button>
      </div>

      <div class="tq-result-meta">${esc(tx('resultMeta', { m: S.limit, n: S.qCount }))}</div>
      <div class="tq-result-actions">
        <button type="button" class="tq-big-btn tq-share-btn" id="tq-share" data-testid="tq-share">${esc(tx('share'))}</button>
        <button type="button" class="tq-big-btn tq-again-btn" id="tq-again" data-testid="tq-again">${esc(tx('again'))}</button>
        <button type="button" class="tq-mini-btn" id="tq-menu" data-testid="tq-menu">${esc(tx('menu'))}</button>
      </div>
      <p class="tq-duel-note">${esc(tx('duelNote'))}</p>
    </div>`;
  }

  function burstConfetti() {
    const el = root.querySelector('#tq-confetti');
    if (!el) return;
    const colors = ['#ffcf5a', '#ff8a2a', '#2fd28c', '#60a5fa', '#ff6fa5', '#a78bfa', '#f97316', '#14b8a6'];
    const marks = ['🎉', '✨', '⭐', '🎊'];
    el.innerHTML = '';
    for (let i = 0; i < 44; i++) {
      const s = document.createElement('i');
      s.style.left = `${Math.random() * 100}%`;
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = `${Math.random() * 0.5}s`;
      s.style.setProperty('--tq-x', `${(Math.random() * 2 - 1) * 110}px`);
      s.style.setProperty('--tq-r', `${(Math.random() * 2 - 1) * 720}deg`);
      el.appendChild(s);
    }
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('b');
      s.className = 'tq-fw';
      s.textContent = marks[i % marks.length];
      s.style.left = `${8 + Math.random() * 84}%`;
      s.style.top = `${6 + Math.random() * 40}%`;
      s.style.animationDelay = `${Math.random() * 0.5}s`;
      el.appendChild(s);
    }
    later(() => { const c = root.querySelector('#tq-confetti'); if (c) c.innerHTML = ''; }, 2600);
  }

  function bindView() {
    if (S.view === 'menu') {
      root.querySelectorAll('.tq-limit-btn').forEach((b) => b.addEventListener('click', () => {
        const n = Number(b.dataset.limit) === 20 ? 20 : 10;
        if (S.limit === n) return;
        S.limit = n;
        try { sfx.sfxTap(); } catch (_) {}
        renderAll();
      }));
      root.querySelectorAll('.tq-mode').forEach((b) => b.addEventListener('click', () => startGame(b.dataset.mode, { limit: S.limit })));
      return;
    }
    if (S.view === 'play') {
      root.querySelector('#tq-back')?.addEventListener('click', backToMenu);
      root.querySelectorAll('.tq-qbtn').forEach((b) => b.addEventListener('click', () => onAsk(b.dataset.attr)));
      root.querySelector('#tq-guess-btn')?.addEventListener('click', openGuess);
      root.querySelector('#tq-guess-cancel')?.addEventListener('click', closeGuess);
      root.querySelectorAll('.tq-guess-opt').forEach((b) => b.addEventListener('click', () => onPickGuess(b.dataset.guess)));
      return;
    }
    if (S.view === 'result') {
      root.querySelectorAll('.tq-listen-btn').forEach((b) => b.addEventListener('click', () => onListen(b.dataset.listen, b.dataset.rate)));
      root.querySelector('#tq-share')?.addEventListener('click', onShare);
      root.querySelector('#tq-again')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} startGame(S.mode, { limit: S.limit }); });
      root.querySelector('#tq-menu')?.addEventListener('click', backToMenu);
    }
  }

  function renderAll() {
    // 새 화면 진입(메뉴→플레이→결과)은 맨 위부터, 같은 화면 안의 다시 그리기(질문·언어 전환)는 스크롤 유지
    const y = (typeof window !== 'undefined' && shownView === S.view) ? (window.scrollY || 0) : 0;
    shownView = S.view;
    const body = S.view === 'menu' ? menuHtml() : S.view === 'play' ? playHtml() : resultHtml();
    root.innerHTML = `${header('twentyq')}<div class="wrap tq-wrap" id="tq-root" data-testid="tq-root" data-view="${esc(S.view)}">${body}</div>${footer()}`;
    bindHeader(root, { rerender: renderAll });
    bindSource(root);
    bindView();
    if (S.view === 'result') { try { const tr = document.getElementById('toast-root'); if (tr) tr.innerHTML = ''; } catch (_) {} }
    try { window.scrollTo(0, y); } catch (_) {}
    if (S.view === 'result' && S.status === 'won') later(() => burstConfetti(), 80);
    if (S.view === 'play') ensureTicker();
    window.__tq = {
      state: () => S,
      word: () => WORD_BY_ID[S.wordId] || null,
      attrs: ATTRS,
      words: () => WORDS,
      start: (mode, opts) => startGame(mode, opts || {}),
      ask: (attr) => onAsk(attr),
      openGuess: () => openGuess(),
      menu: () => backToMenu(),
      render: () => renderAll(),
    };
  }

  renderAll();
  if (S.view === 'play' && S.status === 'playing' && S.mode === 'duel' && S.turn === 'ai') beginAiTurnIfNeeded();

  return function cleanup() {
    dead = true;
    aiTicket += 1;
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
    if (ticker) { clearInterval(ticker); ticker = 0; }
    stopTts();
    // 다른 화면으로 나갔을 때만 세션 초기화 (같은 화면 재렌더는 유지)
    setTimeout(() => {
      try { if (!String(location.hash || '').startsWith('#/twentyq')) S = null; } catch (_) {}
    }, 80);
  };
}
