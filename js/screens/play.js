// 말문클릭 3D 한국어 타운 — 3D 카페 탈출 플레이 화면
import { createEngine, makeTextureLoader, attachOrbit, THREE, labelSprite, canvasTex } from '../three/engine.js';
import { buildCafe } from '../three/cafe.js';
import { createAvatar } from '../three/avatar.js';
import { t, pick, getLang, esc } from '../core/i18n.js';
import { openModal, closeModal, toast, fmtTime } from '../core/ui.js';
import { generateRound } from '../data/quiz.js';
import { getActions, matchSpoken, buildActionChoices } from '../data/actions.js';
import { parseCommands, quickMoveCommands, quickActionCommands, findQuickCommand, DEST } from '../data/move-commands.js';
import { CATEGORY_KEYS } from '../data/quiz.js';
import * as sfx from '../core/sfx.js';
import { speak, stopSpeak } from '../core/tts.js';
import * as store from '../core/store.js';
import { pwaButton, HUB_URL } from './common.js';

const MOVE_KEY_CODES = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const WALK_BOUNDS = { minX: -7.0, maxX: 7.0, minZ: -5.5, maxZ: 5.5 };

const SPOTS = [
  { x: 1.2, z: 2.1 }, { x: 3.4, z: 2.3 }, { x: 5.0, z: 1.7 }, { x: 2.0, z: 0.5 }, { x: 4.6, z: 0.1 },
  { x: 1.4, z: -1.3 }, { x: 3.6, z: -1.5 }, { x: 5.4, z: -0.9 }, { x: 2.6, z: -2.6 }, { x: 4.8, z: -2.7 },
  { x: 0.9, z: 0.9 }, { x: 5.6, z: 2.7 },
];

export function mountPlay(root, { room, onExit }) {
  const params = room || {};
  const level = params.level === 'inter' ? 'inter' : 'beginner';
  const goal = Math.max(3, Math.min(12, Number(params.goal) || 10));
  const place = params.place || 'cafe';
  const learner = params.learner || store.getSavedName() || t('play.guest');
  const roomCode = params.code || 'DEMO';

  // ---------- 상태 ----------
  let actions = shuffle(getActions(level).slice(0, goal));
  let round = generateRound({ level, count: goal, lang: getLang(), custom: store.listCustom(), seed: params.seed ?? null });
  const startedAt = Date.now();
  const state = {
    idx: 0, stamps: 0, score: 0, correct: 0, total: 0, answers: [],
    phase: 'mission', // mission | quiz | exit | done
    running: true, listening: false, attempts: 0, finished: false,
  };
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
      <a class="pt-btn pt-home" id="pg-hub" href="${HUB_URL}">🏠 ${esc(t('nav.home'))}</a>
      <button class="pt-btn" id="pg-back">${esc(t('play.leave'))}</button>
      <span class="pt-title">${esc(t('place.' + place))}</span>
      <span class="pt-pill hide-sm">${esc(t('play.room'))} <b>${esc(roomCode)}</b></span>
      <span class="pt-pill hide-sm">👤 <b>${esc(learner)}</b></span>
      <span class="pt-pill">⭐ <b id="pg-score">0</b></span>
      <span class="pt-pill">⏱ <b id="pg-time">00:00</b></span>
      <span class="spacer"></span>
      <button class="pt-btn" id="pg-sound">${sfx.isMuted() ? '🔇' : '🔊'}</button>
      <button class="pt-btn" id="pg-install">📲</button>
    </div>
    <div class="play-stage" id="pg-stage">
      <div class="play-canvas-wrap" id="pg-canvas"></div>
      <div class="level-badge ${level}" id="pg-level">${esc(level === 'inter' ? t('level.inter') : t('level.beginner'))} · ${goal}${esc(t('create.stampsUnit'))}</div>
      <div class="exit-hint" id="pg-exit">${esc(t('play.exitLocked'))}</div>
      <div class="stamp-bar" id="pg-stamps"></div>
      <div class="move-hint" id="pg-movehint">${esc(t('play.moveHint'))}</div>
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
      <div class="voice-dock" id="pg-voicedock">
        <div class="voice-panel" id="pg-voicepanel" hidden>
          <div class="vp-head">
            <b>🎤 ${esc(t('play.voiceTitle'))}</b>
            <button type="button" class="vp-close" id="pg-voice-close" aria-label="${esc(t('common.close'))}">✕</button>
          </div>
          <div class="vp-ex">${esc(t('play.voiceEx'))}</div>
          <button type="button" class="vp-mic" id="pg-voice-mic">🎙️ ${esc(t('play.voiceMic'))}</button>
          <div class="vp-sub">${esc(t('play.voiceActionLabel'))}</div>
          <div class="vp-chips" id="pg-voice-actions"></div>
          <div class="vp-sub">${esc(t('play.voiceMoveLabel'))}</div>
          <div class="vp-chips" id="pg-voice-moves"></div>
          <div class="vp-heard" id="pg-voice-heard"></div>
        </div>
        <button type="button" class="voice-toggle" id="pg-voice-toggle" aria-expanded="false">🎤 ${esc(t('play.voiceToggle'))}</button>
      </div>
    </div>
    <div class="play-panel" id="pg-panel"></div>
  </div>`;

  const stage = root.querySelector('#pg-stage');
  const canvasWrap = root.querySelector('#pg-canvas');
  const panel = root.querySelector('#pg-panel');
  const bubble = root.querySelector('#pg-bubble');
  const stampBar = root.querySelector('#pg-stamps');
  const exitHint = root.querySelector('#pg-exit');
  const voicePanel = root.querySelector('#pg-voicepanel');
  const voiceToggle = root.querySelector('#pg-voice-toggle');

  // ---------- 3D ----------
  const engine = createEngine(canvasWrap);
  const tex = makeTextureLoader();
  const cafe = buildCafe(engine.scene, { tex });
  const avatar = createAvatar({ shirt: '#e2624a' });
  engine.scene.add(avatar.root);
  avatar.root.position.set(2.4, 0, 1.2);
  const isSmall = window.innerWidth <= 720;
  engine.camera.fov = isSmall ? 68 : 58;
  engine.camera.updateProjectionMatrix();
  const orbit = attachOrbit(engine.camera, engine.renderer.domElement, {
    target: new THREE.Vector3(2.0, isSmall ? 1.35 : 1.15, 0.4),
    startTheta: 0.28, startPolar: isSmall ? 1.32 : 1.36,
    startDist: isSmall ? 7.6 : 6.2, minDist: 3.4, maxDist: isSmall ? 9.0 : 7.2, maxPolar: 1.5, minPolar: 0.6,
  });
  engine.onUpdate((dt, time) => {
    updateMove(dt, time);
    avatar.update(dt, time);
    cafe.update(dt, time);
    // 카메라 목표를 아바타 쪽으로 부드럽게
    const tgt = orbit.state.target;
    const ax = Math.max(0.6, Math.min(4.8, avatar.root.position.x * 0.55 + 0.9));
    const az = Math.max(-1.4, Math.min(1.6, avatar.root.position.z * 0.3 + 0.2));
    tgt.lerp(new THREE.Vector3(ax, isSmall ? 1.35 : 1.15, az), Math.min(1, dt * 1.1));
    orbit.apply();
    // 카메라가 벽 밖으로 나가지 않게 실내로 제한
    const cam = engine.camera;
    cam.position.x = Math.max(-6.8, Math.min(6.8, cam.position.x));
    cam.position.z = Math.max(-5.6, Math.min(5.6, cam.position.z));
    cam.position.y = Math.max(0.9, Math.min(3.7, cam.position.y));
    cam.lookAt(tgt);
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
      if (cmdBusy) cancelCommands();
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
  const pointerDown = { x: 0, y: 0, t: 0, onCanvas: false };
  const canvasEl = engine.renderer.domElement;
  function onCanvasDown(e) {
    pointerDown.x = e.clientX; pointerDown.y = e.clientY; pointerDown.t = performance.now(); pointerDown.onCanvas = true;
  }
  function onCanvasUp(e) {
    if (!pointerDown.onCanvas) return;
    pointerDown.onCanvas = false;
    if (e.button != null && e.button !== 0) return;
    const dist = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
    if (dist > 8 || performance.now() - pointerDown.t > 650) return; // 카메라 드래그는 이동으로 보지 않음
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
    if (cmdBusy) cancelCommands();
    walkTarget(tx, tz);
    move.keys.clear();
  }
  canvasEl.addEventListener('pointerdown', onCanvasDown);
  canvasEl.addEventListener('pointerup', onCanvasUp);

  // ---------- 화면 위 방향 패드 (PC·모바일 겸용, 꾹 누르면 계속 · 톡 누르면 한 걸음) ----------
  const PAD_DIRS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };
  let padHold = null;
  root.querySelectorAll('#pg-pad .mp-btn').forEach((btn) => {
    const dir = btn.dataset.dir;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (dir === 'stop') {
        stopMoving(); if (cmdBusy) cancelCommands();
        btn.classList.add('active');
        return;
      }
      const v = PAD_DIRS[dir]; if (!v) return;
      if (cmdBusy) cancelCommands();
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

  // ---------- 음성 이동·동작 명령 (Web Speech API + 폴백 빠른 명령 버튼) ----------
  const cmdQueue = [];
  let cmdBusy = false;
  let cmdRecog = null;
  let cmdListening = false;
  const voiceHeardEl = root.querySelector('#pg-voice-heard');
  const voiceMicBtn = root.querySelector('#pg-voice-mic');

  function setVoicePanel(open) {
    voicePanel.hidden = !open;
    voiceToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    voiceToggle.classList.toggle('on', open);
  }
  voiceToggle.addEventListener('click', () => setVoicePanel(voicePanel.hidden));
  root.querySelector('#pg-voice-close').addEventListener('click', () => setVoicePanel(false));

  function renderVoiceChips() {
    root.querySelector('#pg-voice-moves').innerHTML = quickMoveCommands()
      .map((c) => `<button type="button" class="vp-chip ${c.kind === 'stop' ? 'stop' : ''}" data-cmd="${esc(c.id)}">${esc(c.chip)}</button>`).join('');
    root.querySelector('#pg-voice-actions').innerHTML = quickActionCommands()
      .map((c) => `<button type="button" class="vp-chip action" data-cmd="${esc(c.id)}">${esc(c.chip)}</button>`).join('');
    root.querySelectorAll('.vp-chip').forEach((b) => b.addEventListener('click', () => {
      const cmd = findQuickCommand(b.dataset.cmd);
      if (!cmd) return;
      if (voiceHeardEl) voiceHeardEl.textContent = `👉 ${cmd.label}`;
      // 버튼은 누르는 즉시 실행 — 진행 중인 음성 이동은 취소하고 새 명령을 바로 시작
      cancelCommands();
      stopMoving();
      if (cmd.kind === 'stop') { setBubble(`⏹️ ${t('play.cmdStop')}`); return; }
      runCommands([cmd]);
    }));
  }
  renderVoiceChips();

  function cancelCommands() {
    cmdQueue.length = 0;
    cmdBusy = false;
  }
  function runCommands(cmds) {
    if (!cmds || !cmds.length) return;
    if (cmds[0].kind === 'stop') {
      // "멈춰"는 대기열을 비우고 즉시 정지
      cancelCommands(); stopMoving();
      setBubble(`⏹️ ${t('play.cmdStop')}`);
      if (cmds.length > 1) { cmds.slice(1).forEach((c) => cmdQueue.push(c)); nextCommand(); }
      return;
    }
    cmds.forEach((c) => cmdQueue.push(c));
    if (!cmdBusy) nextCommand();
  }
  function nextCommand() {
    if (cancelled) { cancelCommands(); return; }
    const cmd = cmdQueue.shift();
    if (!cmd) { cmdBusy = false; return; }
    cmdBusy = true;
    const done = (delay = 0) => { setTimeout(() => { if (!cancelled) nextCommand(); }, delay); };
    if (cmd.kind === 'walk') {
      setBubble(`👣 ${cmd.label}`);
      startDirWalk(cmd.vec[0], cmd.vec[1], 2.6, () => done(60));
    } else if (cmd.kind === 'goto') {
      const d = DEST[cmd.dest];
      if (!d) { done(0); return; }
      setBubble(`${d.emoji} ${t('play.cmdGoing')} ${d.label}`);
      walkTarget(d.x, d.z, () => done(80));
    } else if (cmd.kind === 'stop') {
      stopMoving();
      setBubble(`⏹️ ${t('play.cmdStop')}`);
      done(120);
    } else if (cmd.kind === 'action') {
      doCommandAction(cmd);
      done(420);
    } else done(0);
  }
  function doCommandAction(cmd) {
    if (state.phase === 'mission') {
      const cur = actions[state.idx];
      if (cur && cur.id === cmd.actionId) { successAction(cmd.label); return; }
    }
    stopMoving();
    avatar.faceTo(0, 0, true);
    avatar.play(cmd.anim);
    setBubble(`${cmd.emoji} ${cmd.ko}`);
    sfx.sfxTap();
  }
  function handleCommandHeard(alts) {
    const list = (Array.isArray(alts) ? alts : [alts]).filter(Boolean).map(String);
    const text = list[0] || '';
    if (voiceHeardEl) voiceHeardEl.textContent = text ? `🗣️ ${text}` : '';
    if (!list.length) return;
    if (state.phase === 'mission') {
      const a = actions[state.idx];
      if (a && list.some((x) => matchSpoken(x, a))) { successAction(text); return; }
    }
    for (const alt of list) {
      const cmds = parseCommands(alt);
      if (cmds.length) { runCommands(cmds); return; }
    }
    setBubble(`${t('play.cmdUnknown')}${text ? ` (${text})` : ''}`);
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
      cmdRecog = new SR();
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
  function buildMarkers() {
    markers.forEach((m) => engine.scene.remove(m.group));
    markers.length = 0;
    actions.forEach((a, i) => {
      const spot = SPOTS[i % SPOTS.length];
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
      sp.scale.multiplyScalar(0.46);
      sp.position.y = 1.72;
      g.add(sp);
      engine.scene.add(g);
      markers.push({ group: g, ring, disc, sprite: sp, action: a, spot });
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
  let pulse = 0;
  engine.onUpdate((dt) => {
    pulse += dt;
    markers.forEach((m, k) => {
      const on = k === state.idx;
      m.ring.scale.setScalar(on ? 1 + Math.sin(pulse * 3) * 0.08 : 1);
      m.sprite.position.y = 1.72 + Math.sin(pulse * 1.8 + k) * 0.05;
    });
  });

  // ---------- 음성 인식 ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recog = null;
  let recogSupported = !!SR;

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
      recog = new SR();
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
          toast(t('play.noSpeech'));
          showFallback();
        } else if (e.error === 'no-speech') {
          setBubble(t('play.tryAgain'));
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
    const matched = list.some((a) => matchSpoken(a, action));
    if (matched) { successAction(text); return; }
    // 미션 문장이 아니면 이동·동작 음성 명령으로 시도 (실패 횟수에 넣지 않음)
    for (const alt of list) {
      const cmds = parseCommands(alt);
      if (cmds.length) {
        if (voiceHeardEl) voiceHeardEl.textContent = `🗣️ ${alt}`;
        runCommands(cmds);
        return;
      }
    }
    state.attempts++;
    setBubble(`${t('play.tryAgain')} (${text || '—'})`);
    sfx.sfxWrong();
    avatar.stop();
  }

  // ---------- 패널: 미션 ----------
  function setBubble(txt) {
    bubble.textContent = txt;
    bubble.classList.remove('hide');
  }
  function hideBubble() { bubble.classList.add('hide'); }

  function renderMission() {
    const a = actions[state.idx];
    panel.scrollTop = 0;
    const lang = getLang();
    state.phase = 'mission';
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
      <div class="mic-row">
        <button class="fallback-btn" id="pg-fallback">${esc(t('play.fallback'))}</button>
      </div>
      <div class="mission-hint" id="pg-heard" style="background:transparent;padding:2px 0;min-height:16px"></div>
      <div class="pp-progress"><i style="width:${(state.stamps / goal) * 100}%"></i></div>`;
    panel.querySelector('#pg-mic').addEventListener('click', startListen);
    panel.querySelector('#pg-listen').addEventListener('click', () => speak(a.ko));
    panel.querySelector('#pg-fallback').addEventListener('click', showFallback);
    const first = state.idx === 0;
    if (first) setBubble(t('play.sayThis'));
    highlightMarker(state.idx);
    // 아바타는 스테이션 근처로 서서 대기
    const spot = SPOTS[state.idx % SPOTS.length];
    avatar.walkTo(spot.x, spot.z + 0.55, {});
    avatar.faceTo(0, 0, true);
  }

  function showFallback() {
    const a = actions[state.idx];
    const keepScroll = panel.scrollTop;
    const choices = buildActionChoices(a, level);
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

  // ---------- 행동 성공 ----------
  function successAction(spokenText) {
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
    avatar.faceTo(0, 0, true);
    avatar.play(a.anim, {
      onEnd: () => {
        if (cancelled) return;
        state.stamps++;
        renderStamps();
        sfx.sfxStamp();
        burstEmoji(a.emoji);
        setBubble(`${t('play.stampPlus')} 🎉`);
        const prog = panel.querySelector('.pp-progress i');
        if (prog) prog.style.width = `${Math.min(100, (state.stamps / goal) * 100)}%`;
        setTimeout(() => { if (!cancelled) renderQuiz(); }, 520);
      },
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
    const q = round[state.idx % round.length];
    currentQ = q || null;
    if (!q) { nextMission(); return; }
    const catName = CATEGORY_KEYS[q.cat] ? t(CATEGORY_KEYS[q.cat]) : q.cat;
    const showHtml = q.show.type === 'swatch'
      ? `<div class="quiz-show"><span class="swatch" style="background:${esc(q.show.hex)}"></span>${esc(q.show.value)}</div>`
      : q.show.type === 'emoji'
        ? `<div class="quiz-show"><span style="font-size:40px">${esc(q.show.emoji || '')}</span>${esc(q.show.value)}</div>`
        : `<div class="quiz-show" style="font-size:${String(q.show.value).length > 12 ? 24 : 34}px">${esc(q.show.value)}</div>`;
    panel.innerHTML = `
      <div class="pp-head">
        <span class="pp-step">${state.idx + 1} / ${actions.length} · ${esc(t('play.quizMission'))}</span>
        <span class="pp-emoji">🧩</span>
      </div>
      <div class="quiz-box" style="margin-top:8px">
        <span class="quiz-cat">${esc(catName)}</span>
        <div class="quiz-prompt">${esc(q.promptText || t(q.promptKey))}</div>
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
    state.answers.push({ qid: q.id, cat: q.cat, correct: ok, label: q.tts || q.answerText || q.id });
    const sc = root.querySelector('#pg-score');
    if (sc) sc.textContent = String(state.score);
    const fb = panel.querySelector('#pg-fb');
    opts.forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add('correct');
      else if (i === choice) b.classList.add('wrong');
    });
    if (ok) { fb.textContent = t('play.quizCorrect'); fb.className = 'quiz-feedback ok'; sfx.sfxCorrect(); }
    else { fb.textContent = `${t('play.quizWrong')} ${t('play.quizWrong2')}`; fb.className = 'quiz-feedback no'; sfx.sfxWrong(); }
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
      actions = actions.concat(shuffle(getActions(level).filter((a) => !actions.some((b) => b.id === a.id))));
      if (actions.length <= state.idx) { openExit(); return; }
    }
    // 셔플된 액션 순서에 맞춰 마커 갱신은 생략(같은 10개 재사용)
    renderMission();
  }

  function openExit() {
    state.phase = 'exit';
    cafe.setExitOpen(true);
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
    avatar.walkTo(cafe.exitPosition.x - 0.4, cafe.exitPosition.z + 0.3, {});
    avatar.faceTo(cafe.exitPosition.x + 2, cafe.exitPosition.z, true);
    setTimeout(() => { if (!cancelled) speak('탈출 성공!'); }, 400);
  }

  function escapeRun() {
    if (state.finished) return;
    state.finished = true;
    state.phase = 'done';
    sfx.sfxFanfare();
    avatar.play('celebrate');
    burstEmoji('🎉'); burstEmoji('☕'); burstEmoji('✨');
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
    showComplete(play);
  }

  function showComplete(play) {
    const cats = new Map();
    state.answers.forEach((a) => {
      if (!cats.has(a.cat)) cats.set(a.cat, { correct: 0, total: 0 });
      const c = cats.get(a.cat); c.total++; if (a.correct) c.correct++;
    });
    const rows = [...cats.entries()].map(([cat, c]) => ({ cat, pct: Math.round((c.correct / c.total) * 100), ...c }));
    const weak = rows.filter((r) => r.pct < 70).sort((a, b) => a.pct - b.pct);
    const strong = rows.filter((r) => r.pct >= 70).sort((a, b) => b.pct - a.pct);
    const acc = state.total ? Math.round((state.correct / state.total) * 100) : 0;
    openModal(`
      <div class="complete-modal">
        <button class="x" data-close>✕</button>
        <div class="big">🎉</div>
        <h2>${esc(t('play.completeTitle'))}</h2>
        <p>${esc(t('play.completeSub'))}</p>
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
        <div class="row" style="justify-content:center">
          <button class="btn btn-amber" id="pg-again">${esc(t('play.again'))}</button>
          <a class="btn btn-white" href="#/admin">${esc(t('play.goAdmin'))}</a>
          <button class="btn btn-ghost" id="pg-home">${esc(t('play.goHome'))}</button>
        </div>
      </div>`, {
      onMount: () => {
        document.querySelector('#pg-again')?.addEventListener('click', () => { closeModal(); restart(); });
        document.querySelector('#pg-home')?.addEventListener('click', () => { closeModal(); leave(); });
      },
    });
  }
  function barRow(r, good) {
    const nm = CATEGORY_KEYS[r.cat] ? t(CATEGORY_KEYS[r.cat]) : r.cat;
    return `<div class="cbar-row"><span class="lb">${esc(nm)}</span><span class="bar"><i style="width:${r.pct}%;background:${good ? 'linear-gradient(90deg,#52dfa1,#16a566)' : 'linear-gradient(90deg,#ffb07a,#e8453c)'}"></i></span><span>${r.pct}%</span></div>`;
  }

  function restart() {
    state.idx = 0; state.stamps = 0; state.score = 0; state.correct = 0; state.total = 0;
    state.answers = []; state.phase = 'mission'; state.finished = false; state.attempts = 0;
    actions = shuffle(getActions(level).slice(0, goal));
    round = generateRound({ level, count: goal, lang: getLang(), custom: store.listCustom() });
    cafe.setExitOpen(false);
    exitHint.textContent = t('play.exitLocked');
    exitHint.classList.remove('open');
    root.querySelector('#pg-score').textContent = '0';
    buildMarkers(); renderStamps(); renderMission();
    stopMoving(); cancelCommands(); move.keys.clear();
    avatar.root.position.set(2.4, 0, 1.2);
    avatar.play('idle');
  }

  function leave() {
    cleanup();
    if (onExit) onExit(); else location.hash = '#/';
  }

  root.querySelector('#pg-back').addEventListener('click', leave);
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
    state.running = false;
    clearInterval(timerId);
    stopListen();
    stopCmdListen();
    stopSpeak();
    cancelCommands();
    move.keys.clear();
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('keyup', onKeyUp, true);
    window.removeEventListener('blur', onWindowBlur);
    canvasEl.removeEventListener('pointerdown', onCanvasDown);
    canvasEl.removeEventListener('pointerup', onCanvasUp);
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
  renderMission();
  setTimeout(() => { if (!cancelled) { const el = bubble; el.classList.remove('hide'); } }, 100);
  // 데스크톱: 패널을 좌측 카드로
  if (window.innerWidth >= 981) panel.classList.add('desktop');

  return {
    cleanup,
    debug: {
      state, engine, move,
      get question() { return currentQ; },
      get round() { return round; },
      get actions() { return actions; },
      get cafe() { return cafe; },
      get avatar() { return avatar; },
      get cmdListening() { return cmdListening; },
      get cmdQueue() { return cmdQueue; },
      runCommand(text) { const cmds = parseCommands(text); runCommands(cmds); return cmds; },
      runQuick(id) { const c = findQuickCommand(id); if (c) runCommands([c]); return c; },
      spoken(text, alts = null) { handleSpoken(text, alts || [text]); },
      commandSpoken(text) { handleCommandHeard(Array.isArray(text) ? text : [text]); },
      stop() { stopMoving(); cancelCommands(); },
    },
  };
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
