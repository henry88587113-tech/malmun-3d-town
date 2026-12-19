// 말문클릭 3D 한국어 타운 — 3D 카페 탈출 플레이 화면
import { createEngine, makeTextureLoader, attachOrbit, THREE, labelSprite, canvasTex } from '../three/engine.js';
import { buildCafe } from '../three/cafe.js';
import { createAvatar } from '../three/avatar.js';
import { t, pick, getLang, esc } from '../core/i18n.js';
import { openModal, closeModal, toast, fmtTime } from '../core/ui.js';
import { generateRound } from '../data/quiz.js';
import { getActions, matchSpoken, buildActionChoices } from '../data/actions.js';
import { CATEGORY_KEYS } from '../data/quiz.js';
import * as sfx from '../core/sfx.js';
import { speak, stopSpeak } from '../core/tts.js';
import * as store from '../core/store.js';
import { pwaButton } from './common.js';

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
  const learner = params.learner || store.getSavedName() || '—';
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

  // ---------- HTML ----------
  root.innerHTML = `
  <div class="play-page">
    <div class="play-top">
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
      <div class="assistant-bubble" id="pg-bubble">${esc(t('play.sayThis'))}</div>
    </div>
    <div class="play-panel" id="pg-panel"></div>
  </div>`;

  const stage = root.querySelector('#pg-stage');
  const canvasWrap = root.querySelector('#pg-canvas');
  const panel = root.querySelector('#pg-panel');
  const bubble = root.querySelector('#pg-bubble');
  const stampBar = root.querySelector('#pg-stamps');
  const exitHint = root.querySelector('#pg-exit');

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
    const matched = alts.length ? alts.some((a) => matchSpoken(a, action)) : matchSpoken(text, action);
    if (matched) { successAction(text); return; }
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
    state.answers.push({ qid: q.id, cat: q.cat, correct: ok });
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
    stopSpeak();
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

  return { cleanup, debug: { state, engine, get question() { return currentQ; }, get round() { return round; }, get actions() { return actions; }, get cafe() { return cafe; }, get avatar() { return avatar; } } };
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
