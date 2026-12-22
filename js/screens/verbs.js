// 말문클릭 3D 한국어 타운 — 🎬 제자리 동사 액션 챌린지 (10팩 · 60동사 × 3시제 = 180표현 · verbs.json 확장형)
//
// · 걷기 0 — 3D 아바타가 제자리에서 "재사용 모션 템플릿 + 소품 교체"로 동사를 보여 줍니다.
// · 4단계 초간단 루프 (7살·처음 배우는 외국인도 한 화면에 큰 버튼 하나):
//     ① 👀 보고 👂 들어요 (0.75x 성우 + 동작)  →  ② 👀 보고 👆 골라요 (3개 보기)
//   → ③ 🧩 눌러서 순서대로 만들어요 (음절 블록 조립) → ④ 🎤 듣고 따라 말해요 (0.75x 쉐도우 · 2번 시도 후 듣고 넘어가기)
// · 시제 스위치: 상단 큰 3버튼 [지금 (현재) | 어제 ⏪ (과거) | 내일 ⏩ (미래)] — 단어·로마자·보기·음절 블록·따라 말하기가 전부 선택 시제로 자동 전환
// · 무료 오픈: 1팩(6동사)은 로그인 없이 100% 무료! 1팩 완료 후 [구글 1초 로그인으로 내 도장·기록 저장하기] 또는 잠긴 2~10팩을 누르면
//   "무료 구글 로그인 1번으로 2~10팩 전체 열려요!" 안내 → 무료 가입(Google)하면 2~10팩 60동사·180표현 전부 열림 + 진행도가 계정에 저장.
//   · 결제/유료 문구 없음. 100% 무료 가입.
// · 진행도: localStorage mm3d_verbs_progress_v1 (시제별 완료 동사) + kcf.shadow_practice.v1.verbStats + classroom-bridge 스탬프
// · 동사·팩 추가는 js/data/verbs.json 에 한 줄만 추가 (코드 수정 0).
import { t, pick, getLang, esc } from '../core/i18n.js';
import { header, bindHeader, footer, bindSource } from './common.js';
import { createEngine, THREE } from '../three/engine.js';
import { createAvatar } from '../three/avatar.js';
import { speak, stopSpeak } from '../core/tts.js';
import * as sfx from '../core/sfx.js';
import {
  readShadowPractice, bumpShadowPractice, readShadowFull, writeShadowFull,
  readVerbStats, writeVerbStats,
} from '../core/classroom-bridge.js';
import { getAuthUser, subscribeAuth, initAuth, signInGoogle, authErrorMessage, preloadGoogleSdk } from '../core/auth.js';
import { fetchVerbCloudDoc, saveVerbCloudDoc } from '../core/verb-account.js';
import { webzineUrl } from '../data/webzine-links.js';
import { toast, openModal, closeModal } from '../core/ui.js';

const V = '20261222-tense2';
const K_PROGRESS = 'mm3d_verbs_progress_v1';
const K_TENSE = 'mm3d_verbs_tense_v1';
const VERBS_JSON = new URL('../data/verbs.json', import.meta.url).href;
const SR = (typeof window !== 'undefined') && (window.SpeechRecognition || window.webkitSpeechRecognition);
const TENSES = ['present', 'past', 'future'];
const TENSE_PALETTE = {
  present: { bg: '#ffe9c6', fog: '#f7d9ae', floor: '#ffd08a', ring: '#ff9a3c', spark: '#fff3d0' },
  past: { bg: '#ecd9b8', fog: '#e2c7a0', floor: '#d9bd8e', ring: '#a9703a', spark: '#fff0d6' },
  future: { bg: '#d7f5ef', fog: '#c4eee6', floor: '#aee7db', ring: '#20a99a', spark: '#eafffb' },
};
let _dataCache = null;

// ---------- 도우미 ----------
export function normalizeTense(tn) { return TENSES.includes(tn) ? tn : 'present'; }
export function readVerbsTense() {
  try { return normalizeTense(localStorage.getItem(K_TENSE)); } catch (_) { return 'present'; }
}
function saveVerbsTense(tn) { try { localStorage.setItem(K_TENSE, normalizeTense(tn)); } catch (_) {} }
export function tenseOf(verb, tn) {
  if (!verb) return null;
  if (verb.tenses && verb.tenses[tn]) return verb.tenses[tn];
  return { ko: verb.ko || '', roman: verb.roman || '', syllables: verb.syllables || [], breaks: verb.breakAfter != null ? [verb.breakAfter] : [], blockDistractors: verb.blockDistractors || [] };
}
export function verbForm(verb, tn) { const tt = tenseOf(verb, tn); return tt ? (tt.ko || '') : ''; }
function verbSyllables(verb, tn) { const tt = tenseOf(verb, tn); return (tt && tt.syllables) || []; }
function verbBreaks(verb, tn) {
  const tt = tenseOf(verb, tn);
  if (tt && Array.isArray(tt.breaks)) return tt.breaks;
  if (verb && verb.breakAfter != null) return [verb.breakAfter];
  return [];
}
function verbBlockDistractors(verb, tn) { const tt = tenseOf(verb, tn); return (tt && tt.blockDistractors) || []; }

// ---------- 데이터 로드 (verbs.json) ----------
export async function loadVerbsData() {
  if (_dataCache) return _dataCache;
  const res = await fetch(`${VERBS_JSON}?v=${V}`, { cache: 'no-cache' });
  if (!res.ok) throw new Error('verbs_json_' + res.status);
  const data = await res.json();
  if (!data || !Array.isArray(data.packs)) throw new Error('verbs_json_invalid');
  data.packs = data.packs.slice().sort((a, b) => Number(a.id) - Number(b.id));
  _dataCache = data;
  return data;
}

// ---------- 진행률 저장 (익명 · localStorage · 시제별) ----------
function emptyProgress() {
  return { unlocked: 1, completed: {}, verbs: {}, tenseVerbs: { present: {}, past: {}, future: {} } };
}
export function readVerbsProgress() {
  try {
    const o = JSON.parse(localStorage.getItem(K_PROGRESS) || '{}') || {};
    const out = emptyProgress();
    out.unlocked = Math.max(1, Number(o.unlocked) || 1);
    out.completed = (o.completed && typeof o.completed === 'object') ? o.completed : {};
    out.verbs = (o.verbs && typeof o.verbs === 'object') ? o.verbs : {};
    // 예전(1~3팩 시절) 진행도 → present 로 이전
    Object.keys(out.verbs).forEach((pid) => {
      out.tenseVerbs.present[pid] = Array.isArray(out.verbs[pid]) ? [...new Set(out.verbs[pid])] : [];
    });
    const tv = o.tenseVerbs && typeof o.tenseVerbs === 'object' ? o.tenseVerbs : null;
    if (tv) {
      TENSES.forEach((tn) => {
        const src = tv[tn] && typeof tv[tn] === 'object' ? tv[tn] : {};
        Object.keys(src).forEach((pid) => {
          const arr = Array.isArray(src[pid]) ? src[pid].slice() : [];
          if (tn === 'present') out.tenseVerbs.present[pid] = [...new Set([...(out.tenseVerbs.present[pid] || []), ...arr])];
          else out.tenseVerbs[tn][pid] = [...new Set(arr)];
        });
      });
    }
    // 호환용 verbs = present 미러
    out.verbs = {};
    Object.keys(out.tenseVerbs.present).forEach((pid) => { out.verbs[pid] = out.tenseVerbs.present[pid].slice(); });
    return out;
  } catch (_) {
    return emptyProgress();
  }
}
export function resetVerbsProgress() {
  try { localStorage.removeItem(K_PROGRESS); } catch (_) {}
}
function saveProgress(p) {
  try { localStorage.setItem(K_PROGRESS, JSON.stringify(p)); return true; } catch (_) { return false; }
}

// ---------- verbStats 계산 (브리지 전달용) ----------
// { totalCompleted, totalVerbs: 60, packsCompleted, byTense: { present:{done,total}, past:{...}, future:{...} }, updatedAt }
export function computeVerbStats(prog, packsList) {
  const list = packsList || (Array.isArray(packsList) ? packsList : []);
  const totalVerbs = list.reduce((n, p) => n + ((p.verbs || []).length), 0);
  const byTense = {};
  let sum = 0;
  TENSES.forEach((tn) => {
    let done = 0;
    list.forEach((p) => {
      const ids = new Set((prog.tenseVerbs && prog.tenseVerbs[tn] && prog.tenseVerbs[tn][p.id]) || []);
      done += (p.verbs || []).filter((v) => ids.has(v.id)).length;
    });
    byTense[tn] = { done, total: totalVerbs };
    sum += done;
  });
  const packsCompleted = list.filter((p) => prog.completed && prog.completed[p.id] != null).length;
  return { totalCompleted: sum, totalVerbs, packsCompleted, byTense, updatedAt: new Date().toISOString() };
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pickMean(verb) {
  const m = (verb && verb.mean) || {};
  const lg = getLang();
  return m[lg] || m.en || m.ko || '';
}
function normKo(s) {
  return String(s || '').replace(/[\s.,!?~"'…·:;\-]/g, '');
}
function levDist(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}
function matchSay(heard, target) {
  const h = normKo(heard), g = normKo(target);
  if (!h) return false;
  if (h.includes(g)) return true;
  if (g.includes(h) && h.length >= Math.max(2, g.length - 1)) return true;
  const d = levDist(h, g);
  if (1 - d / Math.max(h.length, g.length, 1) >= 0.6) return true;
  // 받침 발음 변형 여유 (먹어요 → 머거요 등): 앞부분만 같아도 통과
  const stem = g.replace(/요$/, '');
  if (stem.length >= 2 && h.startsWith(stem.slice(0, stem.length - 1))) return true;
  return false;
}

// =====================================================================
export function mountVerbs(root, { rerender, query = {} } = {}) {
  let cancelled = false;
  let data = null;
  let packs = [];
  let verbById = {};
  let engine = null, avatar = null;
  let stageFloor = null, stageRing = null, stageSpark = null;
  let recog = null, listening = false;
  let idleTimer = 0, sayTimer = 0;
  let cloudTimer = 0;
  let offAuth = null;
  let loginSyncPromise = null;
  let stepTimers = [];

  const state = {
    view: 'select',            // select | play | done
    pack: null,
    queue: [],                 // [{ verb, repeat }]
    qi: 0,
    step: 1,
    current: null,
    busy: false,
    stepDone: false,
    slotIdx: 0,
    tiles: [],
    sayTries: 0,
    missedIds: new Set(),
    sessionDone: new Set(),
    sessionDoneByTense: {},
    tense: readVerbsTense(),
    loggedIn: !!getAuthUser(),
    syncedUid: '',
    authBusy: false,
    loginError: '',
    saveCardDismissed: false,
  };

  function later(fn, ms) {
    const id = setTimeout(() => { if (!cancelled) fn(); }, ms);
    stepTimers.push(id);
    return id;
  }
  function clearStepTimers() { stepTimers.forEach(clearTimeout); stepTimers = []; }
  function clearIdle() { if (idleTimer) { clearTimeout(idleTimer); idleTimer = 0; } }

  // ---------- 첫 골격 ----------
  root.innerHTML = `
  ${header('verbs')}
  <div class="wrap vb-wrap tense-${state.tense}">
    <section id="vb-select" class="vb-select">
      <div class="vb-loading"><span class="vb-loading-emoji" aria-hidden="true">🎬</span><p>${esc(t('vb.loading'))}</p></div>
    </section>
    <section id="vb-play" class="vb-play" hidden></section>
  </div>
  ${footer()}`;
  bindHeader(root, { rerender });
  bindSource(root);
  root.querySelector('#vb-play').addEventListener('pointerdown', () => armIdleHint(), true);

  // ---------- 로딩 ----------
  (async () => {
    try {
      data = await loadVerbsData();
      if (cancelled) return;
      packs = data.packs;
      verbById = {};
      packs.forEach((p) => (p.verbs || []).forEach((v) => { verbById[v.id] = v; }));
      renderSelect();
      // 로그인 상태로 돌아온 경우: 계정 기록 합치기 (비로그인이면 아무 일도 안 함)
      initAuth().then(() => {
        const u = getAuthUser();
        if (u && !cancelled) handleLoggedIn(u).catch(() => {});
      }).catch(() => {});
      const wantPack = Number(query.pack);
      if (wantPack && canOpenPack(packs.find((p) => p.id === wantPack))) startPack(wantPack);
    } catch (e) {
      if (cancelled) return;
      console.warn('[verbs] load failed', e);
      const sel = root.querySelector('#vb-select');
      if (sel) {
        sel.innerHTML = `<div class="vb-error"><span aria-hidden="true">😢</span><p>${esc(t('vb.loadError'))}</p><button type="button" class="btn btn-amber" id="vb-retry">${esc(t('vb.retry'))}</button></div>`;
        sel.querySelector('#vb-retry')?.addEventListener('click', () => { location.reload(); });
      }
    }
  })();

  // ---------- 로그인(무료 가입) · 계정 동기화 ----------
  offAuth = subscribeAuth((u) => {
    const uid = (u && u.uid) || '';
    const prev = state.loggedIn;
    state.loggedIn = !!uid;
    if (uid) {
      if (data && packs.length && uid !== state.syncedUid) handleLoggedIn(u).catch(() => {});
    } else {
      state.syncedUid = '';
      if (prev) refreshAfterAuthChange();
    }
  });

  function canOpenPack(pack) {
    if (!pack) return false;
    if (getAuthUser()) return true; // 무료 구글 로그인 = 2~10팩 전체 오픈
    return Number(pack.id) === 1;    // 비로그인 = 1팩 무료
  }

  function completedVerbIds(pr) {
    const set = new Set();
    packs.forEach((p) => TENSES.forEach((tn) => ((pr.tenseVerbs && pr.tenseVerbs[tn] && pr.tenseVerbs[tn][p.id]) || []).forEach((id) => set.add(id))));
    const out = [];
    packs.forEach((p) => (p.verbs || []).forEach((v) => { if (set.has(v.id) && !out.includes(v.id)) out.push(v.id); }));
    return out;
  }

  function buildCloudPayload(pr, uid) {
    const sh = readShadowFull();
    return {
      schema: 1,
      uid: uid || '',
      site: 'malmun-3d-town',
      updatedAt: new Date().toISOString(),
      progress: { unlocked: pr.unlocked, completed: pr.completed, verbs: pr.verbs, tenseVerbs: pr.tenseVerbs },
      shadowAttempts: sh.shadowAttempts,
      shadowPassed: sh.shadowPassed,
      lastShadowAt: sh.lastShadowAt || null,
      verbStats: computeVerbStats(pr, packs),
      completedVerbs: completedVerbIds(pr),
    };
  }

  function mergeProgress(local, remote) {
    const r = remote && typeof remote === 'object' ? remote : {};
    const out = emptyProgress();
    out.unlocked = Math.max(Number(local.unlocked) || 1, Number(r.unlocked) || 1);
    TENSES.forEach((tn) => {
      const l = (local.tenseVerbs && local.tenseVerbs[tn]) || {};
      const rr = (r.tenseVerbs && r.tenseVerbs[tn]) || {};
      const keys = new Set([...Object.keys(l), ...Object.keys(rr)]);
      keys.forEach((k) => {
        out.tenseVerbs[tn][k] = [...new Set([...(Array.isArray(l[k]) ? l[k] : []), ...(Array.isArray(rr[k]) ? rr[k] : [])])];
      });
    });
    Object.keys(out.tenseVerbs.present).forEach((k) => { out.verbs[k] = out.tenseVerbs.present[k].slice(); });
    const ckeys = new Set([...Object.keys(local.completed || {}), ...Object.keys(r.completed || {})]);
    ckeys.forEach((k) => {
      const l = (local.completed || {})[k];
      const rr = (r.completed || {})[k];
      if (l && rr) {
        out.completed[k] = {
          ...rr, ...l,
          at: [l.at, rr.at].filter(Boolean).sort().slice(-1)[0] || l.at || rr.at,
        };
      } else out.completed[k] = l || rr;
    });
    return out;
  }

  function writeStatsFromProgress(pr) {
    const stats = computeVerbStats(pr, packs);
    writeVerbStats(stats);
    return stats;
  }

  async function pushCloud(pr) {
    const u = getAuthUser();
    if (!u || !u.uid) return { ok: false, status: 0 };
    return saveVerbCloudDoc(u.uid, buildCloudPayload(pr, u.uid));
  }
  function scheduleCloudPush() {
    if (!getAuthUser()) return;
    if (cloudTimer) clearTimeout(cloudTimer);
    cloudTimer = setTimeout(() => { cloudTimer = 0; if (cancelled) return; pushCloud(readVerbsProgress()).catch(() => {}); }, 600);
  }

  function handleLoggedIn(u) {
    if (!u || !u.uid) return Promise.resolve();
    if (loginSyncPromise) return loginSyncPromise;
    state.syncedUid = u.uid;
    loginSyncPromise = (async () => {
      state.loggedIn = true; state.authBusy = false; state.loginError = '';
      let pr = readVerbsProgress();
      const remote = await fetchVerbCloudDoc(u.uid).catch(() => null);
      if (remote && remote.progress && typeof remote.progress === 'object') pr = mergeProgress(pr, remote.progress);
      pr.unlocked = Math.max(pr.unlocked, packs.length); // 무료 가입만으로 2~10팩 60동사·180표현 전체 오픈
      saveProgress(pr);
      const loc = readShadowFull();
      const rAtt = Math.max(0, Number(remote && remote.shadowAttempts) || 0);
      const rPass = Math.max(0, Number(remote && remote.shadowPassed) || 0);
      const rLast = remote && remote.lastShadowAt ? String(remote.lastShadowAt) : '';
      writeShadowFull({
        shadowAttempts: Math.max(loc.shadowAttempts, rAtt),
        shadowPassed: Math.max(loc.shadowPassed, rPass),
        lastShadowAt: [loc.lastShadowAt, rLast].filter(Boolean).sort().slice(-1)[0] || null,
      });
      writeStatsFromProgress(pr);
      await pushCloud(pr).catch(() => {});
      state.saveCardDismissed = false;
      closeModal();
      try { toast(t('vb.loginSavedToast')); } catch (_) {}
      refreshAfterAuthChange();
    })().finally(() => { loginSyncPromise = null; });
    return loginSyncPromise;
  }

  function refreshAfterAuthChange() {
    if (cancelled) return;
    if (state.view === 'select') renderSelect();
    else if (state.view === 'done' && state.pack) renderDone(state.pack);
    else if (state.view === 'play') updateTenseUi();
  }

  function setLoginButtonsBusy(on) {
    document.querySelectorAll('#vb-save-login, #vb-modal-google').forEach((b) => {
      b.disabled = !!on;
      b.classList.toggle('busy', !!on);
      b.textContent = on ? t('vb.loggingIn') : t('vb.googleLoginBtn');
    });
  }

  async function onGoogleLogin() {
    if (state.authBusy) return;
    state.authBusy = true; state.loginError = '';
    setLoginButtonsBusy(true);
    try {
      preloadGoogleSdk();
      const res = await signInGoogle();
      if (res && res.redirecting) return; // 같은 탭 리다이렉트로 이어서 로그인
      const u = getAuthUser();
      if (!u) throw new Error('auth-failed');
      await handleLoggedIn(u);
      setLoginButtonsBusy(false);
    } catch (e) {
      state.authBusy = false;
      state.loginError = authErrorMessage(e);
      setLoginButtonsBusy(false);
      const errEl = document.querySelector('#modal-root #vb-modal-err') || root.querySelector('#vb-save-err');
      if (errEl) { errEl.textContent = state.loginError; errEl.hidden = false; }
      try { toast(state.loginError); } catch (_) {}
    }
  }

  function guestLoginModalHtml() {
    return `
      <button class="x" data-close aria-label="${esc(t('common.close'))}">✕</button>
      <div class="vb-login-modal" data-testid="vb-login-modal">
        <span class="vb-login-emoji" aria-hidden="true">🎁</span>
        <h3>${esc(t('vb.guestModalTitle'))}</h3>
        <p class="vb-login-lead">${esc(t('vb.guestModalDesc'))}</p>
        <button type="button" class="vb-google-btn" id="vb-modal-google" data-testid="vb-modal-google">${esc(t('vb.googleLoginBtn'))}</button>
        <p class="vb-login-note">${esc(t('vb.loginNote'))}</p>
        <p class="vb-login-err" id="vb-modal-err" data-testid="vb-login-err" hidden></p>
        <button type="button" class="vb-later-btn" data-close data-testid="vb-modal-later">${esc(t('vb.later'))}</button>
      </div>`;
  }
  function openGuestLoginModal() {
    openModal(guestLoginModalHtml(), {
      cls: 'vb-login-dialog',
      onMount: (m) => {
        m.querySelector('#vb-modal-google')?.addEventListener('click', onGoogleLogin);
      },
    });
    preloadGoogleSdk();
  }

  // =========================================================
  // 시제 스위치 (지금 · 어제 · 내일) — 7개국어
  // =========================================================
  function tenseBarHtml(where) {
    const btns = TENSES.map((tn) => `
      <button type="button" class="vb-tense-btn tb-${tn}${state.tense === tn ? ' on' : ''}" data-tense="${tn}" data-testid="vb-tense-${tn}" aria-pressed="${state.tense === tn ? 'true' : 'false'}">
        <span class="vb-tense-main">${esc(t('vb.tense.' + tn))}</span>
        <span class="vb-tense-sub">${esc(t('vb.tense.sub.' + tn))}</span>
      </button>`).join('');
    return `<div class="vb-tense-switch" role="group" aria-label="${esc(t('vb.tenseAria'))}" data-testid="vb-tense-switch-${where}">${btns}</div>`;
  }
  function bindTenseBar(container) {
    container.querySelectorAll('.vb-tense-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        try { sfx.sfxTap(); } catch (_) {}
        setTense(btn.dataset.tense);
      });
    });
  }
  function setTense(tn) {
    tn = normalizeTense(tn);
    if (state.tense === tn) return;
    state.tense = tn;
    saveVerbsTense(tn);
    if (state.view === 'select') { renderSelect(); return; }
    if (state.view === 'play' && state.current) {
      clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
      state.stepDone = false; state.busy = false; state.sayTries = 0;
      syncSessionDone();
      paintWord(state.current.verb);
      updateTenseUi();
      updateCount();
      const curStep = state.step;
      if (curStep === 1) renderStep1();
      else if (curStep === 2) renderStep2();
      else if (curStep === 3) renderStep3();
      else renderStep4();
    }
  }
  function updateTenseUi() {
    const wrap = root.querySelector('.vb-wrap');
    if (wrap) {
      wrap.classList.remove('tense-present', 'tense-past', 'tense-future');
      wrap.classList.add('tense-' + state.tense);
    }
    root.querySelectorAll('.vb-tense-btn').forEach((b) => {
      const on = b.dataset.tense === state.tense;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const pal = TENSE_PALETTE[state.tense] || TENSE_PALETTE.present;
    if (engine) {
      try {
        if (engine.scene.background && engine.scene.background.set) engine.scene.background.set(pal.bg);
        else engine.scene.background = new THREE.Color(pal.bg);
        if (engine.scene.fog) engine.scene.fog.color.set(pal.fog);
      } catch (_) {}
    }
    if (stageFloor) { try { stageFloor.material.color.set(pal.floor); } catch (_) {} }
    if (stageRing) { try { stageRing.material.color.set(pal.ring); } catch (_) {} }
    if (stageSpark) { try { stageSpark.color.set(pal.spark); } catch (_) {} }
    const badge = root.querySelector('#vb-tense-badge');
    if (badge) {
      if (state.tense === 'present') { badge.hidden = true; badge.textContent = ''; }
      else {
        badge.hidden = false;
        badge.textContent = t('vb.tense.badge.' + state.tense);
        badge.className = 'vb-tense-badge tb-' + state.tense;
      }
    }
  }

  // =========================================================
  // 팩 선택 화면
  // =========================================================
  function renderSelect() {
    state.view = 'select';
    leavePlay();
    const sel = root.querySelector('#vb-select');
    const play = root.querySelector('#vb-play');
    if (play) { play.hidden = true; play.innerHTML = ''; }
    if (sel) sel.hidden = false;
    if (!sel) return;
    const pr = readVerbsProgress();
    const sp = readShadowPractice();
    const loggedIn = !!getAuthUser();
    state.loggedIn = loggedIn;
    const user = getAuthUser();
    const totalVerbs = packs.reduce((n, p) => n + ((p.verbs || []).length), 0);
    const stats = computeVerbStats(pr, packs);
    const cards = packs.map((p) => {
      const unlocked = loggedIn ? true : Number(p.id) === 1;
      const guestLocked = !unlocked && Number(p.id) > 1;
      const guestHead = guestLocked && Number(p.id) === 2 && pr.completed && pr.completed[1] != null;
      const verbs = p.verbs || [];
      const doneIds = verbs.filter((v) => ((pr.tenseVerbs[state.tense] || {})[p.id] || []).includes(v.id)).length;
      const completedThis = verbs.length > 0 && doneIds === verbs.length;
      const completedAny = pr.completed[p.id] != null;
      const emojis = verbs.map((v) => `<span class="vb-mini-em" aria-hidden="true">${esc(v.emoji || '🎬')}</span>`).join('');
      return `
      <button type="button" class="vb-pack-card ${unlocked ? 'unlocked' : 'locked'}${completedThis ? ' done' : ''}${guestHead ? ' login-cta' : ''}" data-pack="${p.id}" data-testid="vb-pack-${p.id}" data-unlocked="${unlocked ? '1' : '0'}" data-guest-locked="${guestLocked ? '1' : '0'}" style="--vb-accent:${esc(p.color || '#ff9a3c')}">
        <span class="vb-pack-top">
          <span class="vb-pack-emoji" aria-hidden="true">${esc(p.emoji || '📦')}</span>
          <span class="vb-pack-no">${esc(t('vb.packLabel', { n: p.id }))}</span>
          <span class="vb-pack-flag" aria-hidden="true">${completedAny ? '🏆' : (unlocked ? '' : (guestHead ? '🎁' : '🔒'))}</span>
        </span>
        <b class="vb-pack-title">${esc(pick(p.title))}</b>
        <span class="vb-pack-sub">${esc(pick(p.subtitle))}</span>
        <span class="vb-pack-verbs">${unlocked ? emojis : '<span class="vb-pack-q">? ? ? ? ? ?</span>'}</span>
        <span class="vb-pack-foot">
          ${unlocked
            ? `<span class="vb-pack-done">${esc(t('vb.packProgress', { done: doneIds, total: verbs.length }))}</span>
               <span class="vb-pack-go">${esc(completedThis ? t('vb.replayPack') : t('vb.start'))}</span>`
            : `<span class="vb-pack-lockmsg">${esc(guestLocked ? t(guestHead ? 'vb.guestPackOpen' : 'vb.guestPackLock') : t('vb.locked'))}${guestLocked ? '' : ' · ' + esc(t('vb.lockedHint'))}</span>`}
        </span>
      </button>`;
    }).join('');
    const nextPack = packs.find((p) => p.id === pr.unlocked);
    const statusTxt = nextPack ? `${t('vb.packLabel', { n: nextPack.id })} · ${pick(nextPack.title)}` : t('vb.allClear');
    const expDone = TENSES.reduce((n, tn) => n + stats.byTense[tn].done, 0);
    sel.innerHTML = `
      <div class="vb-select-head">
        <a class="vb-back-home" href="#/">${esc(t('vb.backHome'))}</a>
        <span class="vb-badge">${esc(t('vb.homeBadge'))}</span>
        <h1>${esc(t('vb.homeTitle'))}</h1>
        <p class="vb-lead">${esc(t('vb.packsSub'))}</p>
        <div class="vb-flow" aria-hidden="true"><span>👀👂</span><i>→</i><span>👆</span><i>→</i><span>🧩</span><i>→</i><span>🎤</span></div>
        <div class="vb-select-tense">
          ${tenseBarHtml('select')}
          <p class="vb-tense-hint" data-testid="vb-tense-hint">${esc(t('vb.tenseHint'))}</p>
        </div>
        <div class="vb-select-meta">
          <span class="vb-meta-chip">🎯 ${esc(t('vb.verbsN', { n: totalVerbs }))}</span>
          <span class="vb-meta-chip">📚 ${esc(t('vb.expressionsDone', { done: expDone, total: totalVerbs * 3 }))}</span>
          <span class="vb-meta-chip">${esc(statusTxt)}</span>
          <span class="vb-meta-chip">${esc(t('vb.practiceCount', { n: sp.shadowAttempts || 0 }))}</span>
          ${loggedIn ? `<span class="vb-meta-chip vb-meta-account" data-testid="vb-account-chip">👤 ${esc(t('vb.accountChip', { name: (user && (user.displayName || user.email || 'Google')) || 'Google' }))}</span>` : ''}
        </div>
        ${!loggedIn ? `<p class="vb-free-note" data-testid="vb-free-note">${esc(t('vb.freeNote'))}</p>` : ''}
      </div>
      <div class="vb-pack-grid" data-testid="vb-pack-grid">${cards}</div>
      <div class="vb-select-foot">
        <a class="vb-study-link" href="${esc(webzineUrl('verb5'))}" target="_blank" rel="noopener" data-testid="vb-study-link">${esc(t('vb.studyMore'))}</a>
      </div>`;
    bindTenseBar(sel);
    updateTenseUi();
    sel.querySelectorAll('.vb-pack-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.pack);
        const p = packs.find((x) => x.id === id);
        if (!p) return;
        if (!canOpenPack(p)) {
          try { sfx.sfxTap(); } catch (_) {}
          openGuestLoginModal();
          return;
        }
        try { sfx.sfxTap(); } catch (_) {}
        startPack(id);
      });
    });
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  // =========================================================
  // 3D 무대 (제자리 · 걷기 없음 · WebGL 실패 시 2D 폴백)
  // =========================================================
  function disposeStage() {
    try { if (avatar) avatar.stop(); } catch (_) {}
    avatar = null;
    try { if (engine) engine.dispose(); } catch (_) {}
    engine = null; stageFloor = null; stageRing = null; stageSpark = null;
    root.querySelectorAll('.vb-canvas-host').forEach((n) => n.remove());
  }

  function buildStage() {
    const stage = root.querySelector('#vb-stage');
    if (!stage) return;
    stage.querySelectorAll('.vb-canvas-host').forEach((n) => n.remove());
    stage.classList.remove('vb-2d');
    const host = document.createElement('div');
    host.className = 'vb-canvas-host';
    stage.prepend(host);
    const pal = TENSE_PALETTE[state.tense] || TENSE_PALETTE.present;
    try {
      engine = createEngine(host);
      engine.scene.background = new THREE.Color(pal.bg);
      if (engine.scene.fog) engine.scene.fog.color.set(pal.fog);
      engine.camera.fov = 38;
      engine.camera.updateProjectionMatrix();
      engine.camera.position.set(0, 1.06, 3.75);
      engine.camera.lookAt(0, 0.94, 0);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(1.42, 48), new THREE.MeshStandardMaterial({ color: pal.floor, roughness: 0.85 }));
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.position.y = 0.002;
      engine.scene.add(floor); stageFloor = floor;
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.56, 48), new THREE.MeshBasicMaterial({ color: pal.ring, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.005;
      engine.scene.add(ring); stageRing = ring;
      const spark = new THREE.PointLight(pal.spark, 10, 9, 2);
      spark.position.set(0, 2.3, 2.3);
      engine.scene.add(spark); stageSpark = spark;
      avatar = createAvatar({ shirt: '#e2624a' });
      avatar.root.position.set(0, 0, 0);
      avatar.root.rotation.y = 0;
      engine.scene.add(avatar.root);
      engine.onUpdate((dt, tm) => { if (avatar) avatar.update(dt, tm); });
      root.querySelector('#vb-fallback')?.setAttribute('hidden', '');
      stage.classList.add('has-3d');
    } catch (e) {
      console.warn('[verbs] WebGL unavailable — 2D fallback', e && e.message);
      engine = null; avatar = null; stageFloor = null; stageRing = null; stageSpark = null;
      host.remove();
      stage.classList.add('vb-2d');
      const fb = root.querySelector('#vb-fallback');
      if (fb) fb.hidden = false;
    }
    updateTenseUi();
  }

  function fallbackMotion(verb) {
    const em = root.querySelector('#vb-fallback-emoji');
    const fb = root.querySelector('#vb-fallback');
    if (!em || !fb) return;
    em.textContent = (verb && verb.emoji) || '🎉';
    fb.classList.remove('vb-fb-anim');
    void fb.offsetWidth;
    fb.classList.add('vb-fb-anim');
  }

  function playVerbMotion(verb, { voice = false } = {}) {
    if (!verb) return;
    if (avatar) avatar.playTemplate(verb.motionTemplate, verb.prop || 'none');
    else fallbackMotion(verb);
    if (voice) { try { speak(verbForm(verb, state.tense), { rate: 0.75 }); } catch (_) {} }
  }

  function burstConfetti() {
    const el = root.querySelector('#vb-confetti');
    if (!el) return;
    const colors = ['#ffcf5a', '#ff8a2a', '#2fd28c', '#60a5fa', '#ff6fa5', '#a78bfa'];
    el.innerHTML = '';
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('i');
      s.style.left = `${Math.random() * 100}%`;
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = `${Math.random() * 0.35}s`;
      s.style.setProperty('--vb-x', `${(Math.random() * 2 - 1) * 90}px`);
      el.appendChild(s);
    }
    later(() => {
      root.querySelectorAll('.vb-confetti').forEach((e2) => { e2.innerHTML = ''; });
    }, 2300);
  }

  function celebrateAvatar() {
    if (avatar) {
      avatar.playTemplate('HAPPY_LAUGH', 'none', { speed: 1.3 });
      later(() => { if (avatar && avatar.animName === 'tpl_HAPPY_LAUGH') avatar.stop(); }, 1200);
    } else {
      fallbackMotion({ emoji: '🎉' });
    }
    burstConfetti();
  }

  // =========================================================
  // 팩 시작 · 진행
  // =========================================================
  function leavePlay() {
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    state.busy = true;
    disposeStage();
  }

  function syncSessionDone() {
    if (!state.pack || !state.sessionDoneByTense) return;
    if (state.sessionDoneByTense[state.tense]) state.sessionDone = new Set(state.sessionDoneByTense[state.tense]);
  }

  function startPack(packId) {
    const pack = packs.find((p) => p.id === packId);
    if (!pack || !canOpenPack(pack)) return;
    leavePlay();
    state.view = 'play';
    state.pack = pack;
    state.queue = (pack.verbs || []).map((v) => ({ verb: v, repeat: false }));
    state.qi = 0;
    state.step = 1;
    state.current = null;
    state.busy = false;
    state.stepDone = false;
    state.sayTries = 0;
    state.missedIds = new Set();
    state.sessionDone = new Set();
    state.sessionDoneByTense = {};
    const pr = readVerbsProgress();
    TENSES.forEach((tn) => { state.sessionDoneByTense[tn] = new Set((pr.tenseVerbs[tn][packId] || [])); });
    syncSessionDone();

    const sel = root.querySelector('#vb-select');
    const play = root.querySelector('#vb-play');
    sel.hidden = true;
    play.hidden = false;
    play.innerHTML = `
      <div class="vb-top">
        <button type="button" class="vb-exit" id="vb-exit" data-testid="vb-exit">${esc(t('vb.exit'))}</button>
        <div class="vb-top-mid">
          <span class="vb-pack-chip" style="--vb-accent:${esc(pack.color || '#ff9a3c')}">${esc(pack.emoji || '📦')} ${esc(t('vb.packLabel', { n: pack.id }))} ${esc(pick(pack.title))}</span>
          <span class="vb-count" id="vb-count" data-testid="vb-count"></span>
        </div>
        <div class="vb-step-dots" id="vb-step-dots" aria-hidden="true"><i data-s="1"></i><i data-s="2"></i><i data-s="3"></i><i data-s="4"></i></div>
      </div>
      <div class="vb-play-tense">${tenseBarHtml('play')}</div>
      <div class="vb-grid">
        <div class="vb-stage-col">
          <div class="vb-stage" id="vb-stage" data-testid="vb-stage">
            <div class="vb-word" id="vb-word" data-testid="vb-word">
              <span class="vb-word-emoji" id="vb-word-emoji" aria-hidden="true">🎬</span>
              <b class="vb-word-ko" id="vb-word-ko" data-testid="vb-word-ko"></b>
              <span class="vb-word-roman" id="vb-word-roman" data-testid="vb-word-roman"></span>
              <span class="vb-word-mean" id="vb-word-mean" data-testid="vb-word-mean"></span>
            </div>
            <div class="vb-repeat-badge" id="vb-repeat-badge" data-testid="vb-repeat-badge" hidden>${esc(t('vb.repeatBadge'))}</div>
            <div class="vb-tense-badge" id="vb-tense-badge" data-testid="vb-tense-badge" hidden></div>
            <div class="vb-fallback" id="vb-fallback" hidden><span class="vb-fallback-emoji" id="vb-fallback-emoji">🎬</span></div>
            <div class="vb-confetti" id="vb-confetti" aria-hidden="true"></div>
          </div>
        </div>
        <div class="vb-side-col">
          <div class="vb-hint" id="vb-hint" data-testid="vb-hint"></div>
          <div class="vb-panel" id="vb-panel" data-testid="vb-panel"></div>
          <div class="vb-status" id="vb-status" data-testid="vb-status" aria-live="polite"></div>
        </div>
      </div>`;
    play.querySelector('#vb-exit').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} renderSelect(); });
    bindTenseBar(play);
    buildStage();
    showEntry(0);
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  function paintWord(verb) {
    const qEmoji = root.querySelector('#vb-word-emoji');
    const qRoman = root.querySelector('#vb-word-roman');
    const qMean = root.querySelector('#vb-word-mean');
    const qKo = root.querySelector('#vb-word-ko');
    const tf = tenseOf(verb, state.tense) || {};
    if (qEmoji) qEmoji.textContent = verb.emoji || '🎬';
    if (qKo) qKo.textContent = tf.ko || verb.ko || '';
    if (qRoman) qRoman.textContent = tf.roman || verb.roman || '';
    if (qMean) qMean.textContent = pickMean(verb);
  }
  function updateCount() {
    const count = root.querySelector('#vb-count');
    if (!count || !state.pack) return;
    const total = (state.pack.verbs || []).length;
    const done = Math.min(total, state.sessionDone.size);
    count.textContent = `${done} / ${total}`;
  }

  function showEntry(i) {
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    state.qi = i;
    if (i >= state.queue.length) { finishPack(); return; }
    state.current = state.queue[i];
    state.busy = false;
    state.stepDone = false;
    state.sayTries = 0;
    const cur = state.current;
    const verb = cur.verb;
    paintWord(verb);
    const badge = root.querySelector('#vb-repeat-badge');
    if (badge) badge.hidden = !cur.repeat;
    updateCount();
    setStatus('', '');
    renderStep1();
  }

  function setWord(mode) {
    const w = root.querySelector('#vb-word');
    if (w) w.classList.toggle('quiz', mode !== 'full');
  }

  function setStepChrome(step, hintTxt) {
    state.step = step;
    const hint = root.querySelector('#vb-hint');
    if (hint) hint.textContent = hintTxt;
    root.querySelectorAll('#vb-step-dots i').forEach((el) => {
      const s = Number(el.dataset.s);
      el.classList.toggle('on', s <= step);
      el.classList.toggle('cur', s === step);
    });
    setStatus('', '');
  }

  function setStatus(text, cls) {
    const el = root.querySelector('#vb-status');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'vb-status' + (cls ? ' ' + cls : '');
  }

  function goStep(n) {
    if (cancelled) return;
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    state.busy = false;
    state.stepDone = false;
    if (n === 1) renderStep1();
    else if (n === 2) renderStep2();
    else if (n === 3) renderStep3();
    else if (n === 4) renderStep4();
  }

  // ---------- ① 👀 보고 👂 들어요 ----------
  function renderStep1() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    setWord('full');
    setStepChrome(1, t('vb.step1'));
    const panel = root.querySelector('#vb-panel');
    panel.innerHTML = `
      <button type="button" class="vb-mini-btn" id="vb-replay" data-testid="vb-replay">${esc(t('vb.replayMotion'))}</button>
      <button type="button" class="vb-big-btn vb-glow" id="vb-next" data-testid="vb-next">${esc(t('vb.next'))}</button>`;
    panel.querySelector('#vb-next').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} goStep(2); });
    panel.querySelector('#vb-replay').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} playVerbMotion(verb, { voice: true }); });
    playVerbMotion(verb, { voice: true });
    armIdleHint();
  }

  // ---------- ② 👀 보고 👆 골라요 ----------
  function renderStep2() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    setWord('quiz');
    setStepChrome(2, t('vb.step2'));
    const wrongIds = (verb.distractorIds || []).filter((id) => id !== verb.id && verbById[id]).slice(0, 2);
    const choices = shuffle([verb, ...wrongIds.map((id) => verbById[id])]);
    const panel = root.querySelector('#vb-panel');
    panel.innerHTML = `
      <div class="vb-picks" role="group" aria-label="${esc(t('vb.step2'))}">
        ${choices.map((v) => `<button type="button" class="vb-pick" data-vid="${esc(v.id)}" data-testid="vb-chip">${esc(verbForm(v, state.tense))}</button>`).join('')}
      </div>
      <button type="button" class="vb-mini-btn" id="vb-replay" data-testid="vb-replay">${esc(t('vb.replayMotion'))}</button>`;
    panel.querySelectorAll('.vb-pick').forEach((chip) => chip.addEventListener('click', () => onPick(chip)));
    panel.querySelector('#vb-replay').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} playVerbMotion(verb); });
    playVerbMotion(verb); // 소리 없이 동작만 다시 보여 줌
    armIdleHint();
  }

  function onPick(chip) {
    if (state.step !== 2 || state.busy || state.stepDone) return;
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    const chips = [...root.querySelectorAll('#vb-panel .vb-pick')];
    if (chip.dataset.vid === verb.id) {
      state.stepDone = true; state.busy = true;
      clearIdle();
      chips.forEach((c) => { c.disabled = true; });
      chip.classList.add('correct');
      try { sfx.sfxCorrect(); } catch (_) {}
      setStatus(t('vb.correct'), 'ok');
      celebrateAvatar();
      try { speak(verbForm(verb, state.tense), { rate: 0.75 }); } catch (_) {}
      later(() => { if (state.step === 2 && state.stepDone) goStep(3); }, 1250);
      return;
    }
    // 오답 → 정답 칩을 빛나게 (혼내지 않는 힌트) · 틀린 동사는 팩 끝에서 한 번 더
    state.missedIds.add(verb.id);
    chip.classList.remove('wrong'); void chip.offsetWidth; chip.classList.add('wrong');
    try { sfx.sfxWrong(); } catch (_) {}
    setStatus(t('vb.wrongPick'), 'no');
    const right = chips.find((c) => c.dataset.vid === verb.id);
    if (right) right.classList.add('hint-glow');
    armIdleHint();
  }

  // ---------- ③ 🧩 눌러서 순서대로 만들어요 (음절 블록 조립 · 선택 시제 자동 반영) ----------
  function renderStep3() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    setWord('quiz');
    setStepChrome(3, t('vb.step3'));
    const syl = verbSyllables(verb, state.tense);
    const breaks = verbBreaks(verb, state.tense);
    const dist = verbBlockDistractors(verb, state.tense);
    state.slotIdx = 0;
    state.tiles = shuffle([
      ...syl.map((s, i) => ({ id: 's' + i, text: s, ok: true })),
      ...dist.map((s, i) => ({ id: 'd' + i, text: s, ok: false })),
    ]);
    const panel = root.querySelector('#vb-panel');
    panel.innerHTML = `
      <div class="vb-slots" id="vb-slots" data-testid="vb-slots" data-tense="${state.tense}" data-ko="${esc(verbForm(verb, state.tense))}">
        ${syl.map((s, i) => `<span class="vb-slot${i === 0 ? ' active' : ''}${breaks.includes(i) ? ' brk' : ''}" data-i="${i}" data-testid="vb-slot"></span>`).join('')}
      </div>
      <div class="vb-tiles" id="vb-tiles">
        ${state.tiles.map((tl, i) => `<button type="button" class="vb-tile" data-ti="${i}" data-testid="vb-tile">${esc(tl.text)}</button>`).join('')}
      </div>
      <div class="vb-next-row" id="vb-next-row"></div>
      <button type="button" class="vb-mini-btn" id="vb-replay" data-testid="vb-replay">${esc(t('vb.replayMotion'))}</button>`;
    panel.querySelectorAll('.vb-tile').forEach((btn) => btn.addEventListener('click', () => onTile(btn)));
    panel.querySelector('#vb-replay').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} playVerbMotion(verb); });
    playVerbMotion(verb); // 동작을 보고 블록을 조립
    armIdleHint();
  }

  function onTile(btn) {
    if (state.step !== 3 || state.busy || state.stepDone) return;
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    const syl = verbSyllables(verb, state.tense);
    const tile = state.tiles[Number(btn.dataset.ti)];
    if (!tile || btn.disabled) return;
    const need = syl[state.slotIdx];
    const slot = root.querySelector(`#vb-slots .vb-slot[data-i="${state.slotIdx}"]`);
    if (tile.text === need) {
      clearIdle();
      btn.disabled = true; btn.classList.add('used');
      if (slot) { slot.textContent = tile.text; slot.classList.add('filled'); slot.classList.remove('active'); }
      state.slotIdx += 1;
      try { sfx.sfxTap(); } catch (_) {}
      root.querySelectorAll('#vb-tiles .hint-glow').forEach((b) => b.classList.remove('hint-glow'));
      const nextSlot = root.querySelector(`#vb-slots .vb-slot[data-i="${state.slotIdx}"]`);
      if (nextSlot) nextSlot.classList.add('active');
      if (state.slotIdx >= syl.length) {
        state.stepDone = true; state.busy = true;
        try { sfx.sfxCorrect(); } catch (_) {}
        setStatus(t('vb.blockDone'), 'ok');
        celebrateAvatar();
        try { speak(verbForm(verb, state.tense), { rate: 0.75 }); } catch (_) {}
        const row = root.querySelector('#vb-next-row');
        if (row) row.innerHTML = `<button type="button" class="vb-big-btn vb-glow" id="vb-next" data-testid="vb-next">${esc(t('vb.next'))}</button>`;
        root.querySelector('#vb-next')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} goStep(4); });
        later(() => { if (state.step === 3 && state.stepDone) goStep(4); }, 3200);
        return;
      }
      armIdleHint();
      return;
    }
    // 틀린 블록 → 슬롯 흔들림 + 맞는 블록 자동 발광
    state.missedIds.add(verb.id);
    btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong');
    if (slot) { slot.classList.remove('shake'); void slot.offsetWidth; slot.classList.add('shake'); }
    try { sfx.sfxWrong(); } catch (_) {}
    setStatus(t('vb.blockWrong'), 'no');
    const allTiles = [...root.querySelectorAll('#vb-tiles .vb-tile')];
    const right = allTiles.find((b) => !b.disabled && b.textContent === need);
    allTiles.forEach((b) => b.classList.remove('hint-glow'));
    if (right) right.classList.add('hint-glow');
    armIdleHint();
  }

  // ---------- ④ 🎤 듣고 따라 말해요 (0.75x 쉐도우) ----------
  function renderStep4() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    setWord('full');
    setStepChrome(4, t('vb.step4'));
    state.sayTries = 0;
    const panel = root.querySelector('#vb-panel');
    panel.innerHTML = `
      <button type="button" class="vb-big-btn vb-glow vb-mic-btn" id="vb-mic" data-testid="vb-mic">${esc(t('vb.mic'))}</button>
      <button type="button" class="vb-mini-btn" id="vb-listen" data-testid="vb-listen">${esc(t('vb.listen'))}</button>
      <button type="button" class="vb-big-btn vb-glow vb-skip-btn" id="vb-skip" data-testid="vb-skip" hidden>${esc(t('vb.saySkip'))}</button>`;
    panel.querySelector('#vb-mic').addEventListener('click', startSay);
    panel.querySelector('#vb-listen').addEventListener('click', () => {
      try { sfx.sfxTap(); } catch (_) {}
      try { stopSpeak(); speak(verbForm(verb, state.tense), { rate: 0.75 }); } catch (_) {}
    });
    panel.querySelector('#vb-skip').addEventListener('click', skipSay);
    if (!SR) {
      panel.querySelector('#vb-mic').hidden = true;
      panel.querySelector('#vb-skip').hidden = false;
      setStatus(t('vb.sayNoSpeech'), 'no');
    }
    try { speak(verbForm(verb, state.tense), { rate: 0.75 }); } catch (_) {}
    armIdleHint();
  }

  function stopRecog() {
    if (sayTimer) { clearTimeout(sayTimer); sayTimer = 0; }
    if (recog) { try { recog.abort ? recog.abort() : recog.stop(); } catch (_) {} }
    recog = null; listening = false;
    setMicListening(false);
  }
  function setMicListening(on) {
    const mb = root.querySelector('#vb-mic');
    if (!mb) return;
    mb.classList.toggle('listening', !!on);
    mb.textContent = on ? t('vb.micListening') : t('vb.mic');
  }
  function showSkip() {
    const sk = root.querySelector('#vb-skip');
    if (!sk) return;
    sk.hidden = false;
    try { sk.scrollIntoView({ block: 'nearest' }); } catch (_) {}
  }
  function sayAttemptFail(heard) {
    if (state.view !== 'play' || state.step !== 4 || state.stepDone) return;
    try { bumpShadowPractice({ attempt: true, pass: false }); } catch (_) {}
    state.sayTries += 1;
    try { sfx.sfxWrong(); } catch (_) {}
    setStatus(heard ? `${t('vb.sayHeard', { s: heard })} · ${t('vb.sayTryAgain')}` : t('vb.sayTryAgain'), 'no');
    if (state.sayTries >= 2) showSkip();
    armIdleHint();
  }
  function startSay() {
    if (state.step !== 4 || state.stepDone) return;
    const cur = state.current;
    if (!cur) return;
    if (!SR) { showSkip(); return; }
    if (listening) { stopRecog(); return; }
    stopSpeak();
    try {
      const r = new SR();
      r.lang = 'ko-KR';
      r.interimResults = true;
      r.maxAlternatives = 3;
      r.continuous = false;
      recog = r;
      r._settled = false;
      r.onstart = () => { listening = true; setMicListening(true); };
      r.onresult = (ev) => {
        let finalText = '', interim = '';
        const alts = [];
        for (let i = 0; i < ev.results.length; i++) {
          const res = ev.results[i];
          for (let j = 0; j < res.length; j++) alts.push(res[j].transcript);
          if (res.isFinal) finalText += (res[0] && res[0].transcript) || '';
          else if (res[0] && res[0].transcript) interim += res[0].transcript;
        }
        const st = root.querySelector('#vb-status');
        if (interim && st && !finalText) st.textContent = `🎤 ${interim}`;
        if (finalText) { r._settled = true; finishSay(finalText.trim(), alts); }
      };
      r.onerror = (e) => {
        r._settled = true;
        const code = e && e.error;
        const wasListening = listening;
        stopRecog();
        if (state.view !== 'play' || state.step !== 4 || state.stepDone) return;
        if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture' || code === 'language-not-supported') {
          setStatus(t('vb.sayNoSpeech'), 'no');
          showSkip();
          return;
        }
        if (code === 'network') {
          setStatus(t('vb.sayNoSpeech'), 'no');
          showSkip();
          return;
        }
        if (code === 'no-speech' || wasListening || code === 'aborted') sayAttemptFail('');
      };
      r.onend = () => {
        if (recog === r || listening) { listening = false; recog = null; setMicListening(false); }
        if (!r._settled && !cancelled && state.view === 'play' && state.step === 4 && !state.stepDone) {
          r._settled = true;
          if (sayTimer) { clearTimeout(sayTimer); sayTimer = 0; }
          sayAttemptFail('');
        }
      };
      listening = true;
      setMicListening(true);
      r.start();
      if (sayTimer) clearTimeout(sayTimer);
      sayTimer = setTimeout(() => {
        if (listening && recog === r) {
          r._settled = true;
          stopRecog();
          if (state.view === 'play' && state.step === 4 && !state.stepDone) sayAttemptFail('');
        }
      }, 8000);
    } catch (e) {
      stopRecog();
      setStatus(t('vb.sayNoSpeech'), 'no');
      showSkip();
    }
  }
  function finishSay(said, alts = []) {
    if (state.step !== 4 || state.stepDone) return;
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    const target = verbForm(verb, state.tense);
    const list = [said, ...(Array.isArray(alts) ? alts : [])].filter(Boolean);
    const ok = list.some((s) => matchSay(s, target));
    if (sayTimer) { clearTimeout(sayTimer); sayTimer = 0; }
    if (recog) { try { recog.abort ? recog.abort() : recog.stop(); } catch (_) {} }
    recog = null; listening = false;
    setMicListening(false);
    if (!ok) { sayAttemptFail(said); return; }
    // 통과!
    state.stepDone = true; state.busy = true;
    clearIdle();
    try { bumpShadowPractice({ attempt: true, pass: true }); } catch (_) {}
    try { sfx.sfxCorrect(); } catch (_) {}
    setStatus(`${t('vb.sayHeard', { s: said })} · ${t('vb.sayPass')}`, 'ok');
    celebrateAvatar();
    later(() => { playVerbMotion(verb, { voice: true }); }, 700);
    later(() => { if (state.step === 4 && state.stepDone) completeCurrentVerb(); }, 1700);
  }
  function skipSay() {
    if (state.step !== 4 || state.stepDone) return;
    state.stepDone = true; state.busy = true;
    clearIdle(); clearStepTimers(); stopRecog(); stopSpeak();
    try { sfx.sfxTap(); } catch (_) {}
    try { bumpShadowPractice({ attempt: true, pass: false }); } catch (_) {}
    setStatus(t('vb.sayPass'), 'ok');
    celebrateAvatar();
    later(() => completeCurrentVerb(), 950);
  }

  // ---------- 4초 멈춤 도우미 (빛나는 힌트) ----------
  function armIdleHint() {
    clearIdle();
    if (cancelled || state.view !== 'play' || state.stepDone || state.busy) return;
    idleTimer = setTimeout(() => {
      idleTimer = 0;
      if (cancelled || state.view !== 'play' || state.stepDone || state.busy) return;
      const cur = state.current;
      if (!cur) return;
      const verb = cur.verb;
      if (state.step === 1) {
        playVerbMotion(verb, { voice: true });
      } else if (state.step === 2) {
        const chip = [...root.querySelectorAll('#vb-panel .vb-pick')].find((c) => c.dataset.vid === verb.id && !c.disabled);
        if (chip) chip.classList.add('hint-glow');
        playVerbMotion(verb);
      } else if (state.step === 3) {
        const need = verbSyllables(verb, state.tense)[state.slotIdx];
        const tiles = [...root.querySelectorAll('#vb-panel .vb-tile')];
        const right = tiles.find((b) => !b.disabled && b.textContent === need);
        tiles.forEach((b) => b.classList.remove('hint-glow'));
        if (right) right.classList.add('hint-glow');
        playVerbMotion(verb);
      } else if (state.step === 4) {
        const mic = root.querySelector('#vb-mic');
        const sk = root.querySelector('#vb-skip');
        if (sk && !sk.hidden) sk.classList.add('hint-glow');
        else if (mic && !mic.hidden) mic.classList.add('hint-glow');
      }
    }, 4000);
  }

  // ---------- 동사 1개 완료 → 다음 ----------
  function completeCurrentVerb() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    state.sessionDone.add(verb.id);
    // 진행률 즉시 저장 (익명 · localStorage · 시제별)
    const pr = readVerbsProgress();
    const tn = state.tense;
    if (!pr.tenseVerbs[tn]) pr.tenseVerbs[tn] = {};
    const arr = new Set(pr.tenseVerbs[tn][state.pack.id] || []);
    arr.add(verb.id);
    pr.tenseVerbs[tn][state.pack.id] = [...arr];
    pr.verbs = pr.verbs || {};
    pr.verbs[state.pack.id] = (pr.tenseVerbs.present[state.pack.id] || []).slice();
    saveProgress(pr);
    writeStatsFromProgress(pr);
    scheduleCloudPush();
    // 틀린 동사(오답 고르기·블록 오답)는 팩 끝에서 딱 한 번 더
    if (state.missedIds.has(verb.id) && !cur.repeat && !state.queue.some((q) => q.repeat && q.verb.id === verb.id)) {
      state.queue.push({ verb, repeat: true });
    }
    const next = state.qi + 1;
    if (next >= state.queue.length) finishPack();
    else showEntry(next);
  }

  // ---------- 팩 완료 · 다음 팩 열림 ----------
  function finishPack() {
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    const pack = state.pack;
    const pr = readVerbsProgress();
    const prev = pr.completed[pack.id] && typeof pr.completed[pack.id] === 'object' ? pr.completed[pack.id] : {};
    const at = new Date().toISOString();
    pr.completed[pack.id] = { ...prev, at, count: (pack.verbs || []).length, tense: state.tense };
    if ((pack.verbs || []).every((v) => ((pr.tenseVerbs[state.tense][pack.id]) || []).includes(v.id))) {
      pr.completed[pack.id].byTense = { ...(prev.byTense || {}), [state.tense]: at };
    }
    pr.verbs = pr.verbs || {};
    pr.verbs[pack.id] = (pr.tenseVerbs.present[pack.id] || []).slice();
    pr.unlocked = getAuthUser() ? packs.length : Math.max(pr.unlocked, pack.id + 1);
    saveProgress(pr);
    writeStatsFromProgress(pr);
    scheduleCloudPush();
    state.view = 'done';
    disposeStage();
    renderDone(pack);
  }

  function saveCardHtml() {
    if (getAuthUser()) {
      return `<div class="vb-save-card vb-save-done" data-testid="vb-saved-card">
        <span class="vb-save-emoji" aria-hidden="true">✅</span>
        <b class="vb-save-title">${esc(t('vb.savedTitle'))}</b>
        <p class="vb-save-desc">${esc(t('vb.savedDesc'))}</p>
      </div>`;
    }
    if (state.saveCardDismissed) return '';
    return `<div class="vb-save-card" data-testid="vb-save-card">
      <span class="vb-save-emoji" aria-hidden="true">💾</span>
      <b class="vb-save-title">${esc(t('vb.saveTitle'))}</b>
      <p class="vb-save-desc">${esc(t('vb.saveDesc'))}</p>
      <button type="button" class="vb-google-btn" id="vb-save-login" data-testid="vb-save-login">${esc(t('vb.googleLoginBtn'))}</button>
      <p class="vb-save-note"><span data-testid="vb-save-note1">${esc(t('vb.saveNote1'))}</span><br><span class="vb-save-note-strong" data-testid="vb-save-note2">${esc(t('vb.saveNote2'))}</span></p>
      <p class="vb-login-err" id="vb-save-err" data-testid="vb-save-err" hidden>${esc(state.loginError || '')}</p>
      <button type="button" class="vb-later-btn" id="vb-save-later" data-testid="vb-save-later">${esc(t('vb.later'))}</button>
    </div>`;
  }

  function renderDone(pack) {
    const play = root.querySelector('#vb-play');
    if (!play) return;
    const loggedIn = !!getAuthUser();
    const nextPack = packs.find((p) => p.id === pack.id + 1);
    const missed = (pack.verbs || []).filter((v) => state.missedIds.has(v.id));
    const missedHtml = missed.length ? `
      <div class="vb-missed" data-testid="vb-missed">
        <b>${esc(t('vb.missedTitle'))}</b>
        <span class="vb-missed-chips">${missed.map((v) => `<span class="vb-missed-chip">${esc(v.emoji || '')} ${esc(verbForm(v, state.tense))} <i>${esc(pickMean(v))}</i></span>`).join('')}</span>
      </div>` : '';
    let subHtml;
    if (!loggedIn && Number(pack.id) === 1) {
      subHtml = `<p class="vb-done-sub" data-testid="vb-unlock-msg">${esc(t('vb.guestUnlockAll'))}</p>`;
    } else if (nextPack) {
      subHtml = `<p class="vb-done-sub" data-testid="vb-unlock-msg">${esc(t('vb.packUnlocked', { n: nextPack.id }))} — ${esc(pick(nextPack.title))}</p>`;
    } else {
      subHtml = `<p class="vb-done-sub" data-testid="vb-unlock-msg">${esc(t('vb.packDoneAll'))}</p>`;
    }
    const saveCard = Number(pack.id) === 1 ? saveCardHtml() : '';
    const total = (pack.verbs || []).length;
    play.innerHTML = `
      <div class="vb-done" data-testid="vb-done">
        <div class="vb-confetti vb-confetti-done" id="vb-confetti" aria-hidden="true"></div>
        <span class="vb-done-big" aria-hidden="true">🎉</span>
        <h2 data-testid="vb-done-title">${esc(t('vb.packDone', { n: pack.id, done: total, total }))}</h2>
        ${subHtml}
        <div class="vb-done-verbs">${(pack.verbs || []).map((v) => `<span class="vb-done-verb">${esc(v.emoji || '')} ${esc(verbForm(v, state.tense))}</span>`).join('')}</div>
        ${missedHtml}
        ${saveCard}
        <div class="vb-done-actions">
          ${nextPack && (loggedIn || Number(pack.id) !== 1) ? `<button type="button" class="vb-big-btn vb-glow" id="vb-start-next" data-testid="vb-start-next">${esc(t('vb.startNext', { n: nextPack.id }))}</button>` : ''}
          <button type="button" class="vb-big-btn vb-white" id="vb-done-packs" data-testid="vb-done-packs">${esc(t('vb.toPacks'))}</button>
          <a class="vb-study-link" href="${esc(webzineUrl('verb5'))}" target="_blank" rel="noopener">${esc(t('vb.studyMore'))}</a>
        </div>
      </div>`;
    play.querySelector('#vb-start-next')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} startPack(nextPack.id); });
    play.querySelector('#vb-done-packs')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} renderSelect(); });
    play.querySelector('#vb-save-login')?.addEventListener('click', onGoogleLogin);
    play.querySelector('#vb-save-later')?.addEventListener('click', () => {
      try { sfx.sfxTap(); } catch (_) {}
      state.saveCardDismissed = true;
      state.loginError = '';
      if (state.pack) renderDone(state.pack);
    });
    try { sfx.sfxFanfare(); } catch (_) {}
    burstConfetti();
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  // ---------- QA·개발용 훅 ----------
  window.__mmVerbs = {
    get state() { return state; },
    get data() { return data; },
    get avatar() { return avatar; },
    get engine() { return engine; },
    get progress() { return readVerbsProgress(); },
    get stats() { return readVerbStats(); },
    getTense() { return state.tense; },
    current() { return state.current && state.current.verb; },
    setTense,
    openGuestLoginModal,
    formOf: (v, tn) => verbForm(v, tn || state.tense),
    cloudPayload: () => buildCloudPayload(readVerbsProgress(), (getAuthUser() || {}).uid || ''),
    startPack, goStep, skipSay, completeCurrentVerb, renderSelect,
    resetProgress() { resetVerbsProgress(); writeStatsFromProgress(readVerbsProgress()); if (state.view === 'select') renderSelect(); },
    matchSay,
  };

  // ---------- 정리 ----------
  return () => {
    cancelled = true;
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    if (cloudTimer) { clearTimeout(cloudTimer); cloudTimer = 0; }
    if (offAuth) { try { offAuth(); } catch (_) {} offAuth = null; }
    disposeStage();
    try { delete window.__mmVerbs; } catch (_) { window.__mmVerbs = null; }
  };
}
