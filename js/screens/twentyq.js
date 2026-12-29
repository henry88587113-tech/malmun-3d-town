// 말문클릭 3D 한국어 타운 — ❓ 스무고개(20 Questions) 학습 게임 (#/twentyq)
//
// · 기본 진입 = 🎤 진짜 대화형 AI 스무고개 (혼자 하기)
//   - 진입 즉시 AI 사회자 인사: "안녕하세요, 스무고개에 온 걸 환영합니다. 저는 저만 답을 알고 있습니다. 질문을 해 주세요!" (말풍선 + 음성)
//   - 말로 질문(SpeechRecognition ko-KR/en-US) + 직접 입력 + 보내기 + [💡 정답 외치기]
//   - 자유 질문 → AI 가 "맞습니다 / 아닙니다 / 애매해요" 로 짧게 응답 (음성 TTS 0.8x/1.0x)
//   - [2026-12-22 hotfix] AI 는 '정답입니다' 판정 불가 — 정답(승리)은 로컬 정확 단어 매칭만 · 응답의 JSON/괄호 찌꺼기는 표시·TTS 전 sanitize
//   - 0원 younggo-voice-api /api/tutor (tier:'free' · outputMode:'canonical') + 실패 시 로컬 22속성 폴백
//   - 남은 질문 20/20 · Q/A 로그(✓ 맞습니다 / ✗ 아닙니다 / △ 애매해요) · 정답 누설 0 (correct/포기/종료 전 비밀 단어 마스킹)
//   - [? 질문 예시 힌트] 토글은 기본 접힘 — 화면에 완성 질문·정답 목록 미노출
// · 🤖 1:1 AI 대결 탭: 기존 질문 블록 대결 모드 그대로 유지(오답 5초 잠금 · 먼저 맞히면 승)
// · 한국어 / English 즉시 전환(그 밖의 언어는 English 로 표시 — 한글 누출 0)
// · 정답 공개 카드: 단어·예문 듣기 0.75x / 1.0x · 📤 친구에게 공유하기(?from=share) · 🎉 축하 폭죽
// · 외부 비용 0원 · 로그인 X · 개인정보 0 (기기 저장)
import { header, bindHeader, footer, bindSource } from './common.js';
import { getLang, esc } from '../core/i18n.js';
import { toast, copyText, siteBase } from '../core/ui.js';
import * as sfx from '../core/sfx.js';
import { neuralSpeak, stopNeural, cleanForSpeech } from '../core/neural-tts.js';
import { ATTRS, ATTR_BY_KEY, WORDS, WORD_BY_ID, CATS, wordName, wordExample, catLabel } from '../data/twentyq.js?v=20261229-roulettecourse1';
import { filterCandidates, buildGuessOptions, aiDecide } from '../core/twentyq-engine.js?v=20261229-roulettecourse1';
import {
  askTwentyQAI, judgeLocal, detectGuess, buildHistoryMessages,
  sanitizeReply, safeReplyText, localReply, containsSecret, isExactSecretWord,
} from '../core/twentyq-ai.js?v=20261229-roulettecourse1';

const V = '20261222-twentyq-hotfix';
const KEY_REC = 'mm3d_twentyq_v1';
const KEY_RATE = 'mm3d_twentyq_rate_v1';
const SOLO_CHANCES = 3;
const DUEL_LOCK_MS = 5000;
const AI_THINK_MS = 1500;
const DEFAULT_LIMIT = 20;

// ---------- 한국어 / English 문구 (그 밖의 언어는 English) ----------
const TXT = {
  title: ['❓ 스무고개 챌린지', '❓ 20 Questions Challenge'],
  tabSolo: ['🙋 혼자 하기', '🙋 Solo'],
  tabDuel: ['🤖 1:1 AI 대결', '🤖 1:1 AI Duel'],
  tabsAria: ['모드 선택', 'Choose a mode'],
  greet: ['안녕하세요, 스무고개에 온 걸 환영합니다. 저는 저만 답을 알고 있습니다. 질문을 해 주세요!', 'Welcome to 20 Questions! Only I know the secret answer. Ask me a yes-or-no question!'],
  hostName: ['❓ 스무고개 AI', '❓ 20 Questions AI'],
  hostTitle: ['스무고개 AI 사회자', '20 Questions AI Host'],
  hostSub: ['제가 정답을 알고 있어요!', 'I know the secret answer!'],
  meName: ['🙋 나', '🙋 You'],
  remaining: ['남은 질문 {n}/{m}', 'Questions left {n}/{m}'],
  remainingAria: ['남은 질문 횟수', 'Questions remaining'],
  rateBtn: ['🔊 속도 {r}', '🔊 Speed {r}'],
  rateAria: ['AI 목소리 속도 바꾸기', 'Change AI voice speed'],
  newWord: ['🔄 새 단어', '🔄 New word'],
  replay: ['🔊 다시 듣기', '🔊 Hear it again'],
  mic: ['🎤 말로 질문하기', '🎤 Ask by voice'],
  micStop: ['⏹ 듣는 중… (탭해서 멈추기)', '⏹ Listening… (tap to stop)'],
  micListening: ['👂 듣고 있어요… 편하게 말해 보세요', '👂 Listening… just speak'],
  micUnsupported: ['이 브라우저는 음성 인식을 지원하지 않아요. 아래에 직접 입력해 주세요.', 'This browser does not support speech recognition. Please type below.'],
  micDenied: ['마이크 권한이 필요해요. 주소창의 🔒에서 마이크를 허용해 주세요.', 'Microphone permission is needed. Allow the microphone from the 🔒 in the address bar.'],
  micError: ['마이크를 잠시 쓸 수 없어요. 다시 시도해 주세요.', 'The microphone is unavailable for a moment. Please try again.'],
  inputPh: ['질문을 써 주세요 (예: 먹을 수 있어요?)', 'Type a question (e.g., Can you eat it?)'],
  inputPhGuess: ['정답이라고 생각하는 단어를 말하거나 적어 주세요!', 'Say or type the word you think is the answer!'],
  inputAria: ['질문이나 정답 입력', 'Type a question or your answer'],
  send: ['보내기', 'Send'],
  shout: ['💡 정답 외치기', '💡 Shout the answer'],
  shoutToast: ['정답이라고 생각하는 단어를 말하거나 적어서 보내 보세요!', 'Say or type the word you think is the answer!'],
  shoutOnToast: ['정답 모드! 단어를 말하거나 적어 보세요.', 'Answer mode! Say or type the word.'],
  thinking: ['💭 AI가 생각 중…', '💭 The AI is thinking…'],
  emptyWarn: ['질문을 말하거나 써서 보내 주세요!', 'Please speak or type a question!'],
  busyWarn: ['AI가 대답을 생각하고 있어요. 잠깐만요!', 'The AI is thinking. One moment!'],
  verdictYes: ['✓ 맞습니다', '✓ Yes'],
  verdictNo: ['✗ 아닙니다', '✗ No'],
  verdictMaybe: ['△ 애매해요', '△ Maybe'],
  verdictCorrect: ['🎉 정답입니다', '🎉 Correct'],
  hintToggle: ['? 질문 예시 힌트', '? Question hints'],
  hintClose: ['✕ 힌트 닫기', '✕ Close hints'],
  hintTitle: ['이렇게 물어봐도 돼요', 'You can ask like this'],
  hintNote: ['질문은 ‘예/아니요’로 대답할 수 있게 물어보면 돼요. 정답이라고 생각하는 단어를 말하거나 적어도 돼요!', 'Ask a yes-or-no question. You can also say or type the word you think is the answer!'],
  hint1: ['먹을 수 있어요?', 'Can you eat it?'],
  hint2: ['동물이에요?', 'Is it an animal?'],
  hint3: ['방에 있어요?', 'Is it in a room?'],
  hint4: ['빨간색이에요?', 'Is it red?'],
  hint5: ['커요?', 'Is it big?'],
  hint6: ['날 수 있어요?', 'Can it fly?'],
  hintUse: ['이 질문 넣기', 'Use this question'],
  hintFilled: ['질문을 입력했어요! [보내기]를 눌러 주세요', 'Question filled in! Tap Send'],
  giveUp: ['🏳 정답 보기 (포기)', '🏳 Show the answer (give up)'],
  historyTitle: ['💬 우리 대화', '💬 Our conversation'],
  chatTitle: ['💬 스무고개 대화', '💬 20 Questions chat'],
  loseSpeak: ['질문을 다 썼어요. 이제 정답을 알려 줄게요!', 'You are out of questions! Let me show you the answer!'],
  backChat: ['← 대화형으로', '← To chat mode'],
  heroH1: ['질문으로 숨은 단어를 찾아라!', 'Find the hidden word with yes/no questions!'],
  heroLead: ['AI에게 말이나 글로 자유롭게 질문하고, ‘맞습니다 / 아닙니다’ 대답을 들으며 정답을 찾아요!', 'Ask the AI freely by voice or text and listen for Yes/No answers to find the hidden word!'],
  fromShare: ['🎉 친구가 추천한 스무고개 챌린지예요!', '🎉 Your friend shared 20 Questions Challenge with you!'],
  modeSoloDesc: ['질문을 골라 단서를 모으고, 질문 한도 안에 정답을 맞혀요! (기회 3번)', 'Pick questions, collect clues, and guess within the limit! (3 chances)'],
  modeDuelTitle: ['🤖 1:1 AI 대결', '🤖 1:1 AI Duel'],
  modeDuelDesc: ['똑똑이 AI 친구와 번갈아 질문! 먼저 정답을 맞히는 쪽이 이겨요!', 'Take turns asking with the smart AI friend! First to guess wins!'],
  recordLine: ['🏆 혼자 승리 {sw} · 1:1 승리 {dw} · 패배 {l}', '🏆 Solo wins {sw} · 1:1 wins {dw} · Losses {l}'],
  duelNote: ['👥 친구와 실시간 1:1 / 2:2 / 3:3 배틀룸은 오늘 밤 23:00 배틀링고 테스트 뒤 2차로 열려요!', '👥 Live 1:1 / 2:2 / 3:3 rooms with friends open in phase 2 after tonight’s 23:00 BattleLingo test!'],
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
  menu: ['🏠 처음으로', '🏠 Start over'],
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

function rateLabelOf(r) { return Number(r) === 1 ? '1.0x' : '0.8x'; }
function loadRate() {
  try { return Number(localStorage.getItem(KEY_RATE)) === 1 ? 1 : 0.8; } catch (_) { return 0.8; }
}
function saveRate(r) {
  const v = Number(r) === 1 ? 1 : 0.8;
  try { localStorage.setItem(KEY_RATE, String(v)); } catch (_) {}
  return v;
}

// ---------- 세션 (화면을 다시 그려도 유지 — 언어 전환 시 현재 판 계속) ----------
let S = null;
let ttsSeq = 0;
let rec = null; // SpeechRecognition

function freshState(prev = null) {
  return {
    mode: prev && prev.mode === 'duel' ? 'duel' : 'solo',
    view: 'chat',        // 'chat'(대화형 혼자) | 'play'(1:1 AI 대결 블록) | 'result'
    limit: prev && Number(prev.limit) === 10 ? 10 : DEFAULT_LIMIT,
    wordId: null,
    qa: [],              // [{ q, verdict:'yes'|'no'|'maybe'|'correct', reply, tip, source }]
    qCount: 0,
    chances: SOLO_CHANCES,
    excluded: [],        // 이미 틀려서 제외된 단어 id
    clues: [],           // duel: [{ attr, ans, by }]
    usedAttrs: [],       // duel: 물어본 질문 attr
    turn: 'me',          // duel: 'me' | 'ai'
    aiPhase: 'idle',     // duel: 'idle' | 'think' | 'locked'
    aiLockUntil: 0,
    lockUntil: 0,        // duel: 내 오답 5초 잠금
    status: 'playing',   // 'playing' | 'won' | 'lost'
    winner: null,        // 'me' | 'ai' | 'solo' | null
    guessOpen: false,
    guessOptions: [],
    lastWrong: null,
    aiLastGuess: null,
    // 대화형 스무고개
    busy: false,
    pendingQ: '',
    draft: '',
    guessMode: false,
    hintOpen: false,
    listening: false,
    interim: '',
    micFinal: '',
    rate: loadRate(),
    greetDone: false,
    lastSource: '',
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
function verdictLabel(v) {
  if (v === 'yes') return tx('verdictYes');
  if (v === 'no') return tx('verdictNo');
  if (v === 'correct') return tx('verdictCorrect');
  return tx('verdictMaybe');
}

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

function getSR() {
  try {
    if (typeof window === 'undefined') return null;
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  } catch (_) { return null; }
}

// ---------- 게임 동작 ----------
export function mountTwentyQ(root, { rerender, query = {} } = {}) {
  let dead = false;
  const timers = new Set();
  let ticker = 0;
  let aiTicket = 0;
  let shownView = null;
  let greetTimer = 0;

  function later(fn, ms) {
    const id = setTimeout(() => { timers.delete(id); if (id === greetTimer) greetTimer = 0; if (!dead) fn(); }, ms);
    timers.add(id);
    return id;
  }
  if (!S) {
    S = freshState();
    S.wordId = randomWord().id;
    S.startedAt = Date.now();
  }
  const cameFromShare = (() => { try { return new URLSearchParams(location.search).get('from') === 'share'; } catch (_) { return false; } })();

  function greetText() { return tx('greet'); }
  function speakGreeting() {
    if (!S) return;
    tqSpeak(greetText(), { rate: S.rate });
  }
  function scheduleGreeting() {
    if (!S || S.view !== 'chat' || S.status !== 'playing' || S.busy || S.greetDone) return;
    if (greetTimer) return;
    greetTimer = later(() => {
      if (!S || S.view !== 'chat' || S.greetDone) return;
      S.greetDone = true;
      speakGreeting();
    }, 360);
  }

  // ----- 새 판 (대화형 혼자 하기) -----
  function startChat(opts = {}) {
    const prev = S || {};
    const word = (opts.wordId && WORD_BY_ID[opts.wordId]) || randomWord();
    aiTicket += 1;
    cancelMic();
    stopTts();
    S = freshState({ ...prev, mode: 'solo', limit: DEFAULT_LIMIT });
    S.view = 'chat';
    S.mode = 'solo';
    S.limit = DEFAULT_LIMIT;
    S.wordId = word.id;
    S.startedAt = Date.now();
    greetTimer = 0;
    try { sfx.sfxTap(); } catch (_) {}
    renderAll();
  }

  // ----- 새 판 (1:1 AI 대결 · 기존 블록 모드 유지) -----
  function startDuel(opts = {}) {
    const prev = S || {};
    const limit = Number(opts.limit) === 10 ? 10 : (prev.limit === 10 ? 10 : 20);
    const word = (opts.wordId && WORD_BY_ID[opts.wordId]) || randomWord();
    aiTicket += 1;
    cancelMic();
    S = freshState({ ...prev, mode: 'duel', limit });
    S.view = 'play';
    S.mode = 'duel';
    S.limit = limit;
    S.wordId = word.id;
    S.startedAt = Date.now();
    stopTts();
    try { sfx.sfxTap(); } catch (_) {}
    renderAll();
    if (S.mode === 'duel') beginAiTurnIfNeeded();
  }

  function startGame(mode, opts = {}) {
    if (mode === 'duel') startDuel(opts);
    else startChat(opts || {});
  }

  function backToChat() {
    startChat();
  }

  // ----- 대화형: 한 턴 보내기 (말·글 자유 질문 / 정답 추측) -----
  async function submitTurn(rawText) {
    if (!S || S.view !== 'chat' || S.status !== 'playing') return;
    if (S.busy) { toast(tx('busyWarn'), 1600); return; }
    const text = String(rawText == null ? (S.draft || '') : rawText).trim().replace(/\s+/g, ' ').slice(0, 160);
    if (!text) { toast(tx('emptyWarn'), 1800); return; }
    const word = WORD_BY_ID[S.wordId];
    if (!word) return;
    const lang = isKo() ? 'ko' : 'en';
    cancelMic();
    stopTts();
    const ticket = ++aiTicket;
    S.busy = true;
    S.pendingQ = text;
    S.draft = '';
    S.guessMode = false;
    S.lastSource = '';
    try { sfx.sfxTap(); } catch (_) {}
    renderAll();

    let res = null;
    const guessed = detectGuess(text, WORDS);
    if (guessed) {
      // 정답 단어를 직접 말했거나 다른 단어를 외친 경우 → 즉시 로컬 판정 (API 낭비 0)
      res = judgeLocal({ text, word, lang, words: WORDS });
      res.source = 'guess';
    } else {
      const history = buildHistoryMessages(S.qa, 8);
      res = await askTwentyQAI({ word, lang, userText: text, history, words: WORDS });
      if (dead || !S || ticket !== aiTicket) return;
      if (!res) res = judgeLocal({ text, word, lang, words: WORDS });
    }
    if (!S) return;
    S.busy = false;
    S.pendingQ = '';
    S.qCount += 1;
    S.lastSource = res.source || 'local';
    // [hotfix] 화면·TTS 로 나가기 전 최종 안전 검열:
    //  · JSON/괄호/따옴표/hasissues 찌꺼기 제거 (빈 문구면 판정별 기본 문구)
    //  · '정답(승리)'은 오직 로컬 정확 단어 매칭(isExactSecretWord)일 때만 허용 — AI 는 승리를 만들 수 없다
    const langL = lang === 'en' ? 'en' : 'ko';
    let verdict = (res.verdict === 'yes' || res.verdict === 'no' || res.verdict === 'maybe' || res.verdict === 'correct') ? res.verdict : 'maybe';
    if (verdict === 'correct' && !isExactSecretWord(text, word)) verdict = 'maybe';
    const safeReply = safeReplyText(res.reply, verdict, langL);
    const safeTip = sanitizeReply(res.tip || '', 140);
    if (verdict === 'correct') {
      // 정답일 때도 비밀 단어가 대답에 새어 나오지 않게 한다
      const cleanCorrect = containsSecret(safeReply, word) ? localReply('correct', langL) : safeReply;
      S.qa.push({ q: text, verdict, reply: cleanCorrect, tip: '', source: S.lastSource, at: Date.now() });
      S.status = 'won';
      S.winner = 'solo';
      bumpRec(true);
      aiTicket += 1;
      try { sfx.sfxFanfare(); } catch (_) {}
      tqSpeak(cleanCorrect, { rate: S.rate });
      S.view = 'result';
      renderAll();
      return;
    }
    const entry = { q: text, verdict, reply: safeReply, tip: safeTip, source: S.lastSource, at: Date.now() };
    S.qa.push(entry);

    if (S.qCount >= S.limit) {
      S.status = 'lost';
      S.winner = null;
      bumpRec(false);
      aiTicket += 1;
      try { sfx.sfxWrong(); } catch (_) {}
      tqSpeak(`${entry.reply} ${tx('loseSpeak')}`, { rate: S.rate });
      S.view = 'result';
      renderAll();
      return;
    }
    tqSpeak(entry.reply, { rate: S.rate });
    renderAll();
    scrollChatToBottom();
  }

  function scrollChatToBottom() {
    const el = root.querySelector('#tq-chat');
    if (el) { try { el.scrollTop = el.scrollHeight; } catch (_) {} }
  }

  function giveUp() {
    if (!S || S.view !== 'chat' || S.status !== 'playing') return;
    aiTicket += 1;
    cancelMic();
    stopTts();
    S.busy = false;
    S.pendingQ = '';
    S.status = 'lost';
    S.winner = null;
    bumpRec(false);
    try { sfx.sfxTap(); } catch (_) {}
    S.view = 'result';
    renderAll();
  }

  // ----- 마이크 (SpeechRecognition · 안 되면 직접 입력) -----
  function cancelMic() {
    const r = rec;
    rec = null;
    if (r) { try { r.onresult = null; r.onerror = null; r.onend = null; r.abort && r.abort(); } catch (_) {} }
    if (S) { S.listening = false; S.interim = ''; S.micFinal = ''; }
  }

  function toggleMic() {
    if (!S || S.view !== 'chat' || S.status !== 'playing' || S.busy) return;
    if (S.listening) { try { if (rec) rec.stop(); } catch (_) {} return; }
    const SR = getSR();
    if (!SR) { toast(tx('micUnsupported'), 3400); return; }
    stopTts();
    let r = null;
    try { r = new SR(); } catch (_) { toast(tx('micError'), 2400); return; }
    rec = r;
    let finalText = '';
    S.micFinal = '';
    r.lang = isKo() ? 'ko-KR' : 'en-US';
    r.continuous = false;
    r.interimResults = true;
    r.maxAlternatives = 1;
    r.onresult = (ev) => {
      if (!S) return;
      let interim = '';
      try {
        for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
          const res = ev.results[i];
          const tt = String((res[0] && res[0].transcript) || '');
          if (res.isFinal) finalText += tt; else interim += tt;
        }
      } catch (_) {}
      S.micFinal = finalText.trim();
      S.interim = (finalText + interim).trim();
      const inp = root.querySelector('#tq-input');
      if (inp && S.interim) inp.value = S.interim;
    };
    r.onerror = (ev) => {
      const code = (ev && ev.error) || '';
      if (code === 'not-allowed' || code === 'service-not-allowed') toast(tx('micDenied'), 3600);
      else if (code !== 'aborted' && code !== 'no-speech') toast(tx('micError'), 2400);
    };
    r.onend = () => {
      if (rec === r) rec = null;
      if (!S || dead) return;
      const txt = (finalText || S.micFinal || '').trim();
      S.listening = false;
      S.interim = '';
      S.micFinal = '';
      if (txt) submitTurn(txt);
      else renderAll();
    };
    S.listening = true;
    S.interim = '';
    try { r.start(); } catch (_) { rec = null; S.listening = false; toast(tx('micError'), 2400); }
    renderAll();
  }

  // ----- 1:1 대결(기존 블록 모드) -----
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
      S.aiLockUntil = Date.now() + DUEL_LOCK_MS;
      S.turn = 'me';
      try { sfx.sfxWrong(); } catch (_) {}
      toast(tx('aiWrong', { w: wName(g) }));
      renderAll();
      return;
    }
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
  function tabsHtml() {
    const soloOn = S.mode === 'solo';
    const duelOn = S.mode === 'duel';
    return `
    <div class="tq-tabs" role="tablist" aria-label="${esc(tx('tabsAria'))}">
      <button type="button" role="tab" class="tq-tab ${soloOn ? 'on' : ''}" data-tq-mode="solo" data-testid="tq-tab-solo" aria-selected="${soloOn}">${esc(tx('tabSolo'))}</button>
      <button type="button" role="tab" class="tq-tab ${duelOn ? 'on' : ''}" data-tq-mode="duel" data-testid="tq-tab-duel" aria-selected="${duelOn}">${esc(tx('tabDuel'))}</button>
    </div>`;
  }

  function greetingBubbleHtml() {
    return `
      <div class="tq-line ai tq-greet" data-testid="tq-greeting">
        <span class="tq-who">${esc(tx('hostName'))}</span>
        <span class="tq-bubble ai">${esc(greetText())}</span>
      </div>`;
  }

  function qaItemsHtml() {
    return S.qa.map((it, i) => `
      <div class="tq-qa" data-testid="tq-log-item" data-verdict="${esc(it.verdict)}" data-i="${i}">
        <div class="tq-line user">
          <span class="tq-who">${esc(tx('meName'))}</span>
          <span class="tq-bubble user" data-testid="tq-user-msg">${esc(it.q)}</span>
        </div>
        <div class="tq-line ai">
          <span class="tq-who">${esc(tx('hostName'))}</span>
          <span class="tq-answer">
            <span class="tq-verdict ${esc(it.verdict)}" data-testid="tq-verdict">${esc(verdictLabel(it.verdict))}</span>
            <span class="tq-bubble ai tq-reply" data-testid="tq-reply">${esc(it.reply)}</span>
          </span>
          ${it.tip ? `<span class="tq-tip" data-testid="tq-tip">💡 ${esc(it.tip)}</span>` : ''}
        </div>
      </div>`).join('');
  }

  function chatLogHtml() {
    const pending = S.pendingQ ? `
      <div class="tq-qa pending" data-testid="tq-log-pending">
        <div class="tq-line user">
          <span class="tq-who">${esc(tx('meName'))}</span>
          <span class="tq-bubble user">${esc(S.pendingQ)}</span>
        </div>
        <div class="tq-line ai">
          <span class="tq-who">${esc(tx('hostName'))}</span>
          <span class="tq-bubble ai thinking" data-testid="tq-thinking">${esc(tx('thinking'))}</span>
        </div>
      </div>` : '';
    return `${greetingBubbleHtml()}${qaItemsHtml()}${pending}`;
  }

  function hintPanelHtml() {
    const chips = [tx('hint1'), tx('hint2'), tx('hint3'), tx('hint4'), tx('hint5'), tx('hint6')];
    return `
      <div class="tq-hint-panel" id="tq-hint-panel" data-testid="tq-hint-panel">
        <b class="tq-hint-title">${esc(tx('hintTitle'))}</b>
        <p class="tq-hint-note">${esc(tx('hintNote'))}</p>
        <div class="tq-hint-chips">
          ${chips.map((q) => `<button type="button" class="tq-hint-chip" data-hint="${esc(q)}" data-testid="tq-hint-chip">${esc(q)}</button>`).join('')}
        </div>
      </div>`;
  }

  function chatHtml() {
    const word = WORD_BY_ID[S.wordId];
    const left = Math.max(0, S.limit - S.qCount);
    const canType = S.status === 'playing' && !S.busy;
    const canMic = S.status === 'playing' && !S.busy;
    const inputVal = S.listening ? (S.interim || S.micFinal || '') : (S.draft || '');
    return `
    ${tabsHtml()}
    ${cameFromShare ? `<div class="tq-from-share" data-testid="tq-from-share">${esc(tx('fromShare'))}</div>` : ''}
    <div class="tq-topbar">
      <span class="tq-remaining" data-testid="tq-remaining" aria-label="${esc(tx('remainingAria'))}">${esc(tx('remaining', { n: left, m: S.limit }))}</span>
      <span class="tq-spacer"></span>
      <button type="button" class="tq-mini-btn tq-rate-btn" id="tq-rate" data-testid="tq-rate" aria-label="${esc(tx('rateAria'))}">${esc(tx('rateBtn', { r: rateLabelOf(S.rate) }))}</button>
      <button type="button" class="tq-mini-btn" id="tq-new" data-testid="tq-new">${esc(tx('newWord'))}</button>
    </div>

    <section class="tq-chatcard" data-testid="tq-chatcard" aria-label="${esc(tx('chatTitle'))}">
      <div class="tq-chathead">
        <div class="tq-host">
          <span class="tq-host-ava" aria-hidden="true">❓</span>
          <span class="tq-host-txt"><b>${esc(tx('hostTitle'))}</b><small>${esc(tx('hostSub'))}</small></span>
        </div>
        <button type="button" class="tq-mini-btn" id="tq-replay" data-testid="tq-replay-greet">${esc(tx('replay'))}</button>
      </div>
      <div class="tq-chat" id="tq-chat" data-testid="tq-log" aria-live="polite">${chatLogHtml()}</div>
    </section>

    <section class="tq-composer" data-testid="tq-input-area" aria-label="${esc(tx('inputAria'))}">
      <button type="button" class="tq-mic-btn ${S.listening ? 'listening' : ''}" id="tq-mic" data-testid="tq-mic" ${canMic ? '' : 'disabled'}>${esc(S.listening ? tx('micStop') : tx('mic'))}</button>
      ${S.listening ? `<div class="tq-mic-status" data-testid="tq-mic-status" role="status">${esc(tx('micListening'))}</div>` : ''}
      <div class="tq-inputbar">
        <input class="tq-input" id="tq-input" data-testid="tq-input" type="text" autocomplete="off" autocapitalize="off" enterkeyhint="send" placeholder="${esc(S.guessMode ? tx('inputPhGuess') : tx('inputPh'))}" value="${esc(inputVal)}" ${canType ? '' : 'disabled'} aria-label="${esc(tx('inputAria'))}" />
        <button type="button" class="tq-send-btn" id="tq-send" data-testid="tq-send" ${canType ? '' : 'disabled'}>${esc(tx('send'))}</button>
      </div>
      <div class="tq-actionrow">
        <button type="button" class="tq-shout-btn ${S.guessMode ? 'on' : ''}" id="tq-shout" data-testid="tq-shout" aria-pressed="${S.guessMode}" ${canType ? '' : 'disabled'}>${esc(tx('shout'))}</button>
        <button type="button" class="tq-hint-btn" id="tq-hint-toggle" data-testid="tq-hint-toggle" aria-expanded="${S.hintOpen ? 'true' : 'false'}" aria-controls="tq-hint-panel">${esc(S.hintOpen ? tx('hintClose') : tx('hintToggle'))}</button>
      </div>
      ${S.hintOpen ? hintPanelHtml() : ''}
      <div class="tq-giveup-row">
        <button type="button" class="tq-link-btn" id="tq-giveup" data-testid="tq-giveup" ${canType ? '' : 'disabled'}>${esc(tx('giveUp'))}</button>
      </div>
    </section>`;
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
    ${tabsHtml()}
    <div class="tq-topbar">
      <button type="button" class="tq-mini-btn" id="tq-back" data-testid="tq-back">${esc(tx('backChat'))}</button>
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
    const showLog = !duel && S.qa.length > 0;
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
      ${duel ? `<p class="tq-duel-note">${esc(tx('duelNote'))}</p>` : ''}
    </div>
    ${showLog ? `
    <section class="tq-chatcard tq-history" data-testid="tq-history" aria-label="${esc(tx('historyTitle'))}">
      <div class="tq-chathead">
        <div class="tq-host"><span class="tq-host-ava" aria-hidden="true">💬</span><span class="tq-host-txt"><b>${esc(tx('historyTitle'))}</b></span></div>
      </div>
      <div class="tq-chat tq-chat-static" id="tq-history-log">${qaItemsHtml()}</div>
    </section>` : ''}`;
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

  function bindModeTabs() {
    root.querySelectorAll('.tq-tab[data-tq-mode]').forEach((b) => b.addEventListener('click', () => {
      const m = b.dataset.tqMode;
      if (!m || !S) return;
      if (m === 'solo' && S.view === 'chat') return;
      if (m === 'duel' && S.view === 'play') return;
      if (m === 'duel') startDuel();
      else startChat();
    }));
  }

  function toggleGuessMode() {
    if (!S || S.busy) return;
    S.guessMode = !S.guessMode;
    try { sfx.sfxTap(); } catch (_) {}
    renderAll();
    const inp = root.querySelector('#tq-input');
    if (inp) { try { inp.focus(); } catch (_) {} }
    if (S.guessMode) toast(tx('shoutOnToast'), 2000);
  }

  function bindChatView() {
    bindModeTabs();
    const inp = root.querySelector('#tq-input');
    if (inp) {
      inp.addEventListener('input', () => { if (S) S.draft = inp.value; });
      inp.addEventListener('keydown', (e) => {
        if (e && e.key === 'Enter') { e.preventDefault(); submitTurn(inp.value); }
      });
    }
    root.querySelector('#tq-send')?.addEventListener('click', () => { const el = root.querySelector('#tq-input'); submitTurn(el ? el.value : ''); });
    root.querySelector('#tq-mic')?.addEventListener('click', toggleMic);
    root.querySelector('#tq-shout')?.addEventListener('click', toggleGuessMode);
    root.querySelector('#tq-replay')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} speakGreeting(); });
    root.querySelector('#tq-rate')?.addEventListener('click', () => {
      if (!S) return;
      S.rate = saveRate(Number(S.rate) === 1 ? 0.8 : 1);
      try { sfx.sfxTap(); } catch (_) {}
      renderAll();
      toast(tx('rateBtn', { r: rateLabelOf(S.rate) }), 1500);
    });
    root.querySelector('#tq-new')?.addEventListener('click', () => startChat());
    root.querySelector('#tq-hint-toggle')?.addEventListener('click', () => {
      if (!S) return;
      S.hintOpen = !S.hintOpen;
      try { sfx.sfxTap(); } catch (_) {}
      renderAll();
      const p = root.querySelector('#tq-hint-panel');
      if (p && p.scrollIntoView) { try { p.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) {} }
    });
    root.querySelectorAll('.tq-hint-chip').forEach((b) => b.addEventListener('click', () => {
      if (!S) return;
      const q = b.dataset.hint || '';
      S.draft = q;
      try { sfx.sfxTap(); } catch (_) {}
      const el = root.querySelector('#tq-input');
      if (el) { el.value = q; try { el.focus(); } catch (_) {} }
      toast(tx('hintFilled'), 2000);
    }));
    root.querySelector('#tq-giveup')?.addEventListener('click', giveUp);
  }

  function bindView() {
    if (S.view === 'chat') { bindChatView(); return; }
    if (S.view === 'play') {
      bindModeTabs();
      root.querySelector('#tq-back')?.addEventListener('click', backToChat);
      root.querySelectorAll('.tq-qbtn').forEach((b) => b.addEventListener('click', () => onAsk(b.dataset.attr)));
      root.querySelector('#tq-guess-btn')?.addEventListener('click', openGuess);
      root.querySelector('#tq-guess-cancel')?.addEventListener('click', closeGuess);
      root.querySelectorAll('.tq-guess-opt').forEach((b) => b.addEventListener('click', () => onPickGuess(b.dataset.guess)));
      return;
    }
    if (S.view === 'result') {
      root.querySelectorAll('.tq-listen-btn').forEach((b) => b.addEventListener('click', () => onListen(b.dataset.listen, b.dataset.rate)));
      root.querySelector('#tq-share')?.addEventListener('click', onShare);
      root.querySelector('#tq-again')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} if (S.mode === 'duel') startDuel(); else startChat(); });
      root.querySelector('#tq-menu')?.addEventListener('click', backToChat);
    }
  }

  function renderAll() {
    const y = (typeof window !== 'undefined' && shownView === S.view) ? (window.scrollY || 0) : 0;
    shownView = S.view;
    const body = S.view === 'chat' ? chatHtml() : S.view === 'play' ? playHtml() : resultHtml();
    root.innerHTML = `${header('twentyq')}<div class="wrap tq-wrap" id="tq-root" data-testid="tq-root" data-view="${esc(S.view)}">${body}</div>${footer()}`;
    bindHeader(root, { rerender: renderAll });
    bindSource(root);
    bindView();
    if (S.view === 'result') { try { const tr = document.getElementById('toast-root'); if (tr) tr.innerHTML = ''; } catch (_) {} }
    try { window.scrollTo(0, y); } catch (_) {}
    if (S.view === 'result' && S.status === 'won') later(() => burstConfetti(), 80);
    if (S.view === 'chat') { scrollChatToBottom(); scheduleGreeting(); }
    if (S.view === 'play') ensureTicker();
    window.__tq = {
      state: () => S,
      word: () => WORD_BY_ID[S.wordId] || null,
      attrs: ATTRS,
      words: () => WORDS,
      start: (mode, opts) => startGame(mode, opts || {}),
      startChat: (opts) => startChat(opts || {}),
      submit: (text) => submitTurn(text),
      greet: () => speakGreeting(),
      hint: (open) => { if (S) { S.hintOpen = open !== false; renderAll(); } },
      giveUp: () => giveUp(),
      ask: (attr) => onAsk(attr),
      openGuess: () => openGuess(),
      menu: () => backToChat(),
      render: () => renderAll(),
      lastTts: () => window.__tqLastTts || null,
    };
  }

  renderAll();
  if (S.view === 'play' && S.status === 'playing' && S.mode === 'duel' && S.turn === 'ai') beginAiTurnIfNeeded();

  return function cleanup() {
    dead = true;
    aiTicket += 1;
    cancelMic();
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
    greetTimer = 0;
    if (ticker) { clearInterval(ticker); ticker = 0; }
    stopTts();
    // 다른 화면으로 나갔을 때만 세션 초기화 (같은 화면 재렌더는 유지)
    setTimeout(() => {
      try { if (!String(location.hash || '').startsWith('#/twentyq')) S = null; } catch (_) {}
    }, 80);
  };
}
