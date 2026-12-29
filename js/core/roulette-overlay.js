// 말문클릭 3D 한국어 타운 — 🎡 한글 소리 룰렛 (가나다 휠) 3D 내부 오버레이 플레이 (₩0)
//
// · 3D 홈 「입문자 코너」· #/more 게임 메뉴 · 🕹️ PC방(arcade) 버튼을 누르면
//   이 사이트와 같은 출처의 게임(games/hangul-roulette.html · 원어민 MP3 140개 내장 · ~540KB)을
//   전체 화면 오버레이(iframe)로 띄운다. ✕ 닫기 → 오버레이만 닫고 3D 화면 그대로 복귀.
// · 3D BGM 은 오버레이가 열려 있는 동안 잠시 끄고(setOn(false)), 닫으면 원래 상태로 되돌린다.
// · 게임 완료(HANGUL_ROULETTE_COMPLETE postMessage) → 📊 통합 학생 이력(student_history · site:'malmun' · game:'hangul_roulette')
//   합산 + 이 기기 플레이 기록(store.savePlay).
// · ⭐ 140칸 도장(HANGUL_ROULETTE_STAMP) → localStorage(같은 출처라 게임과 공유) + student_history/{key}.hangul_stamps 병합 저장.
// · 마이크 미지원 환경은 게임 안에서 친절 안내 + '직접 체크' 대체 버튼으로 처리한다(크래시 0).
// · 유료 API 0원 · 외부 요청 0 (같은 출처 정적 파일만).
import { toast } from './ui.js';
import * as store from './store.js';
import { t, getLang } from './i18n.js';
import {
  recordLingoHistory,
  connectKeyFromAuth,
  saveHangulStamps,
  readHangulStamps,
  getLocalHangulStamps,
  getLingoHistoryKey,
} from './lingo-history.js?v=20261229-roulettecourse1';

const SITE = 'malmun';
const FILE = 'games/hangul-roulette.html';
const GAME_KEY = 'hangul_roulette';
const STYLE_ID = 'rlt3d-style';
const CSS = `
.rl3d{position:fixed; inset:0; z-index:9999; display:flex; flex-direction:column; background:#e0edff; color:#0f2557}
.rl3d-bar{display:flex; align-items:center; gap:6px; padding:5px 8px; min-height:46px; flex:none;
  background:linear-gradient(180deg,#2563eb,#1d4ed8); color:#fff; box-shadow:0 2px 8px rgba(29,78,216,.35)}
.rl3d-ttl{flex:1; min-width:0; font-weight:900; font-size:15px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; padding:0 4px}
.rl3d-btn{border:1.5px solid rgba(255,255,255,.45); background:rgba(255,255,255,.16); color:#fff; font:inherit; font-weight:900; font-size:14px;
  border-radius:12px; min-height:36px; padding:0 12px; cursor:pointer; white-space:nowrap; flex:none; touch-action:manipulation}
.rl3d-btn:active{transform:translateY(1px)}
.rl3d-x{background:linear-gradient(180deg,#ff8f80,#e5484d); border-color:#ffb3aa; color:#fff}
.rl3d-frame{flex:1; width:100%; border:0; display:block; min-height:0; background:#e0edff}
.rl3d-toast{position:fixed; left:50%; bottom:18px; transform:translateX(-50%); z-index:10001; background:rgba(6,78,59,.95); color:#ecfdf5;
  border:1.5px solid rgba(110,231,183,.7); border-radius:999px; padding:9px 18px; font-weight:900; font-size:13.5px; white-space:nowrap;
  box-shadow:0 10px 26px rgba(0,0,0,.4); pointer-events:none}
.rl3d-toast[hidden]{display:none}
html.rl3d-open, html.rl3d-open body{overflow:hidden !important}
/* 홈 입문자 코너 · 게임 메뉴 입구 카드 */
.rlt-entry{position:relative; margin-top:18px; display:flex; align-items:center; gap:18px; padding:22px 26px; border-radius:26px; overflow:hidden;
  border:2px solid #93c5fd; background:linear-gradient(135deg,#eff6ff 0%,#dbeafe 52%,#bfdbfe 100%); box-shadow:0 12px 30px rgba(37,99,235,.18)}
.rlt-entry-glow{position:absolute; right:-60px; top:-70px; width:240px; height:240px; border-radius:50%;
  background:radial-gradient(circle, rgba(255,255,255,.9) 0%, rgba(255,255,255,0) 68%); pointer-events:none}
.rlt-entry-emoji{flex:0 0 auto; width:86px; height:86px; border-radius:26px; background:linear-gradient(145deg,#34d399,#059669);
  display:grid; place-items:center; font-size:46px; box-shadow:0 10px 22px rgba(5,150,105,.35)}
.rlt-entry-text{position:relative; flex:1 1 320px; min-width:0}
.rlt-entry-badge{display:inline-flex; align-items:center; gap:5px; padding:4px 11px; border-radius:999px; background:#fff; color:#065f46;
  border:1.5px solid #a7f3d0; font-weight:900; font-size:12px}
.rlt-entry-text h2{margin-top:6px; font-size:27px; letter-spacing:-.7px; color:#0f2557}
.rlt-entry-text p{margin-top:4px; font-size:14px; font-weight:700; color:#1e3a8a; line-height:1.5; word-break:keep-all}
.rlt-entry-meta{display:flex; flex-wrap:wrap; gap:6px 10px; margin-top:8px; font-size:12.5px; font-weight:800; color:#1e40af}
.rlt-entry-cta{flex:0 0 auto; white-space:nowrap; background:linear-gradient(155deg,#34d399,#059669) !important; border-color:#059669 !important; color:#fff !important}
@media (max-width:640px){
  .rlt-entry{flex-direction:column; align-items:flex-start; gap:12px; padding:18px 18px}
  .rlt-entry-emoji{width:64px; height:64px; font-size:34px; border-radius:20px}
  .rlt-entry-text h2{font-size:22px}
  .rlt-entry-cta{width:100%; justify-content:center}
}
/* 게임 메뉴(more) 카드 버튼 */
button.more-card{font:inherit; text-align:left; cursor:pointer; width:100%; padding:0}
.zn-lingo-btn.rlt{border-color:#93c5fd; background:linear-gradient(135deg,#eff6ff,#dbeafe); color:#0f2557}
`;

const st = {
  open: false, el: null, frame: null, prevBgm: false,
  bound: false, last: null, rewardTimer: 0, ready: false, cloud: null, saveTimer: 0,
};

function ensureStyle() {
  try {
    if (document.getElementById(STYLE_ID)) return;
    const s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  } catch (_) {}
}
ensureStyle();

function pause3dBgm() {
  try {
    if (window.__bgm && typeof window.__bgm.isOn === 'function' && window.__bgm.isOn()) {
      st.prevBgm = true;
      window.__bgm.setOn(false);
    } else {
      st.prevBgm = false;
    }
  } catch (_) { st.prevBgm = false; }
}
function restore3dBgm() {
  try {
    if (st.prevBgm && window.__bgm && typeof window.__bgm.setOn === 'function') window.__bgm.setOn(true);
  } catch (_) {}
  st.prevBgm = false;
}

function showOverlayToast(msg) {
  try {
    const el = st.el && st.el.querySelector('.rl3d-toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(st.rewardTimer);
    st.rewardTimer = setTimeout(() => { if (el) el.hidden = true; }, 3600);
  } catch (_) {}
}

function postToFrame(msg) {
  try {
    if (st.frame && st.frame.contentWindow && st.open) {
      st.frame.contentWindow.postMessage(msg, location.origin || '*');
    }
  } catch (_) {}
}

function scheduleCloudSave() {
  if (st.saveTimer) clearTimeout(st.saveTimer);
  st.saveTimer = setTimeout(async () => {
    st.saveTimer = 0;
    try {
      const local = getLocalHangulStamps();
      if (!Object.keys(local).length) return;
      await saveHangulStamps(local);
    } catch (_) {}
  }, 1200);
}

async function loadCloudAndSend() {
  try {
    connectKeyFromAuth();
    const key = getLingoHistoryKey();
    if (!key) return;
    const cloud = await readHangulStamps(key);
    if (cloud && Object.keys(cloud).length) {
      st.cloud = cloud;
      if (st.open && st.frame) postToFrame({ type: 'HANGUL_ROULETTE_STAMPS', stamps: cloud });
    }
  } catch (_) {}
}

async function onComplete(d) {
  try {
    const mode = d && d.mode === 'repeat' ? 'repeat' : 'quiz';
    const total = Math.max(1, Number(d && d.total) || 10);
    const correct = Math.max(0, Math.min(total, Number(d && d.correct) || 0));
    const wrong = Math.max(0, total - correct);
    const accuracy = Number.isFinite(Number(d && d.accuracy)) ? Math.max(0, Math.min(100, Math.round(Number(d.accuracy)))) : Math.round((correct / total) * 100);
    const durationSec = Math.max(1, Math.round(Number(d && d.durationSec) || 60));
    const score = Number.isFinite(Number(d && d.score)) ? Number(d.score) : correct * 10;
    const wrongItems = Array.isArray(d && d.wrongItems)
      ? d.wrongItems.filter(Boolean).map((w) => ({ item: String(w.item || ''), answer: String(w.answer || ''), given: String(w.given || '') })).slice(0, 40)
      : [];

    // 1) 이 기기 3D 플레이 기록 (기존 store.savePlay 형식 그대로 — 싹 정리·방탈출·링고 기록과 같은 목록)
    try {
      const now = new Date();
      const startedAt = new Date(now.getTime() - durationSec * 1000).toISOString();
      store.savePlay({
        id: 'rl' + now.getTime().toString(36),
        roomCode: 'HANGUL-' + (mode === 'repeat' ? 'SAY' : 'QUIZ'),
        learner: store.getSavedName() || '',
        level: mode,
        place: 'arcade',
        goal: total,
        stamps: total,
        score,
        correct,
        total,
        questions: total,
        durationMs: durationSec * 1000,
        completed: true,
        startedAt,
        endedAt: now.toISOString(),
        answers: [],
        attempts: wrong,
        mode: GAME_KEY,
        hintsUsed: 0,
      });
    } catch (_) {}

    // 2) 📊 통합 학생 이력(student_history/{key}) 합산 — 4개 사이트 공용 문서
    let res = { ok: false };
    try {
      connectKeyFromAuth();
      res = await recordLingoHistory({
        site: SITE,
        game: GAME_KEY,
        minutes: Math.max(1, Math.round(durationSec / 60)),
        score,
        total,
        accuracy,
        wrongItems,
        at: new Date().toISOString(),
      });
    } catch (_) {}

    st.last = {
      at: new Date().toISOString(), game: GAME_KEY, kind: 'hangul-roulette', mode, site: SITE,
      score, total, correct, accuracy, durationSec, history: res || { ok: false },
    };
    window.__roulette3dLast = st.last;
    try { window.dispatchEvent(new CustomEvent('roulette3d:complete', { detail: st.last })); } catch (_) {}
    showOverlayToast(t('rl.toast', { n: accuracy }));
  } catch (_) {}
}

function bindGlobal() {
  if (st.bound) return;
  st.bound = true;
  window.addEventListener('message', (e) => {
    try {
      if (!st.open || !st.frame || e.source !== st.frame.contentWindow) return;
      const d = e.data;
      if (!d || typeof d !== 'object') return;
      if (d.type === 'HANGUL_ROULETTE_READY') {
        st.ready = true;
        if (st.cloud) postToFrame({ type: 'HANGUL_ROULETTE_STAMPS', stamps: st.cloud });
        loadCloudAndSend();
        return;
      }
      if (d.type === 'HANGUL_ROULETTE_STAMP') { scheduleCloudSave(); return; }
      if (d.type === 'HANGUL_ROULETTE_STAMPS' && d.stamps) { scheduleCloudSave(); return; }
      if (d.type === 'HANGUL_ROULETTE_COMPLETE') { onComplete(d); }
    } catch (_) {}
  });
  window.addEventListener('hashchange', () => { if (st.open) closeRoulette(); });
}

function frameSrc() {
  let base = '';
  try { base = new URL(FILE, document.baseURI).href; } catch (_) { base = FILE; }
  const lang = getLang() === 'ko' ? 'ko' : 'en';
  return `${base}?lang=${lang}&embed=1`;
}

/** 🎡 한글 소리 룰렛 오버레이 열기 */
export function openRoulette() {
  ensureStyle();
  bindGlobal();
  if (!st.open) {
    const el = document.createElement('div');
    el.className = 'rl3d';
    el.id = 'rl3d-root';
    el.setAttribute('data-testid', 'rl3d-overlay');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', t('rl.title'));
    el.innerHTML = `
      <div class="rl3d-bar">
        <span class="rl3d-ttl" data-testid="rl3d-title">${t('rl.title')}</span>
        <button type="button" class="rl3d-btn rl3d-x" data-act="close" data-testid="rl3d-close" aria-label="${t('rl.close')}">${t('rl.close')}</button>
      </div>
      <iframe class="rl3d-frame" data-testid="rl3d-frame" title="${t('rl.title')}" allow="autoplay; microphone; fullscreen"></iframe>
      <div class="rl3d-toast" data-testid="rl3d-reward" hidden></div>`;
    document.body.appendChild(el);
    st.el = el;
    st.frame = el.querySelector('iframe');
    st.frame.src = frameSrc();
    st.open = true;
    st.ready = false;
    document.documentElement.classList.add('rl3d-open');
    pause3dBgm();
    el.querySelector('[data-act="close"]').addEventListener('click', () => closeRoulette());
  } else if (st.frame) {
    st.frame.src = frameSrc();
  }
  return true;
}

/** ✕ 닫기 → 오버레이 제거 · 3D BGM 복원 · 3D 화면 그대로 */
export function closeRoulette() {
  if (!st.open) return;
  try {
    if (st.saveTimer) { clearTimeout(st.saveTimer); st.saveTimer = 0; }
    try { const local = getLocalHangulStamps(); if (Object.keys(local).length) saveHangulStamps(local); } catch (_) {}
    if (st.frame) st.frame.src = 'about:blank';
    if (st.el && st.el.parentNode) st.el.parentNode.removeChild(st.el);
  } catch (_) {}
  st.el = null; st.frame = null; st.open = false; st.ready = false;
  document.documentElement.classList.remove('rl3d-open');
  clearTimeout(st.rewardTimer);
  restore3dBgm();
}

export function isRouletteOpen() { return !!st.open; }

try {
  window.__roulette3d = {
    open: openRoulette,
    close: closeRoulette,
    isOpen: isRouletteOpen,
    last: () => st.last,
    site: SITE,
  };
} catch (_) {}
