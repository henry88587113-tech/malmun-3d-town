// 말문클릭 3D 한국어 타운 — 자유 문장 AI 명령 해석기 (0원 · younggo-voice-api /api/tutor)
// · 규칙 파서(move-commands.js parseChain)가 0ms 로 먼저 처리하고, "못 알아들은 자유 문장"만 여기로 온다.
// · 이 방에서 실제로 실행 가능한 명령(장소·행동 id)만 systemPrompt 에 적어 주고,
//   돌아온 JSON 은 반드시 허용 목록(allowlist)으로 검증·정제한 뒤에만 토큰으로 바꾼다. (eval·임의 실행 없음)
// · 4초 AbortController 타임아웃 · 실패/한도초과/파싱실패 → 호출한 쪽에서 기존 안내 문구로 폴백.
// · 같은 문장(방+레벨+언어+문장)은 메모리 + sessionStorage 캐시 → 반복 발화 0회 호출.
// · reply 는 실제 한국인 친구가 옆에서 받아 주듯 자연스러운 구어체 한국어 한 줄 (로봇·번역투 금지).

export const AI_TUTOR_URL = 'https://younggo-voice-api.vercel.app/api/tutor';
export const AI_TIMEOUT_MS = 4000;
const SS_PREFIX = 'mm3d_ai_cmd_v1:';
const MAX_CACHE = 40;
const MAX_ACTIONS = 4;
const MAX_TEXT = 120;

const memCache = new Map(); // key → { actions, reply }
let activeCtrl = null;

// 방향 이동 토큰 (move-commands.js DIR_DEFS 와 같은 vec)
const DIR_TOKENS = {
  forward: { vec: [0, 1], emoji: '⬆️', label: '앞으로 걸어가' },
  back: { vec: [0, -1], emoji: '⬇️', label: '뒤로 가' },
  left: { vec: [-1, 0], emoji: '⬅️', label: '왼쪽으로 가' },
  right: { vec: [1, 0], emoji: '➡️', label: '오른쪽으로 가' },
};

// 몸동작(VERB) 토큰 — phrase 는 프롬프트에 쓰는 한국어 설명
const VERB_TOKENS = {
  wave: { emoji: '👋', label: '손 흔들기', hint: '손 흔들기(인사)' },
  greet: { emoji: '🙋', label: '인사하기', hint: '인사하기' },
  bow: { emoji: '🙇', label: '절하기', hint: '고개 숙여 절하기' },
  jump: { emoji: '🦘', label: '점프', hint: '제자리 점프' },
  clap: { emoji: '👏', label: '박수', hint: '박수 치기' },
  point: { emoji: '👉', label: '가리키기', hint: '손으로 가리키기' },
  drink: { emoji: '🥤', label: '마시기', hint: '물 마시기' },
  liftCup: { emoji: '☕', label: '컵 들기', hint: '컵 들어 올리기' },
  eat: { emoji: '🍰', label: '먹기', hint: '케이크 먹기' },
  pay: { emoji: '💳', label: '계산하기', hint: '카드로 계산하기' },
  thank: { emoji: '🙏', label: '감사 인사', hint: '고맙다고 인사하기' },
  wait: { emoji: '⏳', label: '기다리기', hint: '잠시 기다리기' },
  turn: { emoji: '🔄', label: '돌아보기', hint: '뒤돌아보기' },
};

export function normalizeCmdText(text) {
  return String(text || '').toLowerCase().replace(/[\s.,!?~·'"’“”()[\]\-]/g, '');
}

/** 이 방에서 AI 가 고를 수 있는 명령 설명 + 허용 목록으로 systemPrompt 를 만든다 */
export function buildSystemPrompt(spec) {
  const dests = spec.dests || [];
  const acts = spec.acts || [];
  const L = [];
  L.push(`너는 한국어 학습 게임 '말문클릭 3D 한국어 타운'의 3D 아바타 명령 해석기다. 지금 방은 '${spec.roomName || ''}'이다.`);
  L.push('학습자가 말하거나 입력한 자유 문장(한국어 또는 다른 언어)을 읽고, 이 방의 3D 아바타가 실제로 할 수 있는 명령만 골라 JSON 하나로만 답한다. 설명·마크다운·코드블록 금지.');
  L.push('');
  L.push('쓸 수 있는 명령 (type 은 아래 것만):');
  L.push('- {"type":"walk","dir":"forward|back|left|right"} : 카메라 기준으로 걷기');
  L.push(`- {"type":"goto","dest":"<장소 id>"} : 장소로 걸어가기. 장소 id: ${dests.map((d) => `${d.id}(${d.label})`).join(', ')}`);
  if (spec.sitAllowed) {
    const near = (spec.sitNear || []).length ? ` near 는 ${spec.sitNear.map((x) => `"${x}"`).join(' | ')} 또는 null` : ' near 는 생략하거나 null';
    L.push(`- {"type":"sit","near":<장소 id 또는 null>} : 의자에 앉기 (${near})`);
  }
  L.push('- {"type":"stand"} : 일어서기 / {"type":"stop"} : 멈추기');
  L.push(`- {"type":"look","dest":"<장소 id>"} : 그 장소를 바라보기 (dest 생략 가능)`);
  L.push(`- {"type":"verb","id":"${Object.keys(VERB_TOKENS).join('|')}"} : 몸동작 (${Object.entries(VERB_TOKENS).map(([k, v]) => `${k}=${v.hint}`).join(', ')})`);
  if (acts.length) L.push(`- {"type":"act","id":"<행동 id>"} : 이 방의 행동. id: ${acts.map((a) => `${a.id}(${a.label})`).join(', ')}`);
  L.push('');
  L.push('규칙:');
  L.push('- actions 는 1~4개. 학습자 의도를 아바타가 할 수 있는 가장 자연스러운 동작으로 바꿔라. (예: "걸터앉을래" → sit, "어디 좀 구경할래" → look, "나갈래" → goto exit, "출출한데 뭐 좀 먹을래" → eat 또는 goto counter)');
  L.push('- 명령·행동·이동 의도가 전혀 없으면 "actions":[] 로 둔다.');
  L.push('- 목록에 없는 장소 id·행동 id·type 을 절대 지어내지 마라.');
  L.push('- reply 는 실제 한국인 친구가 옆에서 가볍게 받아 주듯 아주 자연스러운 구어체 한국어 한 줄(존댓말, 6~26자). 예: "넵, 의자에 편하게 앉을게요!", "오, 잠깐 쉴까요? 바로 갈게요~", "아하, 계산대 쪽이죠! 금방 가볼게요", "네, 살짝 둘러볼게요~"');
  L.push('- reply 에 "실행하겠습니다", "이동합니다", "수행합니다", "확인되었습니다", "명령" 같은 로봇·번역투 표현은 절대 쓰지 마라.');
  L.push('');
  L.push('출력(JSON 하나만): {"actions":[...],"reply":"..."}');
  return L.join('\n');
}

function parseLoose(s) {
  if (!s || typeof s !== 'string') return null;
  const t = s.trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
  try { const v = JSON.parse(t); if (v && typeof v === 'object') return Array.isArray(v) ? { actions: v, reply: '' } : v; } catch (_) {}
  const i = t.indexOf('{'); const j = t.lastIndexOf('}');
  if (i >= 0 && j > i) { try { const v = JSON.parse(t.slice(i, j + 1)); if (v && typeof v === 'object') return v; } catch (_) {} }
  const ai = t.indexOf('['); const aj = t.lastIndexOf(']');
  if (ai >= 0 && aj > ai) { try { const v = JSON.parse(t.slice(ai, aj + 1)); if (Array.isArray(v)) return { actions: v, reply: '' }; } catch (_) {} }
  return null;
}

function extractJson(body) {
  if (!body || typeof body !== 'object') return null;
  const d = body.data;
  if (Array.isArray(d)) return { actions: d, reply: typeof body.reply === 'string' ? body.reply : '' };
  if (d && typeof d === 'object' && (Array.isArray(d.actions) || typeof d.reply === 'string')) return d;
  if (typeof d === 'string') { const p = parseLoose(d); if (p) return p; }
  if (typeof body.reply === 'string' && body.reply.trim()) { const p = parseLoose(body.reply); if (p) return p; }
  return null;
}

export function sanitizeReply(raw) {
  let s = typeof raw === 'string' ? raw : '';
  if (!s) return '';
  s = s.replace(/<[^>]*>/g, ' ').replace(/[`*_#]/g, '').replace(/\s+/g, ' ').trim();
  s = s.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
  if (s.length > 90) s = s.slice(0, 88).trim() + '…';
  return s;
}

/** AI 가 돌려준 actions 배열 → 허용 목록으로 검증·정제한 토큰 배열 (play.js runTokens 가 그대로 실행) */
export function sanitizeActions(rawActions, spec) {
  const list = Array.isArray(rawActions) ? rawActions : [];
  const destMap = new Map((spec.dests || []).map((d) => [d.id, d]));
  const actMap = new Map((spec.acts || []).map((a) => [a.id, a]));
  const sitNear = new Set(spec.sitNear || []);
  const out = [];
  for (const raw of list) {
    if (out.length >= MAX_ACTIONS) break;
    let a = raw;
    if (typeof a === 'string') a = { type: a };
    if (!a || typeof a !== 'object') continue;
    const type = String(a.type || '').toLowerCase();
    if (type === 'walk') {
      const dir = String(a.dir || '').toLowerCase();
      const d = DIR_TOKENS[dir];
      if (d) out.push({ t: 'walkDir', vec: d.vec, emoji: d.emoji, label: d.label });
    } else if (type === 'goto') {
      const d = destMap.get(String(a.dest || ''));
      if (d) out.push({ t: 'goto', dest: d.id, emoji: d.emoji || '📍', label: d.label || d.id });
    } else if (type === 'sit' && spec.sitAllowed) {
      const near = typeof a.near === 'string' && sitNear.has(a.near) ? a.near : null;
      out.push({ t: 'sit', near, emoji: '🪑', label: '앉기' });
    } else if (type === 'stand') {
      out.push({ t: 'stand', emoji: '🧍', label: '일어서기' });
    } else if (type === 'stop') {
      out.push({ t: 'stop', emoji: '⏹️', label: '멈춰' });
    } else if (type === 'look') {
      const d = a.dest ? destMap.get(String(a.dest)) : null;
      out.push({ t: 'look', dest: d ? d.id : null, emoji: '👀', label: d ? `${d.label} 바라보기` : '바라보기' });
    } else if (type === 'verb') {
      const id = String(a.id || '');
      const v = VERB_TOKENS[id];
      if (v) out.push({ t: id, emoji: v.emoji, label: v.label });
    } else if (type === 'act') {
      const act = actMap.get(String(a.id || ''));
      if (act) out.push({ t: 'action', actionId: act.id, anim: act.anim, emoji: act.emoji || '✨', label: act.label || act.id, ko: act.label || act.id });
    }
  }
  return out;
}

export function clearAICache() { memCache.clear(); }

export function readCache(key) {
  if (memCache.has(key)) return memCache.get(key);
  try {
    const raw = sessionStorage.getItem(SS_PREFIX + key);
    if (raw) {
      const v = JSON.parse(raw);
      if (v && Array.isArray(v.actions)) { memCache.set(key, v); return v; }
    }
  } catch (_) {}
  return null;
}

export function writeCache(key, value) {
  try {
    if (memCache.size >= MAX_CACHE && !memCache.has(key)) memCache.delete(memCache.keys().next().value);
    memCache.set(key, value);
    try { sessionStorage.setItem(SS_PREFIX + key, JSON.stringify(value)); } catch (_) {}
  } catch (_) {}
}

export function cancelAI() {
  if (activeCtrl) { try { activeCtrl.abort(); } catch (_) {} activeCtrl = null; }
}

/**
 * 실제로 /api/tutor 를 호출해 자유 문장을 명령으로 바꾼다.
 * @returns {Promise<{ok:boolean, actions?:object[], reply?:string, latencyMs:number, reason?:string, provider?:string, model?:string}>}
 */
export async function requestAI(text, spec, opts = {}) {
  const clean = String(text || '').trim().slice(0, MAX_TEXT);
  const started = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const timeoutMs = Math.max(500, Number(opts.timeoutMs) || AI_TIMEOUT_MS);
  cancelAI();
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  activeCtrl = ctrl;
  const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, timeoutMs) : 0;
  const elapsed = () => Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - started);
  try {
    const res = await fetch(AI_TUTOR_URL, {
      method: 'POST', mode: 'cors', signal: ctrl ? ctrl.signal : undefined,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        site: 'malmun', tier: 'free', lang: opts.lang || 'ko', outputMode: 'raw', maxTokens: 260, temperature: 0.25,
        systemPrompt: buildSystemPrompt(spec),
        messages: [{ role: 'user', content: clean }],
      }),
    });
    const latencyMs = elapsed();
    if (!res.ok) return { ok: false, reason: `http_${res.status}`, latencyMs };
    const body = await res.json().catch(() => null);
    if (!body || body.ok === false) return { ok: false, reason: (body && body.error && body.error.code) || 'degraded', latencyMs };
    const parsed = extractJson(body);
    if (!parsed) return { ok: false, reason: 'parse', latencyMs };
    const actions = sanitizeActions(parsed.actions, spec);
    const reply = sanitizeReply(parsed.reply || body.reply || '');
    return { ok: true, actions, reply, latencyMs, provider: body.provider || '', model: body.model || '' };
  } catch (e) {
    return { ok: false, reason: e && e.name === 'AbortError' ? 'timeout' : 'network', latencyMs: elapsed() };
  } finally {
    if (timer) clearTimeout(timer);
    if (activeCtrl === ctrl) activeCtrl = null;
  }
}
