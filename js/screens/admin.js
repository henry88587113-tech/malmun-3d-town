// 말문클릭 3D 한국어 타운 — 전용 관리자 (학습 효과 분석 · 샘플 데이터 · 랭킹 그래프 · 문제은행 · 방 관리 · 엑셀)
import { t, esc, getLang } from '../core/i18n.js';
import { header, bindHeader, sourceButton, bindSource, footer } from './common.js';
import * as store from '../core/store.js';
import { openModal, closeModal, toast, fmtDate, fmtDur, fmtTime } from '../core/ui.js';
import { exportExcel } from '../core/excel.js';
import { bankSummary, randomCheck, allQuestions, generateRound, CATEGORY_KEYS } from '../data/quiz.js';
import { seedSampleIfNeeded, seedSamplePlays, clearSamplePlays } from '../core/sample.js';

function catName(cat) { return CATEGORY_KEYS[cat] ? t(CATEGORY_KEYS[cat]) : cat; }

export function mountAdmin(root, { rerender }) {
  let tab = localStorage.getItem('mm3d_admin_tab') || 'dash';
  let rankMode = localStorage.getItem('mm3d_admin_rank') || 'score';
  if (!['score', 'time', 'speech'].includes(rankMode)) rankMode = 'score';
  const checkState = { result: null };

  // 관리자 첫 방문: 현실적인 샘플 학생 20명 자동 시드 (직접 [샘플 초기화] 한 뒤에는 다시 채우지 않음)
  try { seedSampleIfNeeded(); } catch (_) {}

  root.innerHTML = `
  ${header('admin')}
  <div class="wrap admin-wrap">
    <div class="pagehead">
      <h1>${esc(t('admin.title'))}</h1>
      <p>${esc(t('admin.sub'))}</p>
    </div>
    <div class="sample-bar" id="adm-sample-bar"></div>
    <div class="guide-bar" id="admin-guide">
      <span class="gb-title">💡 ${esc(t('admin.guide'))}</span>
      <span class="gstep on" data-t="dash"><span class="dot">1</span>${esc(t('admin.tabDash'))}</span>
      <span class="gstep" data-t="students"><span class="dot">2</span>${esc(t('admin.tabStudents'))}</span>
      <span class="gstep" data-t="log"><span class="dot">3</span>${esc(t('admin.tabLog'))}</span>
      <span class="gstep" data-t="bank"><span class="dot">4</span>${esc(t('admin.tabBank'))}</span>
      <span class="gstep" data-t="rooms"><span class="dot">5</span>${esc(t('admin.tabRooms'))}</span>
    </div>
    <div class="admin-tabs">
      <button data-tab="dash" class="on">${esc(t('admin.tabDash'))}</button>
      <button data-tab="students">${esc(t('admin.tabStudents'))}</button>
      <button data-tab="log">${esc(t('admin.tabLog'))}</button>
      <button data-tab="bank">${esc(t('admin.tabBank'))}</button>
      <button data-tab="rooms">${esc(t('admin.tabRooms'))}</button>
    </div>
    <div id="admin-body"></div>
  </div>
  ${sourceButton()}
  ${footer()}`;

  bindHeader(root, { rerender });
  bindSource(root);

  root.querySelectorAll('.admin-tabs button').forEach((b) => b.addEventListener('click', () => {
    tab = b.dataset.tab;
    localStorage.setItem('mm3d_admin_tab', tab);
    paint();
  }));

  const stats = () => store.computeStats();

  function paintSampleBar() {
    const bar = root.querySelector('#adm-sample-bar');
    if (!bar) return;
    const s = stats();
    const hasSample = s.demoPlays > 0;
    bar.innerHTML = `
      <div class="sb-left">
        <span class="sample-badge ${hasSample ? '' : 'off'}">${esc(t('admin.sampleBadge'))}</span>
        <span class="sb-note">${esc(hasSample ? t('admin.sampleNote') : t('admin.sampleCleared'))}</span>
      </div>
      <div class="sb-actions">
        ${hasSample
          ? `<button type="button" class="btn btn-sm btn-white" id="adm-sample-reset">${esc(t('admin.sampleReset'))}</button>`
          : `<button type="button" class="btn btn-sm btn-amber" id="adm-sample-reseed">${esc(t('admin.sampleReseed'))}</button>`}
      </div>`;
    bar.querySelector('#adm-sample-reset')?.addEventListener('click', () => {
      clearSamplePlays();
      toast(t('admin.sampleResetDone'));
      paint();
    });
    bar.querySelector('#adm-sample-reseed')?.addEventListener('click', () => {
      seedSamplePlays();
      toast(t('admin.sampleSeeded'));
      paint();
    });
  }

  function paint() {
    root.querySelectorAll('.admin-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    root.querySelectorAll('#admin-guide .gstep').forEach((el) => {
      const order = ['dash', 'students', 'log', 'bank', 'rooms'];
      const a = order.indexOf(tab), b2 = order.indexOf(el.dataset.t);
      el.classList.toggle('on', el.dataset.t === tab);
      el.classList.toggle('done', b2 < a);
    });
    paintSampleBar();
    const body = root.querySelector('#admin-body');
    if (tab === 'dash') body.innerHTML = dashHtml();
    else if (tab === 'students') body.innerHTML = studentsHtml();
    else if (tab === 'log') body.innerHTML = logHtml();
    else if (tab === 'bank') body.innerHTML = bankHtml();
    else body.innerHTML = roomsHtml();
    bindBody(body);
  }

  function kpis(s) {
    return `<div class="kpis">
      <div class="kpi"><div class="kl">👩‍🎓 ${esc(t('admin.kpiStudents'))}</div><div class="kv">${s.learners}</div><div class="ks">${esc(t('common.people'))}</div></div>
      <div class="kpi"><div class="kl">🎮 ${esc(t('admin.kpiPlays'))}</div><div class="kv">${s.playsCount}</div><div class="ks">${esc(t('admin.colPlays'))}</div></div>
      <div class="kpi"><div class="kl">⏱ ${esc(t('admin.kpiTime'))}</div><div class="kv">${Math.round(s.ms / 60000)}<span style="font-size:13px">${esc(t('common.min'))}</span></div><div class="ks">${esc(fmtTime(s.ms))}</div></div>
      <div class="kpi"><div class="kl">🎯 ${esc(t('admin.kpiAcc'))}</div><div class="kv">${s.acc}%</div><div class="ks">${s.totalCorrect}/${s.totalQuestions}</div></div>
      <div class="kpi"><div class="kl">🎙️ ${esc(t('admin.kpiSpeech'))}</div><div class="kv">${s.speechAcc}%</div><div class="ks">${esc(t('admin.kpiSpeechSub'))}</div></div>
      <div class="kpi"><div class="kl">🚪 ${esc(t('admin.kpiRate'))}</div><div class="kv">${s.completionRate}%</div><div class="ks">${s.completed}/${s.playsCount}</div></div>
      <div class="kpi"><div class="kl">🎟️ ${esc(t('admin.kpiStamp'))}</div><div class="kv">${s.stampRate}%</div><div class="ks">${esc(t('admin.colStamps'))}</div></div>
    </div>`;
  }

  function rankValue(st) {
    if (rankMode === 'time') return st.ms || 0;
    if (rankMode === 'speech') return st.speechAcc == null ? -1 : st.speechAcc;
    return st.scoreTotal || 0;
  }
  function rankListHtml(s) {
    const list = s.students.filter((st) => (rankMode === 'speech' ? st.speechAcc != null : true));
    const sorted = [...list].sort((a, b) => rankValue(b) - rankValue(a)).slice(0, 10);
    if (!sorted.length) return `<div style="color:var(--ink2);font-size:13px">—</div>`;
    const max = Math.max(1, ...sorted.map(rankValue));
    return sorted.map((st, i) => {
      const v = rankValue(st);
      const disp = rankMode === 'score' ? `${v}${t('admin.pt')}`
        : rankMode === 'time' ? `${Math.max(1, Math.round(v / 60000))}${t('admin.minUnit')}`
          : `${v}%`;
      const pct = Math.max(4, Math.round((Math.max(0, v) / max) * 100));
      return `<div class="rank-row ${i < 3 ? 'top' + (i + 1) : ''}">
        <span class="rk-no">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>
        <span class="rk-name">${esc(st.name)}${st.isDemo ? ` <span class="mini-tag demo">${esc(t('admin.rankSampleTag'))}</span>` : ''}</span>
        <span class="rk-bar"><i style="width:${pct}%"></i></span>
        <span class="rk-val">${esc(disp)}</span>
      </div>`;
    }).join('');
  }

  function dashHtml() {
    const s = stats();
    if (!s.playsCount) return `${kpis(s)}<div class="card" style="margin-top:14px;text-align:center;padding:34px 16px">
      <div style="font-size:44px">☕</div>
      <h3 style="justify-content:center;margin-top:8px">${esc(t('admin.noData'))}</h3>
      <div class="row" style="justify-content:center"><a class="btn btn-amber" href="#/">${esc(t('home.ctaStart'))}</a></div></div>`;
    const weak = s.cats.filter((c) => c.pct < 70);
    const strong = s.cats.filter((c) => c.pct >= 85);
    return `
      ${kpis(s)}
      <div class="card rank-card">
        <h3>${esc(t('admin.rankTitle'))} <span class="sub">TOP 10</span>
          <span class="rank-tabs" id="rank-tabs">
            <button type="button" data-rk="score" class="${rankMode === 'score' ? 'on' : ''}">${esc(t('admin.rankScore'))}</button>
            <button type="button" data-rk="time" class="${rankMode === 'time' ? 'on' : ''}">${esc(t('admin.rankTime'))}</button>
            <button type="button" data-rk="speech" class="${rankMode === 'speech' ? 'on' : ''}">${esc(t('admin.rankSpeech'))}</button>
          </span>
        </h3>
        <div class="rank-list" id="rank-list">${rankListHtml(s)}</div>
      </div>
      <div class="card" style="margin-top:14px">
        <h3>${esc(t('admin.catTitle'))} <span class="sub">${esc(t('admin.correct'))} / ${esc(t('admin.wrong'))}</span>
          <span style="margin-left:auto"><button class="btn btn-sm btn-green" id="dl-excel">${esc(t('admin.excel'))}</button></span>
        </h3>
        <div class="cat-bars">
          ${s.cats.map((c) => `
            <div class="cat-row">
              <span class="nm">${esc(catName(c.cat))}</span>
              <span class="bar"><i style="width:${c.pct}%;background:${c.pct >= 85 ? 'linear-gradient(90deg,#52dfa1,#16a566)' : c.pct >= 70 ? 'linear-gradient(90deg,#ffd76a,#f5a524)' : 'linear-gradient(90deg,#ffb07a,#e8453c)'}"></i></span>
              <span class="pc">${c.pct}%</span>
            </div>`).join('')}
        </div>
        <div class="legend"><span><i style="background:#16a566"></i>85%+</span><span><i style="background:#f5a524"></i>70~84%</span><span><i style="background:#e8453c"></i>&lt;70% ${esc(t('admin.weakOfStudent'))}</span></div>
        <div style="font-size:11.5px;color:var(--ink2);margin-top:8px">${esc(t('admin.excelHint'))}</div>
      </div>
      <div class="card">
        <h3>${esc(t('admin.weakTitle'))}</h3>
        <div>${weak.length ? weak.map((c) => `<span class="weak-chip">${esc(catName(c.cat))} ${c.pct}% (${c.correct}/${c.total})</span>`).join('') : `<span style="color:#0c8a55;font-weight:800">${esc(t('play.completeNone'))}</span>`}</div>
        <h3 style="margin-top:14px">${esc(t('admin.strongTitle'))}</h3>
        <div>${strong.length ? strong.map((c) => `<span class="strong-chip">${esc(catName(c.cat))} ${c.pct}%</span>`).join('') : '—'}</div>
      </div>
      <div class="card">
        <h3>👩‍🎓 ${esc(t('admin.studentsTitle'))} <span class="sub">${s.learners}${esc(t('common.people'))}</span></h3>
        <div class="tbl-scroll"><table class="data">
          <thead><tr>
            <th>${esc(t('admin.colName'))}</th><th>${esc(t('admin.colPlays'))}</th><th>${esc(t('admin.colTime'))}</th>
            <th>${esc(t('admin.colScore'))}</th><th>${esc(t('admin.colStamp'))}</th><th>${esc(t('admin.colAcc'))}</th>
            <th>${esc(t('admin.colSpeech'))}</th>
            <th>${esc(t('admin.weakOfStudent'))}</th><th>${esc(t('admin.colLast'))}</th>
          </tr></thead>
          <tbody>
            ${s.students.map((st) => `<tr>
              <td><b>${esc(st.name)}</b>${st.isDemo ? ` <span class="mini-tag demo">${esc(t('admin.rankSampleTag'))}</span>` : ''}</td>
              <td>${st.plays}</td>
              <td>${esc(fmtDur(st.ms))}</td>
              <td>${st.avgScore}</td>
              <td><span class="bar-mini green" style="display:inline-block;vertical-align:middle;width:54px"><i style="width:${Math.min(100, st.stampRate)}%"></i></span> ${st.stampRate}%</td>
              <td><span class="bar-mini ${st.acc >= 70 ? 'green' : 'red'}" style="display:inline-block;vertical-align:middle;width:54px"><i style="width:${st.acc}%"></i></span> ${st.acc}%</td>
              <td>${st.speechAcc == null ? '—' : `<span class="bar-mini ${st.speechAcc >= 70 ? 'green' : 'red'}" style="display:inline-block;vertical-align:middle;width:54px"><i style="width:${st.speechAcc}%"></i></span> ${st.speechAcc}%`}</td>
              <td>${st.weak.length ? st.weak.map((c) => `<span class="weak-chip">${esc(catName(c.cat))} ${c.pct}%</span>`).join('') : '<span style="color:#0c8a55;font-weight:800">—</span>'}</td>
              <td>${esc(fmtDate(st.last))}</td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  }

  function studentsHtml() {
    const s = stats();
    if (!s.students.length) return `<div class="card" style="text-align:center;padding:30px 16px">${esc(t('admin.noData'))}</div>`;
    return `<div class="card">
      <h3>${esc(t('admin.studentsTitle'))}</h3>
      <div class="stu-cards">
        ${s.students.map((st) => `
          <div class="stu-card">
            <div class="sh">
              <div>
                <div class="nm">${esc(st.name)}${st.isDemo ? ` <span class="mini-tag demo">${esc(t('admin.rankSampleTag'))}</span>` : ''}</div>
                <div class="meta">${esc(t('admin.colLast'))}: ${esc(fmtDate(st.last))} · ${esc(t('admin.colPlays'))} ${st.plays}</div>
              </div>
              <span class="chip">${st.acc}%</span>
            </div>
            <div class="stu-mini four">
              <div><b>${esc(fmtDur(st.ms))}</b><span>${esc(t('admin.colTime'))}</span></div>
              <div><b>${st.avgScore}</b><span>${esc(t('admin.colScore'))}</span></div>
              <div><b>${st.stampRate}%</b><span>${esc(t('admin.colStamp'))}</span></div>
              <div><b>${st.speechAcc == null ? '—' : st.speechAcc + '%'}</b><span>${esc(t('admin.speechShort'))}</span></div>
            </div>
            <div style="margin-top:8px;font-size:12px;font-weight:900;color:var(--ink2)">${esc(t('admin.weakOfStudent'))}</div>
            <div>${st.weak.length ? st.weak.map((c) => `<span class="weak-chip">${esc(catName(c.cat))} ${c.pct}%</span>`).join('') : `<span style="font-size:12px;color:#0c8a55;font-weight:800">${esc(t('play.completeNone'))}</span>`}</div>
            <div style="margin-top:8px;font-size:12px;font-weight:900;color:var(--ink2)">${esc(t('admin.weakExpr'))}</div>
            <div>${st.weakExpr.length ? st.weakExpr.map((e) => `<span class="expr-chip">${esc(e.label)} <small>${e.wrong}✗</small></span>`).join('') : `<span style="font-size:12px;color:var(--ink2);font-weight:800">—</span>`}</div>
            ${st.cats.length ? `<div style="margin-top:8px">${st.cats.slice(0, 6).map((c) => `<div class="cat-row" style="margin-top:3px"><span class="nm" style="width:80px;font-size:11.5px">${esc(catName(c.cat))}</span><span class="bar" style="height:10px"><i style="width:${c.pct}%;background:${c.pct >= 70 ? 'linear-gradient(90deg,#52dfa1,#16a566)' : 'linear-gradient(90deg,#ffb07a,#e8453c)'}"></i></span><span class="pc" style="width:40px;font-size:11.5px">${c.pct}%</span></div>`).join('')}</div>` : ''}
          </div>`).join('')}
      </div>
    </div>`;
  }

  function logHtml() {
    const plays = store.listPlays();
    if (!plays.length) return `<div class="card" style="text-align:center;padding:30px 16px">${esc(t('admin.noData'))}</div>`;
    return `<div class="card">
      <h3>${esc(t('admin.logTitle'))} <span class="sub">${plays.length}</span></h3>
      <div class="tbl-scroll"><table class="data">
        <thead><tr>
          <th>${esc(t('admin.colWhen'))}</th><th>${esc(t('admin.colWho'))}</th><th>${esc(t('admin.colLevel'))}</th>
          <th>${esc(t('admin.colStamps'))}</th><th>${esc(t('admin.colScore'))}</th><th>${esc(t('admin.colAcc'))}</th>
          <th>${esc(t('admin.colDur'))}</th><th>${esc(t('admin.colResult'))}</th><th>${esc(t('admin.colDetail'))}</th>
        </tr></thead>
        <tbody>
          ${plays.map((p) => `<tr>
            <td>${esc(fmtDate(p.endedAt || p.startedAt))}</td>
            <td><b>${esc(p.learner || '—')}</b>${p.demo ? ` <span class="mini-tag demo">${esc(t('admin.rankSampleTag'))}</span>` : (p.roomCode && p.roomCode === 'DEMO' ? ' <span class="badge-demo">DEMO</span>' : '')}</td>
            <td>${esc(p.level === 'inter' ? t('level.inter') : t('level.beginner'))}${p.mode === 'quiz' ? ' · 📝' : ''}</td>
            <td>🎟️ ${p.stamps || 0}/${p.goal || 0}</td>
            <td>⭐ ${p.score || 0}</td>
            <td>${p.total ? Math.round((p.correct / p.total) * 100) : 0}%</td>
            <td>${esc(fmtTime(p.durationMs))}</td>
            <td>${p.completed ? '✅' : '—'}</td>
            <td><button class="btn btn-sm btn-white" data-detail="${esc(p.id)}">${esc(t('admin.colDetail'))}</button></td>
          </tr>`).join('')}
        </tbody>
      </table></div>
    </div>`;
  }

  function bankHtml() {
    const custom = store.listCustom();
    const sum = bankSummary(custom);
    const checks = checkState.result;
    return `
      <div class="card">
        <h3>${esc(t('admin.bankTitle'))} <span class="sub">${sum.total} ${esc(t('admin.bankCount'))}</span></h3>
        <div class="bank-cats">
          ${sum.cats.map(([cat, n]) => `<div class="bank-cat"><span>${esc(catName(cat))}</span><b>${n}</b></div>`).join('')}
          <div class="bank-cat"><span>${esc(catName('custom'))}</span><b>${sum.customCount}</b></div>
        </div>
        <div class="row">
          <button class="btn btn-primary" id="bank-check">${esc(t('admin.bankCheck'))}</button>
          <button class="btn btn-white" id="bank-view">${esc(t('admin.bankView'))}</button>
        </div>
        <div id="bank-check-box">${checks ? renderCheck(checks) : ''}</div>
      </div>
      <div class="card">
        <h3>${esc(t('admin.addQ'))}</h3>
        <div class="addq-form">
          <div class="field"><label>${esc(t('admin.qLevel'))}</label>
            <select id="q-level"><option value="beginner">${esc(t('level.beginner'))}</option><option value="inter">${esc(t('level.inter'))}</option></select>
          </div>
          <div class="field"><label>${esc(t('admin.qShow'))}</label><input id="q-show" maxlength="60" placeholder="🥛 milk"></div>
          <div class="field full"><label>${esc(t('admin.qPrompt'))}</label><input id="q-prompt" maxlength="60" placeholder="${esc(t('play.quizPickPrompt'))}"></div>
          <div class="field full"><label>${esc(t('admin.qOptions'))}</label><input id="q-options" maxlength="90" placeholder="우유, 물, 주스"></div>
          <div class="field"><label>${esc(t('admin.qAnswer'))}</label><input id="q-answer" type="number" min="1" max="3" value="1"></div>
          <div class="field"><label>&nbsp;</label><button class="btn btn-amber" id="q-add">${esc(t('admin.qAddBtn'))}</button></div>
        </div>
        <div id="custom-list" style="margin-top:10px">
          ${custom.length ? custom.map((q) => `<div class="q-item"><span>${esc(q.show)} <small>→ ${esc(q.options[q.answer])}</small></span><button class="btn btn-sm btn-ghost" data-delq="${esc(q.id)}">✕</button></div>`).join('') : ''}
        </div>
      </div>`;
  }

  function renderCheck(c) {
    return `<div class="check-result ${c.ok ? 'ok' : 'bad'}">
      ${c.ok ? `✅ ${esc(t('admin.bankCheckOk'))}` : `⚠️ ${esc(t('admin.bankCheckFail'))} ${esc(JSON.stringify(c.problems.slice(0, 3)))}`}
      <div style="font-weight:700;font-size:12.5px;margin-top:4px">${c.pass} / ${c.rounds}</div>
    </div>`;
  }

  function roomsHtml() {
    const rooms = store.listRooms();
    return `<div class="card">
      <h3>${esc(t('admin.roomsTitle'))} <span class="sub">${rooms.length}</span></h3>
      ${rooms.length ? rooms.map((r) => `<div class="room-card">
        <span class="code">${esc(r.code)}</span>
        <span class="rmeta">${esc(r.place === 'cafe' ? t('place.cafe') : r.place)} · ${esc(r.peopleLabel || r.people || '')} · ${esc(r.level === 'inter' ? t('level.inter') : t('level.beginner'))} · ${r.goal}${esc(t('create.stampsUnit'))} · ${esc(fmtDate(r.createdAt))}</span>
        <a class="btn btn-sm btn-amber" href="#/play/${esc(r.code)}">${esc(t('home.enter'))}</a>
        <button class="btn btn-sm btn-ghost" data-del-room="${esc(r.code)}">${esc(t('admin.deleteRoom'))}</button>
      </div>`).join('') : `<p>${esc(t('admin.noRooms'))}</p>`}
      <div class="row" style="margin-top:14px">
        <button class="btn btn-green" id="dl-excel2">${esc(t('admin.excel'))}</button>
        <button class="btn btn-ghost" id="reset-all">${esc(t('admin.reset'))}</button>
      </div>
    </div>`;
  }

  function bindBody(body) {
    body.querySelector('#dl-excel')?.addEventListener('click', doExcel);
    body.querySelector('#dl-excel2')?.addEventListener('click', doExcel);
    body.querySelectorAll('[data-detail]').forEach((b) => b.addEventListener('click', () => showDetail(b.dataset.detail)));
    body.querySelectorAll('#rank-tabs button').forEach((b) => b.addEventListener('click', () => {
      rankMode = b.dataset.rk;
      localStorage.setItem('mm3d_admin_rank', rankMode);
      body.querySelectorAll('#rank-tabs button').forEach((x) => x.classList.toggle('on', x === b));
      const rl = body.querySelector('#rank-list');
      if (rl) rl.innerHTML = rankListHtml(stats());
    }));
    body.querySelector('#bank-check')?.addEventListener('click', () => {
      const res = randomCheck(20, 10);
      checkState.result = res;
      const box = body.querySelector('#bank-check-box');
      box.innerHTML = renderCheck(res) + sampleHtml();
    });
    body.querySelector('#bank-view')?.addEventListener('click', () => showAllQuestions());
    body.querySelector('#q-add')?.addEventListener('click', () => {
      const lvl = body.querySelector('#q-level').value;
      const show = body.querySelector('#q-show').value.trim();
      const options = body.querySelector('#q-options').value.split(',').map((s) => s.trim()).filter(Boolean);
      const answer = Number(body.querySelector('#q-answer').value) - 1;
      if (!show || options.length !== 3 || new Set(options).size !== 3 || answer < 0 || answer > 2) { toast(t('admin.qMissing'), 2800); return; }
      store.addCustom({ level: lvl, show, options, answer, promptText: body.querySelector('#q-prompt').value.trim() || null });
      toast(t('admin.qAdded'));
      paint();
    });
    body.querySelectorAll('[data-delq]').forEach((b) => b.addEventListener('click', () => { store.deleteCustom(b.dataset.delq); paint(); }));
    body.querySelectorAll('[data-del-room]').forEach((b) => b.addEventListener('click', () => { store.deleteRoom(b.dataset.delRoom); toast(t('toast.roomDeleted')); paint(); }));
    body.querySelector('#reset-all')?.addEventListener('click', () => {
      if (confirm(t('admin.resetConfirm'))) { store.clearAll(); clearSamplePlays(); toast(t('toast.resetDone')); paint(); }
    });
    if (checkState.result && tab === 'bank') {
      const box = body.querySelector('#bank-check-box');
      if (box && !box.innerHTML.trim()) box.innerHTML = renderCheck(checkState.result);
    }
  }

  function sampleHtml() {
    const qs = generateRound({ level: 'beginner', count: 10, lang: getLang(), custom: store.listCustom() });
    return `<div style="margin-top:12px">
      <div style="font-size:12.5px;font-weight:900;color:var(--brown)">${esc(t('admin.bankSample'))}</div>
      ${qs.map((q, i) => `<div class="q-item"><span>${i + 1}. ${esc(typeof q.show === 'string' ? q.show : q.show.value)} <small>[${esc(catName(q.cat))}]</small></span><small>→ ${esc(q.answerText)}</small></div>`).join('')}
    </div>`;
  }

  function showAllQuestions() {
    const list = allQuestions(getLang()).concat(store.listCustom().map((q) => ({ id: q.id, level: q.level, cat: 'custom', show: q.show, answer: q.options[q.answer] })));
    openModal(`
      <button class="x" data-close>✕</button>
      <h3>${esc(t('admin.bankAll'))} <span class="sub" style="font-size:13px;color:var(--ink2)">${list.length}</span></h3>
      <div style="max-height:60vh;overflow:auto;margin-top:10px">
        ${list.map((q) => `<div class="q-item"><span>${esc(q.show)} <small>[${esc(catName(q.cat))}]</small></span><small>→ ${esc(q.answer)}</small></div>`).join('')}
      </div>`, { wide: true });
  }

  function showDetail(playId) {
    const p = store.listPlays().find((x) => x.id === playId);
    if (!p) return;
    const sa = store.speechAccOf(p);
    const rows = (p.answers || []).map((a, i) => `<div class="q-item"><span>${i + 1}. ${a.label ? esc(a.label) + ' ' : ''}<small>(${esc(a.qid)} · ${esc(catName(a.cat))})</small></span><small style="color:${a.correct ? '#0c8a55' : '#c0211a'};font-weight:900">${a.correct ? t('admin.correct') : t('admin.wrong')}</small></div>`).join('');
    openModal(`
      <button class="x" data-close>✕</button>
      <h3>${esc(t('admin.detailTitle'))}</h3>
      <p>${esc(p.learner || '—')} · ${esc(p.level === 'inter' ? t('level.inter') : t('level.beginner'))} · 🎟️ ${p.stamps}/${p.goal} · ⭐ ${p.score} · ${esc(fmtTime(p.durationMs))}${sa != null ? ` · 🎙️ ${sa}%` : ''}${p.demo ? ` · <span class="mini-tag demo">${esc(t('admin.rankSampleTag'))}</span>` : ''}</p>
      <div style="margin-top:10px;max-height:52vh;overflow:auto">${rows || '—'}</div>`, { wide: true });
  }

  function doExcel() {
    const res = exportExcel();
    if (!res.ok) { toast('XLSX 라이브러리를 불러오지 못했어요. 새로 고침 후 다시 시도해 주세요.', 3000); return; }
    toast(t('admin.excelDone'));
  }

  paint();
}
