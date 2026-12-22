// 말문클릭 3D 한국어 타운 — ❓ 스무고개 대화형 AI 판정 핵심 모듈 (DOM 의존 0 · Node 감사에서 그대로 import)
//
// · 0원 younggo-voice-api /api/tutor (tier:'free' · outputMode:'canonical') 로 자유 질문 판정
//   - 응답(reply)은 반드시 판정 문구로 시작하도록 지시:
//       KO: "맞습니다!" / "아닙니다!" / "조금 애매해요!" / "정답입니다!"
//       EN: "Yes!" / "No!" / "Maybe." / "Correct!"
//   - canonical 응답(body.reply 등)을 판정(verdict)·짧은 대답(reply)·팁(tip)으로 파싱
// · /api/tutor 실패·오프라인·타임아웃 → 로컬 22속성 매칭 엔진(judgeLocal)으로 자동 폴백 (절대 멈추지 않음)
// · 정답 누설 방지 가드: correct/포기/종료 전에는 reply·tip 안에 비밀 단어(한국어/영어)가 있으면 안전한 기본 문구로 바꿈
// · 정답 추측 감지(detectGuess): "사과예요?" · "사과!" · "정답은 사과" · "Is it an apple?" → 즉시 판정
import { ATTRS, CATS } from '../data/twentyq.js';

export const TQ_AI_URL = 'https://younggo-voice-api.vercel.app/api/tutor';
export const TQ_AI_TIMEOUT_MS = 9500;
export const TQ_AI_MAX_TOKENS = 220;

const HANGUL = /[\uac00-\ud7a3]/;

// ---------- 판정별 안전 기본 문구 (로컬 폴백 · 누설 차단용) ----------
const LOCAL_REPLY = {
  ko: {
    yes: '맞습니다! 또 물어보세요.',
    no: '아닙니다! 다른 특징을 물어보세요.',
    maybe: '조금 애매해요! 다른 질문으로 물어봐 주세요.',
    correct: '정답입니다! 정말 잘했어요!',
  },
  en: {
    yes: 'Yes! Ask me another question.',
    no: 'No! Try another question.',
    maybe: 'Maybe… try asking another way.',
    correct: 'Correct! Great job!',
  },
};

const VERDICT_PREFIX = {
  ko: { yes: '맞습니다!', no: '아닙니다!', maybe: '조금 애매해요!', correct: '정답입니다!' },
  en: { yes: 'Yes!', no: 'No!', maybe: 'Maybe.', correct: 'Correct!' },
};

export function localReply(verdict, lang = 'ko') {
  const L = lang === 'en' ? 'en' : 'ko';
  return (LOCAL_REPLY[L][verdict] || LOCAL_REPLY[L].maybe);
}

function cleanText(s, max = 180) {
  let x = String(s || '').replace(/\r/g, ' ').replace(/\n+/g, ' ');
  x = x.replace(/[*_`#]+/g, '').replace(/\s+/g, ' ').trim();
  x = x.replace(/^[-•·]\s*/, '');
  if (x.length > max) {
    const cut = x.slice(0, max);
    const m = cut.match(/^.*[.!?。！？]/);
    x = (m && m[0].length >= 8 ? m[0] : cut).trim();
  }
  return x;
}

function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ---------- 정답 누설 가드 ----------
/**
 * 비밀 단어(한국어·영어·id)가 글 안에 들어 있는지 검사.
 * · 한국어 2글자 이상은 부분 문자열 검사, 1글자("해"·"별"·"눈" 등)는 낱말 경계 + 조사만 허용
 *   (예: "애매해요" 속 '해'는 정답 누설이 아님 / "해예요"·"해가 있어요" 는 누설)
 * · 영어는 단어 경계(복수 s 허용): sunflower 속 sun 은 누설 아님
 */
export function containsSecret(text, word) {
  const s = String(text || '');
  if (!s || !word) return false;
  const ko = String(word.ko || '');
  if (ko && HANGUL.test(ko)) {
    if (ko.length >= 2) {
      if (s.includes(ko)) return true;
    } else if (new RegExp(`(?:^|[\\s"'“”‘’()\\[\\]{}.,!?~·…:;\\-])${escapeRe(ko)}(?=$|[\\s"'“”‘’()\\[\\]{}.,!?~·…:;\\-]|이|가|은|는|를|을|도|야|예요|이에요|입니다|인가요|일까요)`, 'u').test(s)) {
      return true;
    }
  }
  const enNames = [word.en, word.id].filter((n) => n && !HANGUL.test(String(n)) && String(n).length >= 2);
  const lower = s.toLowerCase();
  for (const n of enNames) {
    const e = escapeRe(String(n).toLowerCase());
    const re = new RegExp(`(?:^|[^a-z])${e}(?:s|es)?(?:$|[^a-z])`, 'i');
    if (re.test(lower)) return true;
  }
  return false;
}

/** 글 안의 비밀 단어를 안전한 말로 바꾼다 (팁 등에 누설됐을 때) */
export function maskSecret(text, word, lang = 'ko') {
  let s = String(text || '');
  if (!s || !word) return s;
  const safe = lang === 'en' ? 'the secret word' : '비밀 단어';
  const ko = String(word.ko || '');
  if (ko && HANGUL.test(ko)) {
    if (ko.length >= 2) s = s.split(ko).join(safe);
    else {
      const re = new RegExp(`(^|[\\s"'“”‘’()\\[\\]{}.,!?~·…:;\\-])${escapeRe(ko)}(?=$|[\\s"'“”‘’()\\[\\]{}.,!?~·…:;\\-]|이|가|은|는|를|을|도|야|예요|이에요|입니다|인가요|일까요)`, 'gu');
      s = s.replace(re, `$1${safe}`);
    }
  }
  const enNames = [word.en, word.id].filter((n) => n && !HANGUL.test(String(n)) && String(n).length >= 2);
  for (const n of enNames) {
    const e = escapeRe(String(n));
    s = s.replace(new RegExp(`(^|[^a-zA-Z])${e}(?:s|es)?(?=$|[^a-zA-Z])`, 'gi'), `$1${safe}`);
  }
  return s;
}

// ---------- 비밀 단어 사실 표 · AI 지시문 ----------
export function describeWordFacts(word, lang = 'ko') {
  if (!word) return '';
  const ko = lang !== 'en';
  const cat = CATS[word.cat];
  const catName = cat ? (ko ? cat.ko : cat.en) : word.cat;
  const head = ko
    ? `정답은 "${word.ko}" (영어: ${word.en}), 분류: ${catName}.`
    : `The secret answer is "${word.en}" (Korean: ${word.ko}), category: ${catName}.`;
  const rows = ATTRS.map((a) => {
    const q = ko ? a.ko : a.en;
    const v = word.a && word.a[a.key];
    return ko ? `- ${q} → ${v ? '예' : '아니요'}` : `- ${q} → ${v ? 'yes' : 'no'}`;
  });
  return `${head}\n${rows.join('\n')}`;
}

export function buildTwentyQPrompt(word, lang = 'ko') {
  const facts = describeWordFacts(word, lang);
  if (lang === 'en') {
    return [
      "You are the friendly AI host of '20 Questions' in the Korean/English learning game 'Malmun World'.",
      `The secret answer word is "${word.en}" (Korean: ${word.ko}). Judge ONLY from the true facts below.`,
      'FACTS:',
      facts,
      'Rules:',
      '1) If the learner asks a yes/no question about the secret word, judge it from the FACTS.',
      '2) If the learner guesses the secret word itself, the answer is correct.',
      '3) Your reply MUST begin with exactly one of these four phrases:',
      '   - "Yes!" when the answer is yes',
      '   - "No!" when the answer is no',
      '   - "Maybe." when it is genuinely hard to say yes or no',
      '   - "Correct!" when the learner guessed the secret word',
      '   Then add at most ONE very short, warm sentence. Keep the whole reply under 20 words (max 2 short sentences).',
      '   Examples: "Yes! Ask me another question." / "No! Try another clue." / "Maybe. Try asking another way." / "Correct! Great job!"',
      `4) NEVER write the secret word ("${word.en}" or "${word.ko}") in reply, tip or nextQuestion — not even when the learner guessed correctly. Just praise them.`,
      '5) If the learner\'s English question is awkward, put one short natural English question in tip. Otherwise set tip to "".',
      '6) Set correction to {"has_issues": false, "original": "", "corrected": "", "issues": []} and nextQuestion to "".',
      'No lists, emojis, markdown or stage directions. Your reply will be read aloud by TTS.',
    ].join('\n');
  }
  return [
    "너는 한국어 학습 게임 '말문 월드'의 스무고개 AI 사회자다. 학생과 즐겁게 스무고개를 한다.",
    `비밀 정답 단어는 "${word.ko}" (영어: ${word.en}) 이다. 아래 사실 표만 보고 판정하라.`,
    '[비밀 단어의 사실]',
    facts,
    '규칙:',
    '1) 학생의 말이 예/아니요 질문이면 사실 표를 보고 정확히 판정하라.',
    '2) 학생이 비밀 단어 자체를 말하며 정답이라고 추측하면 정답으로 판정하라.',
    '3) reply 는 반드시 다음 네 문구 중 하나로 정확히 시작하라:',
    '   - 맞으면: "맞습니다!"',
    '   - 틀리면: "아닙니다!"',
    '   - 예/아니요로 확실히 답하기 어려우면: "조금 애매해요!"',
    '   - 정답을 맞히면: "정답입니다!"',
    '   그 뒤에는 아주 짧고 다정한 구어체 존댓말 한 문장만 덧붙여라. 전체 2문장, 20단어 이내.',
    '   예: "맞습니다! 또 물어보세요." / "아닙니다! 다른 특징을 물어보세요." / "조금 애매해요! 다른 질문으로 물어봐 주세요." / "정답입니다! 정말 잘했어요!"',
    `4) 절대로 reply, tip, nextQuestion 안에 정답 단어("${word.ko}", "${word.en}")를 직접 쓰지 마라. 학생이 정답을 맞혔을 때도 단어를 말하지 말고 칭찬만 하라.`,
    '5) 학생의 질문 문장이 어색할 때만 tip 에 짧은 바른 한국어 질문 한 문장을 적어라. 어색하지 않으면 tip 은 빈 문자열 "" 로 둬라.',
    '6) correction 은 {"has_issues": false, "original": "", "corrected": "", "issues": []} 로, nextQuestion 은 "" 로 둬라.',
    '목록·이모지·마크다운·괄호 지문은 쓰지 마라. TTS 로 읽히니 읽기 쉬운 문장만 써라.',
  ].join('\n');
}

// ---------- 응답 파서 ----------
/** AI reply 문장에서 판정 읽기 (지시한 첫 문구 우선 · 없으면 전체 문장 키워드) */
export function classifyVerdict(text, lang = 'ko') {
  const s = String(text || '').trim();
  if (!s) return null;
  const first = (s.split(/[.!?。！？\n\r]+/)[0] || '').trim().toLowerCase().replace(/^[\s"'“”‘’\-*•]+/, '');
  // 1) 첫 문장(구) 우선 — "Yes, that's right!" 같은 긍정, "No, that's not it." 같은 부정을 정확히 구분
  if (/^(정답|딩동|딩동댕|맞혔|맞추|correct\b|that's correct|that is correct|you got it|bingo|right answer|exactly)/.test(first)) return 'correct';
  if (/^(조금\s*애매|애매|글쎄|아마|maybe|perhaps|not sure|i'm not sure|hmm)/.test(first)) return 'maybe';
  if (/^(아닙|아니|아뇨|no(?=[\s,.!~]|$)|nope|nah|not(?=[\s]|$))/.test(first)) return 'no';
  if (/^(맞|네(?=[\s,.!~]|$)|그래|그럼요|그렇|yes(?=[\s,.!~]|$)|yeah|yep|yup|sure|of course|right(?=[\s,.!~]|$))/.test(first)) return 'yes';
  // 2) 첫 문구에 판정이 없을 때만 전체 문장 키워드
  const low = s.toLowerCase();
  if (/정답|딩동|맞혔|correct|bingo|you got it/.test(low)) return 'correct';
  if (/조금\s*애매|애매해|maybe|not sure|hard to say/.test(low)) return 'maybe';
  if (/아닙니다|아니에요|아니에용|아니야|아니요|아뇨|(^|[^a-z])no([^a-z]|$)|nope/.test(low)) return 'no';
  if (/맞습니다|맞아요|맞아용|맞아|(^|[^a-z])yes([^a-z]|$)|that's right|it is/.test(low)) return 'yes';
  return null;
}

const STARTS = {
  ko: { yes: /^(맞습니다|맞아요|맞아|네(?=[\s,.!~]|$))/, no: /^(아닙니다|아니에요|아니요|아니|아뇨)/, maybe: /^(조금\s*애매|애매|글쎄)/, correct: /^(정답|딩동)/ },
  en: { yes: /^(yes|yeah|yep|yup|sure|of course)/i, no: /^(no|nope|nah)/i, maybe: /^(maybe|perhaps|hmm|not sure)/i, correct: /^(correct|bingo|you got it)/i },
};

export function ensureVerdictPrefix(verdict, reply, lang = 'ko') {
  const L = lang === 'en' ? 'en' : 'ko';
  let r = cleanText(reply, 180);
  const v = LOCAL_REPLY[L][verdict] ? verdict : 'maybe';
  if (!r) return LOCAL_REPLY[L][v];
  if (!STARTS[L][v].test(r)) r = `${VERDICT_PREFIX[L][v]} ${r}`.trim();
  return r;
}

/**
 * canonical /api/tutor 응답 → { verdict, reply, tip, leaked } | null
 * · 응답이 비었거나 ok:false → null (화면은 로컬 엔진으로 폴백)
 * · reply 에 비밀 단어가 있으면 판정만 유지하고 안전한 기본 문구로 교체(누설 0)
 */
export function parseTQResponse(body, { lang = 'ko', word = null } = {}) {
  if (!body || typeof body !== 'object') return null;
  if (body.ok === false) return null;
  const data = body.data && typeof body.data === 'object' && !Array.isArray(body.data) ? body.data : {};
  let reply = cleanText(typeof body.reply === 'string' ? body.reply : (typeof data.reply === 'string' ? data.reply : ''), 180);
  if (!reply) return null;
  const L = lang === 'en' ? 'en' : 'ko';
  const rawVerdict = classifyVerdict(reply, L);
  let tip = cleanText(body.tip || data.tip || '', 140);
  if (word) {
    if (containsSecret(reply, word)) {
      const v = rawVerdict || 'maybe';
      return { verdict: v, reply: LOCAL_REPLY[L][v], tip: maskSecret(tip, word, L), leaked: true };
    }
    if (tip && containsSecret(tip, word)) tip = maskSecret(tip, word, L);
  }
  if (!rawVerdict) return { verdict: null, reply, tip, leaked: false };
  reply = ensureVerdictPrefix(rawVerdict, reply, L);
  return { verdict: rawVerdict, reply, tip, leaked: false };
}

export async function askTwentyQAI({
  word, lang = 'ko', userText, history = [], words = null,
  fetchImpl = null, url = TQ_AI_URL, timeoutMs = TQ_AI_TIMEOUT_MS,
}) {
  const f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!f || !word) return null;
  const L = lang === 'en' ? 'en' : 'ko';
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, timeoutMs) : 0;
  try {
    const msgs = (Array.isArray(history) ? history : []).slice(-10).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '').slice(0, 300),
    }));
    msgs.push({ role: 'user', content: String(userText || '').slice(0, 300) });
    const res = await f(url, {
      method: 'POST', mode: 'cors',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        site: 'malmun', tier: 'free', lang: L, outputMode: 'canonical',
        maxTokens: TQ_AI_MAX_TOKENS, temperature: 0.2,
        systemPrompt: buildTwentyQPrompt(word, L),
        messages: msgs,
      }),
      signal: ctrl ? ctrl.signal : undefined,
    });
    if (!res || !res.ok) return null;
    const body = await res.json().catch(() => null);
    const parsed = parseTQResponse(body, { lang: L, word });
    if (!parsed) return null;
    if (parsed.verdict) return { ...parsed, source: 'ai' };
    // AI 는 답했지만 판정 문구를 못 읽은 경우 → 로컬 속성 판정으로 안전하게 이어 감
    const loc = judgeLocal({ text: userText, word, lang: L, words });
    return { ...loc, source: 'ai-unparsed' };
  } catch (_) {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// ---------- 정답 추측 감지 ("사과예요?" · "사과!" · "정답은 사과" · "Is it an apple?") ----------
function normSpace(t) {
  return String(t || '').toLowerCase().replace(/[’']/g, "'").replace(/[?!.,~…"“”'`]/g, ' ').replace(/\s+/g, ' ').trim();
}

function guessCandidates(text) {
  let t = normSpace(text);
  if (!t) return [];
  // 영어 앞머리
  t = t.replace(/^(?:the answer is|answer is|is it|is this|is it maybe|maybe it is|maybe it's|it is|it's)\s+/i, '');
  t = t.replace(/^(?:a|an|the)\s+/i, '');
  t = t.replace(/\s+(?:right|correct|or not|maybe)$/i, '');
  // 한국어 앞머리
  t = t.replace(/^(?:정답은|정답|답은|혹시|아마도|아마)\s*/g, '');
  const out = new Set();
  const add = (x) => { const v = String(x || '').replace(/\s+/g, ' ').trim(); if (v) out.add(v); };
  add(t);
  add(t.replace(/\s+/g, '')); // "사과 일까요" → "사과일까요"
  // 한국어 어미 떼기 (띄어쓰기 무시 형태)
  let k = t.replace(/\s+/g, '');
  k = k.replace(/(?:이에요|예요|입니다|입니까|인가요|일까요|이야|야|이지|맞아요|맞나요|맞지|맞아|이다|이냐|냐)$/u, '');
  add(k);
  add(k.replace(/(?:이|가|은|는|을|를|도)$/u, ''));
  // 영어 복수형
  add(t.replace(/s$/, ''));
  return [...out].filter(Boolean);
}

/** 문장이 단어 하나를 정답으로 외친 것인지 → 단어 객체 | null */
export function detectGuess(text, words = []) {
  const cands = guessCandidates(text);
  const full = String(text || '').toLowerCase();
  if (!cands.length) return null;
  const hasHangul = HANGUL.test(full);
  const hasLatin = /[a-z]/.test(full);
  for (const w of words || []) {
    if (!w) continue;
    const ko = String(w.ko || '').toLowerCase().replace(/\s+/g, '');
    const en = String(w.en || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const id = String(w.id || '').toLowerCase();
    if (hasHangul && ko) {
      for (const c of cands) {
        const cc = c.replace(/\s+/g, '');
        if (cc === ko) return w;
      }
    }
    if (hasLatin) {
      for (const c of cands) {
        const cc = c.replace(/\s+/g, ' ');
        if (cc === en || cc === id) return w;
        if (cc === `${en}s` || cc === `${id}s`) return w;
        if (en.endsWith('s') && cc === en) return w;
      }
    }
  }
  return null;
}

// ---------- 로컬 22속성 매칭 폴백 ----------
const ATTR_RULES = [
  ['isAnimal', /(동물|animal)/i],
  ['isFood', /(음식|food)/i],
  ['isObject', /(물건|사물|object|item|thing)/i],
  ['isPlace', /(장소|어디에|어디|place|location)/i],
  ['isVehicle', /(탈것|교통\s*수단|교통|vehicle)/i],
  ['isNature', /(자연|nature)/i],
  ['canEat', /(먹을\s*수|먹는|먹어|먹니|먹나|먹을|먹지|먹\b|eat|edible)/i],
  ['isSweet', /(달콤|달아|달다|달게|단\s*맛|단\s*거|단\s*음식|sweet)/i],
  ['isRed', /(빨간|빨강|빨갛|빨개|붉|red)/i],
  ['isYellow', /(노란|노랑|yellow)/i],
  ['isWhite', /(하얀|하양|하얗|흰|white)/i],
  ['isGreen', /(초록|녹색|green)/i],
  ['isBig', /(커요|커\?|커\s|큰|크나|크죠|크습|크다|크게|big|large)/i],
  ['isSmall', /(작아|작은|작나|작죠|작습|작다|작게|small|tiny)/i],
  ['isInHome', /(집|방에|방에|실내|가정|home|house|indoor|room)/i],
  ['isAlive', /(살아|생물|생명|살고|alive|living)/i],
  ['isHot', /(뜨거|뜨끈|따뜻|따끈|hot|warm)/i],
  ['isCold', /(차가워|차가운|차갑|추워|추운|쌀쌀|시원|cold|cool)/i],
  ['hasWheels', /(바퀴|wheel)/i],
  ['makesSound', /(소리|울어|울음|sound|noise)/i],
  ['isSoft', /(부드러|폭신|말랑|soft|fluffy)/i],
  ['usedDaily', /(매일|날마다|자주|everyday|every day|daily)/i],
  ['canFly', /(날\s*수|날수|날아|하늘|비행|fly|flying)/i],
  ['canWear', /(입거나|입어|입는|입을|입나|써요|쓰는|신어|신는|wear)/i],
  ['hasLegs', /(다리|leg)/i],
];

/** 자유 질문 문장 → 로컬 속성 키 (없으면 null) */
export function matchAttrLocal(text) {
  const s = String(text || '');
  if (!s.trim()) return null;
  for (const [attr, re] of ATTR_RULES) {
    if (re.test(s)) return attr;
  }
  return null;
}

/** /api/tutor 없이도 절대 멈추지 않는 로컬 폴백 판정 */
export function judgeLocal({ text, word, lang = 'ko', words = null }) {
  const L = lang === 'en' ? 'en' : 'ko';
  if (!word) return { verdict: 'maybe', reply: localReply('maybe', L), tip: '', source: 'local' };
  if (Array.isArray(words) && words.length) {
    const g = detectGuess(text, words);
    if (g) {
      if (g.id === word.id) return { verdict: 'correct', reply: localReply('correct', L), tip: '', source: 'local' };
      return { verdict: 'no', reply: localReply('no', L), tip: '', source: 'local' };
    }
  } else if (containsSecret(text, word)) {
    // 단어 목록 없이도 비밀 단어를 그대로 말했으면 정답
    return { verdict: 'correct', reply: localReply('correct', L), tip: '', source: 'local' };
  }
  const attr = matchAttrLocal(text);
  if (attr) {
    const yes = !!(word.a && word.a[attr]);
    const v = yes ? 'yes' : 'no';
    return { verdict: v, reply: localReply(v, L), tip: '', source: 'local' };
  }
  return { verdict: 'maybe', reply: localReply('maybe', L), tip: '', source: 'local' };
}

/** 대화 기록 → /api/tutor messages (최근 N턴) */
export function buildHistoryMessages(qa, limit = 8) {
  const list = (Array.isArray(qa) ? qa : []).filter((x) => x && x.q && x.reply).slice(-limit);
  const out = [];
  for (const it of list) {
    out.push({ role: 'user', content: String(it.q).slice(0, 200) });
    out.push({ role: 'assistant', content: String(it.reply).slice(0, 200) });
  }
  return out;
}
