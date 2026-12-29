// 말문클릭 3D 한국어 타운 — 🎙️ 한영 입트임 · 말하기 훈련 (#/speak)
//
// · 무료 AI 대화(/api/tutor canonical) + 말로 바로 교정: 비난 없이 한 번만 바른 표현으로 교정 + 짧은 1문장 질문(1~2문장 이내)
//   - 프롬프트: buildSpeakPrompt(lang) · 응답 파서: parseTutorResult()
// · 성우 음성: younggo-voice-api/api/tts (neural-tts.js) → 실패 시 브라우저 speechSynthesis 폴백
//   - 초보자 기본 말하기 속도 0.8x (원탭 0.75x · 0.8x · 1.0x · localStorage mm3d_speak_rate_v1)
// · 연습 언어: 한국어/English 원탭 전환 (기본 한국어 · 비한국어 기기/언어는 English · localStorage mm3d_speak_lang_v1)
// · 말하기 성장 이력 카드(핵심): localStorage mm3d_speak_history_v1 — 누적 대화 · 내가 말한 문장 수 · 오늘 말한 수 · 연속 스트릭
//   + AI가 고쳐 준 표현 복습 노트(최근 20건) · 🔊 0.75x 다시 듣기 · classroom-bridge.js(kcf.shadow_practice.v1.speakStats) 안전 연결
// · 내 공부 이력(말문클릭) 직행 링크 · 📤 친구에게 공유하기(?from=share#/speak) · 🚗 운전·산책할 땐 단독 앱(drive-tikitaka)
// · 외부 비용 0원 · 로그인 X · 개인정보 0 (기기 저장)
import { header, bindHeader, footer, bindSource } from './common.js';
import { getLang, esc } from '../core/i18n.js';
import { toast, copyText, siteBase } from '../core/ui.js';
import * as sfx from '../core/sfx.js';
import { neuralSpeak, stopNeural, cleanForSpeech } from '../core/neural-tts.js';
import { AI_TUTOR_URL } from '../core/ai-command.js';
import * as bgm from '../core/bgm.js?v=20261229-roulettecourse1';
import { initialSuggestions, pickSuggestions } from '../core/speak-suggest.js?v=20261229-roulettecourse1';
import {
  loadSpeakHistory, saveSpeakHistory, recordSpeakTurn, currentStreak,
  loadSpeakRate, saveSpeakRate, loadSpeakLang, saveSpeakLang,
  buildSpeakPrompt, parseTutorResult, correctionSentence, normText, rateLabel,
  parseLoopVerbIds, buildLoopPrompt, buildLoopOpeningAsk,
  SPEAK_RATES, SPEAK_DEFAULT_RATE,
} from '../core/speak-core.js?v=20261229-roulettecourse1';
import { loopOpeningLocal } from '../data/loop-starters.js?v=20261229-roulettecourse1';
import { loadVerbsData } from './verbs.js?v=20261229-roulettecourse1';
import {
  writeSpeakStats, getActiveClassroomContext, DEFAULT_RETURN_URL,
} from '../core/classroom-bridge.js';

const V = '20261223-tikitaka1';
const TUTOR_TIMEOUT_MS = 12000;
const LOOP_OPENING_TIMEOUT_MS = 7000;
const MAX_HISTORY_TURNS = 14;
// 🚗 운전·산책할 땐 단독 앱 — 한영 입트임 (KO·EN Speak) PWA
export const DRIVE_APP_URL = 'https://henry88587113-tech.github.io/drive-tikitaka/?from=malmun3d';
const STARTERS = {
  ko: ['안녕하세요!', '오늘 날씨가 좋아요.', '어제 카페에 가요.'],
  en: ['Hello!', 'The weather is nice today.', 'I go to a café yesterday.'],
};

// ---------- 한국어 / English 문구 (그 밖의 사이트 언어는 English 로 표시 — 한글 누출 0) ----------
const TXT = {
  title: ['🎙️ 한영 입트임 · 말하기 훈련', '🎙️ KO·EN Speak · Speaking Practice'],
  heroH1: ['말로 말하고, 바로 고쳐요!', 'Just speak — get a gentle fix right away!'],
  heroLead: ['무료 AI와 편하게 이야기해요. AI가 비난 없이 한 번만 바르게 고쳐 주고, 짧은 질문으로 대화를 이어 줘요. 초보자는 기본 0.8x 속도로 천천히!', 'Chat freely with a free AI. It corrects you gently, just once, and keeps going with one short question. Beginners start at 0.8x speed!'],
  fromShare: ['🎉 친구가 추천한 한영 입트임이에요!', '🎉 A friend shared KO·EN Speak with you!'],
  langLabel: ['연습 언어', 'Practice language'],
  langKo: ['🇰🇷 한국어', '🇰🇷 Korean'],
  langEn: ['🇺🇸 English', '🇺🇸 English'],
  speedLabel: ['말하기 속도', 'Speaking speed'],
  speedHint: ['초보 기본 0.8x', 'Beginner default 0.8x'],
  chatTitle: ['💬 AI와 말하기', '💬 Talk with AI'],
  you: ['🎙️ 내가 한 말', '🎙️ You said'],
  ai: ['🗣️ AI 선생님', '🗣️ AI teacher'],
  listen075: ['🔊 0.75x 다시 듣기', '🔊 Listen again 0.75x'],
  mic: ['🎤 말하기', '🎤 Speak'],
  micStop: ['⏹ 듣는 중… (탭해서 멈추기)', '⏹ Listening… (tap to stop)'],
  micListen: ['👂 듣고 있어요… 편하게 말해 보세요', '👂 Listening… just speak'],
  micUnsupported: ['이 브라우저는 음성 인식을 지원하지 않아요. 아래에 직접 입력해 주세요.', 'This browser does not support speech recognition. Please type below.'],
  micDenied: ['마이크 권한이 필요해요. 주소창의 🔒에서 마이크를 허용해 주세요.', 'Microphone permission is needed. Allow the microphone from the 🔒 in the address bar.'],
  micError: ['마이크를 잠시 쓸 수 없어요. 다시 시도해 주세요.', 'The microphone is unavailable for a moment. Please try again.'],
  inputPh: ['여기에 직접 써서 보내도 돼요 (예: 어제 카페에 가요)', 'Or type here and send (e.g., I go to a café yesterday)'],
  send: ['보내기', 'Send'],
  thinking: ['💭 AI 선생님이 생각 중…', '💭 The AI teacher is thinking…'],
  fail: ['어, 잠깐 연결이 끊겼네요. 다시 한 번 말해 줄래요?', 'Oops, the connection dropped for a second. Say that again?'],
  emptyWarn: ['말하거나 써서 보내 주세요!', 'Please speak or type something first!'],
  startersTitle: ['💡 이렇게 말해 봐요', '💡 Try saying'],
  histTitle: ['📈 말하기 성장 이력', '📈 Speaking growth history'],
  statConv: ['누적 대화 횟수', 'Conversations'],
  statSent: ['내가 말한 문장 수', 'Sentences spoken'],
  statToday: ['오늘 말한 수', 'Spoken today'],
  statStreak: ['연속 말하기 일수', 'Streak (days)'],
  notesTitle: ['📝 AI가 고쳐 준 표현 복습 노트', '📝 Review notes — AI corrections'],
  notesCount: ['최근 {n}건', 'Latest {n}'],
  notesEmpty: ['아직 교정 노트가 없어요. 말해 보면 AI가 고쳐 준 표현이 여기에 차곡차곡 쌓여요!', 'No review notes yet. Speak up and the AI’s gentle fixes will pile up here!'],
  said: ['내가 한 말', 'You said'],
  natural: ['자연스러운 표현', 'Natural expression'],
  saveNote: ['🔒 로그인 없이 이 기기에만 저장돼요. (개인정보 0)', '🔒 Saved on this device only — no login. (No personal data)'],
  myHistory: ['📚 내 공부 이력 (말문클릭)', '📚 My study history (Malmun Click)'],
  share: ['📤 친구에게 공유하기', '📤 Share with friends'],
  shareTitle: ['한영 입트임 · 말하기 훈련 (말문 월드)', 'KO·EN Speak · Speaking Practice (Malmun World)'],
  shareText: ['🎙️ 말문 월드에서 무료로 한영 입트임(한국어·영어 말하기 훈련)을 해 보세요! AI가 비난 없이 한 번만 고쳐 줘요 → {url}', '🎙️ Try KO·EN Speak — free Korean & English speaking practice in Malmun World. The AI fixes you gently, just once → {url}'],
  shareCopied: ['링크가 복사됐어요! 친구에게 붙여 넣어 보세요', 'Link copied! Paste it to a friend'],
  driveLine: ['🚗 운전·산책할 땐 단독 앱 →', '🚗 For driving or a walk, use the solo app →'],
  driveLink: ['한영 입트임 (KO·EN Speak) ↗', 'KO·EN Speak ↗'],
  classLinked: ['🎓 말문클릭 교실 연동 중 — 말하기 기록이 내 공부 이력에도 함께 쌓여요', '🎓 Linked to your Malmun Click class — speaking stats also go to your study history'],
  loopLabel: ['🔥 오늘의 3분에서 배운 동사', '🔥 Verbs from today’s 3 minutes'],
  loopThinking: ['💭 AI 선생님이 오늘 배운 동사로 첫 질문을 준비하고 있어요…', '💭 Your AI teacher is getting a first question ready with today’s verbs…'],
  loopChipHint: ['눌러서 발음 듣기', 'Tap to hear it'],
};

function isKo() { return getLang() === 'ko'; }
function tx(key, vars) {
  const row = TXT[key] || [key, key];
  let s = isKo() ? row[0] : row[1];
  if (vars) s = String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

// ---------- 세션 (화면을 다시 그려도 유지 — 언어 전환 시 대화 계속) ----------
let S = null;
let ttsSeq = 0;
let rec = null;        // SpeechRecognition
let tutorCtrl = null;
let tutorTicket = 0;
let ttsRelease = null; // 🎵 BGM 덕킹 해제 함수 (현재 말하는 중 1개)

function releaseTtsDuck() {
  if (!ttsRelease) return;
  const r = ttsRelease; ttsRelease = null;
  try { r(); } catch (_) {}
}

function greeting(lang) {
  return lang === 'en'
    ? 'Hi! I’m your AI teacher. Tell me anything about your day — I’ll gently fix it once, no blame!'
    : '안녕하세요! 저는 AI 선생님이에요. 오늘 있었던 일을 편하게 말해 보세요. 비난 없이 한 번만 자연스럽게 고쳐 줄게요!';
}

function freshState(practiceLang) {
  const lang = practiceLang === 'en' ? 'en' : 'ko';
  return {
    practiceLang: lang,
    rate: loadSpeakRate(),
    messages: [{ who: 'ai', text: greeting(lang), greeting: true, lang }],
    busy: false,
    listening: false,
    interim: '',
    micFinal: '',
    error: '',
    // 🔁 오늘의 3분 완료 → 이 화면(verbs=...)으로 온 경우
    loopKey: '',
    loopIds: [],
    loopVerbs: [],
    loopWords: [],
    loopStarted: false,
    loopOpeningSource: '',
    // 💬 '이렇게 말해 봐요' 보기 3개 — 매 턴 AI 질문·주제에 맞춰 새로 바뀜
    suggest: initialSuggestions(lang),
    suggestTurn: 0,
  };
}

// ---------- 음성 (한국어 성우 ko-KR / 영어 성우 en-US → 브라우저 음성 폴백) ----------
function stopTts() {
  ttsSeq += 1;
  try { stopNeural(); } catch (_) {}
  try { if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
  releaseTtsDuck();
}
function browserSpeakLang(clean, langTag, rate, onDone) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) { try { onDone && onDone(); } catch (_) {} return; }
    const voices = window.speechSynthesis.getVoices() || [];
    const re = langTag === 'ko-KR' ? /^ko([-_]|$)/i : /^en([-_]|$)/i;
    const v = voices.find((x) => re.test(x.lang) && /female|yuna|heami|sora|jenny|aria|zira|samantha/i.test(x.name)) || voices.find((x) => re.test(x.lang)) || null;
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = langTag;
    if (v) u.voice = v;
    u.rate = Number(rate) || 1;
    u.pitch = 1.03;
    let done = false;
    const finish = () => { if (done) return; done = true; try { onDone && onDone(); } catch (_) {} };
    u.onend = finish;
    u.onerror = finish;
    window.speechSynthesis.speak(u);
    // 브라우저가 onend 를 안 주는 경우를 대비한 안전 종료 (BGM 덕킹 해제 보장)
    setTimeout(finish, Math.min(14000, 1200 + (clean.length * 260) / Math.max(0.5, Number(rate) || 1)));
  } catch (_) { try { onDone && onDone(); } catch (__) {} }
}
function speakText(text, { rate = S ? S.rate : SPEAK_DEFAULT_RATE, lang = S ? S.practiceLang : 'ko' } = {}) {
  const clean = cleanForSpeech(text);
  if (!clean) return;
  const langTag = lang === 'en' ? 'en-US' : 'ko-KR';
  const my = ++ttsSeq;
  const meta = { text: clean, lang, rate: Number(rate) || 1, engine: '', ts: Date.now() };
  try { window.__skLastTts = meta; } catch (_) {}
  try { stopNeural(); } catch (_) {}
  try { if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
  // 🎵 성우 TTS/듣기 재생 중에는 BGM 을 3.5% 로 부드럽게 낮춘다 (끝나면 복귀)
  releaseTtsDuck();
  const release = bgm.holdTts(Math.min(30000, 1500 + clean.length * 400));
  ttsRelease = release;
  const done = () => { if (ttsRelease === release) ttsRelease = null; release(); };
  (async () => {
    let result = 'failed';
    try {
      result = await neuralSpeak(clean, { lang: langTag, rate: meta.rate, onPlay: () => { if (my === ttsSeq) meta.engine = 'neural'; } });
    } catch (_) { result = 'failed'; }
    if (my !== ttsSeq || result === 'cancelled' || result === 'neural' || result === 'empty') { done(); return; }
    meta.engine = 'browser';
    browserSpeakLang(clean, langTag, meta.rate, done);
  })();
}

function getSR() {
  try {
    if (typeof window === 'undefined') return null;
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  } catch (_) { return null; }
}

export function mountSpeak(root, { rerender, query = {} } = {}) {
  let dead = false;
  let shownShell = false;

  const baseLang = isKo() ? 'ko' : 'en';
  if (!S) S = freshState(loadSpeakLang(undefined, baseLang));
  S.rate = loadSpeakRate(); // 저장된 속도(기본 0.8x) 항상 반영

  // 🔁 오늘의 3분 완료 → [🗣️ 오늘 5동사로 AI랑 1분 대화] 로 들어온 경우 (#/speak?verbs=eat,drink,...)
  //    방금 배운 한국어 동사를 AI 가 먼저 한 문장으로 쓰며 자연스러운 첫 질문을 건넵니다 (무료 /api/tutor → 실패 시 로컬 폴백).
  const loopIds = parseLoopVerbIds(query.verbs);
  const loopKey = loopIds.join(',');
  if (loopIds.length && (!S || S.loopKey !== loopKey)) {
    S = freshState('ko');
    S.practiceLang = 'ko'; // 오늘의 동사는 한국어 — 이 대화는 한국어 연습으로 시작
    S.loopKey = loopKey;
    S.loopIds = loopIds;
    S.messages = [{ who: 'ai', text: tx('loopThinking'), pending: true, lang: 'ko' }];
    S.busy = true;
  }

  const cameFromShare = (() => { try { return new URLSearchParams(location.search).get('from') === 'share'; } catch (_) { return false; } })();
  const classCtx = (() => { try { return getActiveClassroomContext(); } catch (_) { return null; } })();

  // ---------- 말하기 성장 이력 (mm3d_speak_history_v1 + classroom-bridge 안전 연결) ----------
  function syncBridge(h) {
    try {
      writeSpeakStats({
        conversations: h.conversations,
        sentences: h.sentences,
        streak: currentStreak(h),
        lastSpeakAt: h.updatedAt || new Date().toISOString(),
      });
    } catch (_) { /* 교실 브리지가 없어도 기기 저장은 그대로 */ }
  }

  function noteHtml(n, i) {
    return `
      <div class="sk-note" data-testid="sk-note" data-lang="${esc(n.lang)}">
        <div class="sk-note-row">
          <span class="sk-note-tag said">${esc(tx('said'))}</span>
          <span class="sk-note-said">${esc(n.said)}</span>
        </div>
        <div class="sk-note-row">
          <span class="sk-note-tag nat">${esc(tx('natural'))}</span>
          <span class="sk-note-nat">“${esc(n.natural)}”</span>
        </div>
        ${n.tip ? `<div class="sk-note-tip">💡 ${esc(n.tip)}</div>` : ''}
        <button type="button" class="sk-listen-btn" data-note-listen="${i}" data-testid="sk-note-listen">${esc(tx('listen075'))}</button>
      </div>`;
  }

  function refreshHistory() {
    const el = root.querySelector('#sk-hist-body');
    if (!el) return;
    const h = loadSpeakHistory();
    const streak = currentStreak(h);
    const notes = h.notes || [];
    el.innerHTML = `
      <div class="sk-stats" data-testid="sk-stats">
        <div class="sk-stat" data-testid="sk-stat-conv"><span class="sk-stat-ico" aria-hidden="true">💬</span><b data-testid="sk-stat-conv-val">${h.conversations}</b><span class="sk-stat-lbl">${esc(tx('statConv'))}</span></div>
        <div class="sk-stat" data-testid="sk-stat-sent"><span class="sk-stat-ico" aria-hidden="true">✍️</span><b data-testid="sk-stat-sent-val">${h.sentences}</b><span class="sk-stat-lbl">${esc(tx('statSent'))}</span></div>
        <div class="sk-stat" data-testid="sk-stat-today"><span class="sk-stat-ico" aria-hidden="true">☀️</span><b data-testid="sk-stat-today-val">${h.todayCount}</b><span class="sk-stat-lbl">${esc(tx('statToday'))}</span></div>
        <div class="sk-stat sk-stat-streak" data-testid="sk-stat-streak"><span class="sk-stat-ico" aria-hidden="true">🔥</span><b data-testid="sk-stat-streak-val">${streak}</b><span class="sk-stat-lbl">${esc(tx('statStreak'))}</span></div>
      </div>
      <h3 class="sk-notes-title">${esc(tx('notesTitle'))} <small data-testid="sk-notes-count">${esc(tx('notesCount', { n: notes.length }))}</small></h3>
      <div class="sk-notes" id="sk-notes" data-testid="sk-notes">
        ${notes.length ? notes.map((n, i) => noteHtml(n, i)).join('') : `<p class="sk-notes-empty" data-testid="sk-notes-empty">${esc(tx('notesEmpty'))}</p>`}
      </div>`;
    el.querySelectorAll('[data-note-listen]').forEach((b) => b.addEventListener('click', () => onListenNote(Number(b.dataset.noteListen))));
  }

  function onListenNote(i) {
    const notes = loadSpeakHistory().notes || [];
    const n = notes[i];
    if (!n) return;
    try { sfx.sfxTap(); } catch (_) {}
    speakText(n.natural, { rate: 0.75, lang: n.lang });
  }

  // ---------- 대화 그리기 ----------
  function chatHtml() {
    return S.messages.map((m, i) => {
      if (m.who === 'user') {
        return `<div class="sk-msg user" data-testid="sk-msg-user"><span class="sk-who">${esc(tx('you'))}</span><div class="sk-bubble">${esc(m.text)}</div></div>`;
      }
      const fix = m.natural ? `
        <div class="sk-fix" data-testid="sk-fix">
          <div class="sk-fix-main"><span aria-hidden="true">✏️</span> <b class="sk-fix-nat">${esc(correctionSentence(m.natural, m.lang || S.practiceLang))}</b></div>
          ${m.tip ? `<div class="sk-fix-tip">💡 ${esc(m.tip)}</div>` : ''}
          <button type="button" class="sk-listen-btn" data-fix-listen="${i}" data-testid="sk-fix-listen">${esc(tx('listen075'))}</button>
        </div>` : '';
      return `<div class="sk-msg ai${m.error ? ' error' : ''}" data-testid="sk-msg-ai"><span class="sk-who">${esc(tx('ai'))}</span><div class="sk-bubble">${esc(m.text)}</div>${fix}</div>`;
    }).join('');
  }

  function refreshChat() {
    const el = root.querySelector('#sk-chat');
    if (!el) return;
    el.innerHTML = chatHtml();
    try { el.scrollTop = el.scrollHeight; } catch (_) {}
    el.querySelectorAll('[data-fix-listen]').forEach((b) => b.addEventListener('click', () => {
      const m = S.messages[Number(b.dataset.fixListen)];
      if (m && m.natural) { try { sfx.sfxTap(); } catch (_) {} speakText(m.natural, { rate: 0.75, lang: m.lang || S.practiceLang }); }
    }));
  }

  function refreshStatus() {
    const micBtn = root.querySelector('#sk-mic');
    const sendBtn = root.querySelector('#sk-send');
    const st = root.querySelector('#sk-status');
    const inp = root.querySelector('#sk-input');
    if (micBtn) {
      micBtn.classList.toggle('listening', S.listening);
      micBtn.disabled = S.busy;
      micBtn.textContent = S.listening ? tx('micStop') : tx('mic');
      micBtn.setAttribute('aria-pressed', String(S.listening));
    }
    if (sendBtn) sendBtn.disabled = S.busy;
    if (inp) inp.disabled = S.busy;
    if (st) {
      let line = '';
      if (S.busy) line = tx('thinking');
      else if (S.listening) line = S.interim ? `👂 ${S.interim}` : tx('micListen');
      else if (S.error) line = S.error;
      st.textContent = line;
      st.hidden = !line;
    }
  }

  function startersHtml() {
    return `<span class="sk-starter-chips" id="sk-starter-chips" data-testid="sk-starter-chips">${chipButtonsHtml()}</span>`;
  }
  // 💬 '이렇게 말해 봐요' 보기 3개 — 매 턴 AI 질문·주제에 맞춰 새로 바뀜 (고정 3개 X)
  function chipButtonsHtml() {
    const list = (S && Array.isArray(S.suggest) && S.suggest.length) ? S.suggest : initialSuggestions(S ? S.practiceLang : 'ko');
    return list.map((s) => `<button type="button" class="sk-starter" data-text="${esc(s)}" data-testid="sk-starter">${esc(s)}</button>`).join('');
  }
  function refreshChips() {
    const box = root.querySelector('#sk-starter-chips');
    if (!box) return;
    box.innerHTML = chipButtonsHtml();
    const wrap = root.querySelector('#sk-starters');
    if (wrap) wrap.dataset.turn = String((S && S.suggestTurn) || 0);
  }
  // AI가 보낸 chips 1순위 → AI 직전 문장 주제 키워드 폴백 → 방금 내가 말한 문장·직전 3개는 제외
  function applySuggest(aiText, aiChips, said) {
    if (!S) return;
    const prev = Array.isArray(S.suggest) ? S.suggest : [];
    S.suggestTurn = (S.suggestTurn || 0) + 1;
    S.suggest = pickSuggestions({ aiText, aiChips, lang: S.practiceLang, said: said || '', prev, turn: S.suggestTurn });
    refreshChips();
  }

  // ---------- 🔁 오늘 배운 동사 배너 (칩을 누르면 발음 듣기) ----------
  function loopChipsInnerHtml() {
    const vs = (S && S.loopVerbs) || [];
    if (!vs.length) return '';
    return vs.map((v) => `<button type="button" class="sk-loop-chip" data-loop-say="${esc(v.ko || '')}" data-testid="sk-loop-chip" title="${esc(tx('loopChipHint'))}">${esc(v.emoji || '🎬')} ${esc(v.ko || '')}</button>`).join('');
  }
  function loopBannerHtml() {
    if (!loopIds.length) return '';
    const vs = (S && S.loopVerbs) || [];
    return `<section class="sk-loop-banner" id="sk-loop-banner" data-testid="sk-loop-banner">
      <div class="sk-loop-head"><b>${esc(tx('loopLabel'))}</b><span class="sk-loop-n" data-testid="sk-loop-n">${vs.length || loopIds.length}</span></div>
      <div class="sk-loop-chips" id="sk-loop-chips" data-testid="sk-loop-chips">${loopChipsInnerHtml()}</div>
    </section>`;
  }
  function bindLoopChips() {
    root.querySelectorAll('.sk-loop-chip').forEach((b) => b.addEventListener('click', () => {
      const word = b.dataset.loopSay || '';
      if (!word) return;
      try { sfx.sfxTap(); } catch (_) {}
      speakText(word, { rate: 0.8, lang: 'ko' });
    }));
  }
  function refreshLoopChips() {
    const el = root.querySelector('#sk-loop-chips');
    if (el) { el.innerHTML = loopChipsInnerHtml(); bindLoopChips(); }
    const n = root.querySelector('#sk-loop-n');
    if (n && S && S.loopVerbs) n.textContent = String(S.loopVerbs.length || loopIds.length);
  }

  // ---------- AI 첫 질문 가져오기 (무료 /api/tutor · 실패/시간초과 → 로컬 폴백) ----------
  async function fetchLoopOpening(words) {
    if (!words.length) return '';
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    tutorCtrl = ctrl;
    const timer = setTimeout(() => { if (ctrl) { try { ctrl.abort(); } catch (_) {} } }, LOOP_OPENING_TIMEOUT_MS);
    try {
      const res = await fetch(AI_TUTOR_URL, {
        method: 'POST', mode: 'cors',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          site: 'malmun', tier: 'free', lang: 'ko', maxTokens: 200, temperature: 0.7,
          systemPrompt: buildSpeakPrompt('ko') + '\n' + buildLoopPrompt(words, 'ko', { opening: true }),
          messages: [{ role: 'user', content: buildLoopOpeningAsk(words, 'ko') }],
        }),
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (!res || !res.ok) return { reply: '', suggestions: [] };
      const body = await res.json().catch(() => null);
      const r = parseTutorResult(body, '');
      return r && r.reply ? { reply: r.reply, suggestions: r.suggestions || [] } : { reply: '', suggestions: [] };
    } catch (_) {
      return { reply: '', suggestions: [] };
    } finally {
      clearTimeout(timer);
      if (tutorCtrl === ctrl) tutorCtrl = null;
    }
  }

  async function startLoopOpening() {
    if (!loopIds.length || !S || S.loopKey !== loopKey || S.loopStarted) return;
    S.loopStarted = true;
    const ticket = ++tutorTicket;
    let verbs = [];
    try {
      const data = await loadVerbsData();
      const byId = {};
      (data.packs || []).forEach((p) => (p.verbs || []).forEach((v) => { byId[v.id] = v; }));
      verbs = loopIds.map((id) => byId[id]).filter(Boolean);
    } catch (_) { verbs = []; }
    if (dead || !S || ticket !== tutorTicket) return;
    S.loopVerbs = verbs;
    S.loopWords = verbs.map((v) => v.ko).filter(Boolean);
    refreshLoopChips();
    let opening = '';
    let openingSug = [];
    if (S.loopWords.length) { const op = await fetchLoopOpening(S.loopWords); opening = op.reply || ''; openingSug = op.suggestions || []; }
    if (dead || !S || ticket !== tutorTicket) return;
    S.loopOpeningSource = opening ? 'ai' : 'local';
    if (!opening) opening = loopOpeningLocal(verbs, { lang: S.practiceLang }) || greeting(S.practiceLang);
    const pend = (S.messages || []).find((m) => m && m.pending);
    if (pend) { pend.text = opening; pend.pending = false; pend.greeting = false; pend.loopOpening = true; }
    else S.messages.push({ who: 'ai', text: opening, lang: S.practiceLang, loopOpening: true });
    S.busy = false;
    applySuggest(opening, openingSug, '');
    refreshChat();
    refreshStatus();
    speakText(opening, { rate: S.rate, lang: S.practiceLang });
  }

  // ---------- 화면 뼈대 ----------
  function shellHtml() {
    const rates = SPEAK_RATES.map((r) => `<button type="button" class="sk-pill sk-rate-btn${S.rate === r ? ' on' : ''}" data-rate="${r}" data-testid="sk-rate-${String(r).replace('.', '')}" aria-pressed="${S.rate === r}">${esc(rateLabel(r))}</button>`).join('');
    return `${header('speak')}
  <div class="wrap sk-wrap" id="sk-root" data-testid="sk-root" data-plang="${esc(S.practiceLang)}">
    <section class="sk-hero" data-testid="sk-hero">
      <span class="sk-hero-badge">${esc(tx('title'))} · NEW</span>
      <h1>${esc(tx('heroH1'))}</h1>
      <p>${esc(tx('heroLead'))}</p>
      ${cameFromShare ? `<div class="sk-from-share" data-testid="sk-from-share">${esc(tx('fromShare'))}</div>` : ''}
    </section>

    <div class="sk-quicklinks">
      <a class="sk-mini-link" href="${esc(DEFAULT_RETURN_URL)}" target="_blank" rel="noopener" data-testid="sk-my-history">${esc(tx('myHistory'))}</a>
      <button type="button" class="sk-mini-link" id="sk-share-top" data-testid="sk-share-top">${esc(tx('share'))}</button>
    </div>

    <section class="sk-controls" data-testid="sk-controls">
      <div class="sk-ctl-group" role="group" aria-label="${esc(tx('langLabel'))}">
        <span class="sk-ctl-label">${esc(tx('langLabel'))}</span>
        <button type="button" class="sk-pill sk-lang-btn${S.practiceLang === 'ko' ? ' on' : ''}" data-plang="ko" data-testid="sk-lang-ko" aria-pressed="${S.practiceLang === 'ko'}">${esc(tx('langKo'))}</button>
        <button type="button" class="sk-pill sk-lang-btn${S.practiceLang === 'en' ? ' on' : ''}" data-plang="en" data-testid="sk-lang-en" aria-pressed="${S.practiceLang === 'en'}">${esc(tx('langEn'))}</button>
      </div>
      <div class="sk-ctl-group" role="group" aria-label="${esc(tx('speedLabel'))}">
        <span class="sk-ctl-label">${esc(tx('speedLabel'))} <small>${esc(tx('speedHint'))}</small></span>
        ${rates}
      </div>
    </section>

    ${loopBannerHtml()}

    <section class="sk-chat-card" data-testid="sk-chat-card">
      <div class="sk-card-head"><h2>${esc(tx('chatTitle'))}</h2></div>
      <div class="sk-chat" id="sk-chat" data-testid="sk-chat" aria-live="polite"></div>
      <div class="sk-inputbar" data-testid="sk-inputbar">
        <button type="button" class="sk-mic-btn" id="sk-mic" data-testid="sk-mic" aria-pressed="false">${esc(tx('mic'))}</button>
        <input class="sk-input" id="sk-input" data-testid="sk-input" type="text" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="${esc(tx('inputPh'))}" aria-label="${esc(tx('inputPh'))}">
        <button type="button" class="sk-send-btn" id="sk-send" data-testid="sk-send">${esc(tx('send'))}</button>
      </div>
      <div class="sk-status" id="sk-status" data-testid="sk-status" role="status" hidden></div>
      <div class="sk-starters" id="sk-starters" data-testid="sk-starters">
        <span class="sk-starters-label">${esc(tx('startersTitle'))}</span>
        ${startersHtml()}
      </div>
    </section>

    <section class="sk-hist-card" id="sk-hist" data-testid="sk-hist-card">
      <div class="sk-card-head"><h2>${esc(tx('histTitle'))}</h2></div>
      <div id="sk-hist-body" data-testid="sk-hist-body"></div>
      <div class="sk-hist-foot">
        <a class="sk-mini-link" href="${esc(DEFAULT_RETURN_URL)}" target="_blank" rel="noopener" data-testid="sk-my-history-bottom">${esc(tx('myHistory'))}</a>
        <button type="button" class="sk-mini-link" id="sk-share-bottom" data-testid="sk-share-bottom">${esc(tx('share'))}</button>
      </div>
      ${classCtx ? `<p class="sk-class-line" data-testid="sk-class-line">${esc(tx('classLinked'))}</p>` : ''}
      <p class="sk-drive-line">${esc(tx('driveLine'))} <a href="${esc(DRIVE_APP_URL)}" target="_blank" rel="noopener" data-testid="sk-drive-link">${esc(tx('driveLink'))}</a></p>
      <p class="sk-save-note" data-testid="sk-save-note">${esc(tx('saveNote'))}</p>
    </section>
  </div>
  ${footer()}`;
  }

  function bindView() {
    root.querySelectorAll('.sk-lang-btn').forEach((b) => b.addEventListener('click', () => setPracticeLang(b.dataset.plang)));
    root.querySelectorAll('.sk-rate-btn').forEach((b) => b.addEventListener('click', () => setRate(Number(b.dataset.rate))));
    root.querySelector('#sk-mic')?.addEventListener('click', toggleMic);
    root.querySelector('#sk-send')?.addEventListener('click', () => { const inp = root.querySelector('#sk-input'); submitTurn(inp ? inp.value : ''); });
    root.querySelector('#sk-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitTurn(e.target.value); } });
    root.querySelector('#sk-starters')?.addEventListener('click', (e) => {
      const b = e.target.closest('.sk-starter');
      if (!b) return;
      try { sfx.sfxTap(); } catch (_) {}
      submitTurn(b.dataset.text || '');
    });
    root.querySelector('#sk-share-top')?.addEventListener('click', onShare);
    root.querySelector('#sk-share-bottom')?.addEventListener('click', onShare);
    bindLoopChips();
  }

  function redraw() {
    const y = (typeof window !== 'undefined' && shownShell) ? (window.scrollY || 0) : 0;
    shownShell = true;
    root.innerHTML = shellHtml();
    bindHeader(root, { rerender: redraw });
    bindSource(root);
    bindView();
    refreshChat();
    refreshHistory();
    refreshStatus();
    try { window.scrollTo(0, y); } catch (_) {}
    installDebugHook();
  }

  function installDebugHook() {
    window.__sk = {
      state: () => S,
      history: () => loadSpeakHistory(),
      submit: (text) => submitTurn(text),
      setRate: (r) => setRate(r),
      setLang: (l) => setPracticeLang(l),
      suggest: () => (S ? S.suggest.slice() : []),
      suggestTurn: () => (S ? (S.suggestTurn || 0) : 0),
      loop: () => (S ? { ids: S.loopIds || [], words: S.loopWords || [], verbs: (S.loopVerbs || []).map((v) => v.id), source: S.loopOpeningSource || '' } : null),
      shareUrl: () => `${siteBase()}?from=share#/speak`,
    };
  }

  // ---------- 설정: 연습 언어 · 속도 ----------
  function setPracticeLang(lang) {
    const next = lang === 'en' ? 'en' : 'ko';
    if (S.practiceLang === next) return;
    stopTts();
    cancelMic();
    tutorTicket += 1;
    if (tutorCtrl) { try { tutorCtrl.abort(); } catch (_) {} tutorCtrl = null; }
    S.practiceLang = saveSpeakLang(next);
    S.messages = [{ who: 'ai', text: greeting(next), greeting: true, lang: next }];
    S.suggest = initialSuggestions(next);
    S.suggestTurn = 0;
    S.busy = false;
    S.error = '';
    try { sfx.sfxTap(); } catch (_) {}
    redraw();
  }

  function setRate(r) {
    const v = saveSpeakRate(r);
    if (S.rate === v) return;
    S.rate = v;
    try { sfx.sfxTap(); } catch (_) {}
    root.querySelectorAll('.sk-rate-btn').forEach((b) => {
      const on = Number(b.dataset.rate) === v;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  // ---------- 무료 AI 대화 (/api/tutor canonical) ----------
  async function fetchTutor(ctxMessages, said) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    tutorCtrl = ctrl;
    const timer = setTimeout(() => { if (ctrl) { try { ctrl.abort(); } catch (_) {} } }, TUTOR_TIMEOUT_MS);
    try {
      const res = await fetch(AI_TUTOR_URL, {
        method: 'POST', mode: 'cors',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          site: S.practiceLang === 'ko' ? 'malmun' : 'younggo',
          tier: 'free',
          lang: S.practiceLang,
          maxTokens: 360,
          temperature: 0.7,
          systemPrompt: buildSpeakPrompt(S.practiceLang) + ((S.loopWords && S.loopWords.length && S.practiceLang === 'ko') ? '\n' + buildLoopPrompt(S.loopWords, 'ko') : ''),
          messages: ctxMessages,
        }),
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (!res.ok) return { ok: false, reason: `http_${res.status}` };
      const body = await res.json().catch(() => null);
      const result = parseTutorResult(body, said);
      if (!result) return { ok: false, reason: (body && body.error && body.error.code) || 'degraded' };
      return { ok: true, result, provider: body.provider || '', model: body.model || '' };
    } catch (e) {
      return { ok: false, reason: e && e.name === 'AbortError' ? 'timeout' : 'network' };
    } finally {
      clearTimeout(timer);
      if (tutorCtrl === ctrl) tutorCtrl = null;
    }
  }

  async function submitTurn(rawText) {
    if (!S || S.busy) return;
    const said = String(rawText || '').trim().slice(0, 200);
    if (!said) { toast(tx('emptyWarn'), 1800); return; }
    const inp = root.querySelector('#sk-input');
    if (inp) inp.value = '';
    cancelMic();
    stopTts();
    const ticket = ++tutorTicket;
    const lang = S.practiceLang;
    const userMsg = { who: 'user', text: said, lang };
    S.messages.push(userMsg);
    if (S.messages.length > MAX_HISTORY_TURNS * 2) S.messages = S.messages.slice(-MAX_HISTORY_TURNS * 2);
    S.busy = true;
    S.error = '';
    refreshChat();
    refreshStatus();
    try { sfx.sfxTap(); } catch (_) {}

    const ctx = S.messages
      .filter((m) => !m.error && !m.failed && !m.greeting)
      .slice(-12)
      .map((m) => ({ role: m.who === 'user' ? 'user' : 'assistant', content: m.text }));
    const out = await fetchTutor(ctx, said);
    if (dead || !S || ticket !== tutorTicket) return;
    S.busy = false;
    if (!out.ok) {
      userMsg.failed = true;
      S.messages.push({ who: 'ai', text: tx('fail'), error: true, lang });
      S.error = tx('fail');
      applySuggest(tx('fail'), null, said);
      refreshChat();
      refreshStatus();
      return;
    }
    const r = out.result;
    S.messages.push({ who: 'ai', text: r.reply, natural: r.natural, tip: r.tip, issues: r.issues, lang });
    // 💬 방금 AI 질문·주제에 맞춰 '이렇게 말해 봐요' 보기 3개를 새로 고른다 (AI chips → 키워드 폴백)
    applySuggest(`${r.reply || ''} ${r.nextQuestion || ''}`.trim(), r.suggestions, said);
    // 📈 말하기 성장 이력 적립 (mm3d_speak_history_v1) + 교실 브리지(kcf.shadow_practice.v1.speakStats)
    const rec = recordSpeakTurn(loadSpeakHistory(), { said, natural: r.natural, tip: r.tip, lang, at: new Date() });
    saveSpeakHistory(rec.history);
    syncBridge(rec.history);
    if (rec.addedNote) { try { sfx.sfxStamp(); } catch (_) {} }
    S.error = '';
    refreshChat();
    refreshHistory();
    refreshStatus();
    // 🔊 AI 답 + (reply 에 교정 표현이 없으면) 교정 문장을 선택한 속도(기본 0.8x)로 읽어 줌
    let say = r.reply;
    const alreadyFixed = lang === 'en' ? /better way/i.test(r.reply) : r.reply.includes('자연스럽게는');
    if (r.natural && !alreadyFixed && !normText(r.reply).includes(normText(r.natural))) {
      say = `${r.reply} ${correctionSentence(r.natural, lang)}`.trim();
    }
    speakText(say, { rate: S.rate, lang });
  }

  // ---------- 마이크 (SpeechRecognition · 안 되면 직접 입력) ----------
  function cancelMic() {
    const r = rec;
    rec = null;
    if (r) { try { r.onresult = null; r.onerror = null; r.onend = null; r.abort && r.abort(); } catch (_) {} }
    if (S) { S.listening = false; S.interim = ''; S.micFinal = ''; }
    bgm.setMicActive(false); // 🎵 마이크 끝 → BGM 복귀
  }

  function toggleMic() {
    if (!S || S.busy) return;
    if (S.listening) {
      try { if (rec) rec.stop(); } catch (_) {}
      return;
    }
    const SR = getSR();
    if (!SR) { toast(tx('micUnsupported'), 3400); return; }
    stopTts();
    let r = null;
    try { r = new SR(); } catch (_) { toast(tx('micError'), 2400); return; }
    rec = r;
    let finalText = '';
    S.micFinal = '';
    r.lang = S.practiceLang === 'en' ? 'en-US' : 'ko-KR';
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
      const inp = root.querySelector('#sk-input');
      if (inp && S.interim) inp.value = S.interim;
      refreshStatus();
    };
    r.onerror = (ev) => {
      const code = (ev && ev.error) || '';
      if (code === 'not-allowed' || code === 'service-not-allowed') toast(tx('micDenied'), 3600);
      else if (code !== 'aborted' && code !== 'no-speech') toast(tx('micError'), 2400);
      bgm.setMicActive(false);
    };
    r.onend = () => {
      if (rec === r) rec = null;
      if (!S) return;
      const txt = (finalText || S.micFinal || '').trim();
      S.listening = false;
      S.interim = '';
      S.micFinal = '';
      bgm.setMicActive(false); // 🎵 마이크 끝 → BGM 복귀
      refreshStatus();
      if (txt && !dead) submitTurn(txt);
    };
    S.listening = true;
    S.interim = '';
    bgm.setMicActive(true); // 🎵 마이크 음성 인식 중 → BGM 0% (에코·오인식 방지)
    try { r.start(); } catch (_) { rec = null; S.listening = false; bgm.setMicActive(false); toast(tx('micError'), 2400); }
    refreshStatus();
  }

  // ---------- 공유 (?from=share#/speak) ----------
  async function onShare() {
    const url = `${siteBase()}?from=share#/speak`;
    const title = tx('shareTitle');
    const text = tx('shareText', { url });
    try { sfx.sfxTap(); } catch (_) {}
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try { await navigator.share({ title, text, url }); return; } catch (err) { if (err && err.name === 'AbortError') return; }
    }
    const copied = await copyText(text);
    toast(copied ? tx('shareCopied') : url, copied ? 2600 : 4000);
  }

  redraw();
  if (loopIds.length) startLoopOpening();

  return function cleanup() {
    dead = true;
    tutorTicket += 1;
    if (tutorCtrl) { try { tutorCtrl.abort(); } catch (_) {} tutorCtrl = null; }
    cancelMic();
    stopTts();
    releaseTtsDuck();
    // 다른 화면으로 나갔을 때만 세션 초기화 (같은 화면 언어 전환 재렌더는 유지)
    setTimeout(() => {
      try { if (!String(location.hash || '').startsWith('#/speak')) S = null; } catch (_) {}
    }, 80);
  };
}
