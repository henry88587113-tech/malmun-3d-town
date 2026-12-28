// 말문 월드 — 🎙️ 한영 입트임(말하기 훈련) 핵심 모듈 (성장 이력 · 프롬프트 · 응답 파서)
// · 성장 이력은 브라우저 localStorage(mm3d_speak_history_v1)에 기기 저장 — 로그인 X · 개인정보 0
// · 말하기 속도(mm3d_speak_rate_v1 · 초보 기본 0.8x) · 연습 언어(mm3d_speak_lang_v1)
// · DOM 의존 0 → Node 자동 감사(tests/speak-audit.mjs)에서 그대로 import 해 검증합니다.

export const SPEAK_HISTORY_KEY = 'mm3d_speak_history_v1';
export const SPEAK_RATE_KEY = 'mm3d_speak_rate_v1';
export const SPEAK_LANG_KEY = 'mm3d_speak_lang_v1';
export const SPEAK_RATES = [0.75, 0.8, 1];
export const SPEAK_DEFAULT_RATE = 0.8;
export const SPEAK_MAX_NOTES = 20;

const pad2 = (n) => String(n).padStart(2, '0');

/** 로컬 날짜 YYYY-MM-DD (스트릭·오늘 말한 수 기준) */
export function dayKey(d = new Date()) {
  const x = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(x.getTime())) return '';
  return `${x.getFullYear()}-${pad2(x.getMonth() + 1)}-${pad2(x.getDate())}`;
}

export function prevDayKey(d = new Date()) {
  const x = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(x.getTime())) return '';
  return dayKey(new Date(x.getFullYear(), x.getMonth(), x.getDate() - 1));
}

/** 비교용 정규화 (대소문자·공백·문장부호 무시) */
export function normText(s) {
  return String(s || '').toLowerCase().replace(/[\s.,!?~'’"“”·…。！？、]/g, '');
}

/** 한 번에 말한 문장 수 — 문장 끝 부호(. ! ? 。 ！ ？ · 줄바꿈)로 나눠 세고, 없으면 1 */
export function sentenceCount(text) {
  const s = String(text || '').trim();
  if (!s) return 0;
  const parts = s.split(/[.!?。！？\n]+/).map((x) => x.trim()).filter(Boolean);
  return Math.max(1, parts.length);
}

export function emptyHistory() {
  return {
    version: 1,
    conversations: 0,   // 누적 대화 횟수 (AI 응답을 받은 말하기 1턴 = +1)
    sentences: 0,       // 내가 말한 문장 수 (한 번에 여러 문장이면 문장 수만큼)
    todayDate: '',      // 오늘 말한 수 기준 날짜
    todayCount: 0,      // 오늘 말한 수
    streak: 0,          // 연속 말하기 일수
    lastDay: '',        // 마지막으로 말한 날
    notes: [],          // AI가 고쳐 준 표현 복습 노트 (최신 20건)
    updatedAt: null,
  };
}

const num = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; };

export function normalizeHistory(raw) {
  const base = emptyHistory();
  if (!raw || typeof raw !== 'object') return base;
  base.conversations = num(raw.conversations);
  base.sentences = num(raw.sentences);
  base.todayDate = typeof raw.todayDate === 'string' ? raw.todayDate : '';
  base.todayCount = num(raw.todayCount);
  base.streak = num(raw.streak);
  base.lastDay = typeof raw.lastDay === 'string' ? raw.lastDay : '';
  base.updatedAt = raw.updatedAt ? String(raw.updatedAt) : null;
  base.notes = (Array.isArray(raw.notes) ? raw.notes : [])
    .filter((n) => n && typeof n === 'object' && typeof n.said === 'string' && typeof n.natural === 'string' && n.said.trim() && n.natural.trim())
    .slice(0, SPEAK_MAX_NOTES)
    .map((n, i) => ({
      id: String(n.id || `sk_${i}`),
      at: n.at ? String(n.at) : null,
      lang: n.lang === 'en' ? 'en' : 'ko',
      said: String(n.said).trim().slice(0, 200),
      natural: String(n.natural).trim().slice(0, 200),
      tip: n.tip ? String(n.tip).trim().slice(0, 160) : '',
    }));
  return base;
}

function getStore(storage) {
  try {
    if (storage) return storage;
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch (_) { return null; }
}

export function loadSpeakHistory(storage, now = new Date()) {
  const st = getStore(storage);
  let raw = null;
  try { raw = st ? JSON.parse(st.getItem(SPEAK_HISTORY_KEY) || 'null') : null; } catch (_) { raw = null; }
  const h = normalizeHistory(raw);
  const today = dayKey(now);
  if (h.todayDate !== today) { h.todayDate = today; h.todayCount = 0; } // 날이 바뀌면 오늘 말한 수 0부터
  return h;
}

export function saveSpeakHistory(history, storage) {
  const st = getStore(storage);
  const h = normalizeHistory(history);
  try { if (st) st.setItem(SPEAK_HISTORY_KEY, JSON.stringify(h)); } catch (_) {}
  return h;
}

/** 지금 보여 줄 연속 말하기 일수 — 마지막으로 말한 날이 오늘/어제면 streak 유지, 아니면 0 */
export function currentStreak(history, now = new Date()) {
  const h = normalizeHistory(history);
  const today = dayKey(now);
  if (h.lastDay === today || h.lastDay === prevDayKey(now)) return h.streak;
  return 0;
}

/**
 * 말하기 1턴을 이력에 적립한다 (순수 함수 — 저장은 saveSpeakHistory 로).
 * · conversations +1 · sentences += 문장 수 · todayCount += 문장 수 · streak 갱신
 * · natural 이 said 와 다르면 복습 노트 추가(최신 20건, 같은 교정은 맨 위로)
 */
export function recordSpeakTurn(history, entry = {}) {
  const h = normalizeHistory(history);
  const at = entry.at instanceof Date ? entry.at : new Date(entry.at || Date.now());
  const today = dayKey(at);
  const said = String(entry.said || '').trim().slice(0, 200);
  const natural = String(entry.natural || '').trim().slice(0, 200);
  const tip = String(entry.tip || '').trim().slice(0, 160);
  const lang = entry.lang === 'en' ? 'en' : 'ko';
  const n = sentenceCount(said);

  if (h.todayDate !== today) { h.todayDate = today; h.todayCount = 0; }
  h.conversations += 1;
  h.sentences += n;
  h.todayCount += n;
  if (h.lastDay === today) h.streak = Math.max(1, h.streak);
  else if (h.lastDay === prevDayKey(at)) h.streak = Math.max(1, h.streak) + 1;
  else h.streak = 1;
  h.lastDay = today;
  h.updatedAt = at.toISOString();

  let addedNote = null;
  if (natural && normText(natural) !== normText(said)) {
    addedNote = {
      id: `sk_${at.getTime().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      at: h.updatedAt,
      lang,
      said,
      natural,
      tip,
    };
    const key = `${normText(said)}|${normText(natural)}`;
    h.notes = [addedNote, ...h.notes.filter((x) => `${normText(x.said)}|${normText(x.natural)}` !== key)].slice(0, SPEAK_MAX_NOTES);
  }
  return { history: h, addedNote, sentencesAdded: n };
}

/* ───────────────────────── 설정 (속도 · 연습 언어) ───────────────────────── */

export function loadSpeakRate(storage) {
  const st = getStore(storage);
  try {
    const v = st ? parseFloat(st.getItem(SPEAK_RATE_KEY) || '') : NaN;
    if (SPEAK_RATES.includes(v)) return v;
  } catch (_) {}
  return SPEAK_DEFAULT_RATE;
}

export function saveSpeakRate(rate, storage) {
  const st = getStore(storage);
  const v = SPEAK_RATES.includes(Number(rate)) ? Number(rate) : SPEAK_DEFAULT_RATE;
  try { if (st) st.setItem(SPEAK_RATE_KEY, String(v)); } catch (_) {}
  return v;
}

export function rateLabel(v) {
  return (Number(v) === 1 ? '1.0' : String(Number(v))) + 'x';
}

/** 연습 언어 — 저장값이 있으면 그것, 없으면 fallback(한국어 기기 ko · 외국어 기기 en) */
export function loadSpeakLang(storage, fallback = 'ko') {
  const st = getStore(storage);
  try {
    const v = st ? st.getItem(SPEAK_LANG_KEY) : null;
    if (v === 'ko' || v === 'en') return v;
  } catch (_) {}
  return fallback === 'en' ? 'en' : 'ko';
}

export function saveSpeakLang(lang, storage) {
  const v = lang === 'en' ? 'en' : 'ko';
  const st = getStore(storage);
  try { if (st) st.setItem(SPEAK_LANG_KEY, v); } catch (_) {}
  return v;
}

export function otherLang(lang) {
  return lang === 'en' ? 'ko' : 'en';
}

/* ───────────────────────── AI 지시문 (/api/tutor systemPrompt) ───────────────────────── */

/**
 * 무료 /api/tutor(canonical) 에 보내는 지시문.
 *  · 비난 없이 한 번만 바른 표현으로 교정 + 짧은 1문장 질문 (1~2문장 이내)
 *  · canonical JSON 계약(correction{original,corrected,issues,hasIssues}, reply, tip, nextQuestion)은 서버가 덧붙인다.
 */
/** 2026-12-25 자연스러운 한국인 대화법 — 지시문에 붙이는 구어체 규칙 (번역투 금지 · 추임새 · 메아리 교정) */
export function naturalSpeakStyle(lang) {
  if (lang === 'en') {
    return [
      "8) NATURAL SPOKEN STYLE: sound like a real native speaker on a voice call — short, warm, contractions (it's, that's, you're), and small varied reactions (\"Oh, nice!\", \"Aw, really?\", \"Haha, that's fun!\"). Never repeat the same reaction opener.",
      '9) Never say textbook/chatbot lines: "How can I help you?", "That is a good question!", "What would you like to do?". If the learner says something awkward, lightly recast it the natural way and keep chatting.',
    ].join('\n');
  }
  return [
    '8) 진짜 한국 사람이 전화로 수다 떨듯 말하라. "당신은", "무엇이 필요하십니까", "어떻게 도와드릴까요", "좋은 질문입니다", "그렇군요" 같은 번역투·교과서체는 쓰지 마라.',
    '9) "아, 진짜요?", "오~ 좋네요", "와, 그거 좋죠", "에이, 아쉽네요", "맞아요 맞아요", "그쵸" 같은 짧은 추임새를 첫마디에 하나만, 매번 다른 것으로 넣어라. 학습자가 이미 쓴 낱말(메뉴·장소·이유·기분)을 다음 말에 그대로 다시 써서 이어 가라.',
    '10) 어색하게 말해도 혼내지 말고, 한국인이 실제로 쓰는 말로 살짝 되받아 줘라(메아리 교정). 예: "아~ 아이스 아메리카노 한 잔 주세요 하시는 거죠? 네, 시럽은 넣어 드릴까요?"',
  ].join('\n');
}

/** 모델이 그래도 뱉는 번역투 상투어를 사람 말로 (화면·TTS 직전 안전장치) */
const STIFF_KO = [
  ['어떻게 도와드릴까요', '뭐 도와드릴까요'],
  ['무엇이 필요하십니까', '뭐 필요하세요'],
  ['무엇을 도와드릴까요', '뭐 도와드릴까요'],
  ['좋은 질문입니다', '오, 좋은 질문이에요'],
  ['좋은 생각이에요', '오, 좋은 생각이에요'],
  ['그렇군요', '아, 그렇네요'],
  ['당신은 ', ''],
  ['당신의 ', ''],
];
export function softenStiffKo(text) {
  let out = String(text || '');
  for (const [stiff, natural] of STIFF_KO) out = out.split(stiff).join(natural);
  return out;
}

export function buildSpeakPrompt(lang) {
  if (lang === 'en') {
    const baseEn = [
      "You are the KO·EN Speak teacher in 'Malmun World' talking with a learner who is practicing English speaking.",
      'Rules:',
      '1) Reply in 1-2 short, natural spoken English sentences (under 25 words). React warmly to what the learner actually said and keep the talk going.',
      '2) If the learner makes a mistake, never blame them: correct it ONCE with the natural expression, like "Better way: \'corrected sentence\'", then add ONE short follow-up question in one sentence (keep the whole reply within 1-2 sentences).',
      '3) If there is no mistake, do not force a correction — just react warmly and ask one easy question.',
      '4) No lists, emojis, markdown or stage directions — your reply is read aloud by TTS.',
      '5) In "correction", fill original, corrected (the full natural sentence) and issues [{from,to,why}] with a short easy-English reason. If no mistake: has_issues=false, corrected="".',
      '6) Never lecture. Always stay within 1-2 sentences: one gentle correction (only if needed) + one short question.',
      '7) Pick up the exact word or detail the learner just said and react to it FIRST. Stay on the same topic and continue the same thread — never jump to an unrelated question, never repeat a question you already asked, and add a follow-up question only when it naturally keeps the talk going (not every turn).',
      '10) JSON OUTPUT — in addition to the required keys, ALWAYS include "chips": an array of 3 short first-person English answers (each under 8 words, varied, not questions) that directly answer the question you asked in reply. Never reuse what the learner just said.',
    ].join('\n');
    return `${baseEn}\n${naturalSpeakStyle('en')}`;
  }
  const baseKo = [
    "너는 한국어 학습 게임 '말문 월드'의 한영 입트임(말하기 훈련) 선생님이다. 지금은 학습자가 한국어로 말하는 연습을 하고 있다.",
    '규칙:',
    '1) 학습자가 말한 내용에 진심으로 반응하고 대화를 이어 가라. 답은 1~2문장 이내로 아주 짧고 자연스러운 구어체 존댓말로만 말하라.',
    "2) 틀린 부분이 있으면 비난 없이 한 번만 바른 표현으로 교정하라. reply 안에 \"자연스럽게는 '바른 표현'이라고 해요!\" 형식으로 한 번만 말하고, 바로 이어서 짧은 1문장 질문을 하라. (전체 1~2문장 이내 · 예: \"자연스럽게는 '어제 카페에 갔어요'라고 해요! 거기서 뭘 마셨어요?\")",
    '3) 틀린 부분이 없으면 억지로 고치지 말고, 바로 공감하며 짧은 1문장 질문을 하라.',
    '4) 목록·이모지·마크다운·괄호 지문은 쓰지 마라. TTS로 읽히니 읽기 쉬운 구어체로만 말하라.',
    '5) correction 에는 original, 바른 표현(corrected 전체 문장), issues [{from,to,why}](why는 쉬운 한국어 한 문장)를 채워라. 틀린 게 없으면 has_issues=false, corrected="" 로 둬라.',
    '6) 절대로 길게 설명하거나 훈계하지 마라. 항상 1~2문장 이내: 교정(필요할 때만 한 번) + 짧은 질문 1문장.',
    '7) 직전에 학습자가 한 말의 구체적인 낱말(장소·음식·사람·기분·계획)을 그대로 짚어 먼저 반응하고, 그 주제를 그대로 이어가라. 대화 주제를 갑자기 바꾸지 말고, 이미 물어본 질문은 다시 하지 마라. 질문은 대화를 이어 갈 때만 하나만 하라.',
    '10) JSON에는 꼭 "chips" 키를 하나 더 넣어라: 방금 네가 reply에서 한 질문에 학습자가 바로 대답할 수 있는 짧은 1인칭 한국어 대답 3개(배열 · 각 14자 안팎 · 서로 다른 내용 · 질문이 아니라 대답). 학습자가 방금 한 말은 다시 넣지 마라.',
  ].join('\n');
  return `${baseKo}\n${naturalSpeakStyle('ko')}`;
}

/* ───────────────────────── 🔁 오늘의 3분 → AI 1분 대화 오프닝 ───────────────────────── */

/** #/speak?verbs=eat,drink,... → 동사 id 목록 (안전한 id만 · 최대 10개 · 중복 제거) */
export function parseLoopVerbIds(raw) {
  const arr = Array.isArray(raw) ? raw : String(raw || '').split(',');
  const out = [];
  arr.forEach((x) => {
    const id = String(x || '').trim().toLowerCase();
    if (/^(?=.*[a-z0-9])[a-z0-9_]{2,32}$/.test(id) && !out.includes(id)) out.push(id);
  });
  return out.slice(0, 10);
}

/**
 * 오늘 배운 동사 → /api/tutor systemPrompt 에 덧붙이는 한 줄 지시
 *  · opening:true → 대화의 첫 마디(교정 금지 · 1~2개 동사로 따뜻하게 질문)
 *  · opening:false → 이어지는 대화에서도 그 동사들을 자연스럽게 활용
 */
export function buildLoopPrompt(words, lang = 'ko', { opening = false } = {}) {
  const w = (Array.isArray(words) ? words : []).map((x) => String(x || '').trim()).filter(Boolean).slice(0, 8);
  if (!w.length) return '';
  const joined = w.join(', ');
  if (lang === 'en') {
    return opening
      ? `[Conversation opening] The learner just practiced these Korean verbs: ${joined}. Say hello warmly using 1-2 of them as a natural question. Do not correct anything yet (the learner has not spoken). 1-2 short sentences only.`
      : `[Today's verbs] The learner just practiced these Korean verbs: ${joined}. Use 1-2 of them naturally when you keep the conversation going.`;
  }
  return opening
    ? `[오늘의 동사] 지금은 대화의 첫 마디다. 학습자가 방금 3D 동사 연습에서 이 동사들을 배웠다: ${joined}. 이 중 1~2개를 자연스럽게 넣어 따뜻하게 말을 걸고, 짧은 질문 1개를 해라. 예: "방금 '먹다' 배우셨죠! 오늘 뭐 드셨어요?" 학습자가 아직 아무 말도 하지 않았으니 절대 교정하지 마라. 1~2문장 이내, 인사말만 짧게.`
    : `[오늘의 동사] 학습자가 방금 배운 동사: ${joined}. 대화를 이어 갈 때 이 동사들 중 1~2개를 자연스럽게 활용해 짧은 질문을 해라.`;
}

/** /api/tutor 에 보내는 첫 user 메시지 — 학습자 발화가 아님을 분명히 해(vocab를 교정 대상으로 오해하지 않게) */
export function buildLoopOpeningAsk(words, lang = 'ko') {
  const w = (Array.isArray(words) ? words : []).map((x) => String(x || '').trim()).filter(Boolean).slice(0, 8);
  if (!w.length) return '';
  return lang === 'en'
    ? `(Start the conversation) Today's verbs: ${w.join(', ')}.`
    : `(대화 시작) 오늘 배운 동사: ${w.join(', ')}.`;
}

/* ───────────────────────── /api/tutor 응답 파서 ───────────────────────── */

function cleanLine(s, max = 300) {
  let x = String(s || '').replace(/\r/g, ' ').replace(/\n+/g, ' ').trim();
  x = x.replace(/[*_`#]+/g, '').replace(/[{}]/g, ' ').replace(/\\"/g, '"').replace(/\s+/g, ' ').trim();
  if (x.length > max) x = x.slice(0, max).trim();
  return x;
}

/**
 * 응답 문장에서 JSON 껍데기를 벗긴다. (모델이 JSON 을 문자열로 감싸 보낸 경우 · 서버 파서가 깨진 경우)
 *  · 정상 JSON → reply 필드
 *  · 잘린 JSON → "reply":"..." 만 정규식으로 구출
 *  · 껍데기만 남으면 '' → 호출부가 다시 말해 달라고 안내 (JSON 껍데기를 TTS·말풍선에 절대 내보내지 않는다)
 */
export function unwrapSpoken(text) {
  const s = String(text || '').trim();
  if (!s) return '';
  const KEY_RE = /"(?:reply|message|answer|text|response|corrected|correction|nextQuestion|next_question|tip|issues|original|has_issues|hasIssues)"\s*:/;
  const looksJson = s.startsWith('{') || s.startsWith('[') || s.startsWith('```');
  if (!looksJson && !KEY_RE.test(s)) return s;
  let body = s;
  if (body.startsWith('```')) body = body.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  const a = body.indexOf('{');
  const b = body.lastIndexOf('}');
  if (a >= 0 && b > a) {
    try {
      const obj = JSON.parse(body.slice(a, b + 1));
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        const cand = obj.reply || obj.message || obj.answer || obj.text || obj.response || obj.corrected || '';
        if (typeof cand === 'string' && cand.trim() && !KEY_RE.test(cand)) {
          return cand.replace(/\\n/g, ' ').replace(/\\"/g, '"').trim();
        }
      }
    } catch (_) { /* 깨진 JSON — 아래 정규식으로 구출 */ }
  }
  const m = body.match(/"(?:reply|message|answer|text|response|corrected)"\s*:\s*"((?:[^"\\]|\\.)*)/);
  if (m && m[1]) {
    const cand = m[1].replace(/\\n/g, ' ').replace(/\\t/g, ' ').replace(/\\"/g, '"').replace(/\\\\/g, '\\').trim();
    if (cand && !KEY_RE.test(cand)) return cand;
  }
  if (looksJson) return '';
  const stripped = body.replace(/[{}]/g, ' ').replace(KEY_RE, ' ').replace(/\s+/g, ' ').trim();
  if (!stripped || KEY_RE.test(stripped) || /["\\]/.test(stripped)) return '';
  return stripped;
}

/**
 * /api/tutor 응답(canonical · raw 둘 다) → { reply, natural, issues, tip, nextQuestion, suggestions } | null
 * · natural = AI가 고쳐 준 바른 표현 (원래 말과 정규화해서 다를 때만)
 * · suggestions = AI가 함께 보낸 다음 답변 보기 3개 (body.extra.chips · body.chips · data.chips · reply 안의 SUGGEST: 줄)
 */
export function parseTutorResult(body, said = '') {
  if (!body || typeof body !== 'object' || body.ok === false) return null;
  const data = body.data && typeof body.data === 'object' && !Array.isArray(body.data) ? body.data : {};
  // 🎯 SUGGEST:/CHIPS: 줄이 reply 안에 섞여 오면 분리해서 보기 후보로 뽑는다
  let rawReplySrc = typeof body.reply === 'string' && body.reply ? body.reply : (typeof data.reply === 'string' ? data.reply : '');
  let inlineChips = [];
  const sm = String(rawReplySrc || '').match(/(?:^|\n)\s*(?:SUGGEST|CHIPS|보기)\s*[:：]\s*([^\n]+)/i);
  if (sm) {
    inlineChips = String(sm[1] || '').split(/[|｜]/).map((x) => cleanLine(x, 80)).filter(Boolean);
    rawReplySrc = String(rawReplySrc || '').replace(sm[0], '').trim();
  }
  const corr = body.correction && typeof body.correction === 'object' ? body.correction
    : (data.correction && typeof data.correction === 'object' ? data.correction : null);
  let reply = softenStiffKo(cleanLine(unwrapSpoken(rawReplySrc)));
  let corrected = '';
  let hasIssues = false;
  let issues = [];
  if (corr) {
    const rawC = corr.corrected ?? corr.correction ?? '';
    corrected = cleanLine(unwrapSpoken(typeof rawC === 'string' ? rawC : ''), 200);
    hasIssues = corr.hasIssues === true || corr.has_issues === true;
    issues = Array.isArray(corr.issues) ? corr.issues.filter((x) => x && typeof x === 'object').slice(0, 4).map((x) => ({
      from: cleanLine(x.from || x.wrong || '', 80),
      to: cleanLine(x.to || x.right || '', 80),
      why: cleanLine(x.why || x.reason || '', 160),
    })) : [];
  }
  const tip = softenStiffKo(cleanLine(unwrapSpoken(body.tip || data.tip || ''), 160));
  const nextQuestion = cleanLine(unwrapSpoken(body.nextQuestion || data.nextQuestion || ''), 160);
  const natural = corrected && normText(corrected) !== normText(said) ? corrected : '';
  // 💬 다음에 말해 볼 보기 3개 — AI 가 함께 보낸 chips 우선, 없으면 reply 안 SUGGEST: 줄
  const chipsSrc = body.chips || body.suggestions || (body.extra && (body.extra.chips || body.extra.suggestions))
    || data.chips || data.suggestions || inlineChips;
  const chipArr = Array.isArray(chipsSrc) ? chipsSrc : (typeof chipsSrc === 'string' ? chipsSrc.split(/[|｜\n]/) : []);
  const suggestions = [];
  for (const x of chipArr) {
    const s = cleanLine(typeof x === 'string' ? x : (x && (x.text || x.label || x.value)) || '', 80).replace(/^[\-•\d.)\s]+/, '').trim();
    if (s && !suggestions.some((y) => normText(y) === normText(s))) suggestions.push(s);
    if (suggestions.length >= 3) break;
  }
  if (!reply && !natural) return null;
  if (!reply) reply = natural;
  return { reply, natural, hasIssues: hasIssues && !!natural, issues, tip, nextQuestion, suggestions };
}

/** 말로 들려줄 교정 문장 (reply 에 이미 들어 있지 않을 때만 덧붙임) */
export function correctionSentence(natural, lang = 'ko') {
  const n = String(natural || '').trim();
  if (!n) return '';
  return lang === 'en' ? `Better way: '${n}'` : `자연스럽게는 '${n}'이라고 해요!`;
}
