// 말문클릭 3D 한국어 타운 — 📺 식당 미로 16:9 실시간 중계화면 (#/restaurant-broadcast)
// · 같은 브라우저 0.1초 실시간 연동(BroadcastChannel + localStorage) ← #/restaurant
// · 단독으로 열어도 [▶ AI 관전 데모] 1탭으로 아바타가 미로 1→5문을 통과하며 15문제(구역마다 3문제)를 푸는 모습을 실시간 시연
// · 16:9 고정 스코어보드(다크 골드/네온): 좌측 3D 미로 탑다운 맵 · 우측 QUESTION n/15 · 구역 X/5 · 문제 Y/3 · 미니게임 · 점수/시간/진행률/자동·수동/이벤트 로그 · 완주 배너
import {
  MAZE, DOORS, DOOR_OPENING, START_CELL, QUESTIONS, quizForDoor, questionsForDoor, questionAt, doorByN, cellCenter,
  routeToDoor, st, fmtClock, SCORE_RULES, ZONE_NO, ZONE_EMOJI, Q_PER_ZONE, Q_TOTAL,
} from '../data/restaurant.js?v=20261229-roulettecourse1';
import { t, esc, getLang } from '../core/i18n.js?v=20261229-roulettecourse1';
import { readLive, subscribeLive } from '../core/restaurant-live.js?v=20261229-roulettecourse1';
import { drawRestaurantMap } from '../core/restaurant-map.js?v=20261229-roulettecourse1';
import { HUB_URL } from './common.js';

const DEMO_HINT_Q = 5; // 관전 데모: 문제 5에서 한 번 틀려 힌트 → +60점 (나머지 14문제 ×100 = 1460점)

export function mountRestaurantBroadcast(root, { rerender, query = {} } = {}) {
  let cancelled = false;
  let unsub = null;
  let rafId = 0;
  let demo = null;       // { active, timer, ... }
  let live = null;       // 마지막 실시간 스냅샷
  let model = idleModel(); // 현재 화면 모델
  let source = 'idle';   // 'idle' | 'live' | 'demo'
  let winDismissed = false;
  let lastLogKey = null;

  function idleModel() {
    const s = cellCenter(START_CELL[0], START_CELL[1]);
    const q0 = questionAt(1, 1);
    return {
      phase: 'idle', door: 1, doorIdx: 0, game: q0 ? q0.game : 'meaning', zone: DOORS[0].zone, zoneNo: 1,
      qGlobal: 1, qInDoor: 1, qDone: 0, totalQ: Q_TOTAL,
      doorsOpen: [], score: 0, elapsedMs: 0, autoUsed: false, autoOn: false,
      atDoor: false, wrongCount: 0, hintsUsed: 0, reviewLater: 0,
      avatar: { x: s.x, z: s.z, yaw: Math.PI }, log: [],
    };
  }

  root.innerHTML = `
  <div class="sb-page">
    <div class="sb-bar">
      <a class="sb-bar-btn" href="#/">🏠 ${esc(t('nav.home'))}</a>
      <a class="sb-bar-btn hide-sm" href="${HUB_URL}">← PLAY ON 3D</a>
      <span class="sb-bar-title">📺 ${esc(st('b.title'))} <span class="sb-bar-live">${esc(st('b.live'))}</span></span>
      <span class="sb-bar-spacer"></span>
      <span class="sb-status" id="sb-status" data-testid="sb-status">${esc(st('b.standalone'))}</span>
      <button type="button" class="sb-bar-btn sb-demo-btn" id="sb-demo" data-testid="sb-demo">${esc(st('b.demo'))}</button>
      <a class="sb-bar-btn sb-open-btn" href="#/restaurant" target="_blank" rel="noopener" data-testid="sb-open-player">${esc(st('b.openPlayer'))}</a>
    </div>
    <div class="sb-stage">
      <div class="sb-frame" id="sb-frame" data-testid="sb-frame">
        <div class="sb-head">
          <div class="sb-brand">🍽️ <b>${esc(st('b.title'))}</b></div>
          <div class="sb-live"><i class="sb-live-dot"></i> ${esc(st('b.live'))}</div>
          <div class="sb-src" id="sb-src"></div>
        </div>
        <div class="sb-body">
          <div class="sb-left">
            <div class="sb-map-box"><canvas id="sb-map" class="sb-map" data-testid="sb-map"></canvas></div>
            <div class="sb-map-foot">
              <span class="sb-zone" id="sb-zone"></span>
              <span class="sb-auto-chip" id="sb-auto" data-testid="sb-auto">${esc(st('b.manual'))}</span>
            </div>
          </div>
          <div class="sb-right">
            <div class="sb-door-row">
              <div class="sb-door" id="sb-door" data-testid="sb-door">DOOR 1/5</div>
              <div class="sb-game" id="sb-game" data-testid="sb-game">—</div>
            </div>
            <div class="sb-stats">
              <div class="sb-stat"><span>${esc(st('b.score'))}</span><b id="sb-score" data-testid="sb-score">0</b></div>
              <div class="sb-stat"><span>${esc(st('b.time'))}</span><b id="sb-time" data-testid="sb-time">00:00</b></div>
            </div>
            <div class="sb-prog">
              <div class="sb-prog-head"><span>${esc(st('b.progress'))}</span><b id="sb-prog-pct">0%</b></div>
              <div class="sb-prog-bar"><i id="sb-prog-fill"></i></div>
            </div>
            <div class="sb-pills">
              <span class="sb-pill hints" id="sb-hints"></span>
              <span class="sb-pill wrongs" id="sb-wrongs"></span>
              <span class="sb-pill review" id="sb-review"></span>
            </div>
            <div class="sb-events-title">${esc(st('b.events'))}</div>
            <div class="sb-events" id="sb-events" data-testid="sb-events"></div>
          </div>
        </div>
        <div class="sb-win" id="sb-win" data-testid="sb-win">
          <div class="sb-win-trophy">🏆</div>
          <div class="sb-win-title" id="sb-win-title"></div>
          <div class="sb-win-sub" id="sb-win-sub"></div>
          <div class="sb-win-badge" id="sb-win-badge"></div>
        </div>
      </div>
    </div>
    <div class="sb-rotate">${esc(st('b.rotate'))}</div>
  </div>`;

  const $ = (id) => root.querySelector('#' + id);
  const frame = $('sb-frame');
  const mapCanvas = $('sb-map');
  const eventsEl = $('sb-events');
  const winEl = $('sb-win');
  const demoBtn = $('sb-demo');
  const statusEl = $('sb-status');

  // 16:9 프레임 기준 단위 (--u = 프레임 너비의 1%)
  function syncUnit() {
    const w = frame.clientWidth || 960;
    frame.style.setProperty('--u', `${(w / 100).toFixed(2)}px`);
  }
  const ro = new ResizeObserver(() => syncUnit());
  ro.observe(frame);
  syncUnit();

  // ---------- 렌더 ----------
  function zoneName(zone) { return zone === 'EXIT' ? st('rest.nextZoneExit') : st('zone.' + zone); }
  function fmtLog(entry) {
    try { return st(entry.code, entry.params || {}); } catch (_) { return entry.code; }
  }

  function render(m) {
    model = m;
    const done = m.phase === 'done';
    const doorN = done ? 5 : Math.max(1, Math.min(5, m.door || 1));
    const zoneKey = m.zone && m.zone !== 'EXIT' ? m.zone : DOORS[doorN - 1].zone;
    const zno = m.zoneNo || ZONE_NO[zoneKey] || doorN;
    const qInDoor = Math.max(1, Math.min(Q_PER_ZONE, m.qInDoor || 1));
    const qG = done ? Q_TOTAL : Math.max(1, Math.min(Q_TOTAL, m.qGlobal || ((doorN - 1) * Q_PER_ZONE + qInDoor)));
    const gameKey = m.game || (questionAt(doorN, qInDoor) || {}).game || 'meaning';
    const qDone = done ? Q_TOTAL : Math.max(0, Math.min(Q_TOTAL, m.qDone != null ? m.qDone : ((m.doorsOpen || []).length * Q_PER_ZONE)));
    const doorTxt = done ? st('b.doorDone') : st('b.door', { n: qG });
    setText($('sb-door'), doorTxt);
    setText($('sb-game'), done ? '🏆 EXIT' : st('game.' + gameKey));
    setText($('sb-zone'), `${ZONE_EMOJI_FOR(m)} ${zoneName(zoneKey)} · ${st('rest.zoneQ', { z: zno, q: qInDoor })}`);
    setText($('sb-score'), String(m.score || 0));
    setText($('sb-time'), fmtClock(m.elapsedMs || 0));
    const pct = Math.round((qDone / Q_TOTAL) * 100);
    setText($('sb-prog-pct'), `${pct}% · ${qDone}/${Q_TOTAL}`);
    const fill = $('sb-prog-fill'); if (fill) fill.style.width = `${pct}%`;
    // 자동/수동 배지
    const autoEl = $('sb-auto');
    const isAuto = !!(m.autoOn || m.autoUsed);
    if (autoEl) {
      autoEl.textContent = st(isAuto ? 'b.auto' : 'b.manual');
      autoEl.classList.toggle('on', isAuto);
    }
    setText($('sb-hints'), st('b.hints', { n: m.hintsUsed || 0 }));
    setText($('sb-wrongs'), st('b.wrongs', { n: m.wrongCount || 0 }));
    setText($('sb-review'), st('b.review', { n: m.reviewLater || 0 }));
    setText($('sb-src'), source === 'demo' ? `🎬 ${st('b.demoBadge')}` : source === 'live' ? `🟢 ${st('b.realBadge')}` : `⚪ ${st('b.standalone')}`);
    // 이벤트 로그 (최신 6개)
    const logs = (m.log || []).slice(0, 6);
    const key = logs.map((l) => `${l.t}:${l.code}`).join('|');
    if (key !== lastLogKey) {
      lastLogKey = key;
      if (!logs.length) {
        eventsEl.innerHTML = `<div class="sb-ev-empty"><b>${esc(st('b.waiting'))}</b><span>${esc(st('b.waitingSub'))}</span></div>`;
      } else {
        eventsEl.innerHTML = logs.map((l, i) => `<div class="sb-ev ${i === 0 ? 'new' : ''} ${l.code.startsWith('log.open') || l.code === 'log.pass' || l.code === 'log.review' ? 'good' : (l.code === 'log.hint' || l.code === 'log.timeHint' || l.code === 'log.timeout') ? 'warn' : ''}"><i class="sb-ev-dot"></i><span>${esc(fmtLog(l))}</span></div>`).join('');
      }
    }
    // 완주 배너
    const showWin = done && !winDismissed;
    winEl.classList.toggle('show', showWin);
    if (done) {
      setText($('sb-win-title'), st('b.win'));
      setText($('sb-win-sub'), st('b.winSub', { score: m.score || 0, time: fmtClock(m.elapsedMs || 0) }));
      const badge = $('sb-win-badge');
      if (badge) {
        badge.textContent = m.autoUsed ? st('b.auto') : st('b.manual');
        badge.classList.toggle('auto', !!m.autoUsed);
        badge.classList.toggle('manual', !m.autoUsed);
      }
    }
  }
  function ZONE_EMOJI_FOR(m) {
    const z = m.zone || DOORS[Math.max(0, Math.min(4, (m.door || 1) - 1))].zone;
    return z === 'EXIT' ? '🚪' : (ZONE_EMOJI[z] || '📍');
  }
  function setText(elm, txt) { if (elm && elm.textContent !== txt) elm.textContent = txt; }

  function setStatus(kind) {
    if (!statusEl) return;
    statusEl.classList.remove('live', 'demo');
    if (kind === 'live') { statusEl.textContent = st('b.connected'); statusEl.classList.add('live'); }
    else if (kind === 'demo') { statusEl.textContent = st('b.demoBadge'); statusEl.classList.add('demo'); }
    else statusEl.textContent = st('b.standalone');
  }

  // ---------- 맵 그리기 (매 프레임 펄스) ----------
  function drawMapLoop() {
    if (cancelled) return;
    rafId = requestAnimationFrame(drawMapLoop);
    const m = model || idleModel();
    drawRestaurantMap(mapCanvas, {
      doorsOpen: m.doorsOpen || [],
      avatar: m.avatar || null,
      targetDoor: m.phase === 'done' || m.phase === 'idle' ? null : m.door,
      mode: 'broadcast',
      dpr: Math.min(2, window.devicePixelRatio || 1),
      showZones: true, labels: true,
      now: performance.now() / 1000,
    });
  }

  // ---------- 🔴 실시간 연동 ----------
  unsub = subscribeLive((snap) => {
    if (cancelled) return;
    if (demo && demo.active) stopDemo(true);
    live = snap;
    if (snap.phase === 'play' && winDismissed) winDismissed = false;
    source = 'live';
    setStatus('live');
    render(snap);
  });
  // 이미 같은 브라우저에 저장된 최신 상태가 있으면 바로 표시
  (function initLive() {
    const last = readLive();
    if (last && (last.phase === 'play' || last.phase === 'done')) {
      // 오래된(30분 이상) 스냅샷은 무시
      if (Date.now() - (last.ts || 0) < 30 * 60 * 1000) {
        live = last; source = 'live'; setStatus('live'); render(last);
      }
    }
  })();

  // ---------- 🎬 AI 관전 데모 ----------
  function buildDemoTrack() {
    const start = cellCenter(START_CELL[0], START_CELL[1]);
    const pts = [];
    let cur = { x: start.x, z: start.z };
    const open = new Set();
    for (let n = 1; n <= 5; n++) {
      const d = doorByN(n);
      const route = routeToDoor(d, open, cur.x, cur.z);
      if (!route) break;
      route.points.forEach((p, i) => {
        pts.push({ x: p.x, z: p.z, doorEnd: i === route.points.length - 1 ? n : null });
      });
      cur = d.approach;
      open.add(n);
    }
    return pts;
  }
  function stopDemo(keepView) {
    if (demo && demo.timer) clearInterval(demo.timer);
    if (demo) demo.active = false;
    if (!keepView) {
      // 데모 종료: 실시간 상태가 있으면 그걸 보여주고, 없으면 처음 대기 화면
      if (live) { source = 'live'; setStatus('live'); render(live); }
      else { source = 'idle'; setStatus('idle'); render(idleModel()); }
      demo = null;
    } else demo = null;
    if (demoBtn) { demoBtn.textContent = st('b.demo'); demoBtn.classList.remove('on'); }
  }
  function startDemo() {
    stopDemo(true);
    winDismissed = false; lastLogKey = '';
    source = 'demo'; setStatus('demo');
    if (demoBtn) { demoBtn.textContent = st('b.demoStop'); demoBtn.classList.add('on'); }
    const track = buildDemoTrack();
    const start = cellCenter(START_CELL[0], START_CELL[1]);
    const t0 = performance.now();
    const d = {
      active: true, track, idx: 1, pos: { x: start.x, z: start.z, yaw: Math.PI },
      t0, lastTs: t0, segStart: 0,
      score: 0, doorsOpen: [], door: 1, doorIdx: 0, atDoor: false,
      hintsUsed: 0, wrongCount: 0, reviewLater: 0, game: questionAt(1, 1).game, zone: DOORS[0].zone, zoneNo: 1,
      qInDoor: 1, qGlobal: 1, qDone: 0, totalQ: Q_TOTAL,
      log: [{ code: 'log.demo', params: {}, t: Date.now() }, { code: 'log.start', params: {}, t: Date.now() + 1 }],
      paused: false, pauseUntil: 0, pauseDoor: 0,
      elapsedMs: 0, phase: 'play', SPEED: 2.75,
    };
    demo = d;
    renderDemoSnapshot();
    d.timer = setInterval(() => tickDemo(d), 90);
  }
  function demoSnapshot(d) {
    return {
      phase: d.phase, door: d.door, doorIdx: d.doorIdx, game: d.game, zone: d.zone, zoneNo: d.zoneNo,
      qGlobal: d.qGlobal, qInDoor: d.qInDoor, qDone: d.qDone, totalQ: Q_TOTAL,
      doorsOpen: d.doorsOpen.slice(), score: d.score, elapsedMs: d.elapsedMs,
      autoUsed: true, autoOn: d.phase !== 'done', atDoor: d.atDoor, wrongCount: d.wrongCount,
      hintsUsed: d.hintsUsed, reviewLater: d.reviewLater,
      avatar: { x: d.pos.x, z: d.pos.z, yaw: d.pos.yaw }, log: d.log.slice(0, 24), done: d.phase === 'done',
    };
  }
  function renderDemoSnapshot() { if (demo) render(demoSnapshot(demo)); }
  function pushDemoLog(d, code, params = {}) { d.log.unshift({ code, params, t: Date.now() }); if (d.log.length > 24) d.log.pop(); }

  function tickDemo(d) {
    if (!d.active || cancelled) return;
    const now = performance.now();
    const dt = Math.min(0.25, (now - d.lastTs) / 1000);
    d.lastTs = now;
    d.elapsedMs = now - d.t0;
    if (d.phase === 'done') { renderDemoSnapshot(); return; }
    if (d.paused) {
      if (now < d.pauseUntil) { renderDemoSnapshot(); return; }
      d.paused = false;
      // 문 앞에서 그 구역의 문제 1/3 → 2/3 → 3/3을 차례로 통과 (관전 데모)
      const n = d.pauseDoor;
      const qi = Math.max(1, Math.min(Q_PER_ZONE, d.qInDoor || 1));
      const qg = (n - 1) * Q_PER_ZONE + qi;
      let pts = SCORE_RULES.first;
      if (qg === DEMO_HINT_Q) {
        d.wrongCount = 1; d.hintsUsed = 1;
        pushDemoLog(d, 'log.hint', { n: qg });
        pts = SCORE_RULES.oneWrong;
      }
      d.score += pts;
      d.qDone = qg; d.qGlobal = qg;
      pushDemoLog(d, 'log.pass', { n: qg, pts });
      if (qi < Q_PER_ZONE) {
        d.qInDoor = qi + 1;
        d.qGlobal = (n - 1) * Q_PER_ZONE + d.qInDoor;
        d.game = questionsForDoor(n)[d.qInDoor - 1].game;
        d.wrongCount = 0;
        d.paused = true; d.pauseUntil = now + 760;
        renderDemoSnapshot();
        return;
      }
      // 3문제 모두 통과 → 문 열림
      d.doorsOpen.push(n);
      pushDemoLog(d, 'log.open', { n });
      if (n >= 5) {
        d.phase = 'done'; d.atDoor = false; d.door = 5; d.doorIdx = 5; d.game = 'exit'; d.zone = 'EXIT';
        d.autoOn = false; d.qDone = Q_TOTAL; d.qGlobal = Q_TOTAL; d.qInDoor = Q_PER_ZONE;
        pushDemoLog(d, 'log.done', { score: d.score, time: fmtClock(d.elapsedMs) });
        pushDemoLog(d, 'log.autoBadge', {});
        renderDemoSnapshot();
        return;
      }
      d.doorIdx = n; d.door = n + 1; d.atDoor = false;
      d.qInDoor = 1; d.qGlobal = n * Q_PER_ZONE + 1; d.qDone = n * Q_PER_ZONE;
      d.game = questionsForDoor(n + 1)[0].game; d.zone = DOORS[n].zone; d.zoneNo = ZONE_NO[DOORS[n].zone];
      d.wrongCount = 0;
      renderDemoSnapshot();
      return;
    }
    // 걷기
    let remain = d.SPEED * dt;
    while (remain > 0 && d.idx < d.track.length) {
      const target = d.track[d.idx];
      const dx = target.x - d.pos.x, dz = target.z - d.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= remain) {
        d.pos.x = target.x; d.pos.z = target.z;
        if (dist > 0.01) d.pos.yaw = Math.atan2(dx, dz);
        remain -= dist;
        d.idx++;
        if (target.doorEnd) {
          const n = target.doorEnd;
          d.atDoor = true; d.paused = true; d.pauseDoor = n;
          d.qInDoor = 1; d.qGlobal = (n - 1) * Q_PER_ZONE + 1;
          d.game = questionsForDoor(n)[0].game;
          d.pauseUntil = now + 820;
          pushDemoLog(d, 'log.arrive', { n, zone: zoneName(DOORS[n - 1].zone), q: d.qGlobal });
          break;
        }
      } else {
        d.pos.x += (dx / dist) * remain; d.pos.z += (dz / dist) * remain;
        d.pos.yaw = Math.atan2(dx, dz);
        remain = 0;
      }
    }
    renderDemoSnapshot();
  }

  // ---------- 버튼 ----------
  demoBtn.addEventListener('click', () => {
    try { demoBtn.blur(); } catch (_) {}
    if (demo && demo.active) stopDemo(false);
    else startDemo();
  });
  winEl.addEventListener('click', () => { winDismissed = true; winEl.classList.remove('show'); });

  // ---------- 시작 ----------
  if (source === 'idle') render(idleModel());
  setStatus(source === 'live' ? 'live' : 'idle');
  try { document.title = st('b.title') + ' · LIVE'; } catch (_) {}
  rafId = requestAnimationFrame(drawMapLoop);

  function cleanup() {
    cancelled = true;
    cancelAnimationFrame(rafId);
    try { unsub && unsub(); } catch (_) {}
    try { ro.disconnect(); } catch (_) {}
    if (demo && demo.timer) clearInterval(demo.timer);
    demo = null;
  }
  const inst = {
    cleanup,
    debug: {
      get model() { return model; },
      get source() { return source; },
      get live() { return live; },
      get demo() { return demo ? { active: demo.active, idx: demo.idx, trackLen: demo.track ? demo.track.length : 0, phase: demo.phase, score: demo.score, doorsOpen: demo.doorsOpen.slice(), elapsedMs: demo.elapsedMs, qGlobal: demo.qGlobal, qInDoor: demo.qInDoor, qDone: demo.qDone } : null; },
      startDemo, stopDemo() { stopDemo(false); },
      get frameRect() { const r = frame.getBoundingClientRect(); return { w: r.width, h: r.height, ratio: r.width / r.height }; },
    },
  };
  window.__restaurantBroadcast = inst;
  return inst;
}
