// 말문클릭 3D 한국어 타운 — 🎓 말문클릭 교실 불빛길 연동 다리(bridge)
//
//  말문클릭(korean-click-flow)이 보내는 주소:
//    .../malmun-3d-town/?from=malmun&sid=<익명ID>&cls=beginner|intermediate&week=1..5&theme=cafe|conv|hospital|subway&return=<돌아갈 주소>
//  · 두 사이트는 같은 도메인(henry88587113-tech.github.io)이라 localStorage 도 함께 쓴다.
//  · 시험을 마치면 스탬프를 `mm_classroom_stamps_v1` 대기열에 쌓아 두고,
//    학생이 말문클릭으로 돌아가면 마이페이지가 Firestore 로 올린다.
//  · 주소·저장소 어디에도 이메일·이름은 넣지 않는다(익명 sid 만).

const KEYS = {
  ctx: 'mm_classroom_ctx_v1',
  queue: 'mm_classroom_stamps_v1',
  last: 'mm_classroom_last_stamp_v1',
};

// 🔁 쉐도우 스피킹(0.75x 천천히 듣기 → 따라 말하기) 익명 누적 카운터 — 개인정보 0 · 같은 도메인(korean-click-flow)에서 읽어 학습 기록에 표시
export const SHADOW_KEY = 'kcf.shadow_practice.v1';

export function readShadowPractice() {
  try {
    const o = JSON.parse(localStorage.getItem(SHADOW_KEY) || '{}') || {};
    return {
      shadowAttempts: Math.max(0, Number(o.shadowAttempts) || 0),
      shadowPassed: Math.max(0, Number(o.shadowPassed) || 0),
      lastShadowAt: o.lastShadowAt ? String(o.lastShadowAt) : null,
    };
  } catch (_) {
    return { shadowAttempts: 0, shadowPassed: 0, lastShadowAt: null };
  }
}

export function bumpShadowPractice({ attempt = false, pass = false } = {}) {
  try {
    const cur = readShadowPractice();
    const next = {
      shadowAttempts: cur.shadowAttempts + (attempt ? 1 : 0),
      shadowPassed: cur.shadowPassed + (pass ? 1 : 0),
      lastShadowAt: new Date().toISOString(),
    };
    localStorage.setItem(SHADOW_KEY, JSON.stringify(next));
    return next;
  } catch (_) {
    return null;
  }
}

const RETURN_ALLOW = /^https:\/\/henry88587113-tech\.github\.io\/korean-click-flow\//;
export const DEFAULT_RETURN_URL = 'https://henry88587113-tech.github.io/korean-click-flow/#/my-learning';

const THEME_SET = new Set(['cafe', 'conv', 'hospital', 'subway']);
const CLASS_SET = new Set(['beginner', 'intermediate']);

function cleanSid(v) {
  return String(v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48);
}

export function normalizeClassroomTheme(theme) {
  const t = String(theme || 'cafe').toLowerCase();
  if (t === 'convenience') return 'conv';
  if (t === 'cafe') return 'cafe';
  return THEME_SET.has(t) ? t : 'cafe';
}

export function safeReturnUrl(url) {
  const raw = String(url || '');
  if (raw && RETURN_ALLOW.test(raw)) return raw;
  return DEFAULT_RETURN_URL;
}

function readQueue() {
  try {
    const raw = localStorage.getItem(KEYS.queue);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (_) {
    return [];
  }
}

function writeQueue(list) {
  try { localStorage.setItem(KEYS.queue, JSON.stringify(list.slice(0, 200))); } catch (_) {}
}

/** URL 쿼리(또는 저장된 컨텍스트)에서 교실 시험 정보를 만든다. from=malmun 이 아니면 null. */
export function buildClassroomContext(query = {}, { allowStored = false } = {}) {
  let q = query || {};
  if (q.from !== 'malmun' && allowStored) {
    const stored = getActiveClassroomContext();
    if (stored) return stored;
  }
  if (q.from !== 'malmun') return null;
  const sid = cleanSid(q.sid);
  const cls = CLASS_SET.has(String(q.cls || '')) ? String(q.cls) : 'beginner';
  const week = Math.min(6, Math.max(1, Number(q.week) || 1));
  const theme = normalizeClassroomTheme(q.theme);
  return {
    from: 'malmun',
    sid,
    cls,
    week,
    theme,
    level: cls === 'intermediate' ? 'inter' : 'beginner',
    returnUrl: safeReturnUrl(q.return),
  };
}

/** 저장된 교실 컨텍스트(최근 6시간 이내) — 3D 플레이 모드에서도 스탬프를 남길 수 있게 */
export function getActiveClassroomContext() {
  try {
    const raw = localStorage.getItem(KEYS.ctx);
    if (!raw) return null;
    const ctx = JSON.parse(raw);
    if (!ctx || typeof ctx !== 'object') return null;
    const age = Date.now() - (Number(ctx.ts) || 0);
    if (!(age >= 0 && age <= 6 * 60 * 60 * 1000)) return null;
    return buildClassroomContext({ ...ctx, from: 'malmun' }, { allowStored: false });
  } catch (_) {
    return null;
  }
}

export function saveClassroomContext(ctx) {
  if (!ctx) return;
  try { localStorage.setItem(KEYS.ctx, JSON.stringify({ ...ctx, ts: Date.now() })); } catch (_) {}
}

export function classroomClsLabelKey(ctx) {
  return ctx && ctx.cls === 'intermediate' ? 'classroom.intermediate' : 'classroom.beginner';
}

export function classroomThemeLabelKey(ctx) {
  const th = normalizeClassroomTheme(ctx && ctx.theme);
  if (th === 'conv') return 'classroom.theme.conv';
  if (th === 'hospital') return 'classroom.theme.hospital';
  if (th === 'subway') return 'classroom.theme.subway';
  return 'classroom.theme.cafe';
}

function makeStampId(sid, cls, week) {
  const rnd = Math.floor(Math.random() * 36 ** 4).toString(36);
  const raw = `st_${sid || 'guest'}_${cls}_w${week}_${Date.now().toString(36)}${rnd}`;
  return raw.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 110);
}

/**
 * 시험을 마친 play 기록을 교실 스탬프로 저장한다.
 * @returns {object|null} 저장한 스탬프(실패해도 절대 throw 하지 않는다)
 */
export function saveClassroomStamp(ctx, play = {}, extra = {}) {
  if (!ctx || !ctx.sid) return null;
  try {
    const total = Number(play.total) || 0;
    const correct = Number(play.correct) || 0;
    const wrong = Math.max(0, total - correct);
    const sp = readShadowPractice();
    const stamp = {
      id: makeStampId(ctx.sid, ctx.cls, ctx.week),
      sid: ctx.sid,
      cls: ctx.cls,
      week: Number(ctx.week) || 1,
      theme: normalizeClassroomTheme(ctx.theme),
      level: ctx.level || (ctx.cls === 'intermediate' ? 'inter' : 'beginner'),
      mode: extra.mode || play.mode || 'quiz',
      score: Number(play.score) || 0,
      correct,
      total,
      wrong_count: wrong,
      accuracy: total ? Math.round((correct / total) * 100) : 0,
      duration_ms: Number(play.durationMs) || 0,
      completed_at: new Date().toISOString(),
      source: 'malmun-3d-town',
      // 🔁 스피킹(쉐도우) 연습 누적 — korean-click-flow 학습 기록(0·3·6·12개월)에서 말하기 연습 횟수로 표시
      shadowAttempts: sp.shadowAttempts,
      shadowPassed: sp.shadowPassed,
      lastShadowAt: sp.lastShadowAt,
    };
    const q = readQueue();
    q.unshift(stamp);
    writeQueue(q);
    try { localStorage.setItem(KEYS.last, JSON.stringify(stamp)); } catch (_) {}
    return stamp;
  } catch (e) {
    console.warn('[classroom-bridge]', e);
    return null;
  }
}

export function listClassroomStamps() {
  return readQueue();
}
