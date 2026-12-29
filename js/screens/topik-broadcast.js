// 말문클릭 3D 한국어 타운 — 📺 TOPIK 실전 시험장 16:9 실시간 중계화면 (#/topik-broadcast)
// · 같은 브라우저 0.1초 실시간 연동(BroadcastChannel + localStorage) ← #/topik
// · 단독으로 열어도 [▶ AI 관전 데모] 1탭으로 TOPIK II 아바타가 수험표 → 듣기 5 → 읽기 10 → 합격증 데스크를 통과하는 모습을 실시간 시연 (1460점 · 예상/모의 6급)
// · 16:9 고정 스코어보드: 좌측 시험장 탑다운 맵 · 우측 QUESTION n/15 · 구역 X/3 · 유형 · 점수/시간/진행률/예상·모의 급수/자동·수동/이벤트 로그 · 완주 배너
import {
  START_CELL, Q_TOTAL, CHECKPOINTS, GATES, cellCenter, routeToCheckpoint, questionFor, questionZoneInfo,
  st, fmtClock, SCORE_RULES, ZONE_NO, ZONE_EMOJI, checkpointDisplayName, estimateGrade, trackShort, trackLabel,
} from '../data/topik.js?v=20261229-roulettecourse1';
import { t, esc } from '../core/i18n.js?v=20261229-roulettecourse1';
import { readLive, subscribeLive } from '../core/topik-live.js?v=20261229-roulettecourse1';
import { drawTopikMap } from '../core/topik-map.js?v=20261229-roulettecourse1';
import { HUB_URL } from './common.js';

const DEMO_TRACK = 'topik2';
const DEMO_HINT_Q = 5; // 관전 데모: 문제 5에서 한 번 틀려 힌트 → +60점 (나머지 14문제 ×100 = 1460점)

export function mountTopikBroadcast(root, { rerender, query = {} } = {}) {
  let cancelled = false;
  let unsub = null;
  let rafId = 0;
  let demo = null;
  let live = null;
  let model = idleModel();
  let source = 'idle';
  let winDismissed = false;
  let lastLogKey = null;

  function idleModel() {
    const s = cellCenter(START_CELL[0], START_CELL[1]);
    return {
      phase: 'idle', cpIdx: 0, cp: 'ticket', cpNo: 1, cpName: checkpointDisplayName(CHECKPOINTS[0]),
      track: null, trackShort: null, trackLabel: null,
      zone: 'A', zoneNo: 1, qGlobal: 1, qInDoor: 1, qDone: 0, totalQ: Q_TOTAL, zoneTotal: 5,
      game: null, type: null, gatesOpen: [], score: 0, elapsedMs: 0, autoUsed: false, autoOn: false,
      atCheckpoint: false, wrongCount: 0, hintsUsed: 0, reviewLater: 0,
      avatar: { x: s.x, z: s.z, yaw: Math.PI }, log: [],
    };
  }

  root.innerHTML = `
  <div class="sb-page tp-bc">
    <div class="sb-bar">
      <a class="sb-bar-btn" href="#/">🏠 ${esc(t('nav.home'))}</a>
      <a class="sb-bar-btn hide-sm" href="${HUB_URL}">← PLAY ON 3D</a>
      <span class="sb-bar-title">📺 ${esc(st('b.title'))} <span class="sb-bar-live">${esc(st('b.live'))}</span></span>
      <span class="sb-bar-spacer"></span>
      <span class="sb-status" id="sb-status" data-testid="sb-status">${esc(st('b.standalone'))}</span>
      <button type="button" class="sb-bar-btn sb-demo-btn" id="sb-demo" data-testid="sb-demo">${esc(st('b.demo'))}</button>
      <a class="sb-bar-btn sb-open-btn" href="#/topik" target="_blank" rel="noopener" data-testid="sb-open-player">${esc(st('b.openPlayer'))}</a>
    </div>
    <div class="sb-stage">
      <div class="sb-frame" id="sb-frame" data-testid="sb-frame">
        <div class="sb-head">
          <div class="sb-brand">🏛️ <b>${esc(st('b.title'))}</b></div>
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
              <div class="sb-door" id="sb-door" data-testid="sb-door">QUESTION 1/15</div>
              <div class="sb-game" id="sb-game" data-testid="sb-game">—</div>
            </div>
            <div class="sb-stats">
              <div class="sb-stat"><span>${esc(st('b.score'))}</span><b id="sb-score" data-testid="sb-score">0</b></div>
              <div class="sb-stat"><span>${esc(st('b.time'))}</span><b id="sb-time" data-testid="sb-time">00:00</b></div>
            </div>
            <div class="sb-grade" id="sb-grade-box" data-testid="sb-grade">
              <div class="sb-grade-l"><span>${esc(st('b.gradeLabel'))}</span><b id="sb-track">—</b></div>
              <div class="sb-grade-r"><b id="sb-grade-val">—</b><small>${esc(st('b.gradeMock'))}</small></div>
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
          <div class="sb-win-trophy">🎓</div>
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

  function syncUnit() {
    const w = frame.clientWidth || 960;
    frame.style.setProperty('--u', `${(w / 100).toFixed(2)}px`);
  }
  const ro = new ResizeObserver(() => syncUnit());
  ro.observe(frame);
  syncUnit();

  // ---------- 렌더 ----------
  function fmtLog(entry) { try { return st(entry.code, entry.params || {}); } catch (_) { return entry.code; } }
  function gradeText(track, score) {
    if (!track) return '—';
    const g = estimateGrade(track, score);
    return st(g.gradeKey);
  }

  function render(m) {
    model = m;
    const done = m.phase === 'done';
    const qG = done ? Q_TOTAL : Math.max(1, Math.min(Q_TOTAL, m.qGlobal || 1));
    const zi = questionZoneInfo(qG);
    const zoneKey = m.zone && ZONE_NO[m.zone] ? m.zone : zi.zone;
    const zno = m.zoneNo || ZONE_NO[zoneKey] || zi.zno;
    const zoneTotal = m.zoneTotal || zi.zoneTotal;
    const qInZone = Math.max(1, Math.min(zoneTotal, m.qInDoor || zi.qInZone));
    const qDone = done ? Q_TOTAL : Math.max(0, Math.min(Q_TOTAL, m.qDone || 0));
    const gameKey = m.game || (questionFor(m.track || DEMO_TRACK, qG) || {}).game || 'listen';
    const typeKey = m.type || (questionFor(m.track || DEMO_TRACK, qG) || {}).type || 'vocab';
    setText($('sb-door'), done ? st('b.questionDone') : st('b.question', { n: qG }));
    setText($('sb-game'), done ? '🎓 TOPIK' : `${st('type.' + typeKey)} · ${st('b.zone')} ${zno}/3`);
    const cpName = m.cpName || (CHECKPOINTS[Math.max(0, Math.min(CHECKPOINTS.length - 1, (m.cpNo || 1) - 1))] ? checkpointDisplayName(CHECKPOINTS[Math.max(0, Math.min(CHECKPOINTS.length - 1, (m.cpNo || 1) - 1))]) : '');
    setText($('sb-zone'), `${ZONE_EMOJI[zoneKey] || '📍'} ${st('zone.' + zoneKey)} · ${cpName} · ${st('topik.zoneQ', { z: zno, name: st('zone.' + zoneKey), q: qInZone, total: zoneTotal })}`);
    setText($('sb-score'), String(m.score || 0));
    setText($('sb-time'), fmtClock(m.elapsedMs || 0));
    // 예상/모의 급수
    setText($('sb-track'), m.track ? (m.trackShort || trackShort(m.track)) : '—');
    setText($('sb-grade-val'), gradeText(m.track, m.score || 0));
    const gbox = $('sb-grade-box'); if (gbox) gbox.classList.toggle('has', !!m.track);
    const pct = Math.round((qDone / Q_TOTAL) * 100);
    setText($('sb-prog-pct'), `${pct}% · ${qDone}/${Q_TOTAL}`);
    const fill = $('sb-prog-fill'); if (fill) fill.style.width = `${pct}%`;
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
        eventsEl.innerHTML = logs.map((l, i) => `<div class="sb-ev ${i === 0 ? 'new' : ''} ${l.code === 'log.pass' || l.code === 'log.reveal' || l.code === 'log.gate' || l.code === 'log.ticket' ? 'good' : (l.code === 'log.hint' || l.code === 'log.timeHint' || l.code === 'log.timeout') ? 'warn' : ''}"><i class="sb-ev-dot"></i><span>${esc(fmtLog(l))}</span></div>`).join('');
      }
    }
    // 완주 배너
    const showWin = done && !winDismissed;
    winEl.classList.toggle('show', showWin);
    if (done) {
      setText($('sb-win-title'), st('b.win'));
      const g = estimateGrade(m.track || DEMO_TRACK, m.score || 0);
      setText($('sb-win-sub'), st('b.winSub', { track: m.trackShort || trackShort(m.track || DEMO_TRACK), grade: st(g.gradeKey), score: m.score || 0, time: fmtClock(m.elapsedMs || 0) }));
      const badge = $('sb-win-badge');
      if (badge) {
        badge.textContent = m.autoUsed ? st('b.auto') : st('b.manual');
        badge.classList.toggle('auto', !!m.autoUsed);
        badge.classList.toggle('manual', !m.autoUsed);
      }
    }
  }
  function setText(elm, txt) {
    if (!elm) return;
    const s = String(txt);
    if (elm.textContent !== s) elm.textContent = s;
    if (elm.scrollWidth > elm.clientWidth + 1) {
      const base = elm.style.fontSize ? parseFloat(elm.style.fontSize) : parseFloat(getComputedStyle(elm).fontSize || '16');
      const next = Math.max(8, base * Math.min(0.95, elm.clientWidth / elm.scrollWidth));
      if (next < base - 1) elm.style.fontSize = `${next.toFixed(1)}px`;
    }
  }

  function setStatus(kind) {
    if (!statusEl) return;
    statusEl.classList.remove('live', 'demo');
    if (kind === 'live') { statusEl.textContent = st('b.connected'); statusEl.classList.add('live'); }
    else if (kind === 'demo') { statusEl.textContent = st('b.demoBadge'); statusEl.classList.add('demo'); }
    else statusEl.textContent = st('b.standalone');
  }

  // ---------- 맵 그리기 ----------
  function drawMapLoop() {
    if (cancelled) return;
    rafId = requestAnimationFrame(drawMapLoop);
    const m = model || idleModel();
    const cpState = {};
    CHECKPOINTS.forEach((cp, i) => { cpState[cp.id] = i < (m.cpIdx || 0) || m.phase === 'done'; });
    drawTopikMap(mapCanvas, {
      gatesOpen: m.gatesOpen || [],
      avatar: m.avatar || null,
      targetCp: m.phase === 'done' || m.phase === 'idle' ? null : (m.cpNo || 1),
      mode: 'broadcast', dpr: Math.min(2, window.devicePixelRatio || 1),
      showZones: true, labels: true, now: performance.now() / 1000, checkpointState: cpState,
    });
  }

  // ---------- 🔴 실시간 연동 ----------
  unsub = subscribeLive((snap) => {
    if (cancelled) return;
    live = snap;
    if (demo && demo.active) {
      if (demo.phase !== 'done') return; // 🎬 AI 관전 데모가 시연 중일 때는 화면을 점유(실제 스냅샷은 백그라운드 보관)
      // 데모가 완주 배너까지 보여 준 뒤 실제 플레이가 들어오면 실제 플레이 화면으로 전환
      if (demo.timer) clearInterval(demo.timer);
      demo.active = false; demo = null;
      if (demoBtn) { demoBtn.textContent = st('b.demo'); demoBtn.classList.remove('on'); }
    }
    if (snap.phase === 'play' && winDismissed) winDismissed = false;
    source = 'live';
    setStatus('live');
    render(snap);
  });
  (function initLive() {
    const last = readLive();
    if (last && (last.phase === 'play' || last.phase === 'done')) {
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
    CHECKPOINTS.forEach((cp) => {
      const route = routeToCheckpoint(cp, open, cur.x, cur.z);
      if (!route) return;
      route.points.forEach((p, i) => {
        pts.push({ x: p.x, z: p.z, cpEnd: i === route.points.length - 1 ? cp.id : null, cpIdx: i === route.points.length - 1 ? cp.n - 1 : null });
      });
      cur = cp.approach;
      if (cp.id === 'ticket') open.add(1);
      if (cp.id === 'listen') open.add(2);
    });
    return pts;
  }
  function stopDemo(keepView) {
    if (demo && demo.timer) clearInterval(demo.timer);
    if (demo) demo.active = false;
    if (!keepView) {
      if (live && Date.now() - (live.ts || 0) < 5 * 60 * 1000) { source = 'live'; setStatus('live'); render(live); }
      else { live = null; source = 'idle'; setStatus('idle'); render(idleModel()); }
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
    const now = performance.now();
    const q1 = questionFor(DEMO_TRACK, 1);
    const d = {
      active: true, trackPts: track, idx: 1, pos: { x: start.x, z: start.z, yaw: Math.PI },
      t0: now, lastTs: now,
      trackId: DEMO_TRACK, trackShortV: trackShort(DEMO_TRACK), trackLabelV: trackLabel(DEMO_TRACK),
      score: 0, gatesOpen: [], cpIdx: 0, cpNo: 1, atCheckpoint: false,
      hintsUsed: 0, wrongCount: 0, reviewLater: 0,
      qGlobal: 1, qInDoor: 1, qDone: 0, totalQ: Q_TOTAL, zoneTotal: 5,
      game: q1.game, type: q1.type, zone: 'A', zoneNo: 1,
      log: [{ code: 'log.demo', params: {}, t: Date.now() }, { code: 'log.start', params: {}, t: Date.now() + 1 }],
      paused: false, pauseUntil: 0, pauseKind: '', pauseCpNo: 1,
      elapsedMs: 0, phase: 'play', SPEED: 3.0, gradeLevel: 0, gradeKey: 'grade.1',
    };
    demo = d;
    syncDemoDerived(d, 0);
    renderDemoSnapshot();
    d.timer = setInterval(() => tickDemo(d), 80);
  }
  function pushDemoLog(d, code, params = {}) { d.log.unshift({ code, params, t: Date.now() }); if (d.log.length > 24) d.log.pop(); }
  function syncDemoDerived(d, score) {
    const g = estimateGrade(d.trackId, score == null ? d.score : score);
    d.gradeLevel = g.level; d.gradeKey = g.gradeKey;
  }
  function demoSnapshot(d) {
    return {
      phase: d.phase, track: d.trackId, trackShort: d.trackShortV, trackLabel: d.trackLabelV,
      cpIdx: d.cpIdx, cpNo: d.cpNo, cpName: checkpointDisplayName(CHECKPOINTS[Math.max(0, Math.min(CHECKPOINTS.length - 1, d.cpIdx))]),
      zone: d.zone, zoneNo: d.zoneNo, qGlobal: d.qGlobal, qInDoor: d.qInDoor, qDone: d.qDone, totalQ: Q_TOTAL, zoneTotal: d.zoneTotal,
      game: d.game, type: d.type, gatesOpen: d.gatesOpen.slice(), score: d.score, elapsedMs: d.elapsedMs,
      gradeLevel: d.gradeLevel, gradeKey: d.gradeKey,
      autoUsed: true, autoOn: d.phase !== 'done', atCheckpoint: d.atCheckpoint, wrongCount: d.wrongCount,
      hintsUsed: d.hintsUsed, reviewLater: d.reviewLater,
      avatar: { x: d.pos.x, z: d.pos.z, yaw: d.pos.yaw }, log: d.log.slice(0, 24), done: d.phase === 'done',
    };
  }
  function renderDemoSnapshot() { if (demo) render(demoSnapshot(demo)); }

  // 도착한 체크포인트에서 데모 이벤트 처리
  function demoArrive(d, now, cpId) {
    const cp = CHECKPOINTS.find((c) => c.id === cpId);
    if (!cp) return;
    d.atCheckpoint = true;
    if (cp.kind === 'ticket') {
      // 수험표 받기: TOPIK II 선택 → 입장 게이트 열림
      pushDemoLog(d, 'log.arrive', { name: checkpointDisplayName(cp), z: 1, q: 1 });
      d.trackId = DEMO_TRACK; d.trackShortV = trackShort(DEMO_TRACK); d.trackLabelV = trackLabel(DEMO_TRACK);
      pushDemoLog(d, 'log.ticket', { track: d.trackLabelV });
      d.gatesOpen = [1];
      pushDemoLog(d, 'log.gate', { name: st('gate.1') });
      d.cpIdx = 1; d.cpNo = 2; d.zone = 'B'; d.zoneNo = 2; d.zoneTotal = 5;
      d.qInDoor = 1; d.qGlobal = 1; d.qDone = 0;
      const qq = questionFor(DEMO_TRACK, 1); d.game = qq.game; d.type = qq.type;
      d.paused = true; d.pauseUntil = now + 900; d.pauseKind = 'walk';
      d.atCheckpoint = false;
      syncDemoDerived(d);
      renderDemoSnapshot();
      return;
    }
    if (cp.kind === 'finish') {
      d.phase = 'done'; d.atCheckpoint = false; d.cpIdx = CHECKPOINTS.length; d.qDone = Q_TOTAL; d.qGlobal = Q_TOTAL;
      d.autoOn = false;
      syncDemoDerived(d);
      pushDemoLog(d, 'log.cert', {});
      pushDemoLog(d, 'log.done', { score: d.score, grade: st(d.gradeKey), time: fmtClock(d.elapsedMs) });
      pushDemoLog(d, 'log.autoBadge', {});
      d.paused = false;
      renderDemoSnapshot();
      return;
    }
    // quiz 체크포인트 도착 → 첫 문제 시작
    d.atCheckpoint = true;
    d.pauseKind = 'quiz'; d.pauseCpNo = cp.n; d.cpIdx = cp.n - 1; d.cpNo = cp.n;
    const zi = questionZoneInfo(cp.qFrom);
    d.zone = zi.zone; d.zoneNo = zi.zno; d.zoneTotal = zi.zoneTotal;
    d.qGlobal = cp.qFrom; d.qInDoor = zi.qInZone;
    const qq = questionFor(DEMO_TRACK, cp.qFrom); d.game = qq.game; d.type = qq.type;
    pushDemoLog(d, 'log.arrive', { name: checkpointDisplayName(cp), z: zi.zno, q: cp.qFrom });
    d.paused = true; d.pauseUntil = now + 900;
    renderDemoSnapshot();
  }

  function tickDemo(d) {
    if (!d.active || cancelled) return;
    const now = performance.now();
    const dt = Math.min(0.25, (now - d.lastTs) / 1000);
    d.lastTs = now;
    d.elapsedMs = now - d.t0;
    if (d.phase === 'done') {
      if (demoBtn && demoBtn.classList.contains('on')) { demoBtn.textContent = st('b.demo'); demoBtn.classList.remove('on'); }
      renderDemoSnapshot(); return;
    }
    if (d.paused) {
      if (now < d.pauseUntil) { renderDemoSnapshot(); return; }
      d.paused = false;
      if (d.pauseKind === 'walk') { renderDemoSnapshot(); return; }
      // 현재 구역의 문제를 하나 통과시킴 (문제 5는 1회 힌트 → +60)
      if (!d.trackId) { renderDemoSnapshot(); return; }
      const cp = CHECKPOINTS[d.pauseCpNo - 1];
      const qg = d.qGlobal;
      let pts = SCORE_RULES.first;
      if (qg === DEMO_HINT_Q) {
        d.wrongCount = 1; d.hintsUsed = 1; d.reviewLater = 1;
        pushDemoLog(d, 'log.hint', { n: qg });
        pts = SCORE_RULES.oneWrong;
      }
      d.score += pts;
      d.qDone = qg;
      pushDemoLog(d, 'log.pass', { n: qg, pts });
      syncDemoDerived(d);
      d.wrongCount = qg === DEMO_HINT_Q ? 1 : 0;
      if (qg < cp.qTo) {
        d.qGlobal = qg + 1; d.qInDoor = d.qInDoor + 1;
        const qq = questionFor(DEMO_TRACK, d.qGlobal); d.game = qq.game; d.type = qq.type;
        d.paused = true; d.pauseUntil = now + 780;
        renderDemoSnapshot();
        return;
      }
      // 구역 완료
      if (cp.id === 'listen') {
        d.gatesOpen = [1, 2];
        pushDemoLog(d, 'log.gate', { name: st('gate.2') });
      }
      if (cp.id === 'read2') {
        d.cpIdx = 4; d.cpNo = 5; d.atCheckpoint = false; d.zone = 'C'; d.zoneNo = 3; d.zoneTotal = 10;
        d.qGlobal = Q_TOTAL; d.qInDoor = 10; d.qDone = Q_TOTAL; d.game = null; d.type = null;
        renderDemoSnapshot();
        return;
      }
      // 다음 읽기 데스크로
      const nextCp = CHECKPOINTS[cp.n]; // 0-based index of next checkpoint (cp.n === 2 → read1 index 2)
      d.cpIdx = nextCp.n - 1; d.cpNo = nextCp.n; d.atCheckpoint = false;
      const zi = questionZoneInfo(nextCp.qFrom);
      d.zone = zi.zone; d.zoneNo = zi.zno; d.zoneTotal = zi.zoneTotal;
      d.qGlobal = nextCp.qFrom; d.qInDoor = zi.qInZone;
      const nq = questionFor(DEMO_TRACK, d.qGlobal); d.game = nq.game; d.type = nq.type;
      renderDemoSnapshot();
      return;
    }
    // 걷기
    let remain = d.SPEED * dt;
    while (remain > 0 && d.idx < d.trackPts.length) {
      const target = d.trackPts[d.idx];
      const dx = target.x - d.pos.x, dz = target.z - d.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= remain) {
        d.pos.x = target.x; d.pos.z = target.z;
        if (dist > 0.01) d.pos.yaw = Math.atan2(dx, dz);
        remain -= dist;
        d.idx++;
        if (target.cpEnd) {
          demoArrive(d, now, target.cpEnd);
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
    if (demo && demo.active && demo.phase !== 'done') stopDemo(false);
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
      get demo() { return demo ? { active: demo.active, idx: demo.idx, trackLen: demo.trackPts ? demo.trackPts.length : 0, phase: demo.phase, track: demo.trackId, score: demo.score, gatesOpen: demo.gatesOpen.slice(), elapsedMs: demo.elapsedMs, qGlobal: demo.qGlobal, qInDoor: demo.qInDoor, qDone: demo.qDone, gradeKey: demo.gradeKey, gradeLevel: demo.gradeLevel, cpIdx: demo.cpIdx } : null; },
      startDemo, stopDemo() { stopDemo(false); },
      get frameRect() { const r = frame.getBoundingClientRect(); return { w: r.width, h: r.height, ratio: r.width / r.height }; },
    },
  };
  window.__topikBroadcast = inst;
  return inst;
}
