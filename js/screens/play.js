// 말문클릭 3D 한국어 타운 — 3D 탈출 플레이 화면 (☕ 카페 · 🏪 편의점 · 🏥 병원 · 🚇 지하철 공통 엔진)
import { createEngine, makeTextureLoader, attachOrbit, THREE, labelSprite, canvasTex } from '../three/engine.js';
import { buildCafe } from '../three/cafe.js';
import { buildConv } from '../three/conv.js';
import { buildHospital } from '../three/hospital.js';
import { buildSubway } from '../three/subway.js';
import { createAvatar } from '../three/avatar.js';
import { createActionRunner } from '../three/action-queue.js';
import { t, pick, getLang, esc, numUnit } from '../core/i18n.js';
import { openModal, closeModal, toast, fmtTime } from '../core/ui.js';
import { generateRound, generateThemeRound } from '../data/quiz.js';
import { buildActionQuiz } from '../data/action-quiz.js?v=20261229-roulettecourse1';
import { getActions, matchSpoken, buildActionChoices } from '../data/actions.js';
import { parseChain, quickMoveCommands, quickActionCommands, quickChainCommands, findQuickCommand, DEST } from '../data/move-commands.js?v=20261229-roulettecourse1';
import { CATEGORY_KEYS } from '../data/quiz.js';
import { THEMES, getTheme, themeActions, themeDestMap, themeSpotOf } from '../data/themes.js';
import { normalizePlace, placeTitleKey } from '../data/places.js';
import { DICT } from '../data/i18n-dict.js';
import { pickReviewExpressions } from '../data/review-expressions.js?v=20261229-roulettecourse1';
import { requestAI, readCache, writeCache, cancelAI } from '../core/ai-command.js?v=20261229-roulettecourse1';
import * as sfx from '../core/sfx.js';
import { speak as ttsSpeak, stopSpeak } from '../core/tts.js?v=20261229-roulettecourse1';
import * as bgm from '../core/bgm.js?v=20261229-roulettecourse1';
import * as store from '../core/store.js';
import { pwaButton, HUB_URL } from './common.js';
import { getActiveClassroomContext, saveClassroomStamp, bumpShadowPractice } from '../core/classroom-bridge.js';
import { themeWebzineKey, webzineUrl, studyBackBoxHtml, missedWebzinesHtml, resolveWebzineKey, WEBZINES } from '../data/webzine-links.js';

const THEME_BUILDERS = { conv: buildConv, hospital: buildHospital, subway: buildSubway };

// ☕ 2026-12-29 cafefix1 — 카페 초보 미션 순서를 실제 카페 동선대로 고정:
//   ① 주문 → ② 받아서 앉기 → ③ 감사 인사 → (나머지 7개 미션은 자유 연습)
const CAFE_FLOW = ['order', 'sit', 'thank', 'greet', 'liftCup', 'stand', 'drinkWater', 'eatCake', 'wait', 'pay'];
// 카페 미션 마커·안내 위치를 실제 장소로 매핑 (예전엔 방 가운데 임의 좌표 SPOTS)
const CAFE_ACT_SPOT = {
  order: 'counter', orderIced: 'counter', pay: 'counter', askReceipt: 'counter', askWifi: 'counter', addSugar: 'counter',
  sit: 'table', thank: 'table', greet: 'table', liftCup: 'table', drinkWater: 'table', eatCake: 'table', stand: 'table', moveSeat: 'table', tidyTray: 'table',
  wait: 'window', waitBuzzer: 'pickup', takeout: 'pickup', bringStraw: 'pickup', bye: 'exit',
};

const MOVE_KEY_CODES = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const WALK_BOUNDS = { minX: -7.0, maxX: 7.0, minZ: -5.5, maxZ: 5.5 };
const CTRL_KEY = 'mm3d_ctrl_mode_v1';

const SPOTS = [
  { x: 1.2, z: 2.1 }, { x: 3.4, z: 2.3 }, { x: 5.0, z: 1.7 }, { x: 2.0, z: 0.5 }, { x: 4.6, z: 0.1 },
  { x: 1.4, z: -1.3 }, { x: 3.6, z: -1.5 }, { x: 5.4, z: -0.9 }, { x: 2.6, z: -2.6 }, { x: 4.8, z: -2.7 },
  { x: 0.9, z: 0.9 }, { x: 5.6, z: 2.7 },
];

export function mountPlay(root, { room, onExit }) {
  const params = room || {};
  const level = params.level === 'inter' ? 'inter' : 'beginner';
  const place = normalizePlace(params.place || params.theme || 'cafe');
  const theme = getTheme(place);
  const maxGoal = theme ? Math.min(5, themeActions(theme, level).length) : 12;
  const goal = Math.max(3, Math.min(maxGoal, Number(params.goal) || (theme ? maxGoal : 10)));
  const learner = params.learner || store.getSavedName() || t('play.guest');
  const roomCode = params.code || 'DEMO';
  const themeTitle = t(placeTitleKey(place));
  const phKey = place === 'conv' ? 'ctrl.phConv' : place === 'hospital' ? 'ctrl.phHospital' : place === 'subway' ? 'ctrl.phSubway' : 'ctrl.voicePlaceholder';

  // 테마 목적지 맵 (카페는 기존 DEST 그대로)
  const destMap = theme ? themeDestMap(theme) : DEST;
  function destOf(id) { return (id && destMap[id]) || null; }
  function destLabel(idOrObj) {
    const d = typeof idOrObj === 'string' ? destOf(idOrObj) : idOrObj;
    if (!d) return String(idOrObj || '');
    return d.labelKey ? t(d.labelKey) : (d.label || d.id || '');
  }
  // 테마용 음성/빠른 명령 (카페는 기존 quickMoveCommands/quickActionCommands 그대로)

  // 🎵 성우 TTS/듣기 재생 중 BGM 자동 덕킹(3.5%) — 재생이 끝나면(취소 포함) 부드럽게 복귀
  function speak(text, opts) {
    let release = null;
    try { release = bgm.holdTts(Math.min(30000, 1500 + String(text || '').length * 400)); } catch (_) {}
    const done = () => { if (!release) return; const r = release; release = null; try { r(); } catch (_) {} };
    let p;
    try { p = ttsSpeak(text, opts); } catch (e) { done(); throw e; }
    if (p && typeof p.then === 'function') p.then(done, done);
    return p;
  }
  const THEME_DIRS = [
    { id: 'dir-forward', kind: 'dir', vec: [0, 1], emoji: '⬆️', labelKey: 'play.moveUp' },
    { id: 'dir-left', kind: 'dir', vec: [-1, 0], emoji: '⬅️', labelKey: 'play.moveLeft' },
    { id: 'dir-right', kind: 'dir', vec: [1, 0], emoji: '➡️', labelKey: 'play.moveRight' },
    { id: 'dir-back', kind: 'dir', vec: [0, -1], emoji: '⬇️', labelKey: 'play.moveBack' },
  ];
  const themeMoves = theme ? [
    ...THEME_DIRS.map((d) => ({ ...d, label: t(d.labelKey), chip: `${d.emoji} ${t(d.labelKey)}` })),
    ...theme.quickChips.map((id) => { const d = destOf(id); return d ? { id: 'goto-' + id, kind: 'goto', dest: id, label: destLabel(d), chip: `${d.emoji} ${destLabel(d)}` } : null; }).filter(Boolean),
    { id: 'stop', kind: 'stop', label: t('play.moveStop'), chip: `⏹️ ${t('play.moveStop')}` },
  ] : null;
  const themeActs = theme ? themeActions(theme, level).map((a) => ({ id: 'act-' + a.id, kind: 'action', actionId: a.id, anim: a.anim, label: a.ko, chip: `${a.emoji} ${a.ko}`, emoji: a.emoji, ko: a.ko })) : null;
  const themeChains = theme ? themeActions(theme, level).map((a) => ({ id: 'chain-' + a.id, text: a.ko, chip: `${a.emoji} ${a.ko}` })) : null;
  function findThemeQuick(id) {
    if (!theme) return null;
    const hit = (themeMoves || []).find((c) => c.id === id) || (themeActs || []).find((c) => c.id === id);
    if (hit) return hit;
    const ch = (themeChains || []).find((c) => c.id === id);
    if (ch) { const chain = parseChain(ch.text, theme.destKeys); return { id: ch.id, kind: 'chain', chain, label: ch.text, chip: ch.chip }; }
    return null;
  }
  const parseThemeChain = (txt) => (theme ? parseChain(txt, theme.destKeys) : parseChain(txt));

  // ---------- 상태 ----------
  const actionPool = theme ? themeActions(theme, level) : getActions(level);
  // ☕ 카페 초보는 셔플 대신 카페 동선 순서(주문→앉기→감사 인사→…)로 고정 — 처음 하는 사람이 흐름을 따라갈 수 있게
  function initialActions() {
    if (!theme && level === 'beginner') {
      const byId = new Map(actionPool.map((a) => [a.id, a]));
      const ordered = CAFE_FLOW.map((id) => byId.get(id)).filter(Boolean);
      const rest = actionPool.filter((a) => !ordered.includes(a));
      return [...ordered, ...rest].slice(0, goal);
    }
    return shuffle(actionPool.slice(0, goal));
  }
  let actions = initialActions();
  // ☕ 카페 커피 동선 상태 머신: none(미주문) → carrying(받아서 손에 들고 있음) → placed(테이블에 놓음) → done(감사 인사까지)
  const coffee = { status: 'none', ice: false, placed: [] };
  const makeRound = (seed = null) => (theme
    ? generateThemeRound(theme, { level, count: goal, lang: getLang(), seed })
    : generateRound({ level, count: goal, lang: getLang(), custom: store.listCustom(), seed }));
  let round = makeRound(params.seed ?? null);
  const startedAt = Date.now();
  const state = {
    idx: 0, stamps: 0, score: 0, correct: 0, total: 0, answers: [], missions: [],
    phase: 'mission', // mission | quiz | exit | done
    running: true, listening: false, attempts: 0, finished: false,
  };
  // 🎯 30초 오늘의 표현 3개 복습 상태 (라운드 클리어 모달에서 사용)
  const review = { items: [], idx: 0, done: new Set(), completed: false, recog: null, listening: false, active: false, timer: 0, tries: {} }; 
  function stopReviewRecog() {
    clearTimeout(review.timer);
    if (review.recog) { try { review.recog.abort ? review.recog.abort() : review.recog.stop(); } catch (_) {} }
    review.recog = null; review.listening = false;
  }
  // 🔁 0.75x 천천히 듣기 → 따라 말하기 (쉐도우 스피킹) 상태
  const shadow = { active: false, tries: 0, passed: false, recog: null, listening: false, timer: 0, target: '', doneTimer: 0 };
  let timerId = 0;
  let cancelled = false;
  let currentQ = null;

  // 자유 이동 상태 (WASD · 방향키 · 바닥 클릭 · 방향 패드 · 음성 명령)
  const move = {
    keys: new Set(),
    pad: { x: 0, y: 0, active: false },
    walk: null,      // { dirX, dirZ, until, onDone } — 음성 방향 이동
    target: null,    // { x, z, onDone } — 바닥 클릭 · 음성 목적지 이동
    moving: false,
    speed: 2.75,
  };

  // ---------- HTML ----------
  root.innerHTML = `
  <div class="play-page">
    <div class="play-top">
      <button class="pt-btn pt-home" id="pg-home">🏠 ${esc(t('nav.home'))}</button>
      <a class="pt-btn" id="pg-hub" href="${HUB_URL}">← PLAY ON 3D</a>
      <span class="pt-title">${esc(themeTitle)}</span>
      <a class="pt-btn" id="pg-talk" href="#/talk" data-testid="play-talk-btn" title="${esc(t('home.talkBadge'))}">${esc(t('home.talkBadge'))}</a>
      <span class="pt-pill hide-sm">${esc(t('play.room'))} <b>${esc(roomCode)}</b></span>
      <span class="pt-pill hide-sm">👤 <b>${esc(learner)}</b></span>
      <span class="pt-pill">⭐ <b id="pg-score">0</b></span>
      <span class="pt-pill">⏱ <b id="pg-time">00:00</b></span>
      <span class="spacer"></span>
      <a class="pt-btn wz-top-chip" id="pg-wz" data-testid="wz-play-chip" data-wz="${esc(themeWebzineKey(place))}" href="${esc(webzineUrl(themeWebzineKey(place)))}" target="_blank" rel="noopener" title="${esc(`${t('wz.chip')} · ${pick(WEBZINES[themeWebzineKey(place)].title)}`)}">${esc(t('wz.chipShort'))}</a>
      <button class="pt-btn" id="pg-sound">${sfx.isMuted() ? '🔇' : '🔊'}</button>
      <button class="pt-btn" id="pg-install">📲</button>
    </div>
    <div class="ctrl-bar" id="pg-ctrlbar">
      <div class="ctrl-switch" role="tablist" aria-label="${esc(t('ctrl.aria'))}">
        <button type="button" class="cs-btn" id="pg-ctrl-voice" data-ctrl="voice" role="tab" aria-selected="true">🎤 ${esc(t('ctrl.voice'))}</button>
        <button type="button" class="cs-btn" id="pg-ctrl-keys" data-ctrl="keys" role="tab" aria-selected="false">⌨️ ${esc(t('ctrl.keys'))}</button>
      </div>
      <div class="voice-bar" id="pg-voicebar">
        <button type="button" class="vb-mic" id="pg-voice-mic">🎙️ ${esc(t('play.voiceMic'))}</button>
        <form class="vb-form" id="pg-cmd-form" autocomplete="off">
          <input class="vb-input" id="pg-cmd-input" type="text" enterkeyhint="done" placeholder="${esc(t(phKey))}" aria-label="${esc(t(phKey))}">
          <button type="submit" class="vb-send" aria-label="${esc(t('ctrl.send'))}">▶</button>
        </form>
        <button type="button" class="vb-more" id="pg-voice-toggle" aria-expanded="false">${esc(t('ctrl.more'))}</button>
        <div class="vb-chips" id="pg-chain-chips"></div>
        <div class="voice-panel" id="pg-voicepanel" hidden>
          <div class="vp-head">
            <b>🎤 ${esc(t('play.voiceTitle'))}</b>
            <button type="button" class="vp-close" id="pg-voice-close" aria-label="${esc(t('common.close'))}">✕</button>
          </div>
          <div class="vp-ex">${esc(t('play.voiceEx'))}</div>
          <div class="vp-sub">${esc(t('play.voiceActionLabel'))}</div>
          <div class="vp-chips" id="pg-voice-actions"></div>
          <div class="vp-sub">${esc(t('play.voiceMoveLabel'))}</div>
          <div class="vp-chips" id="pg-voice-moves"></div>
          <div class="vp-heard" id="pg-voice-heard"></div>
        </div>
      </div>
      <div class="keys-hint" id="pg-keyshint">${esc(t('ctrl.keysHint'))}</div>
    </div>
    <div class="nav-strip" id="pg-nav" role="status" aria-live="polite">
      <span class="nav-badge" id="pg-nav-badge">${esc(t('nav.badge'))}</span>
      <span class="nav-info" id="pg-nav-info"></span>
      <button type="button" class="nav-go" id="pg-nav-go">${esc(t('nav.go'))}</button>
    </div>
    <div class="play-guide" id="pg-guide" data-testid="play-guide" aria-live="polite" hidden>
      <div class="pg-main">
        <span class="pg-num" id="pg-guide-num">①</span>
        <span class="pg-text" id="pg-guide-text"></span>
        <button type="button" class="pg-go" id="pg-guide-go" data-testid="play-guide-go"></button>
      </div>
      <div class="pg-rescue" id="pg-rescue" data-testid="play-rescue" hidden></div>
    </div>
    <div class="play-stage" id="pg-stage">
      <div class="play-canvas-wrap" id="pg-canvas"></div>
      <div class="level-badge ${level}" id="pg-level">${esc(level === 'inter' ? t('level.inter') : t('level.beginner'))} · ${esc(numUnit(goal, 'create.stampsUnit'))}</div>
      <div class="exit-hint" id="pg-exit">${esc(t('play.exitLocked'))}</div>
      <div class="stamp-bar" id="pg-stamps"></div>
      <div class="move-hint" id="pg-movehint">${esc(t('play.moveHint'))}</div>
      <div class="ai-pill" id="pg-ai-pill" hidden role="status" aria-live="polite"></div>
      <div class="assistant-bubble" id="pg-bubble">${esc(t('play.sayThis'))}</div>
      <div class="move-dock" id="pg-movedock">
        <div class="move-pad" id="pg-pad" role="group" aria-label="${esc(t('play.movePad'))}">
          <button type="button" class="mp-btn mp-up" data-dir="up" aria-label="${esc(t('play.moveUp'))}">▲</button>
          <button type="button" class="mp-btn mp-left" data-dir="left" aria-label="${esc(t('play.moveLeft'))}">◀</button>
          <button type="button" class="mp-btn mp-center" data-dir="stop" aria-label="${esc(t('play.moveStop'))}">⏹</button>
          <button type="button" class="mp-btn mp-right" data-dir="right" aria-label="${esc(t('play.moveRight'))}">▶</button>
          <button type="button" class="mp-btn mp-down" data-dir="down" aria-label="${esc(t('play.moveBack'))}">▼</button>
        </div>
      </div>
      <div class="quick-chips" id="pg-quick" aria-label="${esc(t('play.quickMove'))}"></div>
      <button type="button" class="near-cta" id="pg-clickhere" data-testid="play-clickhere" hidden>
        <span class="nc-main" id="pg-clickhere-main">${esc(t('play.clickHere'))}</span>
        <span class="nc-sub" id="pg-clickhere-sub"></span>
      </button>
      <div class="cam-ctl" id="pg-camctl" role="group" aria-label="${esc(t('cam.group'))}">
        <button type="button" class="cam-btn" data-cam="left" aria-label="${esc(t('cam.left'))}" title="${esc(t('cam.left'))}">◀</button>
        <button type="button" class="cam-btn cam-reset" data-cam="reset" aria-label="${esc(t('cam.reset'))}" title="${esc(t('cam.reset'))}">🔄</button>
        <button type="button" class="cam-btn" data-cam="right" aria-label="${esc(t('cam.right'))}" title="${esc(t('cam.right'))}">▶</button>
      </div>
    </div>
    <button type="button" class="panel-slim" id="pg-panelslim" aria-expanded="false"><span class="ps-text" id="pg-panelslim-text"></span><span class="ps-act" id="pg-panelslim-act"></span></button>
    <div class="play-panel" id="pg-panel"></div>
  </div>`;

  const stage = root.querySelector('#pg-stage');
  const canvasWrap = root.querySelector('#pg-canvas');
  const panel = root.querySelector('#pg-panel');
  // 우하단 빠른 이동 칩 (독도 전시관 퀵 칩 감성) — 카페 목적지로 바로 걷기
  const quickEl = root.querySelector('#pg-quick');
  function renderQuickChips() {
    if (!quickEl) return;
    const items = theme
      ? theme.quickChips.map((id) => { const d = destOf(id); return [id, d ? d.emoji : '📍', destLabel(id)]; })
      : ['counter', 'menu', 'pickup', 'window', 'exit'].map((id) => { const d = destOf(id); return [id, d ? d.emoji : '📍', destLabel(id)]; });
    quickEl.innerHTML = items.map(([d, ic, lb]) => `<button type="button" class="quick-chip" data-qdest="${d}"><span class="qc-ic">${ic}</span>${esc(lb)}</button>`).join('');
    quickEl.querySelectorAll('.quick-chip').forEach((b) => b.addEventListener('click', () => {
      try { b.blur(); } catch (_) {}
      const d = b.dataset.qdest; if (!d || cancelled) return;
      stopListen(); stopSpeak();
      cancelCommands(); stopMoving(); move.keys.clear();
      runner.state.hold = false;
      runner.run([{ type: 'walk', spot: d, face: d, bubble: `👣 ${t('play.cmdGoing')} ${destLabel(d)}` }], {});
    }));
  }
  renderQuickChips();
  const panelSlim = root.querySelector('#pg-panelslim');
  const panelSlimText = root.querySelector('#pg-panelslim-text');
  const panelSlimAct = root.querySelector('#pg-panelslim-act');
  let panelExpanded = false;
  function syncPanelSlim() {
    const el = panel.querySelector('.mission-phrase') || panel.querySelector('.mission-title') || panel.querySelector('.pp-title') || panel.querySelector('.pp-step');
    const txt = el && el.textContent ? el.textContent.trim() : '';
    panelSlimText.textContent = txt ? `📍 ${txt}` : '📍';
  }
  function applyPanelUi() {
    const small = window.innerWidth <= 980;
    panel.classList.toggle('desktop', window.innerWidth >= 981);
    panel.classList.toggle('m-collapsed', small && !panelExpanded);
    const _pp = root.querySelector('.play-page'); if (_pp) _pp.classList.toggle('panel-open', small && panelExpanded);
    panelSlim.classList.toggle('is-open', small && panelExpanded);
    panelSlim.setAttribute('aria-expanded', panelExpanded ? 'true' : 'false');
    panelSlimAct.textContent = panelExpanded ? t('ux.hidePanel') : t('ux.showPanel');
    syncPanelSlim();
  }
  panelSlim.addEventListener('click', () => { panelExpanded = !panelExpanded; applyPanelUi(); if (panelExpanded) panel.scrollTop = 0; try { panelSlim.blur(); } catch (_) {} });
  const panelObserver = new MutationObserver(() => syncPanelSlim());
  panelObserver.observe(panel, { childList: true, subtree: true, characterData: true });
  function onPanelResize() { applyPanelUi(); }
  window.addEventListener('resize', onPanelResize);
  applyPanelUi();

  // ---------- ☕ 2026-12-29 cafefix1: 초보자 1줄 안내 바 + 1탭 큰 버튼 + 못 알아들은 말 구제 칩 ----------
  //   ① 카운터에 가서 커피를 주문하세요! [☕ 주문하러 가기]
  //   ② 주문한 커피를 받아 들고 빈 자리로 가세요! [🪑 빈 자리에 앉기]
  //   ③ 자리에 앉아 커피를 놓고 감사 인사하세요! [🙏 감사 인사하기]
  const guideEl = root.querySelector('#pg-guide');
  const guideNumEl = root.querySelector('#pg-guide-num');
  const guideTextEl = root.querySelector('#pg-guide-text');
  const guideGoEl = root.querySelector('#pg-guide-go');
  const rescueEl = root.querySelector('#pg-rescue');
  let guideAction = null;
  let lastGuideKey = '';

  function expandPanel() {
    if (window.innerWidth <= 980 && !panelExpanded) { panelExpanded = true; applyPanelUi(); }
    try { panel.scrollTop = 0; } catch (_) {}
  }
  function hideRescue() {
    if (!rescueEl) return;
    rescueEl.hidden = true;
    rescueEl.innerHTML = '';
  }
  function rescueList() {
    if (state.phase !== 'mission') return [];
    const list = [];
    if (!theme) {
      if (coffee.status === 'none') list.push({ label: t('cafeGuide.r1'), run: () => handleCommandHeard(['커피 주문해']) });
      else if (coffee.status === 'carrying') list.push({ label: t('cafeGuide.b2'), run: () => handleCommandHeard(['자리에 앉아']) });
      else if (coffee.status === 'placed') list.push({ label: t('cafeGuide.b3'), run: () => handleCommandHeard(['감사 인사해']) });
    }
    const a = actions[state.idx];
    if (a) list.push({ label: `${a.emoji} ${a.ko}`, run: () => handleCommandHeard([a.ko]) });
    if (theme) list.push({ label: t('cafeGuide.helpBtn'), run: () => { expandPanel(); showFallback(); } });
    if (!theme) list.push({ label: t('cafeGuide.b2'), run: () => handleCommandHeard(['자리에 앉아']) });
    const seen = new Set(); const out = [];
    list.forEach((x) => { if (!seen.has(x.label) && out.length < 3) { seen.add(x.label); out.push(x); } });
    return out;
  }
  function showRescue() {
    const items = rescueList();
    if (!rescueEl || !items.length) return;
    rescueEl.hidden = false;
    rescueEl.innerHTML = `<span class="pg-rescue-tip">${esc(t('cafeGuide.unknown'))}</span>`
      + items.map((x, i) => `<button type="button" class="pg-chip" data-ri="${i}">${esc(x.label)}</button>`).join('');
    rescueEl.querySelectorAll('.pg-chip').forEach((b) => b.addEventListener('click', () => {
      try { b.blur(); } catch (_) {}
      try { sfx.sfxTap(); } catch (_) {}
      const it = items[Number(b.dataset.ri)];
      hideRescue();
      if (it) it.run();
    }));
  }
  function guideInfo() {
    if (state.phase === 'done') return null;
    if (state.phase === 'exit') return { num: '🚪', text: t('cafeGuide.exit'), btn: t('cafeGuide.exitBtn'), run: () => navGo() };
    if (state.phase === 'quiz' || state.phase === 'answered') return { num: '🧩', text: t('cafeGuide.quiz'), btn: t('cafeGuide.quizBtn'), run: () => { expandPanel(); try { sfx.sfxTap(); } catch (_) {} } };
    if (state.phase === 'acting') return { num: '⏳', text: t('cafeGuide.acting'), btn: '', run: null };
    const a = actions[state.idx];
    if (!a) return null;
    if (theme) return { num: '🙋', text: t('cafeGuide.mission', { say: a.ko }), btn: t('cafeGuide.helpBtn'), run: () => { expandPanel(); showFallback(); } };
    if (coffee.status === 'none') return { num: '①', text: t('cafeGuide.s1'), btn: t('cafeGuide.b1'), run: () => handleCommandHeard(['커피 주문해']) };
    if (coffee.status === 'carrying') return { num: '②', text: t('cafeGuide.s2'), btn: t('cafeGuide.b2'), run: () => handleCommandHeard(['자리에 앉아']) };
    if (coffee.status === 'placed') return { num: '③', text: t('cafeGuide.s3'), btn: t('cafeGuide.b3'), run: () => handleCommandHeard(['감사 인사해']) };
    return { num: '🙋', text: t('cafeGuide.mission', { say: a.ko }), btn: t('cafeGuide.helpBtn'), run: () => { expandPanel(); showFallback(); } };
  }
  function updateGuide() {
    if (!guideEl) return;
    const g = guideInfo();
    if (!g) {
      if (!guideEl.hidden) { guideEl.hidden = true; try { layoutDesktopPanel(); } catch (_) {} }
      lastGuideKey = ''; return;
    }
    const key = [g.num, g.text, g.btn].join('|');
    if (key === lastGuideKey) { if (guideEl.hidden) { guideEl.hidden = false; try { layoutDesktopPanel(); } catch (_) {} } return; }
    lastGuideKey = key;
    guideEl.hidden = false;
    guideNumEl.textContent = g.num;
    guideTextEl.textContent = g.text;
    guideAction = g.run;
    guideGoEl.hidden = !g.run;
    guideGoEl.textContent = g.btn || '';
    try { layoutDesktopPanel(); } catch (_) {}
  }
  guideGoEl?.addEventListener('click', () => {
    try { guideGoEl.blur(); } catch (_) {}
    try { sfx.sfxTap(); } catch (_) {}
    hideRescue();
    if (typeof guideAction === 'function') guideAction();
  });
  //   · 목표가 바뀔 때만 3초쯤 보였다가 부드럽게 사라진다 (탭하면 즉시 사라짐) → 3D 화면 중앙은 항상 뻥 뚫림
  const clickHereBtn = root.querySelector('#pg-clickhere');
  const clickHereSub = root.querySelector('#pg-clickhere-sub');
  const CLICKHERE_SHOW_MS = 3000;
  let clickHereShowAt = 0;
  let clickHereFaded = false;
  function showClickHereBriefly() {
    if (!clickHereBtn) return;
    clickHereFaded = false;
    clickHereShowAt = performance.now();
    clickHereBtn.hidden = false;
    clickHereBtn.classList.remove('is-faded');
  }
  function fadeClickHere() {
    if (!clickHereBtn) return;
    clickHereFaded = true;
    clickHereBtn.classList.add('is-faded');
  }
  clickHereBtn.addEventListener('click', () => {
    try { clickHereBtn.blur(); } catch (_) {}
    if (state.phase !== 'mission' || cancelled) return;
    if (window.innerWidth <= 980 && !panelExpanded) { panelExpanded = true; applyPanelUi(); }
    panel.scrollTop = 0;
    showFallback();
    try { sfx.sfxTap(); } catch (_) {}
    const cur = actions[state.idx];
    setBubble(`${t('play.clickHere')} → ${cur ? cur.ko : ''}`);
    fadeClickHere();
  });
  const bubble = root.querySelector('#pg-bubble');
  const aiPill = root.querySelector('#pg-ai-pill');
  const stampBar = root.querySelector('#pg-stamps');
  const exitHint = root.querySelector('#pg-exit');
  const voicePanel = root.querySelector('#pg-voicepanel');
  const voiceToggle = root.querySelector('#pg-voice-toggle');

  // ---------- 3D (테마별 3D 공간 — 카페/편의점/병원/지하철 공통 규격) ----------
  const engine = createEngine(canvasWrap);
  const tex = makeTextureLoader();
  if (theme) {
    const bg = { conv: ['#eef4ef', '#e6efe9'], hospital: ['#eef6fb', '#e2eef6'], subway: ['#e8edf4', '#dfe6ef'] }[theme.id];
    if (bg) { engine.scene.background = new THREE.Color(bg[0]); if (engine.scene.fog) engine.scene.fog.color.set(bg[1]); }
  }
  const world = theme ? THEME_BUILDERS[theme.id](engine.scene, { tex, stations: theme.stations }) : buildCafe(engine.scene, { tex });
  const cafe = world; // 기존 코드·QA 호환 별칭
  const avatar = createAvatar({ shirt: theme ? { conv: '#16a05c', hospital: '#2f8fb0', subway: '#3b6fe0' }[theme.id] : '#e2624a' });
  engine.scene.add(avatar.root);
  const START = theme ? theme.start : { x: 2.4, z: 1.2, rot: 0 };
  avatar.root.position.set(START.x, 0, START.z);
  avatar.root.rotation.y = START.rot || 0;
  const isSmall = window.innerWidth <= 720;
  engine.camera.fov = isSmall ? 68 : 58;
  engine.camera.updateProjectionMatrix();
  const orbit = attachOrbit(engine.camera, engine.renderer.domElement, {
    target: new THREE.Vector3(2.0, isSmall ? 1.35 : 1.15, 0.4),
    startTheta: 0.28, startPolar: isSmall ? 1.32 : 1.36,
    startDist: isSmall ? 7.6 : 6.2, minDist: 3.4, maxDist: isSmall ? 9.0 : 7.2, maxPolar: 1.5, minPolar: 0.6,
  
    onTap: handleCanvasTap,
  });
  // ---------- 오른쪽 시선 회전 필(◀ 🔄 ▶) — 톡(≈30°) · 꾹(연속) · 🔄 정면 복귀 (20261221-ctrl1) ----------
  const CAM_HOME = { theta: orbit.state.theta, phi: orbit.state.phi };
  const ROT_SPEED = 2.1, ROT_TAP_STEP = 0.52;
  let rotHold = null;
  const camCtl = root.querySelector('#pg-camctl');
  function endRotHold(e) {
    if (!rotHold) return;
    if (e && e.pointerId != null && rotHold.id != null && e.pointerId !== rotHold.id) return;
    const { btn, applied, dir } = rotHold;
    rotHold = null; btn.classList.remove('active');
    if (applied < ROT_TAP_STEP) orbit.state.theta += dir * (ROT_TAP_STEP - applied);
  }
  camCtl?.querySelectorAll('.cam-btn').forEach((btn) => {
    const kind = btn.dataset.cam;
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    if (kind === 'reset') {
      btn.addEventListener('click', (e) => {
        e.preventDefault(); try { btn.blur(); } catch (_) {}
        try { sfx.sfxTap(); } catch (_) {}
        orbit.state.theta = CAM_HOME.theta; orbit.state.phi = CAM_HOME.phi;
        orbit.apply();
      });
      return;
    }
    const dir = kind === 'left' ? 1 : -1; // ◀ = 시점 왼쪽 · ▶ = 시점 오른쪽
    btn.addEventListener('pointerdown', (e) => {
      if (e.button != null && e.button > 0) return;
      e.preventDefault(); try { sfx.sfxTap(); } catch (_) {}
      try { btn.setPointerCapture && btn.setPointerCapture(e.pointerId); } catch (_) {}
      if (rotHold && rotHold.btn) rotHold.btn.classList.remove('active');
      rotHold = { dir, id: e.pointerId, btn, applied: 0 };
      btn.classList.add('active');
    });
    btn.addEventListener('pointerup', endRotHold);
    btn.addEventListener('pointercancel', endRotHold);
    btn.addEventListener('lostpointercapture', endRotHold);
  });


  // ---------- 2모드 조작 선택 (🎤 말로 움직이기 | ⌨️ 자판으로 움직이기) ----------
  let ctrlMode = 'voice';
  try { ctrlMode = localStorage.getItem(CTRL_KEY) === 'keys' ? 'keys' : 'voice'; } catch (_) {}
  const playPage = root.querySelector('.play-page');
  function applyCtrlMode(mode) {
    ctrlMode = mode === 'keys' ? 'keys' : 'voice';
    playPage.classList.toggle('ctrl-voice', ctrlMode === 'voice');
    playPage.classList.toggle('ctrl-keys', ctrlMode === 'keys');
    root.querySelectorAll('.cs-btn').forEach((b) => {
      const on = b.dataset.ctrl === ctrlMode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (ctrlMode === 'keys' && typeof stopCmdListen === 'function') stopCmdListen();
    layoutDesktopPanel();
  }
  function layoutDesktopPanel() {
    if (!panel.classList.contains('desktop')) return;
    const bar = root.querySelector('#pg-nav') || root.querySelector('#pg-ctrlbar');
    const guide = root.querySelector('#pg-guide');
    let bottom = bar ? bar.getBoundingClientRect().bottom : 100;
    if (guide && !guide.hidden) bottom = Math.max(bottom, guide.getBoundingClientRect().bottom);
    const top = Math.round(bottom + 8);
    panel.style.top = top + 'px';
    panel.style.maxHeight = `calc(100vh - ${top + 14}px)`;
  }
  window.addEventListener('resize', layoutDesktopPanel);
  function setCtrlMode(mode, save = true) {
    applyCtrlMode(mode);
    if (save) { try { localStorage.setItem(CTRL_KEY, ctrlMode); } catch (_) {} }
    return ctrlMode;
  }

  // ---------- 정밀 동선 실행기 (좌표 기반 이동 + 연속 행동 체인) ----------
  const runner = createActionRunner({
    avatar, engine,
    spots: cafe.spots, obstacles: cafe.obstacles, bounds: cafe.walkBounds || WALK_BOUNDS,
    onBubble: (txt) => { if (txt) setBubble(txt); },
    onSpeak: (txt) => { if (txt) speak(txt); },
    onSeat: (seat) => { frameSeated(seat); },
    onStand: () => { frameStanding(); },
  });
  runner.setCameraTarget(orbit.state.target);

  // ---------- 🎥 2026-12-29 cafefix1: 착석해도 화면이 가리지 않는 카메라 ----------
  //  · 목표(tgt)는 항상 아바타를 따라간다 (예전엔 목표를 방 안쪽으로 clamp 해서, 앞쪽 자리에 앉으면 아바타가 화면 밖으로 밀려났다)
  //  · 앉으면 의자 정면(테이블 방향) 뒤에서 어깨 너머로 보이도록 시선을 부드럽게 돌린다 (frameSeated)
  //  · 카메라가 벽 밖으로 나가려 하면 각도를 바꾸거나 시선 선을 따라 당겨서(ray) 절대 벽을 뚫지 않는다
  const ROOM = { minX: -7.45, maxX: 7.45, minZ: -5.95, maxZ: 5.95, minY: 0.55, maxY: 3.85 };
  const CAM_HOME_DIST = orbit.state.dist;
  let camTween = null;
  let seatedView = false;
  function camMaxDist(theta, phi, tx, ty, tz) {
    const sp = Math.sin(phi);
    const dx = sp * Math.sin(theta), dy = Math.cos(phi), dz = sp * Math.cos(theta);
    let d = 60;
    if (dx > 1e-4) d = Math.min(d, (ROOM.maxX - tx) / dx); else if (dx < -1e-4) d = Math.min(d, (ROOM.minX - tx) / dx);
    if (dz > 1e-4) d = Math.min(d, (ROOM.maxZ - tz) / dz); else if (dz < -1e-4) d = Math.min(d, (ROOM.minZ - tz) / dz);
    if (dy > 1e-4) d = Math.min(d, (ROOM.maxY - ty) / dy); else if (dy < -1e-4) d = Math.min(d, (ROOM.minY - ty) / dy);
    return Math.max(0.8, d - 0.15);
  }
  function swingCamera(to, dur = 0.55) {
    camTween = { from: { theta: orbit.state.theta, phi: orbit.state.phi, dist: orbit.state.dist }, to, t: 0, dur };
  }
  function frameSeated(seat) {
    if (cancelled) return;
    seatedView = true;
    const pos = avatar.root.position;
    const f = seat && seat.faceYaw != null ? seat.faceYaw : avatar.root.rotation.y;
    const tx = pos.x + Math.sin(f) * 0.35, ty = 1.02, tz = pos.z + Math.cos(f) * 0.35;
    const want = window.innerWidth <= 720 ? 5.0 : 4.6;
    const phi = 1.16;
    let best = null;
    [0, 0.5, -0.5, 1.0, -1.0, 1.55, -1.55].forEach((off) => {
      const th = f + Math.PI + off;
      const d = Math.min(want, camMaxDist(th, phi, tx, ty, tz));
      const score = d - Math.abs(off) * 0.35;
      if (!best || score > best.score) best = { theta: th, phi, dist: Math.max(2.2, d), score };
    });
    if (!best) return;
    orbit.state.target.set(tx, ty, tz);
    swingCamera({ theta: best.theta, phi: best.phi, dist: best.dist }, 0.55);
  }
  function frameStanding() {
    seatedView = false;
    const want = window.innerWidth <= 720 ? 7.6 : 6.2;
    const tx = avatar.root.position.x, ty = window.innerWidth <= 720 ? 1.30 : 1.15, tz = avatar.root.position.z;
    let best = null;
    [CAM_HOME.theta, CAM_HOME.theta + 0.5, CAM_HOME.theta - 0.5, CAM_HOME.theta + 1.0, CAM_HOME.theta - 1.0].forEach((th, i) => {
      const d = Math.max(2.6, Math.min(want, camMaxDist(th, CAM_HOME.phi, tx, ty, tz)));
      const score = d - i * 0.4;
      if (!best || score > best.score) best = { theta: th, phi: CAM_HOME.phi, dist: d, score };
    });
    if (best) swingCamera({ theta: best.theta, phi: best.phi, dist: best.dist }, 0.45);
  }
  function placeCamera(tgt, dt) {
    if (seatedView && !avatar.seated) seatedView = false;
    const pos = avatar.root.position;
    const seat = seatedView ? (runner.state.lastSeat || null) : null;
    const f = seat && seat.faceYaw != null ? seat.faceYaw : avatar.root.rotation.y;
    const ahead = seatedView ? 0.35 : 0.0;
    const ty = seatedView ? 1.02 : (isSmall ? 1.30 : 1.15);
    tgt.lerp(new THREE.Vector3(pos.x + Math.sin(f) * ahead, ty, pos.z + Math.cos(f) * ahead), Math.min(1, dt * 2.6));
    if (camTween) {
      camTween.t += dt;
      const k = Math.min(1, camTween.t / camTween.dur);
      const e = k * k * (3 - 2 * k);
      const fr = camTween.from, to = camTween.to;
      let dth = to.theta - fr.theta;
      while (dth > Math.PI) dth -= Math.PI * 2;
      while (dth < -Math.PI) dth += Math.PI * 2;
      orbit.state.theta = fr.theta + dth * e;
      orbit.state.phi = fr.phi + (to.phi - fr.phi) * e;
      orbit.state.dist = fr.dist + (to.dist - fr.dist) * e;
      if (k >= 1) camTween = null;
    }
    orbit.apply();
    // 벽 밖으로 나가지 않게: 목표→카메라 선을 따라 안쪽으로 당긴다 (방향·시선 유지)
    const cam = engine.camera;
    const ox = cam.position.x - tgt.x, oy = cam.position.y - tgt.y, oz = cam.position.z - tgt.z;
    let f2 = 1;
    if (cam.position.x > ROOM.maxX) f2 = Math.min(f2, (ROOM.maxX - tgt.x) / ox);
    if (cam.position.x < ROOM.minX) f2 = Math.min(f2, (ROOM.minX - tgt.x) / ox);
    if (cam.position.z > ROOM.maxZ) f2 = Math.min(f2, (ROOM.maxZ - tgt.z) / oz);
    if (cam.position.z < ROOM.minZ) f2 = Math.min(f2, (ROOM.minZ - tgt.z) / oz);
    if (cam.position.y > ROOM.maxY) f2 = Math.min(f2, (ROOM.maxY - tgt.y) / oy);
    if (cam.position.y < ROOM.minY) f2 = Math.min(f2, (ROOM.minY - tgt.y) / oy);
    if (f2 < 0.999) {
      f2 = Math.max(0.12, f2);
      cam.position.set(tgt.x + ox * f2, tgt.y + oy * f2, tgt.z + oz * f2);
    }
    cam.lookAt(tgt);
  }
  engine.onUpdate((dt, time) => {
    if (rotHold) { const nowRot = performance.now(); const rdt = Math.min(0.12, Math.max(0, (nowRot - (rotHold.last || nowRot)) / 1000)); rotHold.last = nowRot; const d = rotHold.dir * ROT_SPEED * rdt; orbit.state.theta += d; rotHold.applied += Math.abs(d); }
    updateMove(dt, time);
    avatar.update(dt, time);
    cafe.update(dt, time);
    syncClickHere();
    updateGuide();
    placeCamera(orbit.state.target, dt);
  });

  // ---------- 자유 이동: WASD · 방향키 · 바닥 클릭 · 방향 패드 · 음성 명령 ----------
  function camBasis() {
    const cam = engine.camera;
    const tgt = orbit.state.target;
    let fx = tgt.x - cam.position.x, fz = tgt.z - cam.position.z;
    const len = Math.hypot(fx, fz) || 1;
    fx /= len; fz /= len;
    return { fx, fz, rx: -fz, rz: fx };
  }
  function clampPos(x, z) {
    return {
      x: Math.max(WALK_BOUNDS.minX, Math.min(WALK_BOUNDS.maxX, x)),
      z: Math.max(WALK_BOUNDS.minZ, Math.min(WALK_BOUNDS.maxZ, z)),
    };
  }
  function stopAvatarWalk() {
    move.moving = false;
    if (!avatar.moveActive) avatar.setWalking(false);
  }
  function stopMoving() {
    move.pad.active = false; move.pad.x = 0; move.pad.y = 0;
    move.walk = null; move.target = null;
    if (avatar.moveActive) avatar.cancelMove();
    stopAvatarWalk();
  }
  function walkTarget(x, z, onDone = null) {
    move.walk = null;
    if (avatar.moveActive) avatar.cancelMove();
    move.target = { x, z, onDone };
  }
  function startDirWalk(ix, iz, dist = 2.6, onDone = null) {
    const b = camBasis();
    let wx = b.rx * ix + b.fx * iz;
    let wz = b.rz * ix + b.fz * iz;
    const l = Math.hypot(wx, wz) || 1;
    move.target = null;
    if (avatar.moveActive) avatar.cancelMove();
    move.walk = { dirX: wx / l, dirZ: wz / l, distLeft: dist, onDone };
  }

  let lastMoveTs = 0;
  function applyMove(wx, wz, step, rdt) {
    const len = Math.hypot(wx, wz) || 1;
    wx /= len; wz /= len;
    const p = clampPos(avatar.root.position.x + wx * step, avatar.root.position.z + wz * step);
    avatar.root.position.x = p.x;
    avatar.root.position.z = p.z;
    avatar.faceDir(Math.atan2(wx, wz), rdt);
    avatar.setWalking(true);
    move.moving = true;
  }

  function updateMove(dt) {
    if (!state.running || cancelled) return;
    // 느린 기기에서도 같은 실제 속도로 걷도록 실제 경과 시간(rdt) 사용
    const nowTs = performance.now();
    const rdt = lastMoveTs ? Math.min(0.3, (nowTs - lastMoveTs) / 1000) : dt;
    lastMoveTs = nowTs;
    const k = move.keys;
    let ix = 0, iz = 0;
    if (k.has('KeyW') || k.has('ArrowUp')) iz += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) iz -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) ix += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) ix -= 1;
    if (move.pad.active) { ix += move.pad.x; iz += move.pad.y; }
    const step = move.speed * rdt;
    let moved = false;
    if (ix !== 0 || iz !== 0) {
      // 미션 카드·퀴즈·포커스와 무관하게 언제나 우선 이동
      if (move.walk || move.target) { move.walk = null; move.target = null; }
      if (runner.busy && !runner.state.hold) runner.cancel();
      if (avatar.seated) avatar.standInstant();
      if (avatar.moveActive) avatar.cancelMove();
      const b = camBasis();
      const wx = b.rx * ix + b.fx * iz;
      const wz = b.rz * ix + b.fz * iz;
      applyMove(wx, wz, step, rdt);
      moved = true;
    } else if (move.walk) {
      if (avatar.moveActive) avatar.cancelMove();
      const w = move.walk;
      const s = Math.min(w.distLeft, step);
      w.distLeft -= s;
      applyMove(w.dirX, w.dirZ, s, rdt);
      moved = true;
      if (w.distLeft <= 0.001) {
        const cb = w.onDone; move.walk = null;
        stopAvatarWalk();
        if (cb) cb();
      }
    } else if (move.target) {
      if (avatar.moveActive) avatar.cancelMove();
      const dx = move.target.x - avatar.root.position.x;
      const dz = move.target.z - avatar.root.position.z;
      const d = Math.hypot(dx, dz);
      if (d <= Math.max(0.12, step)) {
        avatar.root.position.x = move.target.x;
        avatar.root.position.z = move.target.z;
        const cb = move.target.onDone; move.target = null;
        stopAvatarWalk();
        if (cb) cb();
      } else {
        applyMove(dx / d, dz / d, step, rdt);
        moved = true;
      }
    }
    if (!moved && move.moving) stopAvatarWalk();
  }

  // ---------- 키보드 (capture 단계 → 패널 포커스·전파와 무관하게 항상 동작) ----------
  function isTypingTarget(el) {
    if (!el) return false;
    const tag = (el.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
  }
  function onKeyDown(e) {
    if (cancelled) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingTarget(e.target)) return;
    if (!MOVE_KEY_CODES.has(e.code)) return;
    move.keys.add(e.code);
    if (e.code.startsWith('Arrow')) e.preventDefault();
  }
  function onKeyUp(e) { move.keys.delete(e.code); }
  function onWindowBlur() { move.keys.clear(); releasePad(); }
  function releasePad() {
    move.pad.active = false; move.pad.x = 0; move.pad.y = 0;
    root.querySelectorAll('.mp-btn.active').forEach((b) => b.classList.remove('active'));
  }
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);
  window.addEventListener('blur', onWindowBlur);

  // ---------- 바닥 클릭 이동 (raycast) ----------
  const raycaster = new THREE.Raycaster();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const canvasEl = engine.renderer.domElement;
  // 20261221-ctrl1: 드래그(7px 이상)는 attachOrbit 이 시선 회전으로 처리하고, 짧은 탭만 이 함수(onTap)로 들어온다
  function handleCanvasTap(e) {
    if (e.button != null && e.button !== 0) return;
    const rect = canvasEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(new THREE.Vector2(nx, ny), engine.camera);
    const pt = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(floorPlane, pt)) return;
    const p = clampPos(pt.x, pt.z);
    let tx = p.x, tz = p.z;
    markers.forEach((m) => { if (Math.hypot(m.spot.x - p.x, m.spot.z - p.z) < 0.7) { tx = m.spot.x; tz = m.spot.z + 0.5; } });
    if (runner.busy && !runner.state.hold) runner.cancel();
    if (avatar.seated) avatar.standInstant();
    walkTarget(tx, tz);
    move.keys.clear();
  }

  // ---------- 화면 위 방향 패드 (PC·모바일 겸용, 꾹 누르면 계속 · 톡 누르면 한 걸음) ----------
  const PAD_DIRS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };
  let padHold = null;
  root.querySelectorAll('#pg-pad .mp-btn').forEach((btn) => {
    const dir = btn.dataset.dir;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (dir === 'stop') {
        stopMoving(); runner.cancel(); runner.state.hold = false;
        btn.classList.add('active');
        return;
      }
      const v = PAD_DIRS[dir]; if (!v) return;
      if (runner.busy && !runner.state.hold) runner.cancel();
      if (avatar.seated) avatar.standInstant();
      if (move.walk || move.target) { move.walk = null; move.target = null; }
      move.pad.x = v[0]; move.pad.y = v[1]; move.pad.active = true;
      padHold = { dir, startT: performance.now() };
      btn.classList.add('active');
    });
    const end = () => {
      btn.classList.remove('active');
      if (dir === 'stop' || !padHold || padHold.dir !== dir) return;
      const held = performance.now() - padHold.startT;
      padHold = null;
      move.pad.active = false; move.pad.x = 0; move.pad.y = 0;
      if (held < 190) {
        const v = PAD_DIRS[dir];
        if (v) startDirWalk(v[0], v[1], 1.1);
      }
    };
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', () => { btn.classList.remove('active'); if (padHold && padHold.dir === dir) { padHold = null; releasePad(); } });
    btn.addEventListener('pointerleave', () => { if (padHold && padHold.dir === dir) { padHold = null; releasePad(); } });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  // ---------- 음성 이동·동작 명령 (복합문 체인 · Web Speech API + 명령 입력창 + 폴백 칩) ----------
  let cmdRecog = null;
  let cmdListening = false;
  const voiceHeardEl = root.querySelector('#pg-voice-heard');
  const voiceMicBtn = root.querySelector('#pg-voice-mic');
  const chainChipsEl = root.querySelector('#pg-chain-chips');

  function setVoicePanel(open) {
    voicePanel.hidden = !open;
    voiceToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    voiceToggle.classList.toggle('on', open);
  }
  voiceToggle.addEventListener('click', () => setVoicePanel(voicePanel.hidden));
  root.querySelector('#pg-voice-close').addEventListener('click', () => setVoicePanel(false));

  function renderVoiceChips() {
    if (chainChipsEl) {
      chainChipsEl.innerHTML = (theme ? themeChains : quickChainCommands())
        .map((c) => `<button type="button" class="vb-chip" data-chain="${esc(c.text)}">${esc(c.chip)}</button>`).join('');
      chainChipsEl.querySelectorAll('.vb-chip').forEach((b) => b.addEventListener('click', () => {
        if (voiceHeardEl) voiceHeardEl.textContent = `🗣️ ${b.dataset.chain}`;
        handleCommandHeard([b.dataset.chain]);
      }));
    }
    root.querySelector('#pg-voice-moves').innerHTML = (theme ? themeMoves : quickMoveCommands())
      .map((c) => `<button type="button" class="vp-chip ${c.kind === 'stop' ? 'stop' : ''}" data-cmd="${esc(c.id)}">${esc(c.chip)}</button>`).join('');
    root.querySelector('#pg-voice-actions').innerHTML = (theme ? themeActs : quickActionCommands())
      .map((c) => `<button type="button" class="vp-chip action" data-cmd="${esc(c.id)}">${esc(c.chip)}</button>`).join('');
    root.querySelectorAll('.vp-chip').forEach((b) => b.addEventListener('click', () => {
      const cmd = theme ? findThemeQuick(b.dataset.cmd) : findQuickCommand(b.dataset.cmd);
      if (!cmd) return;
      if (voiceHeardEl) voiceHeardEl.textContent = `👉 ${cmd.label}`;
      // 버튼은 누르는 즉시 실행 — 진행 중인 음성 이동은 취소하고 새 명령을 바로 시작
      runner.cancel(); stopMoving();
      if (cmd.kind === 'stop') { setBubble(`⏹️ ${t('play.cmdStop')}`); return; }
      if (cmd.kind === 'chain') { handleCommandHeard([cmd.label]); return; }
      if (cmd.kind === 'walk') { startDirWalk(cmd.vec[0], cmd.vec[1], 2.6); return; }
      if (cmd.kind === 'goto') { runTokens([{ t: 'goto', dest: cmd.dest, emoji: destOf(cmd.dest)?.emoji, label: cmd.label }]); return; }
      if (cmd.kind === 'action') {
        if (state.phase === 'mission') {
          const cur = actions[state.idx];
          if (cur && cur.id === cmd.actionId) { successAction(cmd.label); return; }
        }
        runTokens([{ t: 'action', actionId: cmd.actionId, anim: cmd.anim, emoji: cmd.emoji, label: cmd.ko, ko: cmd.ko }]);
      }
    }));
  }
  renderVoiceChips();

  // 명령 입력창 (마이크가 없거나 조용한 곳에서도 문장을 그대로 입력해 실행)
  const cmdForm = root.querySelector('#pg-cmd-form');
  const cmdInput = root.querySelector('#pg-cmd-input');
  if (cmdForm) cmdForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const txt = (cmdInput.value || '').trim();
    if (!txt) return;
    cmdInput.value = '';
    try { cmdInput.blur(); } catch (_) {} // 입력 후 바로 자판 이동이 되도록 포커스 해제
    if (voiceHeardEl) voiceHeardEl.textContent = `🗣️ ${txt}`;
    handleCommandHeard([txt]);
  });
  root.querySelectorAll('.cs-btn').forEach((b) => b.addEventListener('click', () => setCtrlMode(b.dataset.ctrl)));

  // ---------- 토큰 → 정밀 스텝 변환 ----------
  function seatSpotFor(near) {
    if (near === 'table') return runner.nearestSeat(null, 'table');
    if (near) return runner.nearestSeat(null, near) || runner.nearestSeat();
    return runner.nearestSeat();
  }
  function orderSteps(item = '아메리카노 한 잔 주세요!', anim = 'order') {
    const steps = [];
    if (destOf('counter')) steps.push({ type: 'walk', spot: 'counter', face: 'counter', bubble: `☕ ${t('play.cmdGoing')} ${destLabel('counter')}` });
    steps.push({ type: 'anim', name: anim, faceCamera: false, bubble: `🙋 ${item}`, say: item });
    // ☕ 카페: 주문이 끝나면 바리스타에게서 커피를 받아 손에 들고 다닌다 (동선 상태 머신 → carrying)
    if (!theme) steps.push({ type: 'call', fn: () => receiveCoffee(anim === 'orderIced') });
    return steps;
  }

  // ---------- ☕ 카페 동선: 주문 → 커피 받아 들고 → 빈 자리 앉아 테이블에 놓기 → 감사 인사 ----------
  function receiveCoffee(ice = false) {
    if (theme) return;
    coffee.status = 'carrying'; coffee.ice = !!ice;
    try { avatar.setCarry(ice ? 'iceCup' : 'cup'); } catch (_) {}
    setBubble(t('cafeGuide.received'));
    try { toast(t('cafeGuide.received')); } catch (_) {}
    try { sfx.sfxCorrect(); } catch (_) {}
    hideRescue(); updateGuide();
  }
  function tableCupSpot(seat) {
    if (!seat) return null;
    if (seat.tableX != null && seat.tableZ != null) {
      const dx = seat.x - seat.tableX, dz = seat.z - seat.tableZ;
      const len = Math.hypot(dx, dz) || 1;
      return { x: seat.tableX + (dx / len) * 0.30, y: cafe.tableTopY != null ? cafe.tableTopY : 0.795, z: seat.tableZ + (dz / len) * 0.30 };
    }
    if (seat.barY != null) return { x: seat.barX ?? -7.25, y: seat.barY, z: seat.barZ ?? seat.z };
    return null;
  }
  function placeCoffee(seat) {
    if (theme || coffee.status !== 'carrying') return false;
    const sp = tableCupSpot(seat);
    if (!sp) return false;
    try {
      if (typeof cafe.addCoffeeCup === 'function') coffee.placed.push(cafe.addCoffeeCup({ x: sp.x, y: sp.y, z: sp.z, ice: coffee.ice }));
    } catch (e) { console.warn('[coffee]', e && e.message); }
    try { avatar.setCarry(null); } catch (_) {}
    coffee.status = 'placed';
    setBubble(t('cafeGuide.placed'));
    try { toast(t('cafeGuide.placed')); } catch (_) {}
    try { sfx.sfxStamp(); } catch (_) {}
    burstEmoji('✨');
    hideRescue(); updateGuide();
    return true;
  }
  function markThanked() {
    if (theme) return;
    if (coffee.status === 'placed') { coffee.status = 'done'; updateGuide(); }
  }
  // 앉기(sit) 스텝이 끝나면 — 커피를 들고 있으면 그 자리 테이블 위에 커피잔을 놓는다
  function withCoffeeSteps(steps) {
    if (theme) return steps;
    const out = [];
    steps.forEach((s) => {
      out.push(s);
      if (s && s.type === 'sit') out.push({ type: 'call', fn: () => { if (coffee.status === 'carrying') placeCoffee(runner.state.lastSeat || null); } });
    });
    return out;
  }
  function tokenSteps(tk) {
    if (!tk) return [];
    const label = tk.label || '';
    const emoji = tk.emoji || '✨';
    switch (tk.t) {
      case 'stand': return [{ type: 'stand', bubble: `🧍 ${t('play.standing')}` }];
      case 'sit': {
        const seat = seatSpotFor(tk.near);
        return [{ type: 'sit', spot: seat ? seat.id : null, near: tk.near || null, bubble: `${emoji} ${t('play.sitting')}` }];
      }
      case 'goto': {
        if (tk.dest === 'chair') {
          const seat = runner.nearestSeat();
          if (!seat) return [];
          const appr = runner.approachPoint(seat);
          return [{ type: 'walk', x: appr.x, z: appr.z, face: seat.faceYaw, bubble: `${emoji} ${t('play.cmdGoing')} ${seat.kind === 'seat' ? t('nav.cafe.chair') : (seat.label || '')}` }];
        }
        const d = destOf(tk.dest);
        if (!d) return [];
        return [{ type: 'walk', spot: d.id, face: d.id, bubble: `${d.emoji} ${t('play.cmdGoing')} ${destLabel(d)}` }];
      }
      case 'look': {
        if (tk.dest) {
          const d = destOf(tk.dest);
          if (d) return [
            { type: 'walk', spot: d.id, face: d.id, bubble: `${d.emoji} ${t('play.cmdGoing')} ${destLabel(d)}` },
            { type: 'anim', name: 'look', dur: 2.0, bubble: `👀 ${destLabel(d)} ${t('play.looking')}` },
          ];
        }
        return [{ type: 'anim', name: 'look', faceCamera: true, bubble: `👀 ${t('play.looking')}` }];
      }
      case 'order': return orderSteps(tk.item || '아메리카노 한 잔 주세요!');
      case 'place': {
        if (theme) return [];
        if (coffee.status === 'carrying' && !avatar.seated) {
          const seat = seatSpotFor(null);
          return [{ type: 'sit', spot: seat ? seat.id : null, bubble: `🪑 ${t('play.sitting')}` }, { type: 'call', fn: () => { if (coffee.status === 'carrying') placeCoffee(runner.state.lastSeat || null); } }];
        }
        return [{ type: 'call', fn: () => {
          if (coffee.status === 'carrying') placeCoffee(runner.state.lastSeat || null);
          else if (coffee.status === 'placed' || coffee.status === 'done') setBubble(t('cafeGuide.alreadyPlaced'));
          else setBubble(t('cafeGuide.needOrder'));
        } }];
      }
      case 'wave': return [{ type: 'anim', name: 'greet', faceCamera: true, bubble: `👋 ${t('play.waving')}`, say: '안녕하세요!' }];
      case 'greet': return [{ type: 'anim', name: 'greet', faceCamera: true, bubble: `👋 ${t('play.greeting')}`, say: '안녕하세요!' }];
      case 'bow': return [{ type: 'anim', name: 'bow', faceCamera: true, bubble: `🙇 ${label}` }];
      case 'jump': return [{ type: 'anim', name: 'jump', faceCamera: true, bubble: `🦘 ${t('play.jump')}` }];
      case 'clap': return [{ type: 'anim', name: 'clap', faceCamera: true, bubble: `👏 ${label}` }];
      case 'point': return [{ type: 'anim', name: 'point', faceCamera: true, bubble: `👉 ${label}` }];
      case 'drink': return [{ type: 'anim', name: 'drinkWater', faceCamera: true, bubble: `🥤 ${t('play.drink')}`, say: '꿀꺽꿀꺽, 시원해요!' }];
      case 'liftCup': return [{ type: 'anim', name: 'liftCup', faceCamera: true, bubble: `☕ ${t('play.liftCup')}` }];
      case 'eat': return [{ type: 'anim', name: 'eatCake', faceCamera: true, bubble: `🍰 ${t('play.eat')}` }];
      case 'pay': {
        const st = [];
        if (destOf('counter')) st.push({ type: 'walk', spot: 'counter', face: 'counter', bubble: `☕ ${t('play.cmdGoing')} ${destLabel('counter')}` });
        st.push({ type: 'anim', name: 'pay', faceCamera: false, bubble: `💳 ${t('play.pay')}`, say: '카드로 계산할게요.' });
        return st;
      }
      case 'thank': return [{ type: 'anim', name: 'thank', faceCamera: true, bubble: `🙏 ${t('play.thanks')}`, say: '감사합니다!' }, ...(theme ? [] : [{ type: 'call', fn: markThanked }])];
      case 'wait': return [{ type: 'anim', name: 'wait', faceCamera: true, bubble: `⏳ ${label}` }];
      case 'turn': return [{ type: 'faceCamera', bubble: `🔄 ${label}` }, { type: 'anim', name: 'look', dur: 1.6, bubble: `🔄 ${label}` }];
      case 'action': {
        const ta = actionPool.find((x) => x.id === tk.actionId);
        if (ta) return theme ? themeActionSteps(ta) : actionSteps(ta);
        return [{ type: 'anim', name: tk.anim, faceCamera: true, bubble: `${emoji} ${tk.ko || label}`, say: tk.ko || label }];
      }
      case 'walkDir': return [{ type: 'walkDir', vec: tk.vec, dist: 2.4, bubble: `👣 ${label}` }];
      default: return [];
    }
  }
  function tokensToSteps(tokens) {
    const steps = [];
    tokens.forEach((tk) => {
      if (!tk || tk.t === 'stop') return;
      tokenSteps(tk).forEach((s) => {
        const last = steps[steps.length - 1];
        // 같은 목적지로 연달아 걷는 중복 스텝은 하나로 합침 (예: go to the board + point)
        if (last && s.type === 'walk' && last.type === 'walk' && s.spot && last.spot === s.spot) return;
        steps.push(s);
      });
    });
    return steps;
  }
  function cancelCommands() { runner.cancel(); runner.state.hold = false; }
  function runTokens(tokens, opts = {}) {
    if (cancelled) return;
    if (!tokens || !tokens.length) return;
    if (tokens.length === 1 && tokens[0].t === 'stop') {
      cancelCommands(); stopMoving();
      setBubble(`⏹️ ${t('play.cmdStop')}`);
      return;
    }
    const steps = tokensToSteps(tokens);
    if (!steps.length) return;
    stopMoving();
    runner.state.hold = false;
    runner.run(withCoffeeSteps(steps), { onDone: opts.onDone || null });
  }

  // 미션 문장과 체인 토큰 매칭 (예: 미션 '일어나' + "일어나서 커피 주문해" → 일어서고 주문까지 이어서!)
  function missionTokenTypes(actionId) {
    const map = {
      sit: ['sit'], stand: ['stand'], greet: ['wave', 'greet'], order: ['order'], orderIced: ['order', 'action:orderIced'],
      liftCup: ['liftCup'], drinkWater: ['drink'], eatCake: ['eat'], wait: ['wait'], pay: ['pay'], thank: ['thank'],
    };
    return map[actionId] || ['action:' + actionId];
  }
  function isMissionToken(actionId, tk) {
    if (!tk) return false;
    const want = missionTokenTypes(actionId);
    return want.some((w) => (w.startsWith('action:') ? (tk.t === 'action' && tk.actionId === w.slice(7)) : tk.t === w));
  }
  function splitMissionTokens(action, tokens) {
    const idx = tokens.findIndex((tk) => isMissionToken(action.id, tk));
    if (idx < 0) return { missionToken: null, before: [], extra: tokens };
    const missionToken = tokens[idx];
    const before = tokens.slice(0, idx).filter((tk) => !isMissionToken(action.id, tk));
    const extra = tokens.slice(idx + 1).filter((tk) => !isMissionToken(action.id, tk));
    return { missionToken, before, extra };
  }

  let missionHintTimer = 0;
  function showMissionHint(a) {
    if (!a) return;
    const say = pick(a.tr) || a.ko || '';
    const actKey = a.id ? 'nav.act.' + a.id : '';
    const goalName = actKey && DICT[actKey] ? t(actKey) : (a.ko || '');
    const msg = t('play.missionHint', { goal: goalName, say });
    setBubble(`💡 ${msg}`);
    setAiPill(`💡 ${msg}`, { ms: 5000 });
    clearTimeout(missionHintTimer);
    missionHintTimer = setTimeout(() => { if (!cancelled && state.phase === 'mission') setAiPill(''); }, 5200);
  }

  function handleCommandHeard(alts) {
    const list = (Array.isArray(alts) ? alts : [alts]).filter(Boolean).map(String);
    const text = list[0] || '';
    if (voiceHeardEl) voiceHeardEl.textContent = text ? `🗣️ ${text}` : '';
    if (!list.length) return;
    hideRescue();
    if (state.phase === 'mission') {
      const a = actions[state.idx];
      for (const alt of list) {
        const tokens = parseThemeChain(alt);
        if (a && matchSpoken(alt, a)) {
          const { missionToken, before, extra } = splitMissionTokens(a, tokens);
          successAction(alt, { beforeTokens: before, extraTokens: extra, missionToken });
          return;
        }
        // ☕ 2026-12-29: 미션 문장이 아니어도 '지금 미션과 같은 동작'을 하는 말이면 미션 성공으로 인정
        //   (예: 주문 미션에서 "커피 가져와", 앉기 미션에서 "자리에 앉아")
        if (a && tokens.length && tokens.some((tk) => isMissionToken(a.id, tk))) {
          const { missionToken, before, extra } = splitMissionTokens(a, tokens);
          successAction(alt, { beforeTokens: before, extraTokens: extra, missionToken });
          return;
        }
        if (tokens.length) {
          runTokens(tokens);
          // 지금 미션과 다른 동작이어도 침묵하지 않게 친절한 1줄 안내 (20261221-nav2)
          showMissionHint(a);
          return;
        }
      }
    } else {
      for (const alt of list) {
        const tokens = parseThemeChain(alt);
        if (tokens.length) { runTokens(tokens); return; }
      }
    }
    // 못 알아들은 문장 — 가만히 멈추지 않게 추천 칩을 즉시 띄우고, 규칙 파서가 못 읽은 자유 문장은 AI에게도 물어본다 (0원 /api/tutor · 4초)
    showRescue();
    return handleAiCommand(text).then((r) => {
      if (!r || r.ok || cancelled || state.phase !== 'mission') return r;
      showRescue();
      showShadow();
      return r;
    });
  }

  // ---------- 🤖 자유 문장 AI 명령 해석 (플레이어가 만든 토큰만 허용 목록으로 실행) ----------
  let aiPillTimer = 0;
  let aiSeq = 0;
  let aiLast = null;
  let _aiSpec = null;

  function setAiPill(txt, { sticky = false, ms = 4500 } = {}) {
    if (!aiPill) return;
    clearTimeout(aiPillTimer);
    if (!txt) { aiPill.hidden = true; aiPill.textContent = ''; return; }
    aiPill.hidden = false;
    aiPill.textContent = txt;
    if (!sticky) aiPillTimer = setTimeout(() => { if (!cancelled) { aiPill.hidden = true; aiPill.textContent = ''; } }, ms);
  }
  function destKo(id) {
    const d = destOf(id);
    if (!d) return String(id || '');
    const k = d.labelKey || null;
    if (k && DICT[k] && DICT[k][0]) return DICT[k][0];
    return d.label || d.id || id;
  }
  function aiSpec() {
    if (_aiSpec) return _aiSpec;
    const dests = Object.keys(destMap).map((id) => ({ id, label: destKo(id), emoji: destMap[id].emoji || '📍' }));
    const acts = actionPool.map((a) => ({ id: a.id, label: a.ko, emoji: a.emoji, anim: a.anim }));
    const titleKey = theme ? theme.titleKey : 'place.cafe';
    const roomName = (DICT[titleKey] && DICT[titleKey][0]) || place;
    const sitAllowed = place === 'cafe' || place === 'hospital';
    const sitNear = place === 'cafe' ? ['window'] : place === 'hospital' ? ['waiting'] : [];
    _aiSpec = { roomName, dests, acts, sitAllowed, sitNear };
    return _aiSpec;
  }
  function aiCacheKey(text) {
    return [place, level, getLang(), String(text || '').trim().toLowerCase().replace(/\s+/g, ' ')].join('|');
  }
  function applyAiTokens(tokens, reply, source) {
    if (cancelled || state.finished) return false;
    const list = Array.isArray(tokens) ? tokens : [];
    if (!list.length) { setAiPill(''); setBubble(t('ai.failed')); return false; }
    const say = String(reply || '').trim() || t('ai.ack');
    setAiPill(`🤖 ${say}`, { ms: 5000 });
    hideRescue();
    stopListen(); stopCmdListen();
    if (state.phase === 'acting') return true;
    if (list.length === 1 && list[0].t === 'stop') { cancelCommands(); stopMoving(); setBubble(`⏹️ ${t('play.cmdStop')}`); return true; }
    runTokens(list);
    return true;
  }
  async function handleAiCommand(text) {
    const raw = String(text || '').trim();
    if (!raw || raw.length < 2 || raw.length > 120 || cancelled || state.finished) {
      setBubble(`${t('play.cmdUnknown')}${raw ? ` (${raw})` : ''}`);
      return null;
    }
    const key = aiCacheKey(raw);
    const hit = readCache(key);
    if (hit && Array.isArray(hit.actions) && hit.actions.length) {
      aiLast = { text: raw, source: 'cache', ok: true, actions: hit.actions, reply: hit.reply || '', latencyMs: 0, ts: Date.now() };
      applyAiTokens(hit.actions, hit.reply, 'cache');
      return aiLast;
    }
    const my = ++aiSeq;
    setAiPill(t('ai.thinking'), { sticky: true });
    const res = await requestAI(raw, aiSpec(), { lang: getLang(), timeoutMs: 4000 });
    if (cancelled || my !== aiSeq || state.finished) return null;
    if (res.ok && res.actions && res.actions.length) {
      writeCache(key, { actions: res.actions, reply: res.reply || '' });
      aiLast = { text: raw, source: 'ai', ok: true, actions: res.actions, reply: res.reply || '', latencyMs: res.latencyMs, provider: res.provider || '', model: res.model || '', reason: '', ts: Date.now() };
      applyAiTokens(res.actions, res.reply, 'ai');
      return aiLast;
    }
    aiLast = { text: raw, source: 'ai', ok: false, actions: [], reply: res.reply || '', latencyMs: res.latencyMs, reason: res.reason || 'no_actions', provider: res.provider || '', model: res.model || '', ts: Date.now() };
    setAiPill('');
    setBubble(t('ai.failed'));
    return aiLast;
  }
  function stopCmdListen() {
    if (cmdRecog) { try { cmdRecog.stop(); } catch (_) {} }
    cmdListening = false;
    if (voiceMicBtn) { voiceMicBtn.classList.remove('listening'); voiceMicBtn.textContent = `🎙️ ${t('play.voiceMic')}`; }
  }
  function startCmdListen() {
    if (!recogSupported) {
      toast(t('play.noSpeech'));
      if (voiceHeardEl) voiceHeardEl.textContent = '💡 ' + t('play.voiceFallback');
      return;
    }
    if (cmdListening) { stopCmdListen(); return; }
    try {
      cmdRecog = newRecog(SR);
      cmdRecog.lang = 'ko-KR';
      cmdRecog.interimResults = false;
      cmdRecog.maxAlternatives = 4;
      cmdRecog.continuous = false;
      cmdRecog.onstart = () => {
        cmdListening = true;
        if (voiceMicBtn) { voiceMicBtn.classList.add('listening'); voiceMicBtn.textContent = `⏹️ ${t('play.voiceListening')}`; }
      };
      cmdRecog.onresult = (ev) => {
        const alts = [];
        for (let i = 0; i < ev.results.length; i++) for (let j = 0; j < ev.results[i].length; j++) alts.push(ev.results[i][j].transcript);
        handleCommandHeard(alts);
      };
      cmdRecog.onerror = (e) => {
        cmdListening = false;
        if (voiceMicBtn) { voiceMicBtn.classList.remove('listening'); voiceMicBtn.textContent = `🎙️ ${t('play.voiceMic')}`; }
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {

          try { if (typeof window !== 'undefined' && typeof window.bmnReportUserBlock === 'function') window.bmnReportUserBlock({ action: 'mic', code: 'not-allowed', message: '마이크 권한 거부/차단 (' + e.error + ')' }); } catch (_) {}
          toast(t('play.noSpeech'));
          if (voiceHeardEl) voiceHeardEl.textContent = '💡 ' + t('play.voiceFallback');
        } else if (e.error === 'no-speech') {
          if (voiceHeardEl) voiceHeardEl.textContent = t('play.tryAgain');
        }
      };
      cmdRecog.onend = () => {
        cmdListening = false;
        if (voiceMicBtn) { voiceMicBtn.classList.remove('listening'); voiceMicBtn.textContent = `🎙️ ${t('play.voiceMic')}`; }
      };
      cmdRecog.start();
    } catch (_) {
      recogSupported = false;
      toast(t('play.noSpeech'));
      if (voiceHeardEl) voiceHeardEl.textContent = '💡 ' + t('play.voiceFallback');
    }
  }
  voiceMicBtn.addEventListener('click', startCmdListen);

  // ---------- 스탬프바 ----------
  function renderStamps() {
    stampBar.innerHTML = Array.from({ length: goal }, (_, i) =>
      `<div class="stamp ${i < state.stamps ? 'got' : ''}">${i < state.stamps ? '✓' : i + 1}</div>`).join('');
  }
  renderStamps();

  // ---------- 스테이션 마커 ----------
  const markers = [];
  // 카페: 미션별로 실제 장소(카운터·테이블·창가·픽업대·출구)에 마커·비컨을 띄운다
  function cafeSpotInfo(a, i) {
    const key = CAFE_ACT_SPOT[a && a.id];
    const d = key ? DEST[key] : null;
    if (d) return { x: d.x, z: d.z, faceYaw: d.faceYaw };   
    const s = SPOTS[i % SPOTS.length];
    return { x: s.x, z: s.z, faceYaw: null };
  }
  function buildMarkers() {
    markers.forEach((m) => engine.scene.remove(m.group));
    markers.length = 0;
    actions.forEach((a, i) => {
      const spot = theme ? (themeSpotOf(theme, a) || { x: 0, z: 0 }) : cafeSpotInfo(a, i);
      const g = new THREE.Group();
      g.position.set(spot.x, 0, spot.z);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 32), new THREE.MeshBasicMaterial({ color: '#ffcf5a', transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.02;
      g.add(ring);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), new THREE.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0.16 }));
      disc.rotation.x = -Math.PI / 2; disc.position.y = 0.015;
      g.add(disc);
      const sp = labelSprite(`${a.emoji} ${a.ko}`, { bg: 'rgba(255,255,255,.94)', color: '#4a2a10', size: 34, border: '#ffcf5a', pad: 16 });
      const smallScreen = window.innerWidth <= 720;
      sp.scale.multiplyScalar(smallScreen ? 0.36 : 0.46);
      const spriteY = smallScreen ? 2.05 : 1.72;
      sp.position.y = spriteY;
      g.add(sp);
      engine.scene.add(g);
      markers.push({ group: g, ring, disc, sprite: sp, spriteY, action: a, spot, stationId: a.spot || null });
    });
  }
  buildMarkers();

  function highlightMarker(i) {
    markers.forEach((m, k) => {
      const on = k === i;
      m.ring.material.color.set(on ? '#5cffb0' : '#ffcf5a');
      m.ring.material.opacity = on ? 0.95 : 0.45;
      m.disc.material.color.set(on ? '#2fd28c' : '#ff9a3c');
      m.disc.material.opacity = on ? 0.3 : 0.12;
      m.sprite.material.opacity = on ? 1 : 0.4;
    });
  }
  // [👆 클릭하세요] 칩 — 2026-12-28: 중앙 가림 제거 · 스테이지 맨 아래 고정 칩 + 3초 뒤 자동 페이드
  function syncClickHere() {
    if (!clickHereBtn) return;
    const show = state.phase === 'mission' && !!markers[state.idx];
    if (!show) { if (!clickHereBtn.hidden) clickHereBtn.hidden = true; return; }
    if (clickHereBtn.hidden) { showClickHereBriefly(); return; }
    if (!clickHereFaded && clickHereShowAt && performance.now() - clickHereShowAt > CLICKHERE_SHOW_MS) fadeClickHere();
    clickHereBtn.classList.toggle('is-faded', clickHereFaded);
  }
  let pulse = 0;
  engine.onUpdate((dt) => {
    pulse += dt;
    markers.forEach((m, k) => {
      const on = k === state.idx;
      m.ring.scale.setScalar(on ? 1 + Math.sin(pulse * 3) * 0.08 : 1);
      m.sprite.position.y = (m.spriteY || 1.72) + Math.sin(pulse * 1.8 + k) * 0.05;
    });
  });

  // ---------- 🧭 실시간 바닥 화살표 · 거리 네비게이션 (20261221-nav2) ----------
  // · 상단 1줄: 현재 목표 이름 + 남은 거리(m) + 시선 기준 8방향 · [바로 안내]
  // · 3D: 플레이어 → 목표 방향 바닥 화살표 + 목표 위 황금 링 · 빛기둥 · 바운스 핀
  // · 목표 반경 안에 들어가면 '도착! ✅' + 다음 미션 목표로 자동 전환
  const navEl = root.querySelector('#pg-nav');
  const navInfoEl = root.querySelector('#pg-nav-info');
  const navGoEl = root.querySelector('#pg-nav-go');
  const _navFwd = new THREE.Vector3();
  function navDirText(dx, dz) {
    engine.camera.getWorldDirection(_navFwd);
    let fx = _navFwd.x, fz = _navFwd.z;
    const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l;
    const rx = -fz, rz = fx; // 카메라 기준 오른쪽
    const ang = Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz);
    let idx = Math.round(ang / (Math.PI / 4));
    if (idx < 0) idx += 8;
    idx %= 8;
    const key = 'nav.d' + idx;
    return t(key);
  }
  function navTarget() {
    if (cancelled || state.finished || state.phase === 'done') return null;
    if (state.phase === 'exit') {
      const d = destOf('exit');
      const ex = cafe.exitPosition || { x: 5.4, z: -3.3 };
      const ax = ex.x - 0.4, az = ex.z + 0.3;
      return {
        x: ax, z: az, ax, az,
        faceYaw: d && d.faceYaw != null ? d.faceYaw : 3.044,
        name: destLabel('exit') || 'EXIT', near: 1.1, kind: 'exit', place: true,
      };
    }
    const m = markers[state.idx];
    if (!m) return null;
    const a = m.action || {};
    const spot = m.spot || { x: m.group.position.x, z: m.group.position.z };
    const isTheme = !!theme;
    const actKey = a.id ? 'nav.act.' + a.id : '';
    const name = isTheme
      ? (a.spot ? destLabel(a.spot) : (pick(a.tr) || a.ko || ''))
      : (actKey && DICT[actKey] ? t(actKey) : (pick(a.tr) || a.ko || ''));
    return {
      x: spot.x, z: spot.z,
      ax: spot.x, az: Math.max(-5.3, Math.min(5.3, spot.z + 0.55)),
      faceYaw: spot.faceYaw != null ? spot.faceYaw : Math.PI,
      name, near: 1.35, kind: 'mission', place: isTheme, idx: state.idx,
    };
  }
  const navGuide = (() => {
    // 바닥 화살표 — 부드러운 글로우 + 또렷한 속 화살표 (플레이어 → 목표)
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.62); shape.lineTo(-0.44, 0.08); shape.lineTo(-0.16, 0.08); shape.lineTo(-0.16, -0.44); shape.lineTo(0.16, -0.44); shape.lineTo(0.16, 0.08); shape.lineTo(0.44, 0.08); shape.closePath();
    const arrowGeo = new THREE.ShapeGeometry(shape);
    const glowMat = new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
    const arrowGlow = new THREE.Mesh(arrowGeo, glowMat);
    arrowGlow.rotation.x = Math.PI / 2; arrowGlow.scale.set(1.45, 1.45, 1); arrowGlow.renderOrder = 17;
    const arrowMat = new THREE.MeshBasicMaterial({ color: '#ffb703', transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
    const arrow = new THREE.Mesh(arrowGeo, arrowMat);
    arrow.rotation.x = Math.PI / 2; arrow.position.y = 0.012; arrow.renderOrder = 18;
    const arrowPivot = new THREE.Group();
    arrowPivot.add(arrowGlow, arrow);
    arrowPivot.visible = false;
    engine.scene.add(arrowPivot);

    // 목표 비콘 — 황금 링 + 빛기둥 + 바운스 핀
    const beacon = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.68, 44), ringMat);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; ring.renderOrder = 20; beacon.add(ring);
    const discMat = new THREE.MeshBasicMaterial({ color: '#ffcf3a', transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), discMat);
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.032; disc.renderOrder = 19; beacon.add(disc);
    const beamMat = new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.34, 2.7, 22, 1, true), beamMat);
    beam.position.y = 1.4; beam.renderOrder = 16; beacon.add(beam);
    const pinTex = canvasTex(128, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      ctx.fillStyle = '#ffcf3a'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(cx, 48, 33, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 25, 71); ctx.lineTo(cx, 114); ctx.lineTo(cx + 25, 71); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a2a08'; ctx.font = '900 44px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('↓', cx, 50);
    });
    const pinMat = new THREE.SpriteMaterial({ map: pinTex, transparent: true, depthWrite: false });
    const pin = new THREE.Sprite(pinMat);
    pin.scale.set(0.62, 0.62, 1); pin.position.y = 2.15; pin.renderOrder = 22; beacon.add(pin);
    beacon.visible = false;
    engine.scene.add(beacon);

    let armed = false;
    function setArmed(on) {
      armed = on;
      ringMat.color.set(on ? '#3ce68f' : '#ffd23f');
      discMat.color.set(on ? '#2fd28c' : '#ffcf3a');
      beamMat.color.set(on ? '#8dffc4' : '#ffe27a');
      pinMat.color.set(on ? '#b6ffd9' : '#ffffff');
    }
    function update(target, pos, arrived, time) {
      if (!target) { arrowPivot.visible = false; beacon.visible = false; return; }
      const dx = target.x - pos.x, dz = target.z - pos.z;
      const d = Math.hypot(dx, dz);
      beacon.visible = true;
      beacon.position.set(target.x, 0, target.z);
      const pulse2 = 1 + Math.sin(time * 3.4) * 0.08;
      ring.scale.setScalar(pulse2);
      ringMat.opacity = 0.72 + Math.sin(time * 3.4) * 0.18;
      discMat.opacity = 0.16 + Math.sin(time * 3.4) * 0.06;
      beamMat.opacity = 0.11 + Math.sin(time * 2.2) * 0.045;
      pin.position.y = 2.05 + Math.abs(Math.sin(time * 2.6)) * 0.32;
      pin.material.rotation = Math.sin(time * 1.7) * 0.06;
      const showArrow = !arrived && d > 0.9;
      arrowPivot.visible = showArrow;
      if (showArrow) {
        const l = d || 1;
        const off = 0.95 + Math.sin(time * 2.6) * 0.1;
        arrowPivot.position.set(pos.x + (dx / l) * off, 0.045, pos.z + (dz / l) * off);
        arrowPivot.rotation.y = Math.atan2(dx, dz);
        arrowMat.opacity = 0.78 + Math.sin(time * 5.2) * 0.18;
        glowMat.opacity = 0.24 + Math.sin(time * 5.2) * 0.1;
        const gs = 1.45 + Math.sin(time * 2.6) * 0.08;
        arrowGlow.scale.set(gs, gs, 1);
      }
    }
    return { update, setArmed, get armed() { return armed; }, get arrowVisible() { return arrowPivot.visible; }, get beaconVisible() { return beacon.visible; },
      // QA용: 바닥 화살표의 월드 꼭대기·꼬리 좌표 (목표 방향 검증)
      get arrowWorld() {
        if (!arrowPivot.visible) return null;
        arrow.updateWorldMatrix(true, false);
        const tip = new THREE.Vector3(0, 0.62, 0).applyMatrix4(arrow.matrixWorld);
        const base = new THREE.Vector3(0, -0.44, 0).applyMatrix4(arrow.matrixWorld);
        return { tip: [tip.x, tip.y, tip.z], base: [base.x, base.y, base.z] };
      } };
  })();
  let navLastText = '';
  let navArrived = false;
  let navArmed = false;
  let navLastKey = '';
  function updateNavGui(time) {
    if (cancelled) return;
    const tgt = navTarget();
    if (!tgt) {
      navEl.classList.add('nav-empty');
      navEl.classList.remove('arrived');
      const doneTxt = state.finished ? t('nav.allDone') : '';
      if (navInfoEl.textContent !== doneTxt) navInfoEl.textContent = doneTxt;
      navGuide.update(null, avatar.root.position, false, time);
      return;
    }
    const pos = avatar.root.position;
    const dx = tgt.x - pos.x, dz = tgt.z - pos.z;
    const d = Math.hypot(dx, dz);
    const arrived = d <= tgt.near;
    const key = (tgt.kind || '') + '|' + (tgt.idx ?? '') + '|' + tgt.name + '|' + (state.phase === 'exit' ? 'x' : '');
    if (key !== navLastKey) { navLastKey = key; navArrived = false; }
    const txt = arrived
      ? t('nav.arrived', { name: tgt.name })
      : t(tgt.place ? 'nav.toPlace' : 'nav.toGoal', { name: tgt.name, dist: d.toFixed(1), dir: navDirText(dx, dz) });
    if (txt !== navLastText) { navLastText = txt; navInfoEl.textContent = txt; }
    navEl.classList.remove('nav-empty');
    navEl.classList.toggle('arrived', arrived);
    if (navArmed !== arrived) { navGuide.setArmed(arrived); navArmed = arrived; }
    if (arrived && !navArrived && state.phase === 'mission') {
      try { sfx.sfxCorrect(); } catch (_) {}
      burstEmoji('✅');
    }
    navArrived = arrived;
    const canGo = state.phase === 'mission' || state.phase === 'exit';
    if (navGoEl) navGoEl.disabled = !canGo;
    navGuide.update(tgt, pos, arrived, time);
    if (navEl.dataset.dist !== d.toFixed(1)) navEl.dataset.dist = d.toFixed(1);
  }
  function navGo() {
    if (cancelled) return;
    if (!(state.phase === 'mission' || state.phase === 'exit')) return;
    const tgt = navTarget();
    if (!tgt) return;
    try { sfx.sfxTap(); } catch (_) {}
    stopListen(); stopSpeak();
    cancelCommands(); stopMoving(); move.keys.clear();
    runner.state.hold = false;
    if (avatar.seated) avatar.standInstant();
    const ax = Math.max(-6.9, Math.min(6.9, tgt.ax));
    const az = Math.max(-5.4, Math.min(5.4, tgt.az));
    runner.run([{ type: 'walk', x: ax, z: az, face: tgt.faceYaw, bubble: `🧭 ${t('nav.guideBubble', { name: tgt.name })}` }], {});
  }
  navGoEl?.addEventListener('click', () => { try { navGoEl.blur(); } catch (_) {} navGo(); });
  engine.onUpdate((dt, time) => updateNavGui(time));

  // ---------- 음성 인식 ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recog = null;
  let recogSupported = !!SR;
  // 🎵 마이크 음성 인식 중에는 BGM 0% (에코·오인식 방지) — 모든 SpeechRecognition 인스턴스를 감싸 시작/종료를 자동 추적
  let micHolds = 0;
  function micDuckBegin() { micHolds += 1; if (micHolds === 1) { try { bgm.setMicActive(true); } catch (_) {} } }
  function micDuckEnd() { if (micHolds > 0) micHolds -= 1; if (micHolds === 0) { try { bgm.setMicActive(false); } catch (_) {} } }
  function newRecog(Base) {
    const r = new Base();
    let held = false;
    const hold = () => { if (!held) { held = true; micDuckBegin(); } };
    const rel = () => { if (held) { held = false; micDuckEnd(); } };
    const _start = r.start ? r.start.bind(r) : null;
    const _stop = r.stop ? r.stop.bind(r) : null;
    const _abort = r.abort ? r.abort.bind(r) : null;
    r.start = (...a) => { hold(); try { return _start ? _start(...a) : undefined; } catch (e) { rel(); throw e; } };
    if (_stop) r.stop = (...a) => { rel(); return _stop(...a); };
    if (_abort) r.abort = (...a) => { rel(); return _abort(...a); };
    try { r.addEventListener('end', rel); r.addEventListener('error', rel); } catch (_) {}
    return r;
  }

  function stopListen() {
    if (recog) { try { recog.stop(); } catch (_) {} }
    state.listening = false;
    const mb = panel.querySelector('#pg-mic');
    if (mb) { mb.classList.remove('listening'); mb.textContent = t('play.mic'); }
  }
  function startListen() {
    if (!recogSupported) { toast(t('play.noSpeech')); showFallback(); return; }
    if (state.listening) { stopListen(); return; }
    try {
      recog = newRecog(SR);
      recog.lang = 'ko-KR';
      recog.interimResults = false;
      recog.maxAlternatives = 3;
      recog.continuous = false;
      recog.onstart = () => {
        state.listening = true;
        const mb = panel.querySelector('#pg-mic');
        if (mb) { mb.classList.add('listening'); mb.textContent = t('play.micStop'); }
        setBubble(t('play.micListening'));
        avatar.play('listen');
      };
      recog.onresult = (ev) => {
        const alts = [];
        for (let i = 0; i < ev.results.length; i++) for (let j = 0; j < ev.results[i].length; j++) alts.push(ev.results[i][j].transcript);
        handleSpoken(alts.join(' '), alts);
      };
      recog.onerror = (e) => {
        state.listening = false;
        const mb = panel.querySelector('#pg-mic');
        if (mb) { mb.classList.remove('listening'); mb.textContent = t('play.mic'); }
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {

          try { if (typeof window !== 'undefined' && typeof window.bmnReportUserBlock === 'function') window.bmnReportUserBlock({ action: 'mic', code: 'not-allowed', message: '마이크 권한 거부/차단 (' + e.error + ')' }); } catch (_) {}
          toast(t('play.noSpeech'));
          showFallback();
        } else if (e.error === 'no-speech') {
          setBubble(t('play.tryAgain'));
          showShadow();
        }
        avatar.stop();
      };
      recog.onend = () => {
        state.listening = false;
        const mb = panel.querySelector('#pg-mic');
        if (mb) { mb.classList.remove('listening'); mb.textContent = t('play.mic'); }
      };
      recog.start();
    } catch (e) {
      recogSupported = false;
      toast(t('play.noSpeech'));
      showFallback();
    }
  }

  function handleSpoken(text, alts = []) {
    const action = actions[state.idx];
    const heardEl = panel.querySelector('#pg-heard');
    if (heardEl) heardEl.textContent = text ? t('play.heard') + text : '';
    const list = alts.length ? alts : [text];
    hideRescue();
    for (const alt of list) {
      const matched = action && state.phase === 'mission' && matchSpoken(alt, action);
      const tokens = parseThemeChain(alt);
      if (matched) {
        // 미션 문장 + 복합 명령이 섞여 있으면(예: 미션 '일어나' + "일어나서 커피 주문해") 이어서 전부 실행
        const { missionToken, before, extra } = splitMissionTokens(action, tokens);
        if (voiceHeardEl) voiceHeardEl.textContent = `🗣️ ${alt}`;
        successAction(alt, { beforeTokens: before, extraTokens: extra, missionToken });
        return;
      }
      if (tokens.length && state.phase !== 'mission') {
        if (voiceHeardEl) voiceHeardEl.textContent = `🗣️ ${alt}`;
        runTokens(tokens);
        return;
      }
      if (tokens.length && state.phase === 'mission' && !matched) {
        // ☕ 미션 문장이 아니어도 같은 동작을 하는 말이면 미션 성공으로 인정 (예: 주문 미션 + "커피 가져와")
        if (action && tokens.some((tk) => isMissionToken(action.id, tk))) {
          const { missionToken, before, extra } = splitMissionTokens(action, tokens);
          if (voiceHeardEl) voiceHeardEl.textContent = `🗣️ ${alt}`;
          successAction(alt, { beforeTokens: before, extraTokens: extra, missionToken });
          return;
        }
        // 자유 이동·동작 명령 (미션 성공 아님 — 실패 횟수에도 넣지 않음)
        if (voiceHeardEl) voiceHeardEl.textContent = `🗣️ ${alt}`;
        runTokens(tokens);
        return;
      }
    }
    // 규칙 파서가 못 알아든 자유 문장 → AI 명령 해석 (0원 /api/tutor · 4초 타임아웃). 실패하면 추천 칩으로 구제 + 다시 말해 달라고 안내
    const phrase = String(list[0] || text || '').trim();
    if (phrase) {
      handleAiCommand(phrase).then((r) => {
        if (!r || r.ok || cancelled || state.phase !== 'mission') return;
        state.attempts++;
        sfx.sfxWrong();
        avatar.stop();
        showRescue();
        showShadow();
      });
      return;
    }
    state.attempts++;
    setBubble(`${t('play.tryAgain')} (${text || '—'})`);
    sfx.sfxWrong();
    avatar.stop();
    showRescue();
    showShadow();
  }

  // ---------- 패널: 미션 ----------
  function setBubble(txt) {
    bubble.textContent = txt;
    bubble.classList.remove('hide');
  }
  function hideBubble() { bubble.classList.add('hide'); }

  // ---------- 🔁 0.75x 천천히 듣기 → 따라 말하기 (쉐도우 스피킹 · 절대 혼내지 않는 격려 코스) ----------
  function shadowTarget(a) { return a ? String(a.ko || a.phrase || '') : ''; }
  function shadowCounter(pass = false) {
    try { bumpShadowPractice({ attempt: true, pass: !!pass }); } catch (_) {}
  }
  function resetShadow() {
    clearTimeout(shadow.timer); clearTimeout(shadow.doneTimer);
    if (shadow.recog) { try { shadow.recog.abort ? shadow.recog.abort() : shadow.recog.stop(); } catch (_) {} }
    shadow.active = false; shadow.tries = 0; shadow.passed = false; shadow.recog = null; shadow.listening = false; shadow.target = '';
  }
  function stopShadowListen() {
    clearTimeout(shadow.timer);
    if (shadow.recog) { try { shadow.recog.abort ? shadow.recog.abort() : shadow.recog.stop(); } catch (_) {} }
    shadow.recog = null; shadow.listening = false;
    const sb = panel.querySelector('#pg-shadow-speak');
    if (sb) { sb.classList.remove('listening'); sb.textContent = t('shadow.speak'); }
  }
  function showShadow() {
    if (state.phase !== 'mission' || cancelled) return;
    const a = actions[state.idx];
    const card = panel.querySelector('#pg-shadow');
    if (!a || !card) return;
    shadow.target = shadowTarget(a);
    if (!shadow.active) { shadow.active = true; shadow.tries = 0; shadow.passed = false; }
    card.hidden = false;
    const skip = panel.querySelector('#pg-shadow-skip');
    if (skip) { skip.hidden = shadow.tries < 2; if (!skip.hidden) { try { skip.scrollIntoView({ block: 'nearest' }); } catch (_) {} } }
    const st = panel.querySelector('#pg-shadow-status');
    if (st && !shadow.passed && !shadow.listening) st.textContent = '';
    try { panel.scrollTop = Math.max(0, card.offsetTop - 10); } catch (_) {}
  }
  function bindShadow() {
    const card = panel.querySelector('#pg-shadow');
    if (!card) return;
    card.querySelector('#pg-shadow-listen')?.addEventListener('click', () => {
      const target = shadowTarget(actions[state.idx]);
      if (!target) return;
      try { sfx.sfxTap(); } catch (_) {}
      try { stopSpeak(); speak(target, { rate: 0.75 }); } catch (_) {}
      const st = panel.querySelector('#pg-shadow-status');
      if (st && !shadow.passed) st.textContent = `🔊 ${t('shadow.listen')}`;
    });
    card.querySelector('#pg-shadow-normal')?.addEventListener('click', () => {
      const target = shadowTarget(actions[state.idx]);
      if (!target) return;
      try { stopSpeak(); speak(target, { rate: 1 }); } catch (_) {}
    });
    card.querySelector('#pg-shadow-speak')?.addEventListener('click', startShadowListen);
    card.querySelector('#pg-shadow-skip')?.addEventListener('click', skipShadow);
  }
  function startShadowListen() {
    const a = actions[state.idx];
    const card = panel.querySelector('#pg-shadow');
    if (!a || !card || state.phase !== 'mission' || cancelled) return;
    if (shadow.listening) { stopShadowListen(); return; }
    const st = panel.querySelector('#pg-shadow-status');
    const sb = panel.querySelector('#pg-shadow-speak');
    if (shadow.passed) return;
    if (!recogSupported) { toast(t('play.noSpeech')); if (st) st.textContent = t('play.noSpeech'); return; }
    try {
      stopListen(); stopSpeak();
      const r = newRecog(SR);
      r.lang = 'ko-KR';
      r.interimResults = true; r.maxAlternatives = 3; r.continuous = false;
      r.onstart = () => {
        shadow.listening = true;
        if (sb) { sb.classList.add('listening'); sb.textContent = t('shadow.listening'); }
        if (st) { st.classList.remove('ok'); st.textContent = t('shadow.listening'); }
      };
      r.onresult = (ev) => {
        const alts = [];
        let finalText = ''; let interim = '';
        for (let i = 0; i < ev.results.length; i++) {
          const res = ev.results[i];
          for (let j = 0; j < res.length; j++) alts.push(res[j].transcript);
          if (res.isFinal) finalText += (res[0] && res[0].transcript) || '';
          else if (res[0] && res[0].transcript) interim += res[0].transcript;
        }
        if (interim && st && !finalText) st.textContent = `🎤 ${interim}`;
        if (finalText) finishShadowAttempt(finalText.trim(), alts);
      };
      r.onerror = (e) => {
        stopShadowListen();
        if (!st) return;
        if (e && e.error === 'no-speech') {
          shadow.tries += 1; shadowCounter(false);
          st.textContent = t('shadow.tryAgain');
          const skip = panel.querySelector('#pg-shadow-skip'); if (skip) { skip.hidden = shadow.tries < 2; if (!skip.hidden) { try { skip.scrollIntoView({ block: 'nearest' }); } catch (_) {} } }
        } else if (e && (e.error === 'not-allowed' || e.error === 'service-not-allowed')) {

          try { if (typeof window !== 'undefined' && typeof window.bmnReportUserBlock === 'function') window.bmnReportUserBlock({ action: 'mic', code: 'not-allowed', message: '마이크 권한 거부/차단 (' + e.error + ')' }); } catch (_) {}
          st.textContent = t('play.noSpeech');
        }
      };
      r.onend = () => { if (shadow.listening) stopShadowListen(); };
      shadow.recog = r; shadow.listening = true;
      if (sb) { sb.classList.add('listening'); sb.textContent = t('shadow.listening'); }
      if (st) { st.classList.remove('ok'); st.textContent = t('shadow.listening'); }
      shadow.timer = setTimeout(() => {
        if (!shadow.listening) return;
        stopShadowListen();
        shadow.tries += 1; shadowCounter(false);
        const s2 = panel.querySelector('#pg-shadow-status'); if (s2) s2.textContent = t('shadow.tryAgain');
        const skip = panel.querySelector('#pg-shadow-skip'); if (skip) { skip.hidden = shadow.tries < 2; if (!skip.hidden) { try { skip.scrollIntoView({ block: 'nearest' }); } catch (_) {} } }
      }, 9000);
      r.start();
    } catch (_) { if (st) st.textContent = t('play.noSpeech'); }
  }
  function finishShadowAttempt(said, alts = []) {
    if (state.phase !== 'mission' || cancelled) return;
    const a = actions[state.idx]; if (!a) return;
    const target = shadowTarget(a);
    const st = panel.querySelector('#pg-shadow-status');
    const sb = panel.querySelector('#pg-shadow-speak');
    const card = panel.querySelector('#pg-shadow');
    const list = [said, ...(Array.isArray(alts) ? alts : [])].filter(Boolean);
    const ok = list.some((s) => shadowMatch(s, target));
    stopShadowListen();
    if (sb) { sb.classList.remove('listening'); sb.textContent = t('shadow.speak'); }
    shadowCounter(ok);
    if (ok) {
      shadow.passed = true;
      if (card) card.classList.add('passed');
      const title = panel.querySelector('#pg-shadow-title'); if (title) title.textContent = t('shadow.pass');
      if (st) { st.classList.add('ok'); st.textContent = `${t('shadow.heard')}${said || target} · ${t('shadow.pass')}`; }
      const norm = panel.querySelector('#pg-shadow-normal'); if (norm) norm.hidden = false;
      try { sfx.sfxCorrect(); toast(t('shadow.pass')); } catch (_) {}
      shadow.doneTimer = setTimeout(() => { if (!cancelled && state.phase === 'mission' && shadow.passed) successAction(said || target); }, 950);
      return;
    }
    shadow.tries += 1;
    if (st) { st.classList.remove('ok'); st.textContent = `${t('shadow.heard')}${said || '—'} · ${t('shadow.tryAgain')}`; }
    try { sfx.sfxWrong(); } catch (_) {}
    const skip = panel.querySelector('#pg-shadow-skip'); if (skip) { skip.hidden = shadow.tries < 2; if (!skip.hidden) { try { skip.scrollIntoView({ block: 'nearest' }); } catch (_) {} } }
  }
  function skipShadow() {
    if (state.phase !== 'mission' || cancelled) return;
    const a = actions[state.idx]; if (!a) return;
    stopShadowListen();
    try { sfx.sfxTap(); } catch (_) {}
    successAction(shadowTarget(a));
  }

  function renderMission() {
    const a = actions[state.idx];
    panel.scrollTop = 0;
    const lang = getLang();
    state.phase = 'mission';
    resetShadow();
    hideRescue();
    updateGuide();
    const trText = pick(a.tr);
    panel.innerHTML = `
      <div class="pp-head">
        <span class="pp-step">${state.idx + 1} / ${actions.length} · ${esc(t('play.actionMission'))}</span>
        <span class="pp-emoji" style="font-size:34px">${a.emoji}</span>
      </div>
      <div class="mission-title">${esc(t('play.sayThis'))}</div>
      <div class="mission-phrase ${a.small ? 'small' : ''}">${esc(a.ko)}</div>
      <div class="mission-tr">${esc(trText)}</div>
      <div class="mission-hint">${esc(t('play.sayHint'))}</div>
      <div class="mic-row">
        <button class="mic-btn" id="pg-mic">${esc(t('play.mic'))}</button>
        <button class="speak-btn" id="pg-listen" title="${esc(t('play.listen'))}">${esc(t('play.listen'))}</button>
      </div>
      <div class="shadow-card" id="pg-shadow" hidden>
        <div class="sh-title" id="pg-shadow-title">${esc(t('shadow.title'))}</div>
        <div class="sh-btns">
          <button type="button" class="sh-btn sh-listen" id="pg-shadow-listen">${esc(t('shadow.listen'))}</button>
          <button type="button" class="sh-btn sh-speak" id="pg-shadow-speak">${esc(t('shadow.speak'))}</button>
        </div>
        <div class="sh-extra">
          <button type="button" class="sh-btn sh-normal" id="pg-shadow-normal" hidden>${esc(t('shadow.normal'))}</button>
          <button type="button" class="sh-btn sh-skip" id="pg-shadow-skip" hidden>${esc(t('shadow.skip'))}</button>
        </div>
        <div class="sh-status" id="pg-shadow-status" aria-live="polite"></div>
      </div>
      <div class="mic-row">
        <button class="fallback-btn" id="pg-fallback">${esc(t('play.fallback'))}</button>
      </div>
      <div class="mission-hint" id="pg-heard" style="background:transparent;padding:2px 0;min-height:16px"></div>
      <div class="pp-progress"><i style="width:${(state.stamps / goal) * 100}%"></i></div>`;
    panel.querySelector('#pg-mic').addEventListener('click', startListen);
    panel.querySelector('#pg-listen').addEventListener('click', () => speak(a.ko));
    panel.querySelector('#pg-fallback').addEventListener('click', showFallback);
    bindShadow();
    const first = state.idx === 0;
    if (first) setBubble(t('play.sayThis'));
    highlightMarker(state.idx);
    if (clickHereSub) clickHereSub.textContent = destOf(a.spot) ? destLabel(a.spot) : '';
    showClickHereBriefly(); // 새 목표 → 아래쪽 작은 칩을 3초쯤 다시 보여 준다
    // 아바타는 스테이션 근처로 서서 대기 (정밀 동선 실행 중에는 방해하지 않음)
    if (!runner.busy && !avatar.seated) {
      if (theme) {
        const ts = themeSpotOf(theme, a);
        if (ts) {
          const az = Math.min(4.95, ts.z + 0.55);
          avatar.walkTo(ts.x, az, {});
          avatar.faceAngle(ts.faceYaw, true);
        }
      } else {
        const spot = cafeSpotInfo(a, state.idx);
        avatar.walkTo(spot.x, spot.z + 0.55, {});
        if (spot.faceYaw != null) avatar.faceAngle(spot.faceYaw, true); else avatar.faceTo(0, 0, true);
      }
    }
  }

  function actionChoices(a) {
    if (!theme) return buildActionChoices(a, level);
    const pool = actionPool.filter((x) => x.id !== a.id);
    const opts = shuffle([a, ...shuffle(pool).slice(0, 2)]);
    return opts.map((x) => ({ id: x.id, ko: x.ko, correct: x.id === a.id }));
  }

  function showFallback() {
    const a = actions[state.idx];
    const keepScroll = panel.scrollTop;
    const choices = actionChoices(a);
    const wrap = panel.querySelector('#pg-fallback-list');
    const html = `
      <div class="quiz-box" style="margin-top:10px">
        <div class="quiz-cat">${esc(t('play.fallbackTitle'))}</div>
        <div class="choice-list">
          ${choices.map((c) => `<button class="choice-btn" data-correct="${c.correct ? '1' : '0'}">${esc(c.ko)}</button>`).join('')}
        </div>
      </div>`;
    if (wrap) { wrap.innerHTML = html; bindChoices(wrap); panel.scrollTop = keepScroll; return; }
    const div = document.createElement('div');
    div.id = 'pg-fallback-list';
    div.innerHTML = html;
    panel.appendChild(div);
    bindChoices(div);
    panel.scrollTop = keepScroll;
  }
  function bindChoices(scope) {
    scope.querySelectorAll('.choice-btn').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.correct === '1') successAction(b.textContent);
      else { b.style.borderColor = '#e8453c'; b.style.background = '#ffe3e0'; sfx.sfxWrong(); setBubble(t('play.tryAgain')); }
    }));
  }

  // ---------- 행동 성공 (정밀 동선 체인으로 실행) ----------
  function actionSteps(a, missionToken) {
    const em = a.emoji;
    const say = a.ko;
    switch (a.id) {
      case 'sit': return [{ type: 'sit', bubble: `🪑 ${t('play.sitting')}` }];
      case 'stand': return [{ type: 'stand', bubble: `🧍 ${t('play.standing')}` }];
      case 'order': return orderSteps((missionToken && missionToken.item) || '아메리카노 한 잔 주세요!', 'order');
      case 'greet': return [{ type: 'anim', name: 'greet', faceCamera: true, bubble: `👋 ${say}`, say }];
      case 'liftCup': return [{ type: 'anim', name: 'liftCup', faceCamera: true, bubble: `☕ ${say}`, say }];
      case 'drinkWater': return [{ type: 'anim', name: 'drinkWater', faceCamera: true, bubble: `🥤 ${say}`, say }];
      case 'eatCake': return [{ type: 'anim', name: 'eatCake', faceCamera: true, bubble: `🍰 ${say}`, say }];
      case 'wait': return [{ type: 'anim', name: 'wait', faceCamera: true, bubble: `⏳ ${say}`, say }];
      case 'pay': return [
        { type: 'walk', spot: 'counter', face: 'counter', bubble: `☕ ${t('play.cmdGoing')} ${destLabel('counter')}` },
        { type: 'anim', name: 'pay', faceCamera: false, bubble: `💳 ${say}`, say: '카드로 계산할게요.' },
      ];
      case 'thank': return [{ type: 'anim', name: 'thank', faceCamera: true, bubble: `🙏 ${say}`, say }, ...(theme ? [] : [{ type: 'call', fn: markThanked }])];
      case 'orderIced': return orderSteps((missionToken && missionToken.item) || '아이스 아메리카노 한 잔 주세요!', 'orderIced');
      case 'askReceipt': return [
        { type: 'walk', spot: 'counter', face: 'counter', bubble: `☕ ${t('play.cmdGoing')} ${destLabel('counter')}` },
        { type: 'anim', name: 'askReceipt', faceCamera: false, bubble: `🧾 ${say}`, say },
      ];
      case 'moveSeat': {
        const seats = runner.spotsOfKind('seat').filter((s) => s.id !== runner.state.lastSeatId);
        const cur = avatar.root.position;
        const next = [...seats].sort((x, y) => Math.hypot(x.x - cur.x, x.z - cur.z) - Math.hypot(y.x - cur.x, y.z - cur.z))[0];
        return [{ type: 'sit', spot: next ? next.id : null, bubble: `🪑 ${say}` }];
      }
      case 'askWifi': return [
        { type: 'walk', spot: 'counter', face: 'counter', bubble: `☕ ${t('play.cmdGoing')} ${destLabel('counter')}` },
        { type: 'anim', name: 'askWifi', faceCamera: false, bubble: `📶 ${say}`, say },
      ];
      case 'takeout': return [
        { type: 'walk', spot: 'pickup', face: 'pickup', bubble: `🥤 ${t('play.cmdGoing')} ${destLabel('pickup')}` },
        { type: 'anim', name: 'takeout', faceCamera: false, bubble: `🛍️ ${say}`, say },
      ];
      case 'addSugar': return [{ type: 'anim', name: 'addSugar', faceCamera: true, bubble: `🍬 ${say}`, say }];
      case 'bringStraw': return [
        { type: 'walk', spot: 'pickup', face: 'pickup', bubble: `🥤 ${t('play.cmdGoing')} ${destLabel('pickup')}` },
        { type: 'anim', name: 'bringStraw', faceCamera: false, bubble: `🥤 ${say}`, say },
      ];
      case 'waitBuzzer': return [
        { type: 'walk', spot: 'pickup', face: 'pickup', bubble: `🥤 ${t('play.cmdGoing')} ${destLabel('pickup')}` },
        { type: 'anim', name: 'waitBuzzer', faceCamera: false, bubble: `📳 ${say}`, say },
      ];
      case 'tidyTray': return [
        { type: 'walk', spot: 'table', face: 'table', bubble: `🪑 ${t('play.cmdGoing')} ${destLabel('table')}` },
        { type: 'anim', name: 'tidyTray', faceCamera: false, bubble: `🍽️ ${say}`, say },
      ];
      case 'bye': return [
        { type: 'walk', spot: 'exit', face: 'exit', bubble: `🚪 ${t('play.cmdGoing')} ${destLabel('exit')}` },
        { type: 'anim', name: 'bye', faceCamera: false, bubble: `🚪 ${say}`, say },
      ];
      default: return [{ type: 'anim', name: a.anim, faceCamera: true, bubble: `${em} ${say}`, say }];
    }
  }

  // 테마(편의점·병원·지하철) 행동 스텝 — 스테이션으로 걸어가 → 동작(anim) + 말하기
  function themeActionSteps(a) {
    const say = a.say || a.ko;
    const st = destOf(a.spot);
    if (a.anim === 'sit') {
      const steps = [];
      if (st) steps.push({ type: 'walk', spot: a.spot, face: a.spot, bubble: `${st.emoji} ${t('play.cmdGoing')} ${destLabel(st)}` });
      steps.push({ type: 'speak', text: say, bubble: `🪑 ${say}`, ms: 700 });
      steps.push({ type: 'sit', near: a.spot || null, bubble: `🪑 ${say}` });
      return steps;
    }
    const steps = [];
    if (st) steps.push({ type: 'walk', spot: a.spot, face: a.spot, bubble: `${st.emoji} ${t('play.cmdGoing')} ${destLabel(st)}` });
    steps.push({ type: 'anim', name: a.anim, faceCamera: !!a.faceCamera, bubble: `${a.emoji} ${say}`, say });
    return steps;
  }

  function successAction(spokenText, opts = {}) {
    if (state.phase !== 'mission') return;
    stopListen();
    stopSpeak();
    const a = actions[state.idx];
    state.phase = 'acting';
    // 아바타 동작에 집중: 패널을 짧은 안내 카드로 교체
    panel.scrollTop = 0;
    panel.innerHTML = `
      <div class="pp-head">
        <span class="pp-step">${state.idx + 1} / ${actions.length} · ${esc(t('play.actionMission'))}</span>
        <span class="pp-emoji" style="font-size:34px">${a.emoji}</span>
      </div>
      <div style="text-align:center;padding:10px 4px 4px">
        <div style="font-size:54px;line-height:1">${a.emoji}</div>
        <div class="mission-phrase ${a.small ? 'small' : ''}" style="margin-top:6px">${esc(a.ko)}</div>
        <div class="mission-tr">${esc(t('play.avatarDoing'))}</div>
      </div>
      <div class="pp-progress"><i style="width:${(state.stamps / goal) * 100}%"></i></div>`;
    panel.scrollTop = 0;
    requestAnimationFrame(() => { panel.scrollTop = 0; });
    setBubble(`${a.emoji} ${t('play.avatarDoing')}`);
    stopMoving();
    runner.state.hold = true;
    const steps = withCoffeeSteps([...tokensToSteps(opts.beforeTokens || []), ...(theme ? themeActionSteps(a) : actionSteps(a, opts.missionToken || null))]);
    let finished = false;
    const finish = () => {
      if (finished || cancelled) return;
      finished = true;
      runner.state.hold = false;
      state.stamps++;
      state.missions.push({ id: a.id, ko: a.ko });
      renderStamps();
      sfx.sfxStamp();
      burstEmoji(a.emoji);
      setBubble(`${t('play.stampPlus')} 🎉`);
      const prog = panel.querySelector('.pp-progress i');
      if (prog) prog.style.width = `${Math.min(100, (state.stamps / goal) * 100)}%`;
      const extra = opts.extraTokens || [];
      setTimeout(() => {
        if (cancelled) return;
        renderQuiz();
        // 미션 문장에 이어 붙인 추가 명령(예: "일어나서 커피 주문해")도 이어서 실행
        if (extra.length) setTimeout(() => { if (!cancelled) runTokens(extra); }, 650);
      }, 520);
    };
    runner.run(steps, { onDone: finish }).then((ok) => {
      if (!ok && !cancelled && state.phase === 'acting' && !finished) finish();
    });
  }

  function burstEmoji(emoji) {
    for (let i = 0; i < 5; i++) {
      const el = document.createElement('div');
      el.className = 'emoji-burst';
      el.textContent = emoji;
      el.style.left = `${38 + Math.random() * 24}%`;
      el.style.top = `${40 + Math.random() * 18}%`;
      el.style.animationDelay = `${i * 0.08}s`;
      stage.appendChild(el);
      setTimeout(() => el.remove(), 1800);
    }
  }

  // ---------- 확인 문제 ----------
  function renderQuiz() {
    state.phase = 'quiz';
    panel.scrollTop = 0;
    hideRescue(); updateGuide();
    // 🎯 미션 직후 확인 문제는 "방금 한 미션과 같은 맥락" 문제를 먼저 고릅니다 (예: 일어나 → '일어서요' 뜻).
    //    (예전에는 랜덤 문제은행에서 뽑아 '일어서기' 직후 '요일: 토요일'처럼 엉뚱한 문제가 나왔습니다.)
    const curAct = actions[state.idx] || null;
    const actionQ = curAct ? buildActionQuiz(curAct, { theme, level, lang: getLang(), seed: `${params.seed ?? ''}:${state.idx}:${curAct.id}:${getLang()}` }) : null;
    const q = actionQ || round[state.idx % round.length];
    currentQ = q || null;
    if (!q) { nextMission(); return; }
    const catName = CATEGORY_KEYS[q.cat] ? t(CATEGORY_KEYS[q.cat]) : (String(q.cat || '').startsWith('play.') ? t(q.cat) : q.cat);
    const isCmdQ = q.promptKey === 'play.quizMeaningPrompt' && q.show.type === 'text' && !String(q.show.value).includes('___') && !/[?？]$/.test(String(q.show.value)) && !String(q.show.value).includes(':');
    const promptTxt = isCmdQ ? t('play.quizCommandPrompt') : (q.promptText || t(q.promptKey));
    const shownVal = isCmdQ ? `“${q.show.value}”` : q.show.value;
    const showHtml = q.show.type === 'swatch'
      ? `<div class="quiz-show"><span class="swatch" style="background:${esc(q.show.hex)}"></span>${esc(q.show.value)}</div>`
      : q.show.type === 'emoji'
        ? `<div class="quiz-show"><span style="font-size:40px">${esc(q.show.emoji || '')}</span>${esc(q.show.value)}</div>`
        : `<div class="quiz-show" style="font-size:${String(shownVal).length > 12 ? 24 : 34}px">${esc(shownVal)}</div>`;
    panel.innerHTML = `
      <div class="pp-head">
        <span class="pp-step">${state.idx + 1} / ${actions.length} · ${esc(t('play.quizMission'))}</span>
        <span class="pp-emoji">🧩</span>
      </div>
      <div class="quiz-box" style="margin-top:8px">
        <span class="quiz-cat">${esc(catName)}</span>
        <div class="quiz-prompt">${esc(promptTxt)}</div>
        ${showHtml}
        <div class="quiz-opts" id="pg-quiz-opts">
          ${q.options.map((o, i) => `<button class="quiz-opt" data-i="${i}">${esc(o)}</button>`).join('')}
        </div>
        <div class="quiz-feedback" id="pg-fb"></div>
      </div>
      <div class="pp-progress"><i style="width:${(state.stamps / goal) * 100}%"></i></div>`;
    panel.scrollTop = 0;
    requestAnimationFrame(() => { panel.scrollTop = 0; });
    setBubble(t('play.quizPrompt'));
    const opts = panel.querySelectorAll('.quiz-opt');
    opts.forEach((btn) => btn.addEventListener('click', () => answerQuiz(q, Number(btn.dataset.i), opts)));
  }

  function answerQuiz(q, choice, opts) {
    if (state.phase !== 'quiz') return;
    state.phase = 'answered';
    const ok = choice === q.answer;
    state.total++;
    if (ok) state.correct++;
    state.score += ok ? 10 : 0;
    state.answers.push({ qid: q.id, cat: q.cat, correct: ok, label: q.tts || q.answerText || q.id, text: String(q.tts || (q.show && q.show.value) || ''), correctText: String((q.options && q.options[q.answer]) || ''), wz: resolveWebzineKey(q, place) });
    const sc = root.querySelector('#pg-score');
    if (sc) sc.textContent = String(state.score);
    const fb = panel.querySelector('#pg-fb');
    opts.forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add('correct');
      else if (i === choice) b.classList.add('wrong');
    });
    if (ok) { fb.textContent = t('play.quizCorrect'); fb.className = 'quiz-feedback ok'; sfx.sfxCorrect(); }
    else {
      fb.textContent = `${t('play.quizWrong')} ${t('play.quizWrong2')}`; fb.className = 'quiz-feedback no'; sfx.sfxWrong();
      // 📖 오답 직행: 틀린 문제 바로 아래에 '다시 말문클릭에서 공부하세요!' + 해당 웹진 링크 박스
      fb.insertAdjacentHTML('afterend', studyBackBoxHtml(q, place));
    }
    const nextBtn = document.createElement('button');
    nextBtn.className = 'btn btn-amber quiz-next';
    nextBtn.textContent = t('play.quizNext');
    nextBtn.addEventListener('click', nextMission);
    panel.appendChild(nextBtn);
  }

  // ---------- 다음 미션 / 출구 ----------
  function nextMission() {
    state.idx++;
    if (state.stamps >= goal) { openExit(); return; }
    if (state.idx >= actions.length) {
      // 액션이 모자라면 새 액션으로 이어서 채움
      actions = actions.concat(shuffle(actionPool.filter((a) => !actions.some((b) => b.id === a.id))));
      if (actions.length <= state.idx) { openExit(); return; }
    }
    // 셔플된 액션 순서에 맞춰 마커 갱신은 생략(같은 10개 재사용)
    updateGuide();
    renderMission();
  }

  function openExit() {
    state.phase = 'exit';
    cafe.setExitOpen(true);
    hideRescue(); updateGuide();
    sfx.sfxDoor();
    exitHint.textContent = t('play.exitOpen');
    exitHint.classList.add('open');
    setBubble(t('play.exitReady'));
    highlightMarker(-1);
    panel.innerHTML = `
      <div class="pp-head">
        <span class="pp-step">${esc(t('play.exitOpen'))}</span>
        <span class="pp-emoji" style="font-size:34px">🚪</span>
      </div>
      <div class="mission-title">${esc(t('play.exitReady'))}</div>
      <div class="mission-phrase" style="font-size:30px">EXIT 🔓</div>
      <div class="mission-hint">${esc(t('play.stampPlus'))} × ${state.stamps} · ⭐ ${state.score}</div>
      <div class="mic-row">
        <button class="btn btn-green btn-big" id="pg-exit-go" style="width:100%">${esc(t('play.exitBtn'))}</button>
      </div>`;
    panel.querySelector('#pg-exit-go').addEventListener('click', escapeRun);
    // 아바타를 문 앞으로
    if (avatar.seated) avatar.standInstant();
    if (!runner.busy) {
      avatar.walkTo(cafe.exitPosition.x - 0.4, cafe.exitPosition.z + 0.3, {});
      avatar.faceTo(cafe.exitPosition.x + 2, cafe.exitPosition.z, true);
    }
    setTimeout(() => { if (!cancelled) speak('탈출 성공!'); }, 400);
  }

  function escapeRun() {
    if (state.finished) return;
    state.finished = true;
    state.phase = 'done';
    sfx.sfxFanfare();
    avatar.play('celebrate');
    burstEmoji('🎉'); burstEmoji(theme ? theme.emoji : '☕'); burstEmoji('✨');
    const endAt = Date.now();
    const durationMs = endAt - startedAt;
    const play = {
      id: 'p' + endAt.toString(36), roomCode, learner, level, place, goal,
      stamps: state.stamps, score: state.score, correct: state.correct, total: state.total,
      durationMs, completed: true, startedAt: new Date(startedAt).toISOString(), endedAt: new Date(endAt).toISOString(),
      answers: state.answers, attempts: state.attempts,
      speechAcc: Math.max(0, Math.min(100, Math.round((state.stamps / Math.max(1, state.stamps + state.attempts)) * 100))),
      mode: 'escape',
    };
    store.savePlay(play);
    // 🎓 말문클릭 교실 불빛길에서 온 학생이면 3D 탈출 완료도 스탬프로 저장한다.
    try {
      const cctx = getActiveClassroomContext();
      if (cctx) saveClassroomStamp(cctx, play, { mode: 'escape' });
    } catch (_) {}
    showComplete(play);
  }

  function showComplete(play) {
    const cctx = (() => { try { return getActiveClassroomContext(); } catch (_) { return null; } })();
    const cats = new Map();
    state.answers.forEach((a) => {
      if (!cats.has(a.cat)) cats.set(a.cat, { correct: 0, total: 0 });
      const c = cats.get(a.cat); c.total++; if (a.correct) c.correct++;
    });
    const rows = [...cats.entries()].map(([cat, c]) => ({ cat, pct: Math.round((c.correct / c.total) * 100), ...c }));
    const weak = rows.filter((r) => r.pct < 70).sort((a, b) => a.pct - b.pct);
    const strong = rows.filter((r) => r.pct >= 70).sort((a, b) => b.pct - a.pct);
    const acc = state.total ? Math.round((state.correct / state.total) * 100) : 0;
    // 🎯 30초 오늘의 표현 3개 복습 — 틀린 문제(오답 우선) → 만난 퀴즈·미션 → 이 장소 대표 생활 표현
    const wrongTexts = state.answers.filter((x) => !x.correct).map((x) => `${x.text || ''} ${x.correctText || ''} ${x.label || ''}`);
    const seenTexts = [...state.missions.map((m) => m.ko), ...state.answers.map((x) => `${x.text || ''} ${x.correctText || ''}`)];
    const reviewItems = pickReviewExpressions({ place, level, wrongTexts, seenTexts, count: 3 });
    openModal(`
      <div class="complete-modal">
        <button class="x" data-close>✕</button>
        <div class="big">🎉</div>
        <h2>${esc(t('play.completeTitle'))}</h2>
        <p>${esc(t(theme ? theme.completeSubKey : 'play.completeSub'))}</p>
        <div class="complete-stats">
          <div class="cstat"><b>${fmtTime(play.durationMs)}</b><span>${esc(t('play.completeTime'))}</span></div>
          <div class="cstat"><b>${play.score}</b><span>${esc(t('play.completeScore'))}</span></div>
          <div class="cstat"><b>${acc}%</b><span>${esc(t('play.completeAcc'))}</span></div>
        </div>
        <div class="cbars">
          <div style="font-weight:900;color:var(--brown);margin-top:6px">${esc(t('admin.weakTitle'))}</div>
          ${weak.length ? weak.map((r) => barRow(r)).join('') : `<div style="font-size:13px;color:#0c8a55;font-weight:800;margin-top:6px">${esc(t('play.completeNone'))}</div>`}
          ${strong.length ? `<div style="font-weight:900;color:var(--brown);margin-top:10px">${esc(t('admin.strongTitle'))}</div>${strong.slice(0, 3).map((r) => barRow(r, true)).join('')}` : ''}
        </div>
        ${missedWebzinesHtml(state.answers)}
        <div class="row" style="justify-content:center">
          ${cctx ? `<a class="btn btn-green classroom-return-btn" data-testid="classroom-return-btn" href="${esc(cctx.returnUrl)}">${esc(t('classroom.returnBtn'))}</a>` : ''}
          <button class="btn btn-amber" id="pg-again">${esc(t('play.again'))}</button>
          <a class="btn btn-white" href="#/admin">${esc(t('play.goAdmin'))}</a>
          <button class="btn btn-ghost" id="pg-home">${esc(t('play.goHome'))}</button>
        </div>
        <div class="review-box" id="pg-review" data-review>
          <div class="rv-head">
            <span class="rv-title">${esc(t('review.title'))}</span>
            <span class="rv-prog" id="rv-prog">1/${reviewItems.length}</span>
          </div>
          <div class="rv-sub">${esc(t('review.sub'))}</div>
          <div class="rv-card" id="rv-card">
            <div class="rv-tag" id="rv-tag" hidden></div>
            <div class="rv-text" id="rv-text"></div>
            <div class="rv-meaning" id="rv-meaning"></div>
            <div class="rv-tip" id="rv-tip"></div>
            <div class="rv-actions">
              <button type="button" class="rv-btn rv-listen" id="rv-listen">${esc(t('review.listen'))}</button>
              <button type="button" class="rv-btn rv-speak" id="rv-speak">${esc(t('review.speak'))}</button>
              <button type="button" class="rv-btn rv-normal" id="rv-normal">${esc(t('shadow.normal'))}</button>
              <button type="button" class="rv-btn rv-tap" id="rv-tap">${esc(t('review.tap'))}</button>
              <button type="button" class="rv-btn rv-skip" id="rv-skip" hidden>${esc(t('shadow.skip'))}</button>
            </div>
            <div class="rv-status" id="rv-status" aria-live="polite"></div>
          </div>
          <div class="rv-done" id="rv-done" hidden>${esc(t('review.done'))}</div>
        </div>
      </div>`, {
      onMount: () => {
        document.querySelector('#pg-again')?.addEventListener('click', () => { closeModal(); restart(); });
        document.querySelector('#pg-home')?.addEventListener('click', () => { closeModal(); leave(); });
        mountReview(reviewItems);
      },
    });
  }

  // ---------- 🎯 30초 오늘의 표현 3개 복습 — 0.75배속 성우 듣기 · 따라 말하기(또는 ✅ 읽었어요) · 1/3→3/3 ----------
  function mountReview(items) {
    stopReviewRecog();
    review.items = Array.isArray(items) ? items : [];
    review.idx = 0; review.done = new Set(); review.completed = false; review.active = true; review.tries = {};
    const box = document.querySelector('#pg-review');
    if (!box || !review.items.length) return;
    const el = {
      prog: box.querySelector('#rv-prog'), tag: box.querySelector('#rv-tag'), text: box.querySelector('#rv-text'),
      meaning: box.querySelector('#rv-meaning'), tip: box.querySelector('#rv-tip'), status: box.querySelector('#rv-status'),
      card: box.querySelector('#rv-card'), done: box.querySelector('#rv-done'),
      listen: box.querySelector('#rv-listen'), speak: box.querySelector('#rv-speak'), tap: box.querySelector('#rv-tap'),
      normal: box.querySelector('#rv-normal'), skip: box.querySelector('#rv-skip'),
    };
    function draw() {
      const it = review.items[review.idx];
      if (!it) return;
      el.prog.textContent = `${review.idx + 1}/${review.items.length}`;
      el.tag.hidden = it.tag !== 'wrong';
      el.tag.textContent = it.tag === 'wrong' ? t('review.wrongTag') : '';
      el.text.textContent = it.text;
      el.meaning.textContent = pick(it.meaning);
      el.tip.textContent = `💡 ${pick(it.tip)}`;
      el.status.textContent = '';
      el.status.classList.remove('ok');
      el.speak.textContent = t('review.speak');
      el.speak.classList.remove('listening');
      if (el.skip) el.skip.hidden = (review.tries[review.idx] || 0) < 2;
    }
    function advance() {
      if (!review.active || review.completed) return;
      review.done.add(review.idx);
      stopReviewRecog(); stopSpeak();
      try { sfx.sfxCorrect(); } catch (_) {}
      if (review.done.size >= review.items.length) {
        review.completed = true;
        el.prog.textContent = `${review.items.length}/${review.items.length}`;
        el.card.hidden = true;
        el.done.hidden = false;
        try { sfx.sfxFanfare(); } catch (_) {}
        return;
      }
      review.idx = review.items.findIndex((_, i) => !review.done.has(i));
      draw();
    }
    el.listen.addEventListener('click', () => {
      const it = review.items[review.idx];
      if (!it || review.completed) return;
      try { sfx.sfxTap(); } catch (_) {}
      try { stopSpeak(); speak(it.text, { rate: 0.75 }); } catch (_) {}
      el.status.classList.remove('ok');
      el.status.textContent = `🔊 ${t('shadow.listen')} · ${t('shadow.title')}`;
    });
    el.normal?.addEventListener('click', () => {
      const it = review.items[review.idx];
      if (!it || review.completed) return;
      try { stopSpeak(); speak(it.text, { rate: 1 }); } catch (_) {}
    });
    el.tap.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} advance(); });
    el.skip?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} advance(); });
    el.speak.addEventListener('click', () => {
      const it = review.items[review.idx];
      if (!it || review.completed) return;
      if (review.listening) { stopReviewRecog(); draw(); return; }
      const SRr = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SRr) { el.status.textContent = t('review.noSpeech'); return; }
      try {
        stopReviewRecog(); stopSpeak();
        const r = newRecog(SRr);
        r.lang = 'ko-KR'; r.interimResults = true; r.maxAlternatives = 3; r.continuous = false;
        r.onstart = () => { review.listening = true; el.speak.classList.add('listening'); el.speak.textContent = t('review.listening'); el.status.textContent = t('review.listening'); };
        r.onresult = (ev) => {
          let said = ''; let interim = ''; const alts = [];
          for (let i = 0; i < ev.results.length; i++) {
            const res = ev.results[i];
            for (let j = 0; j < res.length; j++) alts.push(res[j].transcript);
            if (res.isFinal) said += (res[0] && res[0].transcript) || '';
            else if (res[0] && res[0].transcript) interim += res[0].transcript;
          }
          if (interim && !said) el.status.textContent = `🎤 ${interim}`;
          if (!said) return;
          said = said.trim();
          stopReviewRecog();
          const ok = [said, ...alts].some((s) => shadowMatch(s, it.text));
          try { bumpShadowPractice({ attempt: true, pass: ok }); } catch (_) {}
          if (ok) {
            el.status.classList.add('ok');
            el.status.textContent = `${t('shadow.heard')}${said} · ${t('shadow.pass')}`;
            try { toast(t('shadow.pass')); } catch (_) {}
            review.timer = setTimeout(() => { if (review.active && !review.done.has(review.idx)) advance(); }, 900);
          } else {
            review.tries[review.idx] = (review.tries[review.idx] || 0) + 1;
            el.status.classList.remove('ok');
            el.status.textContent = `${t('shadow.heard')}${said} · ${t('shadow.tryAgain')}`;
            if (el.skip) el.skip.hidden = review.tries[review.idx] < 2;
            try { sfx.sfxWrong(); } catch (_) {}
          }
        };
        r.onerror = (e) => {
          stopReviewRecog();
          el.speak.classList.remove('listening');
          el.speak.textContent = t('review.speak');
          if (e && e.error === 'no-speech') {
            review.tries[review.idx] = (review.tries[review.idx] || 0) + 1;
            try { bumpShadowPractice({ attempt: true, pass: false }); } catch (_) {}
            el.status.textContent = t('shadow.tryAgain');
            if (el.skip) el.skip.hidden = review.tries[review.idx] < 2;
          } else {
            el.status.textContent = t('review.noSpeech');
          }
        };
        r.onend = () => { review.listening = false; el.speak.classList.remove('listening'); el.speak.textContent = t('review.speak'); };
        review.recog = r;
        // 듣기 시작을 바로 표시(마이크 권한 응답이 늦어도 멈춘 것처럼 보이지 않게) · 9초 동안 아무 응답 없으면 탭 안내로 폴백
        review.listening = true;
        el.speak.classList.add('listening'); el.speak.textContent = t('review.listening'); el.status.textContent = t('review.listening');
        review.timer = setTimeout(() => {
          if (!review.active || !review.listening) return;
          stopReviewRecog();
          el.speak.classList.remove('listening'); el.speak.textContent = t('review.speak');
          el.status.textContent = t('review.speakNo');
        }, 9000);
        r.start();
      } catch (_) { el.status.textContent = t('review.noSpeech'); }
    });
    draw();
  }
  function barRow(r, good) {
    const nm = CATEGORY_KEYS[r.cat] ? t(CATEGORY_KEYS[r.cat]) : t(r.cat);
    return `<div class="cbar-row"><span class="lb">${esc(nm)}</span><span class="bar"><i style="width:${r.pct}%;background:${good ? 'linear-gradient(90deg,#52dfa1,#16a566)' : 'linear-gradient(90deg,#ffb07a,#e8453c)'}"></i></span><span>${r.pct}%</span></div>`;
  }

  function restart() {
    state.idx = 0; state.stamps = 0; state.score = 0; state.correct = 0; state.total = 0;
    state.answers = []; state.missions = []; state.phase = 'mission'; state.finished = false; state.attempts = 0;
    review.active = false; review.items = []; review.done = new Set(); review.completed = false;
    stopReviewRecog(); cancelAI(); setAiPill('');
    actions = initialActions();
    round = makeRound();
    cafe.setExitOpen(false);
    exitHint.textContent = t('play.exitLocked');
    exitHint.classList.remove('open');
    root.querySelector('#pg-score').textContent = '0';
    navLastKey = ''; navLastText = ''; navArrived = false;
    // ☕ 커피 동선·카메라 초기화 (테이블 위에 놓았던 커피잔 제거 · 손에 든 컵 해제 · 시점 복귀)
    if (!theme) {
      try { avatar.setCarry(null); } catch (_) {}
      try { if (typeof cafe.removeAllCoffeeCups === 'function') cafe.removeAllCoffeeCups(); } catch (_) {}
      coffee.status = 'none'; coffee.ice = false; coffee.placed = [];
    }
    seatedView = false; camTween = null;
    orbit.state.theta = CAM_HOME.theta; orbit.state.phi = CAM_HOME.phi; orbit.state.dist = CAM_HOME_DIST;
    buildMarkers(); renderStamps(); renderMission();
    stopMoving(); cancelCommands(); move.keys.clear();
    avatar.standInstant();
    avatar.root.position.set(START.x, 0, START.z);
    avatar.root.rotation.y = START.rot || 0;
    orbit.state.target.set(START.x, isSmall ? 1.30 : 1.15, START.z);
    avatar.play('idle');
  }

  function leave() {
    cleanup();
    if (onExit) onExit(); else location.hash = '#/';
  }

  root.querySelector('#pg-home').addEventListener('click', leave);
  root.querySelector('#pg-sound').addEventListener('click', (e) => {
    sfx.setMuted(!sfx.isMuted());
    e.currentTarget.textContent = sfx.isMuted() ? '🔇' : '🔊';
  });
  root.querySelector('#pg-install').addEventListener('click', async () => {
    const { triggerInstall } = await import('../core/pwa.js');
    triggerInstall();
  });

  // 타이머
  timerId = setInterval(() => {
    const el = root.querySelector('#pg-time');
    if (el) el.textContent = fmtTime(Date.now() - startedAt);
    if (Date.now() - startedAt > 1000 * 60 * 60) clearInterval(timerId);
  }, 500);

  function cleanup() {
    cancelled = true;
    try { bgm.setMicActive(false); } catch (_) {}
    state.running = false;
    review.active = false;
    clearInterval(timerId);
    clearTimeout(aiPillTimer);
    cancelAI();
    stopReviewRecog();
    resetShadow();
    stopListen();
    stopCmdListen();
    stopSpeak();
    cancelCommands();
    move.keys.clear();
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('keyup', onKeyUp, true);
    window.removeEventListener('blur', onWindowBlur);
    try { panelObserver.disconnect(); } catch (_) {}
    window.removeEventListener('resize', onPanelResize);
    window.removeEventListener('resize', layoutDesktopPanel);
    runner.dispose();
    orbit.dispose();
    engine.dispose();
    tex.disposeAll();
  }

  // 느린 기기(소프트웨어 렌더러 등) 자동 품질 조정 — 3초 뒤 평균 FPS 확인
  setTimeout(() => {
    if (cancelled) return;
    if (engine.fps && engine.fps < 24) engine.setLowQuality(true);
  }, 3000);
  setTimeout(() => {
    if (cancelled) return;
    if (engine.fps && engine.fps < 12) engine.setLowQuality(true);
  }, 7000);

  // 시작
  applyCtrlMode(ctrlMode);
  renderMission();
  setTimeout(() => { if (!cancelled) { const el = bubble; el.classList.remove('hide'); } }, 100);
  // 데스크톱: 패널을 좌측 카드로
  if (window.innerWidth >= 981) panel.classList.add('desktop');
  layoutDesktopPanel();

  return {
    cleanup,
    debug: {
      state, engine, move, runner, orbit, coffee,
      get question() { return currentQ; },
      get round() { return round; },
      get actions() { return actions; },
      get cafe() { return cafe; },
      get world() { return world; },
      get place() { return place; },
      get theme() { return theme; },
      get avatar() { return avatar; },
      get cmdListening() { return cmdListening; },
      get ctrlMode() { return ctrlMode; },
      get clickHereVisible() { return !!clickHereBtn && !clickHereBtn.hidden && !clickHereFaded; },
      showClickHere: () => showClickHereBriefly(),
      navTarget,
      navGo,
      navGuide,
      get navInfo() { return { text: navInfoEl ? navInfoEl.textContent : '', arrived: navEl ? navEl.classList.contains('arrived') : false, dist: navEl ? (navEl.dataset.dist || '') : '', disabled: navGoEl ? navGoEl.disabled : null, arrow: navGuide.arrowVisible, beacon: navGuide.beaconVisible }; },
      setCtrlMode,
      parseChain: parseThemeChain,
      runCommand(text) { const tokens = parseThemeChain(text); if (tokens.length) runTokens(tokens); return tokens; },
      runQuick(id) { const c = theme ? findThemeQuick(id) : findQuickCommand(id); if (c) { if (c.kind === 'chain') handleCommandHeard([c.label]); else runTokens(parseThemeChain(c.label)); } return c; },
      spoken(text, alts = null) { handleSpoken(text, alts || [text]); },
      commandSpoken(text) { handleCommandHeard(Array.isArray(text) ? text : [text]); },
      stop() { stopMoving(); cancelCommands(); },
      // 🧪 QA · 디버그: 자유 문장 AI 명령 · 복습 상태
      aiCommand(text) { return handleAiCommand(text); },
      aiSpec,
      get lastAi() { return aiLast; },
      get aiPillText() { return aiPill && !aiPill.hidden ? aiPill.textContent : ''; },
      get review() { return { items: review.items, idx: review.idx, done: [...review.done], completed: review.completed, listening: review.listening }; },
      // 🔁 쉐도우 스피킹 QA 훅 (0.75x 듣기 → 따라 말하기)
      get shadow() { return { active: shadow.active, tries: shadow.tries, passed: shadow.passed, listening: shadow.listening, target: shadow.target, cardHidden: (() => { const c = panel.querySelector('#pg-shadow'); return !c || c.hidden; })() }; },
      debugShowShadow() { showShadow(); return this.shadow; },
      debugShadowSpoken(said) { finishShadowAttempt(String(said || ''), [String(said || '')]); return this.shadow; },
      debugShadowSkip() { skipShadow(); return this.shadow; },
      skipToExit() { if (cancelled || state.finished) return; state.stamps = goal; state.idx = actions.length; renderStamps(); openExit(); },
      // ☕ 카페 동선 QA 훅
      frameSeated, frameStanding,
      showRescue, hideRescue, updateGuide,
      get cameraSettled() { return !camTween; }, get seatedView() { return seatedView; },
      get guide() { const g = root.querySelector('#pg-guide'); return g ? { hidden: g.hidden, num: (root.querySelector('#pg-guide-num') || {}).textContent || '', text: (root.querySelector('#pg-guide-text') || {}).textContent || '', btn: (root.querySelector('#pg-guide-go') || {}).textContent || '', rescueHidden: !root.querySelector('#pg-rescue') || root.querySelector('#pg-rescue').hidden, rescue: [...root.querySelectorAll('#pg-rescue .pg-chip')].map((b) => b.textContent) } : null; },
      get chairCups() { return (cafe.coffees || []).map((c) => ({ x: +c.x.toFixed(2), y: +c.y.toFixed(2), z: +c.z.toFixed(2), ice: c.ice })); },
    },
  };
}

// 🔁 쉐도우 스피킹 — 발음 점수 없이 "알아들었는지"만 부드럽게 비교 (정규화 글자·2글자 묶음 유사도)
function normShadow(s) {
  let v = String(s || '');
  try { v = v.normalize('NFKC'); } catch (_) {}
  return v.toLowerCase().replace(/[\p{P}\p{S}]/gu, ' ').replace(/\s+/g, ' ').trim();
}
function shadowSim(a, b) {
  const x = normShadow(a), y = normShadow(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  const x2 = x.replace(/\s+/g, ''), y2 = y.replace(/\s+/g, '');
  if (x2 === y2) return 1;
  const bigrams = (s) => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const g = s.slice(i, i + 2); m.set(g, (m.get(g) || 0) + 1); } return m; };
  const A = bigrams(x2), B = bigrams(y2);
  let hit = 0, tot = 0;
  for (const [g, n] of A) { tot += n; if (B.has(g)) hit += Math.min(n, B.get(g)); }
  for (const [, n] of B) tot += n;
  return tot ? (2 * hit) / tot : 0;
}
function shadowMatch(said, target) {
  if (!normShadow(said) || !normShadow(target)) return false;
  if (shadowSim(said, target) >= 0.55) return true;
  const a = normShadow(said).replace(/\s+/g, ''), b = normShadow(target).replace(/\s+/g, '');
  if (a.length >= 2 && b.length >= 2 && (b.includes(a) || a.includes(b))) {
    const shortL = Math.min(a.length, b.length), longL = Math.max(a.length, b.length);
    if (longL && shortL / longL >= 0.45) return true;
  }
  return false;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
