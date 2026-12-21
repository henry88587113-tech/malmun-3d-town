// 말문클릭 3D 한국어 타운 — 📝 문제 풀이만 모드 (걷기·3D 이동 없이 10문제를 빠르게)
// 🎓 20261221-classroom1: 말문클릭 교실 불빛길 ②번으로 들어오면(from=malmun)
//    반·주차·테마 배너를 띄우고, 다 풀면 스탬프를 저장한 뒤 [말문클릭으로 돌아가 다음 불빛 켜기 →] 버튼을 보여 준다.
import { t, esc, getLang, numUnit } from '../core/i18n.js';
import { header, bindHeader, sourceButton, bindSource, footer } from './common.js';
import { generateRound, generateThemeRound, CATEGORY_KEYS } from '../data/quiz.js';
import { THEMES } from '../data/themes.js';
import { normalizePlace, placeTitleKey } from '../data/places.js';
import { themeStudyCardHtml, studyBackBoxHtml, missedWebzinesHtml, resolveWebzineKey } from '../data/webzine-links.js';
import * as store from '../core/store.js';
import * as sfx from '../core/sfx.js';
import { fmtTime } from '../core/ui.js';
import {
  buildClassroomContext,
  saveClassroomStamp,
  classroomClsLabelKey,
  classroomThemeLabelKey,
} from '../core/classroom-bridge.js';

function catName(cat) {
  const k = String(cat || '');
  // 테마 문제은행(편의점·병원·지하철)은 cat 이 i18n 키('play.cat.conv' 등) 그대로 들어온다.
  if (CATEGORY_KEYS[k]) return t(CATEGORY_KEYS[k]);
  if (/^(play|theme|place)\./.test(k)) return t(k);
  return k;
}

export function mountQuizOnly(root, { rerender, query = {} } = {}) {
  const classroom = buildClassroomContext(query);
  let level = classroom
    ? classroom.level
    : (query.level === 'inter' ? 'inter' : query.level === 'beginner' ? 'beginner' : (localStorage.getItem('mm3d_level') === 'inter' ? 'inter' : 'beginner'));
  // 🎓 교실 시험이면 교실 테마, 아니면 주소의 theme(?theme=conv|hospital|subway) 또는 카페
  let themeCode = classroom ? classroom.theme : normalizePlace(query.theme || 'cafe');
  const count = classroom ? 10 : Math.max(3, Math.min(12, Number(query.goal) || 10));
  const learner = classroom
    ? t(classroomClsLabelKey(classroom))
    : (query.name || store.getSavedName() || t('play.guest'));

  const state = { idx: 0, score: 0, correct: 0, total: 0, answers: [], locked: false, done: false };
  let round = [];
  let startedAt = Date.now();
  let timerId = 0;

  const classBanner = classroom
    ? `
  <div class="classroom-banner notranslate" translate="no" data-testid="classroom-banner">
    <div class="cb-main">
      <span class="cb-chip">📚 ${esc(t(classroomClsLabelKey(classroom)))} · ${esc(t('classroom.weekN', { n: classroom.week }))}</span>
      <h2 class="cb-title">${esc(t('classroom.bannerTitle', {
        cls: t(classroomClsLabelKey(classroom)),
        week: classroom.week,
        theme: t(classroomThemeLabelKey(classroom)),
      }))}</h2>
      <p class="cb-sub">${esc(t('classroom.bannerSub', { count }))}</p>
    </div>
    <a class="cb-back" href="${esc(classroom.returnUrl)}">${esc(t('classroom.backToMalmun'))}</a>
  </div>` : '';

  root.innerHTML = `
  ${header('quiz')}
  <div class="quiz-wrap">
    ${classBanner}
    <section class="quiz-hero">
      <h1>${esc(classroom ? t('classroom.bannerTitle', {
        cls: t(classroomClsLabelKey(classroom)),
        week: classroom.week,
        theme: t(classroomThemeLabelKey(classroom)),
      }) : t('quiz.title'))}</h1>
      <p>${esc(classroom ? t('classroom.bannerSub', { count }) : t('quiz.sub'))}</p>
      <div class="qz-meta">
        <span id="qz-level-chip"></span>
        <span>🎯 ${esc(numUnit(count, 'quiz.countUnit'))}</span>
        <span>👤 ${esc(learner)}</span>
        <span>⏱ <b id="qz-time">00:00</b></span>
      </div>
    </section>
    <div id="qz-wz-head">${themeStudyCardHtml(themeCode)}</div>
    <div class="quiz-toolbar">
      <div class="qz-tools">
        <div class="level-pills" id="qz-level" ${classroom ? 'style="display:none"' : ''}>
          <button data-lv="beginner" class="${level === 'beginner' ? 'on' : ''}">${esc(t('level.beginner'))}</button>
          <button data-lv="inter" class="${level === 'inter' ? 'on' : ''}">${esc(t('level.inter'))}</button>
        </div>
        <div class="level-pills qz-theme-pills" id="qz-theme" ${classroom ? 'style="display:none"' : ''}>
          ${[['cafe', '☕'], ['conv', '🏪'], ['hospital', '🏥'], ['subway', '🚇']].map(([code, emoji]) => `<button data-theme="${code}" class="${themeCode === code ? 'on' : ''}">${emoji} ${esc(t(placeTitleKey(code)))}</button>`).join('')}
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <span class="chip">⭐ <b id="qz-score">0</b></span>
        <span class="chip" id="qz-count">1 / ${count}</span>
      </div>
    </div>
    <section class="quiz-stage" id="qz-stage"></section>
  </div>
  ${footer()}`;

  bindHeader(root, { rerender });
  bindSource(root);

  const stage = root.querySelector('#qz-stage');
  const scoreEl = root.querySelector('#qz-score');
  const countEl = root.querySelector('#qz-count');
  const levelChip = root.querySelector('#qz-level-chip');

  root.querySelectorAll('#qz-level button').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.lv === level) return;
    level = b.dataset.lv;
    localStorage.setItem('mm3d_level', level);
    root.querySelectorAll('#qz-level button').forEach((x) => x.classList.toggle('on', x.dataset.lv === level));
    restart();
  }));

  // 테마 선택(카페·편의점·병원·지하철) — 고르면 그 테마 문제은행으로 새로 시작하고 웹진 카드도 바뀐다.
  root.querySelectorAll('#qz-theme button').forEach((b) => b.addEventListener('click', () => {
    const code = b.dataset.theme;
    if (code === themeCode) return;
    themeCode = normalizePlace(code);
    root.querySelectorAll('#qz-theme button').forEach((x) => x.classList.toggle('on', x.dataset.theme === themeCode));
    const wzHead = root.querySelector('#qz-wz-head');
    if (wzHead) wzHead.innerHTML = themeStudyCardHtml(themeCode);
    try {
      const qs = new URLSearchParams(); qs.set('level', level); qs.set('theme', themeCode); qs.set('goal', String(count));
      history.replaceState(null, '', `${location.pathname}${location.search}#/quiz?${qs.toString()}`);
    } catch (_) {}
    restart();
  }));

  function paintLevelChip() {
    if (classroom) {
      levelChip.textContent = `${t(classroomClsLabelKey(classroom))} · ${t(classroomThemeLabelKey(classroom))}`;
      return;
    }
    levelChip.textContent = `${themeCode !== 'cafe' ? `${t(placeTitleKey(themeCode))} · ` : ''}${level === 'inter' ? t('level.inter') : t('level.beginner')}`;
  }

  function buildRound() {
    // 테마(카페·편의점·병원·지하철) 문제은행 — 교실 시험이든 자유 풀이든 테마가 카페가 아니면 그 테마 문제를 낸다.
    const useTheme = themeCode && themeCode !== 'cafe' && THEMES[themeCode];
    if (useTheme) {
      const themed = generateThemeRound(THEMES[themeCode], { level, count, lang: getLang() });
      if (Array.isArray(themed) && themed.length >= count) return themed.slice(0, count);
      const seen = new Set((themed || []).map((q) => q.id));
      const extra = generateRound({ level, count, lang: getLang(), custom: store.listCustom() });
      const merged = [...(themed || [])];
      for (const q of extra) {
        if (merged.length >= count) break;
        if (!seen.has(q.id)) { merged.push(q); seen.add(q.id); }
      }
      return merged.slice(0, count);
    }
    return generateRound({ level, count, lang: getLang(), custom: store.listCustom() });
  }

  function newRound() {
    round = buildRound();
    state.idx = 0; state.score = 0; state.correct = 0; state.total = 0; state.answers = []; state.locked = false; state.done = false;
    startedAt = Date.now();
    scoreEl.textContent = '0';
  }

  function restart() {
    newRound();
    paintLevelChip();
    renderQuestion();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderQuestion() {
    const q = round[state.idx];
    if (!q) { finish(); return; }
    state.locked = false;
    countEl.textContent = `${state.idx + 1} / ${count}`;
    const isCmdQ = q.promptKey === 'play.quizMeaningPrompt' && q.show.type === 'text' && !String(q.show.value).includes('___') && !/[?？]$/.test(String(q.show.value)) && !String(q.show.value).includes(':');
    const promptTxt = isCmdQ ? t('play.quizCommandPrompt') : (q.promptText || t(q.promptKey));
    const shownVal = isCmdQ ? `“${q.show.value}”` : q.show.value;
    const showHtml = q.show.type === 'swatch'
      ? `<div class="quiz-show"><span class="swatch" style="background:${esc(q.show.hex)}"></span>${esc(q.show.value)}</div>`
      : q.show.type === 'emoji'
        ? `<div class="quiz-show"><span style="font-size:40px">${esc(q.show.emoji || '')}</span>${esc(q.show.value)}</div>`
        : `<div class="quiz-show" style="font-size:${String(shownVal).length > 12 ? 24 : 34}px">${esc(shownVal)}</div>`;
    stage.innerHTML = `
      <div class="qz-top">
        <span class="qz-step">${state.idx + 1} / ${count} · ${esc(t('play.quizMission'))}</span>
        <span class="chip">${esc(catName(q.cat))}</span>
      </div>
      <div class="qz-progress"><i style="width:${(state.idx / count) * 100}%"></i></div>
      <div class="quiz-box">
        <div class="quiz-prompt">${esc(promptTxt)}</div>
        ${showHtml}
        <div class="quiz-opts" id="qz-opts">
          ${q.options.map((o, i) => `<button class="quiz-opt" data-i="${i}">${esc(o)}</button>`).join('')}
        </div>
        <div class="quiz-feedback" id="qz-fb"></div>
        <button class="btn btn-amber quiz-next" id="qz-next" style="display:none">${esc(t('quiz.next'))}</button>
      </div>`;
    stage.querySelectorAll('#qz-opts .quiz-opt').forEach((btn) => btn.addEventListener('click', () => answer(Number(btn.dataset.i))));
    stage.querySelector('#qz-next').addEventListener('click', next);
  }

  function answer(choice) {
    if (state.locked || state.done) return;
    const q = round[state.idx];
    const ok = choice === q.answer;
    state.locked = true;
    state.total++;
    if (ok) state.correct++;
    state.score += ok ? 10 : 0;
    state.answers.push({ qid: q.id, cat: q.cat, correct: ok, label: q.tts || q.answerText || q.id, wz: resolveWebzineKey(q, themeCode) });
    scoreEl.textContent = String(state.score);
    const opts = [...stage.querySelectorAll('#qz-opts .quiz-opt')];
    opts.forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add('correct');
      else if (i === choice) b.classList.add('wrong');
    });
    const fb = stage.querySelector('#qz-fb');
    if (ok) { fb.textContent = t('play.quizCorrect'); fb.className = 'quiz-feedback ok'; sfx.sfxCorrect(); }
    else {
      fb.textContent = `${t('play.quizWrong')} ${t('play.quizWrong2')}`; fb.className = 'quiz-feedback no'; sfx.sfxWrong();
      // 📖 오답 직행: 틀린 문제 바로 아래에 '다시 말문클릭에서 공부하세요!' + 해당 웹진 링크 박스
      fb.insertAdjacentHTML('afterend', studyBackBoxHtml(q, themeCode));
    }
    const prog = stage.querySelector('.qz-progress i');
    if (prog) prog.style.width = `${((state.idx + 1) / count) * 100}%`;
    const nb = stage.querySelector('#qz-next');
    nb.style.display = '';
    nb.textContent = state.idx + 1 >= count ? `🏁 ${t('quiz.completeTitle').replace('🎉 ', '')}` : t('quiz.next');
  }

  function next() {
    if (!state.locked || state.done) return;
    state.idx++;
    if (state.idx >= round.length) { finish(); return; }
    renderQuestion();
  }

  function finish() {
    if (state.done) return;
    state.done = true;
    const endAt = Date.now();
    const durationMs = endAt - startedAt;
    const acc = state.total ? Math.round((state.correct / state.total) * 100) : 0;
    const play = {
      id: 'q' + endAt.toString(36), roomCode: 'QUIZ', learner, level, place: classroom ? classroom.theme : 'cafe', goal: count, mode: 'quiz',
      stamps: state.correct, score: state.score, correct: state.correct, total: state.total,
      durationMs, completed: true, startedAt: new Date(startedAt).toISOString(), endedAt: new Date(endAt).toISOString(),
      answers: state.answers, attempts: 0, speechAcc: null,
    };
    try { store.savePlay(play); } catch (_) {}
    sfx.sfxFanfare();
    const cats = new Map();
    state.answers.forEach((a) => {
      if (!cats.has(a.cat)) cats.set(a.cat, { cat: a.cat, correct: 0, total: 0 });
      const c = cats.get(a.cat); c.total++; if (a.correct) c.correct++;
    });
    const rows = [...cats.values()].map((c) => ({ ...c, pct: Math.round((c.correct / c.total) * 100) })).sort((a, b) => a.pct - b.pct);

    // 🎓 교실 불빛길 ②번: 스탬프 저장 + 말문클릭으로 돌아가기 버튼
    if (classroom) {
      const stamp = saveClassroomStamp(classroom, play, { mode: 'quiz' });
      const wrong = Math.max(0, state.total - state.correct);
      const clsLabel = t(classroomClsLabelKey(classroom));
      const themeLabel = t(classroomThemeLabelKey(classroom));
      stage.innerHTML = `
        <div class="quiz-done classroom-done" data-testid="classroom-quiz-done" data-stamp-saved="${stamp ? '1' : '0'}">
          <div class="big">🎟️</div>
          <h2>${esc(t('classroom.stampSaved'))}</h2>
          <p class="cd-sub">${esc(t('classroom.stampLine', { cls: clsLabel, week: classroom.week, theme: themeLabel }))}</p>
          <div class="classroom-stamp-card" data-testid="classroom-stamp-card">
            <span class="csc-icon">🎟️</span>
            <div class="csc-text">
              <b>${esc(t('classroom.stampLine', { cls: clsLabel, week: classroom.week, theme: themeLabel }))}</b>
              <span>${esc(t('play.completeScore'))} ${state.score} · ${acc}% · ${esc(t('classroom.wrongCount', { wrong }))} · ${fmtTime(durationMs)}</span>
            </div>
          </div>
          <div class="complete-stats">
            <div class="cstat"><b>${fmtTime(durationMs)}</b><span>${esc(t('play.completeTime'))}</span></div>
            <div class="cstat"><b>${state.score}</b><span>${esc(t('play.completeScore'))}</span></div>
            <div class="cstat"><b>${acc}%</b><span>${esc(t('play.completeAcc'))}</span></div>
          </div>
          <div class="cbars" style="max-width:460px;margin:10px auto 0">
            ${rows.map((r) => `<div class="cbar-row"><span class="lb">${esc(catName(r.cat))}</span><span class="bar"><i style="width:${r.pct}%;background:${r.pct >= 70 ? 'linear-gradient(90deg,#52dfa1,#16a566)' : 'linear-gradient(90deg,#ffb07a,#e8453c)'}"></i></span><span>${r.pct}%</span></div>`).join('')}
          </div>
          ${missedWebzinesHtml(state.answers)}
          <a class="btn btn-green btn-big classroom-return-btn" data-testid="classroom-return-btn" href="${esc(classroom.returnUrl)}">${esc(t('classroom.returnBtn'))}</a>
          <p class="cd-hint">${esc(t('classroom.studyNext'))}</p>
          <div class="row" style="justify-content:center;margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-white" id="qz-again">${esc(t('quiz.again'))}</button>
          </div>
        </div>`;
      stage.querySelector('#qz-again').addEventListener('click', restart);
      countEl.textContent = `${count} / ${count}`;
      return;
    }

    stage.innerHTML = `
      <div class="quiz-done">
        <div class="big">🎉</div>
        <h2>${esc(t('quiz.completeTitle'))}</h2>
        <p style="color:var(--ink2);font-weight:700">${esc(t('quiz.completeSub'))}</p>
        <div class="complete-stats">
          <div class="cstat"><b>${fmtTime(durationMs)}</b><span>${esc(t('play.completeTime'))}</span></div>
          <div class="cstat"><b>${state.score}</b><span>${esc(t('play.completeScore'))}</span></div>
          <div class="cstat"><b>${acc}%</b><span>${esc(t('play.completeAcc'))}</span></div>
        </div>
        <div class="cbars" style="max-width:460px;margin:10px auto 0">
          ${rows.map((r) => `<div class="cbar-row"><span class="lb">${esc(catName(r.cat))}</span><span class="bar"><i style="width:${r.pct}%;background:${r.pct >= 70 ? 'linear-gradient(90deg,#52dfa1,#16a566)' : 'linear-gradient(90deg,#ffb07a,#e8453c)'}"></i></span><span>${r.pct}%</span></div>`).join('')}
        </div>
        ${missedWebzinesHtml(state.answers)}
        <div class="row" style="justify-content:center;margin-top:16px;display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-amber" id="qz-again">${esc(t('quiz.again'))}</button>
          <a class="btn btn-green" href="#/play?level=${esc(level)}&goal=${count}&theme=${esc(themeCode)}&name=${encodeURIComponent(learner)}">${esc(t('quiz.goEscape'))}</a>
          <a class="btn btn-white" href="#/admin">${esc(t('play.goAdmin'))}</a>
        </div>
      </div>`;
    stage.querySelector('#qz-again').addEventListener('click', restart);
    countEl.textContent = `${count} / ${count}`;
  }

  // 키보드: 1·2·3 보기 선택, Enter 다음
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (state.done) {
      if (e.key === 'Enter' && !classroom) { e.preventDefault(); restart(); }
      return;
    }
    if (state.locked) { if (e.key === 'Enter') { e.preventDefault(); next(); } return; }
    const n = Number(e.key);
    if (n >= 1 && n <= 3) {
      const q = round[state.idx];
      if (q && n <= q.options.length) { e.preventDefault(); answer(n - 1); }
    }
  }
  window.addEventListener('keydown', onKey);

  timerId = setInterval(() => {
    const el = root.querySelector('#qz-time');
    if (el && !state.done) el.textContent = fmtTime(Date.now() - startedAt);
  }, 500);

  paintLevelChip();
  newRound();
  renderQuestion();
  window.scrollTo({ top: 0, behavior: 'auto' });
  window.__mmQuiz = { state, get round() { return round; }, get level() { return level; }, get count() { return count; }, get classroom() { return classroom; }, answer, next, restart };

  return () => {
    clearInterval(timerId);
    window.removeEventListener('keydown', onKey);
    try { delete window.__mmQuiz; } catch (_) { window.__mmQuiz = null; }
  };
}
