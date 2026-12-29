// 말문클릭 3D 한국어 타운 — 🏛️ TOPIK 실전 시험장 3D (#/topik)
// · 3개 구역: A 입구·수험표 확인(🎫 TOPIK I / TOPIK II 급수 선택) → B 듣기 구역(🎧 5문항 · 실제 TTS 음성 + 🐢 0.75x 느리게 듣기) → C 읽기·빈칸 구역(📝 10문항 · 읽기 데스크 1·2) → 합격증 발급 데스크(🎓 예상/모의 급수 결과)
// · 실제 TOPIK I·II 문제 15개/트랙 (korean-click-flow 문제은행 원문 · 7개국어 번역·힌트·해설)
// · 2회 틀림 규칙: 1회 → 힌트 · 2회 → 정답 + 해설 + 말문클릭 웹진 복습 링크 + 오답노트(localStorage) 저장
// · 훈련 모드: [🚶 자동 이동] (다음 장소까지 자동 · 문제는 내가 직접!) / 배틀 모드(?mode=battle · ?tournament=1): 자동 이동 금지 · 문제당 20초
// · 완료: 예상/모의 급수 배지(공식 성적 아님!) · [📤 친구에게 공유하기 ?from=share] · [📝 틀린 문제 복습] · [🏛️ 다시 도전하기] · [🗣️ AI 1분 대화 #/speak]
// · 같은 브라우저 0.1초 실시간 중계: js/core/topik-live.js → #/topik-broadcast
import { createEngine, makeTextureLoader, attachOrbit, THREE, canvasTex, labelSprite } from '../three/engine.js?v=20261229-roulettecourse1';
import { buildTopik } from '../three/topik.js?v=20261229-roulettecourse1';
import { createAvatar } from '../three/avatar.js?v=20261229-roulettecourse1';
import {
  MAZE, GATES, DOOR_OPENING, APPROACH_RADIUS, START_CELL, ZONE_EMOJI, ZONE_NO, ZONE_IDS,
  CHECKPOINTS, checkpointForQuestion, questionFor, questionZoneInfo, questionsForTrack, gamePromptKey,
  cellCenter, worldToCell, zoneAtWorld, zoneAt, computeCollisionBoxes, gateCollisionBox, routeToCheckpoint,
  findCellPath, st, pickLang, SCORE_RULES, BATTLE_SECONDS, SOFT_HINT_MS, MAX_SCORE, Q_TOTAL,
  shuffleArr, fmtClock, normalizeTrack, trackLabel, trackShort, gradeBadgeText, estimateGrade,
  loadWrongBook, saveWrongToBook, clearWrongBook, wrongBookCount, LAST_RESULT_KEY,
  questionById, topikGameUrl, answerOf, completedPassage,
} from '../data/topik.js?v=20261229-roulettecourse1';
import { webzineUrl } from '../data/webzine-links.js?v=20261229-roulettecourse1';
import { summarizeTopikResult } from '../core/topik-summary.js?v=20261229-roulettecourse1';
import { t, esc, getLang } from '../core/i18n.js?v=20261229-roulettecourse1';
import { openModal, closeModal, toast, copyText, siteBase } from '../core/ui.js';
import { wadizBannerHtml } from '../core/wadiz-banner.js';
import * as sfx from '../core/sfx.js';
import { speak, stopSpeak } from '../core/tts.js?v=20261229-roulettecourse1';
import * as store from '../core/store.js';
import { publishLive } from '../core/topik-live.js?v=20261229-roulettecourse1';
import { drawTopikMap } from '../core/topik-map.js?v=20261229-roulettecourse1';
import { HUB_URL } from './common.js';

const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const AV_R = 0.24;
const SPEED = 2.7;
const CP_TOTAL = CHECKPOINTS.length;

export function mountTopik(root, { rerender, query = {} } = {}) {
  const q = query || {};
  const isBattle = q.mode === 'battle' || q.mode === 'tournament' || q.tournament === '1' || q.tournament === 'true';
  const learner = q.name || store.getSavedName() || t('play.guest');

  // ---------- 상태 ----------
  const state = {
    phase: 'play', track: null, cpIdx: 0, qIdx: 0, gatesOpen: new Set(), score: 0,
    startedAt: Date.now(), elapsedMs: 0, finished: false,
    wrongCount: 0, hintsUsed: 0, hintShown: false, softHintShown: false,
    reviewLater: [], answers: [],
    autoUsed: false, autoOn: false, atCheckpoint: false,
    cpStartedAt: Date.now(), cpTimeLeftMs: BATTLE_SECONDS * 1000,
    log: [], arrivedLogged: -1,
  };
  let quiz = null;
  let overhead = false;
  let cancelled = false;
  let timerId = 0;
  let lastResult = null;

  root.innerHTML = `
  <div class="sal-page tp-page">
    <div class="sal-top">
      <button type="button" class="sal-topbtn sal-home" id="tp-home-btn">🏠 ${esc(t('nav.home'))}</button>
      <a class="sal-topbtn hide-sm" href="${HUB_URL}">← PLAY ON 3D</a>
      <span class="sal-title">${esc(st('topik.title'))}</span>
      <span class="sal-pill hide-sm">👤 <b>${esc(learner)}</b></span>
      <span class="sal-pill">⭐ <b id="tp-score">0</b></span>
      <span class="sal-pill">⏱ <b id="tp-time">00:00</b></span>
      <span class="sal-spacer"></span>
      <button type="button" class="sal-topbtn" id="tp-note-btn" data-testid="tp-notebook-btn" title="${esc(st('done.notebookTitle'))}">📝 <b id="tp-note">0</b></button>
      <a class="sal-topbtn sal-bcast" id="tp-bcast" href="#/topik-broadcast" target="_blank" rel="noopener" data-testid="topik-broadcast-link">📺 <span class="hide-sm">${esc(st('topik.broadcastOpen').replace('📺 ', ''))}</span></a>
      <button type="button" class="sal-topbtn" id="tp-sound">${sfx.isMuted() ? '🔇' : '🔊'}</button>
    </div>
    <div class="sal-prog" id="tp-prog">
      <div class="sal-dots" id="tp-dots" aria-hidden="true"></div>
      <span class="sal-qnum" id="tp-qnum" data-testid="topik-qnum">1/15</span>
      <div class="sal-steps" id="tp-steps" aria-hidden="true"></div>
      <div class="sal-prog-txt" id="tp-prog-txt" role="status" aria-live="polite"></div>
      <span class="sal-mode-chip ${isBattle ? 'battle' : 'solo'}" id="tp-mode" data-full="${esc(st(isBattle ? 'topik.battle' : 'topik.solo'))}" data-short="${esc(st(isBattle ? 'topik.battleShort' : 'topik.soloShort'))}">${esc(st(isBattle ? (window.innerWidth <= 560 ? 'topik.battleShort' : 'topik.battle') : (window.innerWidth <= 560 ? 'topik.soloShort' : 'topik.solo')))}</span>
      <span class="sal-door-timer" id="tp-timer" hidden></span>
    </div>
    <div class="sal-stage" id="tp-stage">
      <div class="sal-canvas" id="tp-canvas"></div>
      <div class="sal-bubble" id="tp-bubble" role="status" aria-live="polite"></div>
      <div class="sal-minimap-box" data-testid="topik-minimap-box">
        <canvas id="tp-minimap" class="sal-minimap" aria-label="exam hall minimap"></canvas>
        <div class="sal-zonechip" id="tp-zonechip"></div>
      </div>
      <button type="button" class="sal-camreset" id="tp-camreset" aria-label="camera reset" title="🔄">🔄</button>
      <button type="button" class="sal-auto" id="tp-auto" data-testid="topik-auto-btn" aria-pressed="false">${esc(st('guide.auto'))}</button>
      <div class="sal-pad" id="tp-pad" role="group" aria-label="move pad">
        <button type="button" class="sal-padbtn up" data-dir="up" aria-label="up">▲</button>
        <button type="button" class="sal-padbtn left" data-dir="left" aria-label="left">◀</button>
        <button type="button" class="sal-padbtn center" data-dir="stop" aria-label="stop">⏹</button>
        <button type="button" class="sal-padbtn right" data-dir="right" aria-label="right">▶</button>
        <button type="button" class="sal-padbtn down" data-dir="down" aria-label="down">▼</button>
      </div>
    </div>
    <div class="sal-panel" id="tp-panel" data-testid="topik-panel"></div>
  </div>`;

  const el = (id) => root.querySelector('#' + id);
  const stageEl = el('tp-stage');
  const canvasWrap = el('tp-canvas');
  const panel = el('tp-panel');
  const bubble = el('tp-bubble');
  const minimapCanvas = el('tp-minimap');
  const autoBtn = el('tp-auto');
  const progTxt = el('tp-prog-txt');
  const dotsEl = el('tp-dots');
  const qnumEl = el('tp-qnum');
  const stepsEl = el('tp-steps');
  const zoneChip = el('tp-zonechip');
  const timerEl = el('tp-timer');
  if (isBattle) { autoBtn.hidden = true; autoBtn.style.display = 'none'; }

  // ---------- 3D (밝은 시험장 홀) ----------
  const engine = createEngine(canvasWrap);
  const tex = makeTextureLoader();
  engine.scene.background = new THREE.Color('#f3ede2');
  if (engine.scene.fog) { engine.scene.fog.color.set('#f3ede2'); engine.scene.fog.near = 30; engine.scene.fog.far = 70; }
  const world = buildTopik(engine.scene, { tex });
  const avatar = createAvatar({ shirt: '#3b82f6' });
  engine.scene.add(avatar.root);
  const startC = cellCenter(START_CELL[0], START_CELL[1]);
  avatar.root.position.set(startC.x, 0, startC.z);
  avatar.root.rotation.y = Math.PI; // 앞쪽(수험표 데스크·시험장 안)을 바라보고 시작

  const isSmall = window.innerWidth <= 720;
  engine.camera.fov = isSmall ? 58 : 52;
  engine.camera.updateProjectionMatrix();
  const orbit = attachOrbit(engine.camera, engine.renderer.domElement, {
    target: new THREE.Vector3(startC.x, 1.0, startC.z),
    startTheta: 0.04, startPolar: isSmall ? 0.94 : 0.86,
    startDist: isSmall ? 11.2 : 9.6, minDist: 5.5, maxDist: 15,
    minPolar: 0.35, maxPolar: 1.25,
    onTap: handleCanvasTap,
  });
  const CAM_HOME = { theta: orbit.state.theta, phi: orbit.state.phi, dist: orbit.state.dist };
  el('tp-camreset').addEventListener('click', () => {
    orbit.state.theta = CAM_HOME.theta; orbit.state.phi = CAM_HOME.phi; orbit.state.dist = CAM_HOME.dist; orbit.apply();
    try { sfx.sfxTap(); } catch (_) {}
  });

  // ---------- 충돌 ----------
  const staticBoxes = computeCollisionBoxes();
  function activeBoxes() {
    const out = staticBoxes.slice();
    GATES.forEach((g) => { if (!state.gatesOpen.has(g.n)) out.push(gateCollisionBox(g)); });
    return out;
  }
  const OBST = world.obstacles || [];
  function resolveCollision(x, z) {
    const boxes = activeBoxes();
    for (let iter = 0; iter < 3; iter++) {
      let hit = false;
      for (let bi = 0; bi < boxes.length; bi++) {
        const b = boxes[bi];
        const cx = Math.max(b.x1, Math.min(x, b.x2));
        const cz = Math.max(b.z1, Math.min(z, b.z2));
        const dx = x - cx, dz = z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 < AV_R * AV_R) {
          hit = true;
          if (d2 > 1e-9) { const d = Math.sqrt(d2); x = cx + (dx / d) * AV_R; z = cz + (dz / d) * AV_R; }
          else {
            const pl = x - b.x1 + AV_R, pr = b.x2 - x + AV_R, pt = z - b.z1 + AV_R, pb = b.z2 - z + AV_R;
            const m = Math.min(pl, pr, pt, pb);
            if (m === pl) x = b.x1 - AV_R; else if (m === pr) x = b.x2 + AV_R; else if (m === pt) z = b.z1 - AV_R; else z = b.z2 + AV_R;
          }
        }
      }
      for (let oi = 0; oi < OBST.length; oi++) {
        const o = OBST[oi];
        const dx = x - o.x, dz = z - o.z;
        const rr = o.r + AV_R;
        const d2 = dx * dx + dz * dz;
        if (d2 < rr * rr) {
          hit = true;
          const d = Math.sqrt(d2) || 0.001;
          x = o.x + (dx / d) * rr; z = o.z + (dz / d) * rr;
        }
      }
      if (!hit) break;
    }
    const wb = world.walkBounds;
    x = Math.max(wb.minX, Math.min(wb.maxX, x));
    z = Math.max(wb.minZ, Math.min(wb.maxZ, z));
    return { x, z };
  }

  // ---------- 이동 상태 ----------
  const move = { keys: new Set(), pad: { x: 0, y: 0, active: false }, moving: false, lastTs: 0 };
  const walker = { queue: [], type: null, onDone: null };
  let padHold = null;

  function stopWalker() { walker.queue = []; walker.type = null; walker.onDone = null; }
  function startWalk(points, { type = 'tap', onDone = null } = {}) {
    walker.queue = (points || []).map((p) => ({ x: p.x, z: p.z }));
    walker.type = walker.queue.length ? type : null;
    walker.onDone = onDone;
  }
  function camBasis() {
    const cam = engine.camera, tgt = orbit.state.target;
    let fx = tgt.x - cam.position.x, fz = tgt.z - cam.position.z;
    const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l;
    return { fx, fz, rx: -fz, rz: fx };
  }
  function stepMove(wx, wz, step, rdt) {
    const p0 = avatar.root.position;
    const l = Math.hypot(wx, wz) || 1;
    const nx = p0.x + (wx / l) * step, nz = p0.z + (wz / l) * step;
    const p = resolveCollision(nx, nz);
    avatar.root.position.x = p.x; avatar.root.position.z = p.z;
    avatar.faceDir(Math.atan2(wx, wz), rdt);
    avatar.setWalking(true);
    move.moving = true;
  }
  function onManualInput() {
    if (walker.type) stopWalker();
    if (state.autoOn) { state.autoOn = false; logEvent('log.autoOff'); syncAutoBtn(); }
  }
  function updateMove(dt) {
    if (cancelled || state.finished) { if (move.moving) { move.moving = false; if (!avatar.moveActive) avatar.setWalking(false); } return; }
    const nowTs = performance.now();
    const rdt = move.lastTs ? Math.min(0.3, (nowTs - move.lastTs) / 1000) : dt;
    move.lastTs = nowTs;
    const k = move.keys;
    let ix = 0, iz = 0;
    if (k.has('KeyW') || k.has('ArrowUp')) iz += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) iz -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) ix += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) ix -= 1;
    if (move.pad.active) { ix += move.pad.x; iz += move.pad.y; }
    let moved = false;
    if (ix !== 0 || iz !== 0) {
      if (walker.type) onManualInput();
      const b = camBasis();
      const wx = b.rx * ix + b.fx * iz, wz = b.rz * ix + b.fz * iz;
      stepMove(wx, wz, SPEED * rdt, rdt);
      moved = true;
    } else if (walker.queue.length) {
      const wp = walker.queue[0];
      const p0 = avatar.root.position;
      const dx = wp.x - p0.x, dz = wp.z - p0.z;
      const d = Math.hypot(dx, dz);
      const sp = (walker.type === 'auto' ? 3.0 : 2.8) * rdt;
      if (d <= Math.max(0.05, sp)) {
        const p = resolveCollision(wp.x, wp.z);
        p0.x = p.x; p0.z = p.z;
        walker.queue.shift();
        moved = true;
        if (!walker.queue.length) {
          const cb = walker.onDone; walker.type = null; walker.onDone = null;
          if (cb) cb();
        }
      } else {
        stepMove(dx / d, dz / d, sp, rdt);
        moved = true;
      }
    }
    if (!moved && move.moving) { move.moving = false; if (!avatar.moveActive) avatar.setWalking(false); }
  }

  // ---------- 키보드 · 방향 패드 ----------
  function isTypingTarget(elm) {
    if (!elm) return false;
    const tag = (elm.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || elm.isContentEditable;
  }
  function onKeyDown(e) {
    if (cancelled) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingTarget(e.target)) return;
    if (!MOVE_KEYS.has(e.code)) return;
    move.keys.add(e.code);
    if (e.code.startsWith('Arrow')) e.preventDefault();
  }
  function onKeyUp(e) { move.keys.delete(e.code); }
  function onBlur() { move.keys.clear(); releasePad(); }
  function releasePad() {
    move.pad.active = false; move.pad.x = 0; move.pad.y = 0;
    root.querySelectorAll('.sal-padbtn.active').forEach((b) => b.classList.remove('active'));
    padHold = null;
  }
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);
  window.addEventListener('blur', onBlur);

  const PAD_DIRS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };
  root.querySelectorAll('#tp-pad .sal-padbtn').forEach((btn) => {
    const dir = btn.dataset.dir;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { sfx.sfxTap(); } catch (_) {}
      if (dir === 'stop') { stopWalker(); onManualInput(); releasePad(); btn.classList.add('active'); setTimeout(() => btn.classList.remove('active'), 150); move.keys.clear(); return; }
      const v = PAD_DIRS[dir]; if (!v) return;
      onManualInput();
      if (walker.type) walker.queue = [];
      move.pad.x = v[0]; move.pad.y = v[1]; move.pad.active = true;
      padHold = { dir };
      btn.classList.add('active');
      try { btn.setPointerCapture && btn.setPointerCapture(e.pointerId); } catch (_) {}
    });
    const end = () => {
      btn.classList.remove('active');
      if (!padHold || padHold.dir !== dir) return;
      padHold = null; move.pad.active = false; move.pad.x = 0; move.pad.y = 0;
    };
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('lostpointercapture', end);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  // ---------- 바닥 탭 → 그 자리까지 BFS 로 걸어가기 ----------
  const raycaster = new THREE.Raycaster();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const canvasEl = engine.renderer.domElement;
  function reachableCells(fromCell, openSet) {
    const dist = new Map();
    const key = (c, r) => r * MAZE.COLS + c;
    const start = key(fromCell[0], fromCell[1]);
    dist.set(start, 0);
    const qq = [start];
    while (qq.length) {
      const cur = qq.shift();
      const c = cur % MAZE.COLS, r = Math.floor(cur / MAZE.COLS);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dc, dr]) => {
        const nc = c + dc, nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= MAZE.COLS || nr >= MAZE.ROWS) return;
        const kk = key(nc, nr);
        if (dist.has(kk)) return;
        const p = findCellPath([c, r], [nc, nr], openSet);
        if (p && p.length === 2) { dist.set(kk, dist.get(cur) + 1); qq.push(kk); }
      });
    }
    return dist;
  }
  function handleCanvasTap(e) {
    if (e.button != null && e.button !== 0) return;
    if (state.finished || cancelled) return;
    const rect = canvasEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(new THREE.Vector2(nx, ny), engine.camera);
    const pt = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(floorPlane, pt)) return;
    const wb = world.walkBounds;
    const tx = Math.max(wb.minX, Math.min(wb.maxX, pt.x));
    const tz = Math.max(wb.minZ, Math.min(wb.maxZ, pt.z));
    onManualInput();
    if (walker.type === 'auto') walker.queue = [];
    const p0 = avatar.root.position;
    const from = worldToCell(p0.x, p0.z);
    const to = worldToCell(tx, tz);
    const path = findCellPath(from, to, state.gatesOpen);
    if (path) {
      const pts = path.slice(1).map(([c, r]) => cellCenter(c, r));
      pts.push({ x: tx, z: tz });
      startWalk(pts, { type: 'tap' });
    } else {
      const dist = reachableCells(from, state.gatesOpen);
      let best = null, bd = Infinity;
      dist.forEach((_, kk) => { const c = kk % MAZE.COLS, r = Math.floor(kk / MAZE.COLS); const cc = cellCenter(c, r); const dd = Math.hypot(cc.x - tx, cc.z - tz); if (dd < bd) { bd = dd; best = [c, r]; } });
      if (best) {
        const p2 = findCellPath(from, best, state.gatesOpen);
        if (p2 && p2.length > 1) startWalk(p2.slice(1).map(([c, r]) => cellCenter(c, r)), { type: 'tap' });
      }
    }
  }

  // ---------- 바닥 화살표 네비게이션 (BFS 경로를 따라 화살표 + 황금 링 비콘) ----------
  const navGuide = (() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.34); shape.lineTo(-0.26, 0.02); shape.lineTo(-0.1, 0.02); shape.lineTo(-0.1, -0.24); shape.lineTo(0.1, -0.24); shape.lineTo(0.1, 0.02); shape.lineTo(0.26, 0.02); shape.closePath();
    const geo = new THREE.ShapeGeometry(shape); geo.rotateX(Math.PI / 2);
    const arrows = [];
    for (let i = 0; i < 56; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ff9a2e', transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false }));
      m.position.y = 0.035; m.renderOrder = 18; m.visible = false; engine.scene.add(m); arrows.push(m);
    }
    const beacon = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.62, 40), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; ring.renderOrder = 20; beacon.add(ring);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.45, 36), new THREE.MeshBasicMaterial({ color: '#ffcf3a', transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.032; disc.renderOrder = 19; beacon.add(disc);
    const pin = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const cx = w / 2;
      ctx.fillStyle = '#ffb02e'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(cx, 48, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 24, 70); ctx.lineTo(cx, 114); ctx.lineTo(cx + 24, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a2a08'; ctx.font = '900 46px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🎯', cx, 49);
    }), transparent: true, depthWrite: false }));
    pin.scale.set(0.62, 0.62, 1); pin.position.y = 2.0; beacon.add(pin);
    beacon.visible = false; engine.scene.add(beacon);
    return { arrows, beacon, ring, ringMat, pin, visibleCount: 0 };
  })();

  function polylineLength(pts, from) {
    let len = 0, prev = from;
    pts.forEach((p) => { len += Math.hypot(p.x - prev.x, p.z - prev.z); prev = p; });
    return len;
  }
  let navInfo = { text: '', dist: 0, arrived: false, route: null, at: 0 };
  function recomputeNav() {
    const cp = currentCheckpoint();
    if (!cp || state.finished) {
      navInfo = { text: '', dist: 0, arrived: false, route: null, at: performance.now() };
      navGuide.arrows.forEach((a) => { a.visible = false; });
      navGuide.beacon.visible = false;
      navGuide.visibleCount = 0;
      return;
    }
    if (state.atCheckpoint && cp.kind !== 'ticket') {
      navInfo = { text: '', dist: 0, arrived: true, route: null, cp, at: performance.now() };
      navGuide.arrows.forEach((a) => { a.visible = false; });
      navGuide.beacon.visible = false;
      navGuide.visibleCount = 0;
      return;
    }
    const p0 = avatar.root.position;
    const route = routeToCheckpoint(cp, state.gatesOpen, p0.x, p0.z);
    if (!route) { navInfo = { text: '', dist: 0, arrived: false, route: null, at: performance.now() }; return; }
    const dist = polylineLength(route.points, { x: p0.x, z: p0.z });
    navInfo = { text: '', route, dist, arrived: false, cp, at: performance.now() };
  }
  function updateNavArrows(time) {
    const cp = currentCheckpoint();
    if (!cp || state.finished || !navInfo.route) { navGuide.beacon.visible = false; return; }
    const p0 = avatar.root.position;
    const pts = [{ x: p0.x, z: p0.z }, ...navInfo.route.points];
    navGuide.beacon.visible = true;
    navGuide.beacon.position.set(cp.approach.x, 0, cp.approach.z);
    const pulse = 1 + Math.sin(time * 3.4) * 0.08;
    navGuide.ring.scale.setScalar(pulse);
    navGuide.ringMat.opacity = 0.72 + Math.sin(time * 3.4) * 0.18;
    navGuide.pin.position.y = 1.9 + Math.abs(Math.sin(time * 2.6)) * 0.26;
    let ci = 0, nextAt = 0.5, acc = 0;
    for (let s = 0; s < pts.length - 1 && ci < navGuide.arrows.length; s++) {
      const a = pts[s], b = pts[s + 1];
      const segLen = Math.hypot(b.x - a.x, b.z - a.z);
      if (segLen < 1e-4) continue;
      const ux = (b.x - a.x) / segLen, uz = (b.z - a.z) / segLen;
      while (nextAt <= acc + segLen && ci < navGuide.arrows.length) {
        const tt = nextAt - acc;
        const ar = navGuide.arrows[ci++];
        ar.visible = true;
        ar.position.set(a.x + ux * tt, 0.035, a.z + uz * tt);
        ar.rotation.y = Math.atan2(ux, uz);
        ar.material.opacity = 0.64 + Math.sin(time * 5 - nextAt * 1.6) * 0.24;
        ar.scale.setScalar(0.9 + Math.sin(time * 4 - nextAt * 1.6) * 0.08);
        nextAt += 0.92;
      }
      acc += segLen;
    }
    for (let i = ci; i < navGuide.arrows.length; i++) navGuide.arrows[i].visible = false;
    navGuide.visibleCount = ci;
  }

  // ---------- 현재 체크포인트 · 현재 문제 ----------
  function currentCheckpoint() { return state.cpIdx < CP_TOTAL ? CHECKPOINTS[state.cpIdx] : null; }
  function currentQuestion() {
    const cp = currentCheckpoint();
    if (!cp || cp.kind !== 'quiz' || !state.track) return null;
    return questionFor(state.track, cp.qFrom + state.qIdx);
  }
  function currentQno() {
    const cp = currentCheckpoint();
    if (state.finished) return Q_TOTAL;
    if (!cp || cp.kind === 'ticket') return 1;
    if (cp.kind === 'finish') return Q_TOTAL;
    return Math.max(1, Math.min(Q_TOTAL, cp.qFrom + state.qIdx));
  }
  function qDoneCount() {
    if (state.finished) return Q_TOTAL;
    return Math.max(0, Math.min(Q_TOTAL, state.answers.length));
  }
  function checkpointDisplayName(cp) {
    return cp ? st(cp.nameKey) : '';
  }
  function gateName(n) { return st('gate.' + n); }
  function zoneInfoNow() {
    if (!state.track) return { zone: 'A', zno: 1, cp: CHECKPOINTS[0], qInZone: 1, zoneTotal: 5, name: checkpointDisplayName(CHECKPOINTS[0]) };
    return questionZoneInfo(currentQno());
  }

  // ---------- 실시간 중계 스냅샷 ----------
  function buildSnapshot() {
    const cp = currentCheckpoint();
    const qq = currentQuestion();
    const p0 = avatar.root.position;
    const qno = currentQno();
    const zi = zoneInfoNow();
    const grade = state.track ? gradeBadgeText(state.track, state.score) : null;
    return publishLive({
      phase: state.finished ? 'done' : 'play',
      mode: isBattle ? 'battle' : 'solo', battle: isBattle,
      track: state.track || null, trackShort: state.track ? trackShort(state.track) : null, trackLabel: state.track ? trackLabel(state.track) : null,
      cp: cp ? cp.id : 'done', cpNo: state.cpIdx + 1, cpName: cp ? checkpointDisplayName(cp) : '',
      zone: zi.zone, zoneNo: zi.zno, game: qq ? qq.game : null, type: qq ? qq.type : null,
      qGlobal: qno, qInDoor: zi.qInZone, qDone: qDoneCount(), totalQ: Q_TOTAL, zoneTotal: zi.zoneTotal,
      gatesOpen: [...state.gatesOpen], score: state.score,
      gradeLevel: grade ? grade.level : null, gradeKey: grade ? grade.gradeKey : null,
      elapsedMs: state.finished ? state.elapsedMs : Date.now() - state.startedAt,
      autoUsed: state.autoUsed, autoOn: state.autoOn, autoAvailable: !isBattle,
      atCheckpoint: state.atCheckpoint, wrongCount: state.wrongCount, hintsUsed: state.hintsUsed,
      reviewLater: state.reviewLater.length,
      avatar: { x: +p0.x.toFixed(2), z: +p0.z.toFixed(2), yaw: +avatar.root.rotation.y.toFixed(3) },
      zoneNow: zoneAtWorld(p0.x, p0.z),
      log: state.log.slice(0, 24).map((e) => ({ code: e.code, params: e.params || {}, t: e.t })),
      done: state.finished,
    });
  }
  function logEvent(code, params = {}) {
    state.log.unshift({ code, params, t: Date.now() });
    if (state.log.length > 30) state.log.length = 30;
  }

  // ---------- HUD ----------
  function renderDots() {
    dotsEl.innerHTML = CHECKPOINTS.map((cp, i) => {
      const done = i < state.cpIdx || state.finished;
      const cur = !done && i === state.cpIdx;
      const emoji = cp.kind === 'ticket' ? '🎫' : cp.kind === 'finish' ? '🎓' : cp.id === 'listen' ? '🎧' : '📝';
      const label = done ? '✓' : cur ? (cp.kind === 'quiz' ? `${state.qIdx + 1}/5` : emoji) : emoji;
      return `<span class="sal-dot ${done ? 'open' : cur ? 'cur' : ''}" data-cp="${esc(cp.id)}" title="${esc(checkpointDisplayName(cp))}">${label}</span>`;
    }).join('');
    if (stepsEl) {
      const done = qDoneCount();
      const curN = state.finished ? Q_TOTAL : currentQno();
      let html = '';
      for (let i = 1; i <= Q_TOTAL; i++) {
        const cls = i <= done ? 'done' : (i === curN && !state.finished ? 'cur' : '');
        html += `<i class="sal-step ${cls}${i % 5 === 0 ? ' zend' : ''}" data-q="${i}"></i>`;
      }
      stepsEl.innerHTML = html;
    }
    setTxt(qnumEl, `${state.finished ? Q_TOTAL : currentQno()}/${Q_TOTAL}`);
    const nb = el('tp-note'); if (nb) setTxt(nb, String(wrongBookCount()));
  }
  function updateHud() {
    if (cancelled) return;
    const p0 = avatar.root.position;
    const zz = zoneAtWorld(p0.x, p0.z);
    setTxt(zoneChip, `${ZONE_EMOJI[zz] || ''} ${st('zone.' + zz)}`);
    drawTopikMap(minimapCanvas, {
      gatesOpen: state.gatesOpen, avatar: { x: p0.x, z: p0.z, yaw: avatar.root.rotation.y },
      targetCp: state.finished ? null : (currentCheckpoint() ? currentCheckpoint().n : null),
      mode: 'mini', dpr: Math.min(2, window.devicePixelRatio || 1), now: performance.now() / 1000,
      checkpointState: checkpointStateMap(),
    });
    const cp = currentCheckpoint();
    const qno = currentQno();
    const zi = zoneInfoNow();
    setTxt(qnumEl, `${state.finished ? Q_TOTAL : qno}/${Q_TOTAL}`);
    if (state.finished) {
      setTxt(progTxt, `🏆 ${st('done.title')}`);
    } else if (cp) {
      if (cp.kind === 'ticket') {
        setTxt(progTxt, st('guide.title', { name: checkpointDisplayName(cp) }) + (navInfo.route ? ` · ${navInfo.dist.toFixed(1)}m` : ''));
      } else if (cp.kind === 'finish') {
        setTxt(progTxt, st('guide.title', { name: checkpointDisplayName(cp) }) + (navInfo.route ? ` · ${navInfo.dist.toFixed(1)}m` : ''));
      } else if (state.atCheckpoint && quiz) {
        setTxt(progTxt, st('topik.arrivedTop', { name: checkpointDisplayName(cp), z: zi.zno, q: qno, total: Q_TOTAL }) + ' · ' + st('topik.zoneQ', { z: zi.zno, name: st('zone.' + zi.zone), q: zi.qInZone, total: zi.zoneTotal }));
      } else {
        setTxt(progTxt, st('topik.distTop', { name: checkpointDisplayName(cp), dist: (navInfo.route ? navInfo.dist : 0).toFixed(1) }));
      }
    }
    const sc = el('tp-score'); if (sc) setTxt(sc, String(state.score));
    const tm = el('tp-time'); if (tm) setTxt(tm, fmtClock(state.finished ? state.elapsedMs : Date.now() - state.startedAt));
    if (isBattle) {
      timerEl.hidden = false;
      if (state.atCheckpoint && quiz && !quiz.passed && !quiz.revealed) setTxt(timerEl, st('topik.timerLeft', { s: Math.max(0, Math.ceil(state.cpTimeLeftMs / 1000)) }));
      else setTxt(timerEl, st('topik.timerLeft', { s: BATTLE_SECONDS }));
    }
  }
  function checkpointStateMap() {
    const m = {};
    CHECKPOINTS.forEach((cp, i) => { m[cp.id] = i < state.cpIdx || state.finished; });
    return m;
  }
  function setTxt(elm, txt) { if (elm && elm.textContent !== txt) elm.textContent = txt; }
  function syncAutoBtn() {
    if (isBattle) return;
    autoBtn.textContent = st(state.autoOn ? 'guide.autoOn' : 'guide.autoOff');
    autoBtn.classList.toggle('on', state.autoOn);
    autoBtn.setAttribute('aria-pressed', state.autoOn ? 'true' : 'false');
  }
  function setBubble(txt) { if (bubble && bubble.textContent !== txt) bubble.textContent = txt; }
  function burst(emoji) {
    for (let i = 0; i < 5; i++) {
      const d = document.createElement('div');
      d.className = 'sal-burst'; d.textContent = emoji;
      d.style.left = `${34 + Math.random() * 30}%`; d.style.top = `${38 + Math.random() * 16}%`;
      d.style.animationDelay = `${i * 0.07}s`;
      stageEl.appendChild(d);
      setTimeout(() => d.remove(), 1700);
    }
  }

  // ---------- 자동 이동 (연습 모드 전용 · 배틀 숨김/차단) ----------
  function startAutoWalk() {
    if (isBattle || !state.autoOn || state.finished) return false;
    const cp = currentCheckpoint(); if (!cp) return false;
    if (state.atCheckpoint) return false;
    const p0 = avatar.root.position;
    const route = routeToCheckpoint(cp, state.gatesOpen, p0.x, p0.z);
    if (!route || !route.points.length) return false;
    startWalk(route.points, { type: 'auto', onDone: () => { /* 도착 판정이 이어받음 */ } });
    publishNow();
    return true;
  }
  function setAuto(on, { silent = false } = {}) {
    if (isBattle) return false; // 배틀·대회 모드: 자동 이동 차단
    if (on) {
      if (state.finished) return false;
      state.autoUsed = true; state.autoOn = true;
      logEvent('log.autoOn');
      if (!state.atCheckpoint) startAutoWalk();
      try { sfx.sfxTap(); } catch (_) {}
    } else {
      state.autoOn = false;
      if (walker.type === 'auto') stopWalker();
      if (!silent) logEvent('log.autoOff');
    }
    syncAutoBtn(); publishNow();
    return true;
  }
  autoBtn.addEventListener('click', () => {
    try { autoBtn.blur(); } catch (_) {}
    setAuto(!state.autoOn);
    if (!state.atCheckpoint && !quiz) renderPanel();
  });

  // ---------- 체크포인트 도착 · 문제 시작 · 타이머 ----------
  function enterCheckpoint(cp) {
    state.atCheckpoint = true;
    state.wrongCount = 0; state.hintShown = false; state.softHintShown = false;
    state.cpStartedAt = Date.now(); state.cpTimeLeftMs = BATTLE_SECONDS * 1000;
    if (state.arrivedLogged !== cp.n) {
      state.arrivedLogged = cp.n;
      if (cp.kind === 'ticket') logEvent('log.arrive', { name: checkpointDisplayName(cp), z: 1, q: 1 });
      else if (cp.kind === 'quiz') logEvent('log.arrive', { name: checkpointDisplayName(cp), z: ZONE_NO[cp.zone], q: cp.qFrom });
      else logEvent('log.cert');
    }
    if (walker.type === 'auto') { stopWalker(); logEvent('log.autoArrive'); }
    if (cp.kind === 'finish') { finishExam(); return; }
    if (cp.kind === 'ticket') {
      quiz = null;
      setBubble(st('ticket.title'));
      try { sfx.sfxTap(); } catch (_) {}
      renderPanel(); renderDots(); publishNow();
      return;
    }
    state.qIdx = 0;
    quiz = makeQuizState(cp, questionFor(state.track, cp.qFrom));
    setBubble(st('guide.arrivedBanner'));
    try { sfx.sfxTap(); } catch (_) {}
    renderPanel(); renderDots(); publishNow();
    scheduleListenSpeak(quiz);
  }

  function scheduleListenSpeak(qz) {
    if (!qz || qz.game !== 'listen') return;
    const id = qz.qid;
    setTimeout(() => { if (!cancelled && quiz && quiz.qid === id && state.atCheckpoint && !quiz.passed && !quiz.revealed) safeSpeak(qz.q.audio, 0.75); }, 320);
  }
  function startQuestion() {
    const cp = currentCheckpoint(); if (!cp) return;
    const qq = currentQuestion(); if (!qq) return;
    state.wrongCount = 0; state.hintShown = false; state.softHintShown = false;
    state.cpStartedAt = Date.now(); state.cpTimeLeftMs = BATTLE_SECONDS * 1000;
    quiz = makeQuizState(cp, qq);
    const zi = questionZoneInfo(cp.qFrom + state.qIdx);
    setBubble(st('topik.zoneQ', { z: zi.zno, name: st('zone.' + zi.zone), q: zi.qInZone, total: zi.zoneTotal }) + ' · ' + st('type.' + qq.type));
    avatar.setMood('idle');
    renderPanel(); renderDots(); publishNow();
    scheduleListenSpeak(quiz);
  }
  function makeQuizState(cp, qq) {
    const stt = { cp: cp.id, cpN: cp.n, qIdx: state.qIdx, q: qq, qid: qq.id, srcId: qq.srcId, game: qq.game, type: qq.type, wrongCount: 0, revealed: false, passed: false, timedOut: false, fb: '', fbKind: '', hintShown: false, opts: [], placed: [], tiles: [], shuffKey: qq.id };
    if (qq.options && qq.options.length) {
      const indices = shuffleArr(qq.options.map((_, i) => i));
      stt.opts = indices.map((i) => ({ ...qq.options[i], idx: i }));
    }
    if (qq.game === 'order') {
      stt.tiles = shuffleArr((qq.tokens || []).map((w, i) => ({ w, id: i })));
      if (stt.tiles.every((t2, i) => t2.id === i)) stt.tiles.reverse();
      stt.placed = [];
    }
    return stt;
  }
  function safeSpeak(text, rate) { try { stopSpeak(); speak(text, { rate }); } catch (_) {} }

  function onWrong() {
    if (!quiz || quiz.passed || quiz.revealed) return;
    state.wrongCount++;
    quiz.wrongCount = state.wrongCount;
    avatar.setMood('oops');
    try { sfx.sfxWrong(); } catch (_) {}
    if (state.wrongCount === 1) {
      quiz.hintShown = true; quiz.fb = st('quiz.wrong1'); quiz.fbKind = 'no1';
      if (!state.hintShown) { state.hintShown = true; state.hintsUsed++; logEvent('log.hint', { n: currentQno() }); }
      if (quiz.game === 'order') quiz.placed = [];
    } else {
      quiz.revealed = true; quiz.fb = st('quiz.wrong2'); quiz.fbKind = 'no2';
      if (quiz.game === 'order') quiz.placed = [];
      if (!state.reviewLater.includes(quiz.qid)) state.reviewLater.push(quiz.qid);
      saveWrongToBook(quiz.q);
    }
    renderPanel(); renderDots(); publishNow();
  }
  function nextQuestionOrOpen() {
    if (quiz) quiz.opened = true;
    const cp = currentCheckpoint(); if (!cp) return;
    if (cp.qFrom + state.qIdx < cp.qTo) { state.qIdx++; startQuestion(); }
    else completeStation(cp);
  }
  function answerRecord(correct, { revealed = false, timeout = false } = {}) {
    const qq = quiz.q;
    return { qid: qq.id, srcId: qq.srcId, cat: 'topik', track: qq.track, correct, revealed, timeout, cp: quiz.cp, zone: qq.zone, type: qq.type, qno: currentQno(), label: (qq.questionKo || qq.audio || qq.answer || '').slice(0, 120), accepted: true };
  }
  function onCorrect() {
    if (!quiz || quiz.passed || quiz.revealed) return;
    const pts = state.wrongCount === 0 ? SCORE_RULES.first : SCORE_RULES.oneWrong;
    const cp = currentCheckpoint();
    const isLast = cp ? (cp.qFrom + state.qIdx >= cp.qTo) : true;
    quiz.passed = true; quiz.lastInStation = isLast;
    quiz.fb = st(isLast ? 'quiz.zoneCleared' : 'quiz.correctNext'); quiz.fbKind = 'ok';
    state.score += pts;
    state.answers.push(answerRecord(state.wrongCount === 0));
    avatar.setMood('happy'); try { sfx.sfxCorrect(); } catch (_) {}
    burst('✅');
    logEvent('log.pass', { n: currentQno(), pts });
    setBubble(`${st(isLast ? 'quiz.zoneCleared' : 'quiz.correctNext')} +${pts}`);
    renderPanel(); renderDots(); publishNow();
    const qid = quiz.qid;
    setTimeout(() => { if (!cancelled && quiz && quiz.qid === qid && quiz.passed && !quiz.opened) nextQuestionOrOpen(); }, 950);
  }
  function followAnswer() {
    if (!quiz || quiz.revealed === false || quiz.passed) return;
    quiz.passed = true;
    const cp = currentCheckpoint();
    quiz.lastInStation = cp ? (cp.qFrom + state.qIdx >= cp.qTo) : true;
    quiz.fb = st('quiz.reviewLater'); quiz.fbKind = 'ok2';
    state.score += SCORE_RULES.revealed;
    state.answers.push(answerRecord(false, { revealed: true }));
    if (!state.reviewLater.includes(quiz.qid)) state.reviewLater.push(quiz.qid);
    saveWrongToBook(quiz.q);
    avatar.setMood('happy'); try { sfx.sfxCorrect(); } catch (_) {}
    logEvent('log.reveal', { n: currentQno(), pts: SCORE_RULES.revealed });
    setBubble(`${st('quiz.reviewLater')} +${SCORE_RULES.revealed}`);
    renderPanel(); renderDots(); publishNow();
    const qid = quiz.qid;
    setTimeout(() => { if (!cancelled && quiz && quiz.qid === qid && quiz.passed && !quiz.opened) nextQuestionOrOpen(); }, 650);
  }
  function onTimeout() {
    if (!quiz || quiz.passed || quiz.revealed) return;
    quiz.timedOut = true; quiz.revealed = true; quiz.fb = st('topik.timeout'); quiz.fbKind = 'no2';
    if (!state.reviewLater.includes(quiz.qid)) state.reviewLater.push(quiz.qid);
    saveWrongToBook(quiz.q);
    state.answers.push(answerRecord(false, { revealed: true, timeout: true }));
    avatar.setMood('oops'); try { sfx.sfxWrong(); } catch (_) {}
    logEvent('log.timeout', { n: currentQno() });
    setBubble(st('topik.timeout'));
    renderPanel(); renderDots(); publishNow();
    const qid = quiz.qid;
    setTimeout(() => { if (!cancelled && quiz && quiz.qid === qid && quiz.timedOut && !quiz.opened) nextQuestionOrOpen(); }, 1300);
  }
  function softHintTimeout() {
    if (!quiz || quiz.passed || quiz.revealed || quiz.hintShown) return;
    quiz.hintShown = true; state.hintShown = true; state.softHintShown = true; state.hintsUsed++;
    logEvent('log.timeHint', { n: currentQno() });
    renderPanel(); publishNow();
  }

  function openGate(n) {
    if (state.gatesOpen.has(n)) return;
    state.gatesOpen.add(n);
    world.setGateOpen(n, true);
    try { sfx.sfxDoor(); } catch (_) {}
    burst('🚪');
    logEvent('log.gate', { name: gateName(n) });
  }
  function completeStation(cp) {
    if (state.finished) return;
    if (cp.id === 'listen') openGate(2);
    quiz = null;
    state.atCheckpoint = false;
    state.wrongCount = 0; state.hintShown = false;
    state.cpIdx = Math.min(CP_TOTAL - 1, state.cpIdx + 1);
    state.qIdx = 0;
    const next = currentCheckpoint();
    if (cp.id === 'read2') {
      if (isBattle) { finishExam(); return; }
    }
    state.cpStartedAt = Date.now(); state.cpTimeLeftMs = BATTLE_SECONDS * 1000;
    recomputeNav();
    setBubble(next ? st('guide.title', { name: checkpointDisplayName(next) }) : st('done.title'));
    renderPanel(); renderDots(); publishNow();
    if (state.autoOn && !isBattle) setTimeout(() => { if (!cancelled && state.autoOn) startAutoWalk(); }, 420);
  }

  // ---------- 급수 선택 (수험표 받기) ----------
  function chooseTrack(track) {
    if (state.track || state.finished) return false;
    const tr = normalizeTrack(track);
    state.track = tr;
    logEvent('log.ticket', { track: trackLabel(tr) });
    openGate(1);
    state.cpIdx = 1; state.qIdx = 0; state.atCheckpoint = false; state.arrivedLogged = -1;
    quiz = null;
    setBubble(st('ticket.chosen', { track: trackLabel(tr) }));
    recomputeNav();
    renderPanel(); renderDots(); syncAutoBtn(); publishNow();
    try { sfx.sfxCorrect(); } catch (_) {}
    if (state.autoOn && !isBattle) setTimeout(() => { if (!cancelled && state.autoOn) startAutoWalk(); }, 420);
    return true;
  }

  // ---------- 완료 ----------
  function finishExam() {
    if (state.finished) return;
    state.finished = true; state.phase = 'done';
    state.elapsedMs = Date.now() - state.startedAt;
    stopWalker(); state.autoOn = false;
    avatar.setMood('happy'); avatar.play('celebrate');
    try { sfx.sfxFanfare(); } catch (_) {}
    burst('🎉'); burst('✨'); burst('🎓');
    const grade = gradeBadgeText(state.track || 'topik1', state.score);
    logEvent('log.done', { score: state.score, grade: st(grade.gradeKey), time: fmtClock(state.elapsedMs) });
    if (state.autoUsed) logEvent('log.autoBadge');
    const endAt = Date.now();
    const correct = state.answers.filter((a) => a.correct).length;
    const play = {
      id: 's' + endAt.toString(36), roomCode: 'TOPIK', learner, level: state.track === 'topik2' ? 'inter' : 'beginner', place: 'topik', goal: 5,
      stamps: 3, score: state.score, maxScore: MAX_SCORE,
      correct, total: Q_TOTAL, questions: Q_TOTAL,
      durationMs: state.elapsedMs, completed: true, startedAt: new Date(state.startedAt).toISOString(), endedAt: new Date(endAt).toISOString(),
      answers: state.answers.slice(), attempts: state.answers.filter((a) => !a.correct).length,
      mode: 'topik-exam', battle: isBattle, autoUsed: state.autoUsed, autoAssist: state.autoUsed,
      reviewLater: state.reviewLater.slice(), hintsUsed: state.hintsUsed,
      track: state.track, gradeLevel: grade.level, gradeKey: grade.gradeKey, gradePct: grade.pct, mockEstimate: true,
    };
    try { store.savePlay(play); } catch (_) {}
    try { localStorage.setItem(LAST_RESULT_KEY, JSON.stringify({ id: play.id, at: endAt, track: state.track, score: state.score, gradeKey: grade.gradeKey, pct: grade.pct, mock: true })); } catch (_) {}
    lastResult = play;
    renderDots(); renderPanel(); publishNow();
    showComplete(play);
  }

  function gradeBadgeHtml(track, score) {
    const g = gradeBadgeText(track, score);
    // 2026-12-28 Wave 2: g.pct 는 '점수율(점수/만점)'이다. '정답률'이라 쓰면 11/15=73%인데 89%로 잘못 보인다 → '점수율' 라벨로 분리.
    return `<div class="tp-cert-grade" data-testid="tp-grade-badge"><span class="tp-cert-glabel">${esc(st('done.gradeLabel'))}</span><b class="tp-cert-gval">${esc(st(g.gradeKey))}</b><span class="tp-cert-pct" data-testid="tp-scorepct-badge">${esc(st('done.scorePct', { p: g.pct }))}</span></div>`;
  }

  function showComplete(play) {
    const time = fmtClock(play.durationMs);
    // 2026-12-28 Wave 2 수리:
    //  · 정답률(%) = 첫 시도 정답 수 / 15  (11/15 → 73%) — 예전에는 점수율(1335/1500=89%)을 정답률 자리에 표시했다.
    //  · 오답 수 = 15 - 정답 수 (11/15 → 4개) · 복습 목록 = answers 중 !correct 인 문항 전부
    //    — 예전에는 '나중에 복습'(공개·시간초과)만 세어 4개가 틀려도 '오답 0'으로 보였다.
    const sum = summarizeTopikResult({ answers: play.answers, correct: play.correct, total: play.total || Q_TOTAL, score: play.score, maxScore: MAX_SCORE });
    const reviewQuizzes = sum.wrongAnswers.map((a) => questionById(a.qid)).filter(Boolean);
    const trackName = trackLabel(play.track);
    openModal(`
      <div class="tp-complete" data-testid="topik-complete">
        <button class="x" data-close>✕</button>
        <div class="tp-cert" data-testid="topik-certificate">
          <div class="tp-cert-top">🏛️ ${esc(st('done.title'))}</div>
          <div class="tp-cert-track">${esc(trackName)} · ${esc(st('done.gradeLabel'))}</div>
          ${play.autoUsed ? `<span class="sal-badge auto" data-testid="topik-auto-badge">${esc(st('done.autoBadge'))}</span>` : `<span class="sal-badge manual">${esc(st('b.manual'))}</span>`}
          ${isBattle ? `<span class="sal-badge battle">${esc(st('topik.battleShort'))}</span>` : ''}
          ${sum.wrongCount ? `<span class="sal-badge review" data-testid="topik-wrong-badge">${esc(st('done.reviewBadge', { n: sum.wrongCount }))}</span>` : ''}
          ${gradeBadgeHtml(play.track, play.score)}
          <div class="tp-cert-note" data-testid="tp-grade-note">${esc(st('done.gradeNote'))}</div>
        </div>
        <p class="sal-c-sub">${esc(st('done.sub'))}</p>
        <div class="sal-c-stats">
          <div class="sal-cstat"><b>${esc(time)}</b><span>${esc(st('done.time'))}</span></div>
          <div class="sal-cstat"><b>${sum.score} / ${sum.maxScore}</b><span>${esc(st('done.score'))}</span></div>
          <div class="sal-cstat"><b>${sum.correctCount}/${sum.totalQ}</b><span>${esc(st('done.correct'))}</span></div>
          <div class="sal-cstat" data-testid="topik-stat-accuracy"><b data-testid="topik-accuracy">${sum.accuracyPct}%</b><span>${esc(st('done.accuracy'))}</span></div>
          <div class="sal-cstat" data-testid="topik-stat-wrong"><b data-testid="topik-wrong-count">${sum.wrongCount}</b><span>${esc(st('done.wrongCount'))}</span></div>
          <div class="sal-cstat" data-testid="topik-stat-scorepct"><b data-testid="topik-scorepct">${sum.scorePct}%</b><span>${esc(st('done.scorePctLabel'))}</span></div>
        </div>
        ${reviewQuizzes.length ? `
        <div class="sal-c-review" data-testid="topik-review-list" data-count="${reviewQuizzes.length}">
          <div class="sal-c-rtitle">${esc(st('done.reviewTitle'))}</div>
          <div class="sal-c-rnote">${esc(st('done.reviewNote'))}</div>
          ${reviewQuizzes.map((qq) => `<div class="sal-c-ritem"><b class="tp-content">${esc(answerOf(qq))}</b>${pickLang(qq.why) ? `<span class="${getLang() === 'ko' ? '' : 'tp-content'}">${esc(pickLang(qq.why))}</span>` : ''}</div>`).join('')}
        </div>` : ''}
        <div class="sal-c-actions tp-c-actions">
          <button type="button" class="sal-btn sal-btn-blue sal-btn-big" id="tp-share" data-testid="topik-share-btn">${esc(st('done.share'))}</button>
          <button type="button" class="sal-btn sal-btn-amber sal-btn-big" id="tp-review" data-testid="topik-review-btn">${esc(st('done.reviewBtn'))} (${esc(String(wrongBookCount()))})</button>
          <button type="button" class="sal-btn sal-btn-green sal-btn-big" id="tp-again" data-testid="topik-again-btn">${esc(st('done.again'))}</button>
          <a class="sal-btn sal-btn-teal sal-btn-big" id="tp-speak" href="#/speak" data-testid="topik-speak-link">${esc(st('done.speak'))}</a>
          <a class="sal-btn sal-btn-amber sal-btn-big" href="#/topik-broadcast" target="_blank" rel="noopener">${esc(st('done.broadcast'))}</a>
          <button type="button" class="sal-btn sal-btn-white" id="tp-tohome">${esc(st('done.home'))}</button>
        </div>
        ${wadizBannerHtml({ testid: 'wadiz-banner-topik' })}
      </div>`, {
      wide: true,
      onMount: (m) => {
        m.querySelector('#tp-share')?.addEventListener('click', () => shareResult(play));
        m.querySelector('#tp-review')?.addEventListener('click', () => openNotebook());
        m.querySelector('#tp-again')?.addEventListener('click', () => { closeModal(); location.reload(); });
        m.querySelector('#tp-tohome')?.addEventListener('click', () => { closeModal(); location.hash = '#/'; });
      },
    });
  }

  async function shareResult(play) {
    const g = gradeBadgeText(play.track || state.track || 'topik1', play.score || state.score);
    const title = st('topik.title');
    const text = st('done.shareText', { track: trackShort(play.track || state.track), grade: st(g.gradeKey), score: play.score, time: fmtClock(play.durationMs) });
    const url = `${siteBase()}?from=share#/topik`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try { await navigator.share({ title, text, url }); return; } catch (err) { if (err && err.name === 'AbortError') return; }
    }
    try { await copyText(`${text}\n${url}`); toast(st('done.shareCopied')); } catch (_) { toast(url); }
  }

  // ---------- 오답노트 모달 ----------
  function notebookItems() {
    const book = loadWrongBook();
    const ids = Object.keys(book);
    const all = ids.map((id) => questionById(id)).filter(Boolean);
    const curSet = new Set(state.reviewLater || []);
    all.sort((a, b) => (curSet.has(b.id) ? 1 : 0) - (curSet.has(a.id) ? 1 : 0));
    return all;
  }
  function openNotebook() {
    const items = notebookItems();
    openModal(`
      <div class="tp-nb" data-testid="topik-notebook">
        <button class="x" data-close>✕</button>
        <h3>${esc(st('done.notebookTitle'))}</h3>
        <p class="tp-nb-sub">${esc(st('done.notebookSub'))}</p>
        ${items.length ? items.map((qq) => {
          const ans = answerOf(qq);
          const why = pickLang(qq.why);
          return `<div class="tp-nb-item" data-testid="topik-nb-item" data-qid="${esc(qq.id)}">
            <div class="tp-nb-meta"><span class="tp-nb-track">${esc(trackShort(qq.track))}</span><span>Q${qq.qno}</span><span>${esc(st('type.' + qq.type))}</span></div>
            <div class="tp-nb-q tp-content">${esc(qq.questionKo || qq.prompt[0] || '')}</div>
            ${qq.game === 'listen' ? `<div class="tp-nb-audio tp-content">🔊 ${esc(qq.audio)}</div>` : ''}
            <div class="tp-nb-ans"><span>${esc(st('quiz.answer'))}</span><b class="tp-content">${esc(ans)}</b></div>
            ${why ? `<div class="tp-nb-why ${getLang() === 'ko' ? '' : 'tp-content'}">${esc(why)}</div>` : ''}
            <div class="tp-nb-links">
              <a class="sal-btn sal-btn-ghost" href="${esc(webzineUrl(qq.wz))}" target="_blank" rel="noopener">${esc(st('done.reviewGo'))}</a>
              <a class="sal-btn sal-btn-ghost" href="${esc(topikGameUrl(qq.track))}" target="_blank" rel="noopener">${esc(st('done.reviewGame'))}</a>
            </div>
          </div>`;
        }).join('') : `<div class="tp-nb-empty">${esc(st('done.notebookEmpty'))}</div>`}
        <div class="tp-nb-foot">
          ${items.length ? `<button type="button" class="sal-btn sal-btn-white" id="tp-nb-clear">${esc(st('done.notebookClear'))}</button>` : ''}
          <button type="button" class="sal-btn sal-btn-amber" data-close>${esc(t('common.close'))}</button>
        </div>
      </div>`, {
      wide: true,
      onMount: (m) => {
        m.querySelector('#tp-nb-clear')?.addEventListener('click', () => { clearWrongBook(); closeModal(); renderDots(); toast(st('done.notebookEmpty')); });
      },
    });
  }

  // ---------- 패널 렌더 ----------
  function renderPanel() {
    if (cancelled) return;
    panel.scrollTop = 0;
    if (state.finished) { renderDonePanel(); return; }
    const cp = currentCheckpoint();
    if (!cp) return;
    if (cp.kind === 'ticket') { renderTicket(); return; }
    if (cp.kind === 'finish') { renderCertGuide(cp); return; }
    if (state.atCheckpoint && quiz) { renderQuiz(); return; }
    renderGuide(cp);
  }

  function flowHtml(cp) {
    const order = ['ticket', 'listen', 'read1', 'cert'];
    const activeIdx = cp.kind === 'ticket' ? 0 : cp.id === 'listen' ? 1 : cp.kind === 'finish' ? 3 : 2;
    const keyOf = (i) => i === 0 ? 'guide.step1' : i === 1 ? 'guide.step2' : i === 2 ? 'guide.step3' : 'guide.step4';
    return `<div class="tp-flow" data-testid="topik-flow">${order.map((id, i) => `<span class="tp-flow-step ${i < activeIdx ? 'done' : i === activeIdx ? 'cur' : ''}" data-step="${i}">${i < activeIdx ? '✓ ' : ''}${esc(st(keyOf(i)))}</span>${i < order.length - 1 ? '<span class="tp-flow-arrow">→</span>' : ''}`).join('')}</div>`;
  }

  function renderTicket() {
    panel.innerHTML = `
      <div class="tp-ticket" data-testid="topik-ticket">
        ${flowHtml({ kind: 'ticket', id: 'ticket' })}
        <div class="sal-qhead">
          <span class="sal-chip door">🎫 ${esc(st('cp.ticket'))}</span>
          <span class="sal-chip zone">${esc(st('zone.A'))}</span>
        </div>
        <div class="sal-guide-title">${esc(st('ticket.title'))}</div>
        <div class="sal-guide-sub">${esc(st('ticket.sub'))}</div>
        <div class="tp-track-list">
          ${['topik1', 'topik2'].map((id) => `
            <button type="button" class="tp-track ${id}" data-track="${id}" data-testid="topik-track-${id}">
              <span class="tp-track-emoji">${id === 'topik1' ? '🌱' : '🔥'}</span>
              <span class="tp-track-txt"><b>${esc(st(id === 'topik1' ? 'ticket.topik1' : 'ticket.topik2'))}</b><small>${esc(st(id === 'topik1' ? 'ticket.topik1d' : 'ticket.topik2d'))}</small></span>
              <span class="tp-track-go">▶</span>
            </button>`).join('')}
        </div>
        <div class="sal-guide-tip">${esc(st('ticket.noHurry'))}</div>
        <div class="sal-guide-btns">
          <button type="button" class="sal-btn sal-btn-amber sal-btn-big" id="tp-goto">${esc(st('guide.go'))}</button>
          ${isBattle ? '' : `<button type="button" class="sal-btn sal-btn-blue sal-btn-big" id="tp-guide-auto" data-testid="topik-guide-auto">${esc(st(state.autoOn ? 'guide.autoOn' : 'guide.auto'))}</button>`}
        </div>
        <div class="sal-guide-tip">${esc(isBattle ? st('topik.battle') : st('guide.autoTip'))}</div>
      </div>`;
    panel.querySelectorAll('.tp-track').forEach((b) => b.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} chooseTrack(b.dataset.track); }));
    panel.querySelector('#tp-goto')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} guideMe(); });
    panel.querySelector('#tp-guide-auto')?.addEventListener('click', () => { if (isBattle) return; setAuto(!state.autoOn); renderPanel(); });
  }

  function renderGuide(cp) {
    const isNext = true;
    const qs = state.track ? questionsForTrack(state.track).filter((qq) => qq.qno >= cp.qFrom && qq.qno <= cp.qTo) : [];
    const zi = questionZoneInfo(cp.qFrom || 1);
    panel.innerHTML = `
      <div class="sal-guide" data-testid="topik-guide">
        ${flowHtml(cp)}
        <div class="sal-qhead">
          <span class="sal-chip door">${esc(ZONE_EMOJI[cp.zone] || '🎯')} ${esc(checkpointDisplayName(cp))}</span>
          <span class="sal-chip zoneq">${esc(st('topik.zoneQ', { z: ZONE_NO[cp.zone] || 1, name: st('zone.' + cp.zone), q: 1, total: Math.max(1, cp.qTo - cp.qFrom + 1) }))}</span>
          <span class="sal-chip zone">${esc(st('zone.' + cp.zone))}</span>
        </div>
        <div class="sal-guide-title">${esc(st('guide.title', { name: checkpointDisplayName(cp) }))}</div>
        <div class="sal-guide-sub">${esc(st('guide.sub'))}</div>
        ${qs.length ? `<div class="sal-guide-qlist" data-testid="topik-zone-qlist">${qs.map((qq) => `<span class="sal-qpill"><b>${qq.qno}</b>${esc(st('type.' + qq.type))}</span>`).join('')}</div>` : ''}
        <div class="sal-guide-dist">${esc(st('topik.distTop', { name: checkpointDisplayName(cp), dist: (navInfo.route ? navInfo.dist : 0).toFixed(1) }))}</div>
        <div class="sal-guide-btns">
          <button type="button" class="sal-btn sal-btn-amber sal-btn-big" id="tp-goto">${esc(st('guide.go'))}</button>
          ${isBattle ? '' : `<button type="button" class="sal-btn sal-btn-blue sal-btn-big" id="tp-guide-auto" data-testid="topik-guide-auto">${esc(st(state.autoOn ? 'guide.autoOn' : 'guide.auto'))}</button>`}
        </div>
        <div class="sal-guide-tip">${esc(isBattle ? st('topik.battle') : st('guide.autoTip'))}</div>
        <div class="sal-guide-tip">${esc(st('guide.hintChip'))}</div>
      </div>`;
    panel.querySelector('#tp-goto')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} guideMe(); });
    panel.querySelector('#tp-guide-auto')?.addEventListener('click', () => { if (isBattle) return; setAuto(!state.autoOn); renderPanel(); });
  }

  function renderCertGuide(cp) {
    panel.innerHTML = `
      <div class="sal-guide" data-testid="topik-guide">
        ${flowHtml(cp)}
        <div class="sal-qhead">
          <span class="sal-chip door">🎓 ${esc(checkpointDisplayName(cp))}</span>
          <span class="sal-chip zone">${esc(st('zone.C'))}</span>
        </div>
        <div class="sal-guide-title">${esc(st('guide.title', { name: checkpointDisplayName(cp) }))}</div>
        <div class="sal-guide-sub">${esc(st('done.sub'))}</div>
        <div class="sal-guide-dist">${esc(st('topik.distTop', { name: checkpointDisplayName(cp), dist: (navInfo.route ? navInfo.dist : 0).toFixed(1) }))}</div>
        <div class="sal-guide-btns">
          <button type="button" class="sal-btn sal-btn-amber sal-btn-big" id="tp-goto">${esc(st('guide.go'))}</button>
          ${isBattle ? '' : `<button type="button" class="sal-btn sal-btn-blue sal-btn-big" id="tp-guide-auto" data-testid="topik-guide-auto">${esc(st(state.autoOn ? 'guide.autoOn' : 'guide.autoOff'))}</button>`}
        </div>
        <div class="sal-guide-tip">${esc(isBattle ? st('topik.battle') : st('guide.autoTip'))}</div>
      </div>`;
    panel.querySelector('#tp-goto')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} guideMe(); });
    panel.querySelector('#tp-guide-auto')?.addEventListener('click', () => { if (isBattle) return; setAuto(!state.autoOn); renderPanel(); });
  }

  function guideMe() {
    if (state.finished || cancelled) return;
    const cp = currentCheckpoint(); if (!cp) return;
    if (state.atCheckpoint) return; // 이미 도착 → 문제/수험표 패널
    const p0 = avatar.root.position;
    const route = routeToCheckpoint(cp, state.gatesOpen, p0.x, p0.z);
    if (!route || !route.points.length) return;
    if (state.autoOn) { state.autoOn = false; syncAutoBtn(); }
    startWalk(route.points, { type: 'tap' });
  }

  function timerHtml() {
    if (!isBattle) return state.softHintShown ? `<span class="sal-chip hinton">${esc(st('topik.hintOn'))}</span>` : '';
    const s = Math.max(0, Math.ceil(state.cpTimeLeftMs / 1000));
    return `<span class="sal-chip timer ${s <= 5 ? 'low' : ''}">⏰ ${s}s</span>`;
  }

  function headHtml(cp) {
    const qno = currentQno();
    const zi = questionZoneInfo(qno);
    return `<div class="sal-qhead">
      <span class="sal-chip door">${esc(ZONE_EMOJI[zi.zone] || '')} ${esc(checkpointDisplayName(cp))}</span>
      <span class="sal-chip zoneq" data-testid="topik-zoneq">${esc(st('topik.zoneQ', { z: zi.zno, name: st('zone.' + zi.zone), q: zi.qInZone, total: zi.zoneTotal }))}</span>
      <span class="sal-chip game">${esc(st('type.' + quiz.type))}</span>
      ${timerHtml()}
    </div>`;
  }

  function listenBtnsHtml(prefix = 'tp-listen') {
    return `<div class="sal-listen-row">
      <button type="button" class="sal-btn sal-btn-teal sal-btn-big" data-listen="${prefix}" data-rate="0.75" data-testid="topik-listen-slow">${esc(st('quiz.listenSlow'))}</button>
      <button type="button" class="sal-btn sal-btn-ghost" data-listen="${prefix}" data-rate="1" data-testid="topik-listen-normal">${esc(st('quiz.listenNormal'))}</button>
    </div>`;
  }
  function feedbackHtml() {
    if (!quiz.fb) return '';
    return `<div class="sal-fb ${quiz.fbKind}" data-testid="topik-fb">${esc(quiz.fb)}</div>`;
  }
  function hintHtml() {
    if (!quiz.revealed && quiz.hintShown && !quiz.passed) {
      return `<div class="sal-hint" data-testid="topik-hint"><b>${esc(st('quiz.hint'))}</b><span>${esc(pickLang(quiz.q.hint))}</span></div>`;
    }
    return '';
  }
  function transcriptHtml(qq) {
    if (!qq || qq.game !== 'listen') return '';
    return `<div class="tp-transcript" data-testid="topik-transcript">
      <div class="tp-transcript-label">${esc(st('quiz.transcript'))}</div>
      <div class="tp-transcript-ko tp-content">${esc(qq.audio)}</div>
      ${getLang() !== 'ko' ? `<div class="tp-transcript-tr">${esc(pickLang(qq.audioTr))}</div>` : ''}
    </div>`;
  }
  function whyHtml(qq) {
    const why = pickLang(qq.why);
    if (!why) return '';
    return `<div class="tp-why"><b>${esc(st('quiz.why'))}</b><span class="${getLang() === 'ko' ? '' : 'tp-content'}">${esc(why)}</span></div>`;
  }
  function reviewLinksHtml(qq) {
    return `<div class="tp-review-links">
      <a class="sal-btn sal-btn-ghost" data-testid="topik-review-wz" href="${esc(webzineUrl(qq.wz))}" target="_blank" rel="noopener">${esc(st('done.reviewGo'))}</a>
      <a class="sal-btn sal-btn-ghost" data-testid="topik-review-game" href="${esc(topikGameUrl(qq.track))}" target="_blank" rel="noopener">${esc(st('done.reviewGame'))}</a>
    </div>`;
  }
  function revealHtml() {
    if (!quiz.revealed || quiz.passed) return '';
    const qq = quiz.q;
    const ans = answerOf(qq);
    const tr = qq.type === 'order' ? pickLang(qq.answerTr) : pickLang(qq.meaning);
    return `<div class="sal-reveal" data-testid="topik-reveal">
      <div class="sal-reveal-top"><span class="sal-reveal-tag">${esc(st('quiz.answer'))}</span><b class="sal-reveal-ans tp-content">${esc(ans)}</b></div>
      ${tr && tr !== ans && getLang() !== 'ko' ? `<div class="sal-reveal-tr">${esc(tr)}</div>` : ''}
      ${whyHtml(qq)}
      ${transcriptHtml(qq)}
      ${reviewLinksHtml(qq)}
      <span class="sal-badge review">${esc(st('quiz.reviewLater'))}</span>
      ${quiz.timedOut ? `<div class="sal-timeout-note">${esc(st('topik.timeout'))}</div>` : `<button type="button" class="sal-btn sal-btn-green sal-btn-big sal-follow" id="tp-follow" data-testid="topik-follow">${esc(st('quiz.follow'))}</button>`}
    </div>`;
  }
  function passedHtml() {
    if (!quiz.passed) return '';
    const qq = quiz.q;
    const ans = answerOf(qq);
    const tr = qq.type === 'order' ? pickLang(qq.answerTr) : pickLang(qq.meaning);
    return `<div class="sal-passed" data-testid="topik-passed">
      <div class="sal-passed-ans"><b class="tp-content">${esc(ans)}</b>${tr && tr !== ans && getLang() !== 'ko' ? `<span>${esc(tr)}</span>` : ''}</div>
      ${whyHtml(qq)}
      ${transcriptHtml(qq)}
    </div>`;
  }

  function renderQuiz() {
    if (!quiz) return;
    const cp = CHECKPOINTS.find((c) => c.id === quiz.cp) || currentCheckpoint();
    const qq = quiz.q;
    const locked = quiz.passed || quiz.revealed;
    const lang = getLang();
    let body = '';

    if (quiz.game === 'listen') {
      body = `
        <div class="sal-prompt">${esc(qq.prompt ? pickLang(qq.prompt) : st('quiz.listenPrompt'))}</div>
        <div class="tp-listen-box">
          <div class="tp-listen-icon">🎧</div>
          <div class="tp-listen-note">${esc(st('quiz.listenAutoNote'))}</div>
          ${listenBtnsHtml('tp-listen')}
        </div>
        <div class="sal-opts col" data-testid="topik-options">
          ${quiz.opts.map((o, i) => `<button type="button" class="sal-opt word2 ${quiz.passed && o.correct ? 'correct' : ''}" data-i="${i}" data-correct="${o.correct ? '1' : '0'}" ${locked ? 'disabled' : ''}><b class="tp-content">${esc(o.ko)}</b><small>${esc(pickLang(o.tr))}</small></button>`).join('')}
        </div>
        <div class="tp-opt-label">${esc(st('quiz.choiceTr'))}</div>`;
    } else if (quiz.game === 'order') {
      const slots = (qq.tokens || []).map((_, i) => { const t2 = quiz.placed[i]; return `<span class="sal-slot ${t2 ? 'filled' : ''}"><span class="tp-content">${t2 ? esc(t2.w) : '＿'}</span></span>`; }).join('<span class="sal-slot-plus">+</span>');
      body = `
        <div class="sal-prompt">${esc(st('quiz.orderPrompt'))}</div>
        ${qq.questionKo ? `<div class="tp-qko tp-content">${esc(qq.questionKo)}</div>` : ''}
        <div class="sal-slots" data-testid="topik-slots">${slots}</div>
        <div class="sal-tiles" data-testid="topik-tiles">
          ${quiz.tiles.map((t2) => { const used = quiz.placed.some((p) => p.id === t2.id); return `<button type="button" class="sal-tile ${used ? 'used' : ''}" data-tile="${t2.id}" ${locked || used ? 'disabled' : ''}><span class="tp-content">${esc(t2.w)}</span></button>`; }).join('')}
        </div>
        ${lang !== 'ko' ? `<div class="sal-order-tr">${esc(pickLang(qq.answerTr))}</div>` : ''}`;
    } else if (quiz.game === 'blank') {
      const parts = String(qq.passage || '').split(/\(\s*\)/);
      const koParts = parts.map((p) => esc(p));
      const passHtml = `${koParts[0]}<span class="sal-blank">( ? )</span>${koParts[1] || ''}`.replace(/\n/g, '<br>');
      body = `
        <div class="sal-prompt">${esc(st('quiz.passagePrompt'))}</div>
        <div class="tp-passage" data-testid="topik-passage"><span class="tp-content">${passHtml}</span></div>
        ${lang !== 'ko' ? `<div class="tp-passage-tr">${esc(pickLang(qq.passageTr)).replace(/\n/g, ' ')}</div>` : ''}
        <div class="sal-opts row3" data-testid="topik-options">
          ${quiz.opts.map((o, i) => `<button type="button" class="sal-opt word ${quiz.passed && o.correct ? 'correct' : ''}" data-i="${i}" data-correct="${o.correct ? '1' : '0'}" ${locked ? 'disabled' : ''}><b class="tp-content">${esc(o.ko)}</b><small>${esc(pickLang(o.tr))}</small></button>`).join('')}
        </div>`;
    } else if (quiz.game === 'passage' || quiz.type === 'main' || quiz.type === 'match') {
      body = `
        <div class="sal-prompt">${esc(st('quiz.passagePrompt'))}</div>
        <div class="tp-qko tp-content" data-testid="topik-question">${esc(qq.questionKo || '')}</div>
        ${lang !== 'ko' ? `<div class="tp-qtr">${esc(pickLang(qq.questionTr))}</div>` : ''}
        <div class="tp-passage" data-testid="topik-passage"><span class="tp-content">${esc(qq.passage || '').replace(/\n/g, '<br>')}</span></div>
        ${lang !== 'ko' ? `<div class="tp-passage-tr">${esc(pickLang(qq.passageTr)).replace(/\n/g, ' ')}</div>` : ''}
        <div class="sal-opts col" data-testid="topik-options">
          ${quiz.opts.map((o, i) => `<button type="button" class="sal-opt word2 ${quiz.passed && o.correct ? 'correct' : ''}" data-i="${i}" data-correct="${o.correct ? '1' : '0'}" ${locked ? 'disabled' : ''}><b class="tp-content">${esc(o.ko)}</b><small>${esc(pickLang(o.tr))}</small></button>`).join('')}
        </div>`;
    } else {
      // choice (어휘·문법)
      body = `
        <div class="sal-prompt">${esc(st('quiz.choicePrompt'))}</div>
        <div class="tp-qko tp-content" data-testid="topik-question">${esc(qq.questionKo || '')}</div>
        ${lang !== 'ko' ? `<div class="tp-qtr">${esc(pickLang(qq.questionTr))}</div>` : ''}
        <div class="sal-opts row3" data-testid="topik-options">
          ${quiz.opts.map((o, i) => `<button type="button" class="sal-opt word ${quiz.passed && o.correct ? 'correct' : ''}" data-i="${i}" data-correct="${o.correct ? '1' : '0'}" ${locked ? 'disabled' : ''}><b class="tp-content">${esc(o.ko)}</b><small>${esc(pickLang(o.tr))}</small></button>`).join('')}
        </div>`;
    }

    panel.innerHTML = `
      <div class="sal-quiz" data-testid="topik-quiz" data-game="${esc(quiz.game)}" data-type="${esc(quiz.type)}" data-track="${esc(state.track)}">
        ${headHtml(cp)}
        ${body}
        ${passedHtml()}
        ${feedbackHtml()}
        ${hintHtml()}
        ${revealHtml()}
        ${quiz.passed ? `<div class="sal-opening">${esc(quiz.fbKind === 'ok2' ? st('quiz.reviewLater') : (quiz.lastInStation ? st('quiz.zoneCleared') : st('quiz.correctNext')))}</div>` : ''}
      </div>`;

    // ---------- 이벤트 바인딩 ----------
    panel.querySelectorAll('[data-listen]').forEach((b) => b.addEventListener('click', () => {
      const rate = Number(b.dataset.rate) || 1;
      try { sfx.sfxTap(); } catch (_) {}
      safeSpeak(qq.audio, rate);
    }));
    panel.querySelectorAll('.sal-opt').forEach((b) => b.addEventListener('click', () => {
      if (!quiz || quiz.passed || quiz.revealed) return;
      const i = Number(b.dataset.i);
      const opt = quiz.opts[i];
      if (!opt) return;
      if (opt.correct) onCorrect(); else onWrong();
    }));
    panel.querySelectorAll('.sal-tile').forEach((b) => b.addEventListener('click', () => {
      if (!quiz || quiz.passed || quiz.revealed) return;
      const id = Number(b.dataset.tile);
      if (quiz.placed.some((p) => p.id === id)) return;
      const tile = quiz.tiles.find((t2) => t2.id === id);
      if (!tile) return;
      quiz.placed.push(tile);
      try { sfx.sfxTap(); } catch (_) {}
      if (quiz.placed.length === quiz.tiles.length) {
        const ok = quiz.placed.every((p, i) => p.w === qq.tokens[i]);
        if (ok) { onCorrect(); } else { onWrong(); }
      } else renderQuiz();
    }));
    panel.querySelector('#tp-follow')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} followAnswer(); });
    panel.scrollTop = 0;
  }

  function renderDonePanel() {
    panel.innerHTML = `
      <div class="sal-donepanel" data-testid="topik-donepanel">
        <div class="sal-done-title">${esc(st('done.title'))}</div>
        <div class="sal-done-sub">${esc(st('done.gradeLabel'))}</div>
        ${lastResult ? gradeBadgeHtml(lastResult.track, lastResult.score) : ''}
        <div class="sal-done-btns">
          <a class="sal-btn sal-btn-amber sal-btn-big" href="#/topik-broadcast" target="_blank" rel="noopener">${esc(st('done.broadcast'))}</a>
          <button type="button" class="sal-btn sal-btn-green sal-btn-big" id="tp-p-again">${esc(st('done.again'))}</button>
          <button type="button" class="sal-btn sal-btn-blue sal-btn-big" id="tp-p-review">${esc(st('done.reviewBtn'))}</button>
        </div>
        ${wadizBannerHtml({ testid: 'wadiz-banner-topik' })}
      </div>`;
    panel.querySelector('#tp-p-again')?.addEventListener('click', () => location.reload());
    panel.querySelector('#tp-p-review')?.addEventListener('click', () => openNotebook());
  }

  // ---------- 실시간 publish ----------
  let lastPublish = 0;
  function publishNow(force = true) {
    const now = performance.now();
    if (!force && now - lastPublish < 90) return;
    lastPublish = now;
    try { buildSnapshot(); } catch (_) {}
  }

  // ---------- 메인 루프 ----------
  let navTick = 0;
  engine.onUpdate((dt, time) => {
    if (cancelled) return;
    updateMove(dt);
    avatar.update(dt, time);
    world.update(dt, time);
    const tgt = orbit.state.target;
    const p0 = avatar.root.position;
    const want = new THREE.Vector3(
      Math.max(-6.9, Math.min(6.9, p0.x)), 1.0, Math.max(-5.0, Math.min(5.0, p0.z)),
    );
    tgt.lerp(want, Math.min(1, dt * 2.4));
    orbit.apply();
    const cam = engine.camera;
    if (overhead) {
      cam.position.set(0, 13.2, 9.2); cam.lookAt(0, 0, -0.2);
    } else {
      cam.position.x = Math.max(-7.5, Math.min(7.5, cam.position.x));
      cam.position.z = Math.max(-5.5, Math.min(5.5, cam.position.z));
      cam.position.y = Math.max(2.2, Math.min(9.2, cam.position.y));
      cam.lookAt(tgt);
    }
    updateNavArrows(time);
    updateHud(time);
    // 체크포인트 도착 판정
    const cp = currentCheckpoint();
    if (cp && !state.finished) {
      const dd = Math.hypot(p0.x - cp.approach.x, p0.z - cp.approach.z);
      if (!state.atCheckpoint && dd <= APPROACH_RADIUS) enterCheckpoint(cp);
    }
    if (time - navTick > 0.18) { navTick = time; recomputeNav(); }
    publishNow(false);
  });

  // 타이머 tick
  timerId = setInterval(() => {
    if (cancelled || state.finished) return;
    const now = Date.now();
    if (isBattle) {
      if (state.atCheckpoint && quiz && !quiz.passed && !quiz.revealed) {
        state.cpTimeLeftMs = Math.max(0, BATTLE_SECONDS * 1000 - (now - state.cpStartedAt));
        if (state.cpTimeLeftMs <= 0) onTimeout();
      }
    } else if (state.atCheckpoint && quiz && !quiz.passed && !quiz.revealed && !quiz.hintShown) {
      if (now - state.cpStartedAt >= SOFT_HINT_MS) softHintTimeout();
    }
  }, 200);

  // ---------- 시작 ----------
  renderDots();
  recomputeNav();
  renderPanel();
  syncAutoBtn();
  setBubble(st('topik.solo') + ' · ' + st('guide.sub'));
  logEvent('log.start');
  renderDots();
  publishNow();
  if (window.innerWidth >= 981) panel.classList.add('desktop');

  const onClickHome = () => { cleanup(); location.hash = '#/'; };
  el('tp-home-btn').addEventListener('click', onClickHome);
  el('tp-sound').addEventListener('click', (e) => {
    sfx.setMuted(!sfx.isMuted());
    e.currentTarget.textContent = sfx.isMuted() ? '🔇' : '🔊';
  });
  el('tp-note-btn')?.addEventListener('click', () => openNotebook());

  function cleanup() {
    if (cancelled) return;
    cancelled = true;
    clearInterval(timerId);
    stopWalker();
    move.keys.clear();
    stopSpeak();
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('keyup', onKeyUp, true);
    window.removeEventListener('blur', onBlur);
    try { orbit.dispose(); } catch (_) {}
    try { engine.dispose(); } catch (_) {}
    try { tex.disposeAll(); } catch (_) {}
  }

  // 느린 기기 품질 자동 조정
  setTimeout(() => { if (!cancelled && engine.fps && engine.fps < 24) engine.setLowQuality(true); }, 3000);

  const inst = {
    cleanup, state, world, avatar, engine, orbit,
    debug: {
      get state() {
        const cp = currentCheckpoint();
        const zi = zoneInfoNow();
        const g = state.track ? gradeBadgeText(state.track, state.score) : null;
        return {
          track: state.track, cpIdx: state.cpIdx, currentCp: cp ? cp.id : null, cpNo: state.cpIdx + 1,
          currentQ: quiz ? quiz.qid : (currentQuestion() ? currentQuestion().id : null), qIdx: state.qIdx,
          qGlobal: currentQno(), qDone: qDoneCount(), totalQ: Q_TOTAL, zoneNo: zi.zno, zone: zi.zone,
          gatesOpen: [...state.gatesOpen], score: state.score, atCheckpoint: state.atCheckpoint,
          wrongCount: state.wrongCount, hintsUsed: state.hintsUsed, reviewLater: [...state.reviewLater],
          autoOn: state.autoOn, autoUsed: state.autoUsed, finished: state.finished, phase: state.phase,
          answers: state.answers.slice(), log: state.log.slice(0, 12),
          elapsedMs: state.finished ? state.elapsedMs : Date.now() - state.startedAt,
          grade: g ? { level: g.level, gradeKey: g.gradeKey, pct: g.pct, mock: true } : null,
        };
      },
      get avatar() { const p = avatar.root.position; return { x: p.x, z: p.z, yaw: avatar.root.rotation.y, mood: avatar.mood }; },
      get checkpoints() { return CHECKPOINTS.map((c) => ({ id: c.id, n: c.n, kind: c.kind, zone: c.zone, approach: c.approach, cell: c.cell })); },
      get gates() { return GATES.map((g) => ({ n: g.n, open: state.gatesOpen.has(g.n), x: g.x, z: g.z, axis: g.axis })); },
      get quiz() { return quiz ? { cp: quiz.cp, qid: quiz.qid, srcId: quiz.srcId, qIdx: quiz.qIdx, qGlobal: currentQno(), game: quiz.game, type: quiz.type, wrongCount: quiz.wrongCount, revealed: quiz.revealed, passed: quiz.passed, hintShown: quiz.hintShown, timedOut: quiz.timedOut, fb: quiz.fb } : null; },
      get autoAvailable() { return !isBattle && !!autoBtn && !autoBtn.hidden; },
      get walker() { return { type: walker.type, queue: walker.queue.length }; },
      get nav() { return { dist: navInfo.dist, text: progTxt ? progTxt.textContent : '', arrows: navGuide.visibleCount, arrived: state.atCheckpoint }; },
      get battle() { return isBattle; },
      setAuto(on) { return setAuto(!!on); },
      chooseTrack(track) { return chooseTrack(track); },
      teleport(x, z) { avatar.root.position.set(x, 0, z); recomputeNav(); },
      setOverhead(on) { overhead = !!on; },
      startClipMonitor() {
        if (window.__topikClip) clearInterval(window.__topikClip.timer);
        const mon = { samples: 0, maxOverlap: 0, timer: 0 };
        const probe = () => {
          const p = avatar.root.position;
          const boxes = activeBoxes();
          for (let i = 0; i < boxes.length; i++) {
            const b = boxes[i];
            const cx = Math.max(b.x1, Math.min(p.x, b.x2));
            const cz = Math.max(b.z1, Math.min(p.z, b.z2));
            const d = Math.hypot(p.x - cx, p.z - cz);
            const pen = AV_R - d;
            if (pen > mon.maxOverlap) mon.maxOverlap = pen;
          }
          for (let i = 0; i < OBST.length; i++) {
            const o = OBST[i];
            const pen = o.r + AV_R - Math.hypot(p.x - o.x, p.z - o.z);
            if (pen > mon.maxOverlap) mon.maxOverlap = pen;
          }
          mon.samples++;
        };
        mon.timer = setInterval(probe, 40);
        window.__topikClip = mon;
        return true;
      },
      clipReport() { const m = window.__topikClip; return m ? { samples: m.samples, maxOverlap: +m.maxOverlap.toFixed(4) } : null; },
      stopClipMonitor() { if (window.__topikClip) { clearInterval(window.__topikClip.timer); return { samples: window.__topikClip.samples, maxOverlap: +window.__topikClip.maxOverlap.toFixed(4) }; } return null; },
      skipTime() { onTimeout(); },
      softHintNow() { softHintTimeout(); },
      navTarget() { const cp = currentCheckpoint(); return cp ? { n: cp.n, id: cp.id, approach: cp.approach } : null; },
      get geometry() {
        return { AV_R, staticBoxes, obstacles: OBST, gateBoxes: GATES.map(gateCollisionBox), doorOpening: DOOR_OPENING, approachRadius: APPROACH_RADIUS };
      },
      get snapshot() { return buildSnapshot(); },
      routeNow() { const cp = currentCheckpoint(); if (!cp) return null; const p = avatar.root.position; return routeToCheckpoint(cp, state.gatesOpen, p.x, p.z); },
      rerenderPanel() { renderPanel(); },
      openNotebook() { openNotebook(); },
      shareUrl() { return `${siteBase()}?from=share#/topik`; },
      get wrongbook() { return loadWrongBook(); },
    },
  };
  window.__topik = inst;
  return inst;
}
