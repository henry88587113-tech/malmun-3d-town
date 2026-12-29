// 말문클릭 3D 한국어 타운 — 홈 (장소별 3D 방탈출 로비)
import { t, esc, getLang, numUnit } from '../core/i18n.js';
import { header, bindHeader, sourceButton, bindSource, footer, openHowTo } from './common.js';
import { PLACES, placeTitleKey } from '../data/places.js';
import { themeChipHtml } from '../data/webzine-links.js';
import { BEGINNER_ACTIONS, INTER_ACTIONS } from '../data/actions.js';
import { openModal, closeModal, copyText, toast, siteBase } from '../core/ui.js';
import { wadizBannerHtml } from '../core/wadiz-banner.js';
import { pick } from '../core/i18n.js';
import * as store from '../core/store.js';
import { readHabit, readLevel, streakInfo, dayStr } from '../core/verbs-habit.js?v=20261229-roulettecourse1';
import { TIDY_CONF, TIDY_TOTAL_SETS } from '../data/tidy-data.js?v=20261229-roulettecourse1';
import { openLingo } from '../core/lingo-overlay.js?v=20261229-roulettecourse1';
import { openRoulette } from '../core/roulette-overlay.js?v=20261229-roulettecourse1';

const HOME_LEVEL_KEY = { 1: 'vb.level1Title', 2: 'vb.level2Title', 3: 'vb.level3Title' };

export function mountHome(root, { rerender }) {
  const saved = localStorage.getItem('mm3d_level') === 'inter' ? 'inter' : 'beginner';
  // 🎬 동사 챌린지 홈 연동: 난이도를 골랐으면 [▶ 오늘 3분 시작]으로 바로 오늘의 미션으로, 🔥 스트릭도 보여 줍니다
  const vLv = readLevel();
  const vStreak = streakInfo(readHabit(), dayStr());

  root.innerHTML = `
  ${header('home')}
  <div class="wrap">
    <section class="hero">
      <div class="hero-bg" style="background-image:url('./assets/cafe-hero.jpg')"></div>
      <div class="hero-shade"></div>
      <div class="hero-inner">
        <span class="hero-badge">${esc(t('home.badge'))}</span>
        <h1>${esc(t('home.t1'))}<br><span class="hl">${esc(t('home.t2'))}</span></h1>
        <p class="lead">${esc(t('home.lead'))}</p>
        <div class="hero-cta">
          <button class="btn btn-amber btn-big" id="home-start">${esc(t('home.ctaStart'))}</button>
          <button class="btn btn-blue btn-big" id="home-quiz">📝 ${esc(t('nav.quizOnly'))}</button>
          <a class="btn btn-white btn-big" href="#/create">${esc(t('home.ctaCreate'))}</a>
        </div>
        <div class="hero-more">
          <a class="btn btn-more btn-big" id="home-more" href="#/more">${esc(t('home.moreCta'))}</a>
        </div>
        <div class="hero-stats">
          <span>${esc(t('home.stat1'))}</span>
          <span>${esc(t('home.stat2'))}</span>
          <span>${esc(t('home.stat3'))}</span>
          <span>${esc(t('home.freeNote'))}</span>
        </div>
      </div>
      <div class="hero-scene-tags">
        <span>${esc(t('place.scramble'))}</span><span>${esc(t('place.topik'))}</span><span>${esc(t('place.restaurant'))}</span><span>${esc(t('place.salon'))}</span><span>${esc(t('place.cafe'))}</span><span>${esc(t('place.convenience'))}</span><span>${esc(t('place.hospital'))}</span><span>${esc(t('place.subway'))}</span>
      </div>
    </section>

    ${wadizBannerHtml({ testid: 'wadiz-banner-home', cls: 'wadiz-home' })}

    <section class="rlt-entry" data-testid="roulette-entry-section">
      <div class="rlt-entry-glow" aria-hidden="true"></div>
      <span class="rlt-entry-emoji" aria-hidden="true">🎡</span>
      <div class="rlt-entry-text">
        <span class="rlt-entry-badge" data-testid="roulette-new-badge">${esc(t('home.rouletteBadge'))}</span>
        <h2>${esc(t('home.rouletteTitle'))}</h2>
        <p>${esc(t('home.rouletteDesc'))}</p>
        <div class="rlt-entry-meta">
          <span aria-hidden="true">🔊 → 🎯 → 🎤</span>
          <span>${esc(t('home.rouletteMeta'))}</span>
          <span id="home-roulette-progress" data-testid="roulette-home-progress"></span>
        </div>
      </div>
      <button type="button" class="btn btn-amber btn-big rlt-entry-cta" id="home-roulette" data-testid="roulette-entry-btn">${esc(t('home.rouletteCta'))}</button>
    </section>

    <section class="verb-entry td-entry" data-testid="tidy-entry-section">
      <div class="verb-entry-glow" aria-hidden="true"></div>
      <span class="verb-entry-emoji td-entry-emoji" aria-hidden="true">🧹</span>
      <div class="verb-entry-text">
        <span class="verb-entry-badge" data-testid="tidy-new-badge">${esc(t('home.tidyBadge'))}</span>
        <h2>${esc(t('home.tidyTitle'))}</h2>
        <p>${esc(t('home.tidyDesc'))}</p>
        <div class="verb-entry-meta">
          <span class="verb-entry-flow" aria-hidden="true">🍳 → 🏪 → 🧳 → 🏫 → 🛒 → 🏥 → ⏰</span>
          <span>${esc(t('home.tidyMeta'))}</span>
          <span id="home-tidy-progress" data-testid="tidy-home-progress"></span>
        </div>
      </div>
      <a class="btn btn-amber btn-big verb-entry-cta td-entry-cta" id="home-tidy" href="#/tidy" data-testid="tidy-entry-btn">${esc(t('home.tidyCta'))}</a>
    </section>
    <section class="section lingo-entry" data-testid="lingo-entry-section">
      <div class="sec-head">
        <div>
          <h2>🧩🌧️ 링고 매치 · 워드 레인 <span style="font-size:12px;color:#b45309;font-weight:900">NEW</span></h2>
          <p>바로 플레이 · 원어민 MP3 발음 · 🎵 BGM · 학습 이력 자동 합산 · Play now — Lingo Match &amp; Word Rain</p>
        </div>
      </div>
      <div class="lingo-grid">
        <button type="button" class="lingo-card" data-lingo="lingo-match" data-testid="lingo-open-match">
          <span class="lc-em" aria-hidden="true">🧩</span>
          <span class="lc-tx"><span class="lc-badge">NEW</span><b>🧩 링고 매치 · Lingo Match</b><small>타일 연결 단어 퍼즐 · 한국어/영어/한·영 · 4×4·6×4·6×6 · L1·L2·L3</small></span>
          <span class="lc-go">▶ 바로 플레이</span>
        </button>
        <button type="button" class="lingo-card rain" data-lingo="word-rain" data-testid="lingo-open-rain">
          <span class="lc-em" aria-hidden="true">🌧️</span>
          <span class="lc-tx"><span class="lc-badge">NEW</span><b>🌧️ 링고 클릭: 워드 레인 · Word Rain</b><small>낙하 단어 타이핑 &amp; 🎤 말하기 · 20단어면 스테이지 클리어</small></span>
          <span class="lc-go">▶ 바로 플레이</span>
        </button>
      </div>
    </section>



    <section class="section new-zones" data-testid="new-zones-section">
      <div class="sec-head">
        <div>
          <h2>${esc(t('home.newZonesTitle'))}</h2>
          <p>${esc(t('home.newZonesSub'))}</p>
        </div>
      </div>
      <div class="places-grid new-zones-grid">
        ${PLACES.filter((p) => p.newZone).map((p, i) => placeCard(p, i)).join('')}
      </div>
    </section>

    <section class="verb-entry" data-testid="vb-entry-section">
      <div class="verb-entry-glow" aria-hidden="true"></div>
      <span class="verb-entry-emoji" aria-hidden="true">🎬</span>
      <div class="verb-entry-text">
        <span class="verb-entry-badge">${esc(t('vb.homeBadge'))}</span>
        <h2>${esc(t('vb.homeTitle'))}</h2>
        <p>${esc(t('vb.homeDesc'))}</p>
        <div class="verb-entry-meta">
          <span class="verb-entry-flow" aria-hidden="true">👀👂 → 👆 → 🧩 → 🎤</span>
          <span>${esc(t('vb.homeMeta'))}</span>
          <span id="home-verbs-streak" data-testid="vb-home-streak">${vStreak.streak > 0 ? esc(t('vb.streakN', { n: vStreak.streak })) : ''}</span>
          <span id="home-verbs-level" data-testid="vb-home-level">${vLv ? esc(t(HOME_LEVEL_KEY[vLv])) : ''}</span>
          <span id="home-verbs-progress"></span>
        </div>
      </div>
      <a class="btn btn-amber btn-big verb-entry-cta" id="home-verbs" href="${vLv ? '#/verbs?start=1' : '#/verbs'}" data-testid="vb-entry-btn">${esc(vLv ? t('vb.ctaToday') : t('vb.homeCta'))}</a>
    </section>

    <section class="section">
      <div class="sec-head">
        <div>
          <h2>${esc(t('home.placesTitle'))}</h2>
          <p>${esc(t('home.placesSub'))}</p>
        </div>
        <div class="level-pills" id="home-level">
          <button data-lv="beginner" class="${saved === 'beginner' ? 'on' : ''}">${esc(t('level.beginner'))}</button>
          <button data-lv="inter" class="${saved === 'inter' ? 'on' : ''}">${esc(t('level.inter'))}</button>
        </div>
      </div>
      <div class="places-grid">
        ${PLACES.filter((p) => !p.newZone).map((p, i) => placeCard(p, i)).join('')}
      </div>
      <p class="places-note">${esc(t('home.placesNote'))}</p>
    </section>

    <section class="section">
      <div class="sec-head">
        <div>
          <h2>${esc(t('home.actionsTitle'))}</h2>
          <p>${esc(t('home.actionsSub'))}</p>
        </div>
      </div>
      <div class="actions-strip" id="home-actions"></div>
    </section>

    <section class="section">
      <div class="feat-grid">
        <div class="feat">
          <div class="fi">🧠</div>
          <h3>${esc(t('home.smartTitle'))}</h3>
          <ul>
            <li><b>${esc(t('home.smart1t'))}</b> ${esc(t('home.smart1d'))}</li>
            <li><b>${esc(t('home.smart2t'))}</b> ${esc(t('home.smart2d'))}</li>
            <li><b>${esc(t('home.smart3t'))}</b> ${esc(t('home.smart3d'))}</li>
          </ul>
        </div>
        <div class="feat">
          <div class="fi">🎤</div>
          <h3>${esc(t('play.avatarDoing'))}</h3>
          <p>${esc(t('how.s2d'))}</p>
          <div style="margin-top:12px"><button class="btn btn-white" id="home-how">${esc(t('home.ctaHow'))}</button></div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="sec-head"><div><h2>${esc(t('home.howTitle'))}</h2></div></div>
      <div class="steps4">
        ${[1, 2, 3, 4].map((i) => `
          <div class="stepcard">
            <div class="num">${i}</div>
            <b>${esc(t(`home.how${i}t`))}</b>
            <span>${esc(t(`home.how${i}d`))}</span>
          </div>`).join('')}
      </div>
    </section>
  </div>
  ${footer()}
  <div id="home-rooms"></div>`;

  bindHeader(root, { rerender });
  bindSource(root);

  let level = saved;
  root.querySelectorAll('#home-level button').forEach((b) => b.addEventListener('click', () => {
    level = b.dataset.lv;
    localStorage.setItem('mm3d_level', level);
    root.querySelectorAll('#home-level button').forEach((x) => x.classList.toggle('on', x.dataset.lv === level));
    renderActions();
  }));

  function renderActions() {
    const list = level === 'inter' ? INTER_ACTIONS : BEGINNER_ACTIONS;
    const el = root.querySelector('#home-actions');
    el.innerHTML = list.map((a) => `
      <div class="act-tile">
        <div class="em">${a.emoji}</div>
        <b>${esc(a.ko)}</b>
        <span>${esc(pick(a.tr))}</span>
      </div>`).join('');
  }
  renderActions();

  // 🧹 싹 정리 단어 퍼즐 — 완료한 세트가 있으면 홈 입구 카드에 🏆 배지
  try {
    const tdDone = JSON.parse(localStorage.getItem(TIDY_CONF.progressKey) || '{}') || {};
    const n = Object.keys(tdDone).filter((k) => tdDone[k]).length;
    const tdp = root.querySelector('#home-tidy-progress');
    if (tdp && n > 0) tdp.textContent = t('home.tidyDone', { n: Math.min(n, TIDY_TOTAL_SETS) });
  } catch (_) {}

  root.querySelector('#home-start').addEventListener('click', () => startDemo(level));
  root.querySelectorAll('[data-lingo]').forEach((b) => b.addEventListener('click', () => { try { openLingo(b.dataset.lingo); } catch (_) {} }));
  root.querySelector('#home-roulette').addEventListener('click', () => { try { openRoulette(); } catch (_) {} });
  // ⭐ 140칸 도장 진행 — 있으면 입구 카드에 🏆 n/140 배지
  try {
    const hsRaw = JSON.parse(localStorage.getItem('hangul_roulette_stamps_v1') || '{}') || {};
    const hn = Object.keys(hsRaw).filter((k) => /^[가-힣]$/.test(k)).length;
    const hpel = root.querySelector('#home-roulette-progress');
    if (hpel && hn > 0) hpel.textContent = t('home.rouletteDone', { n: Math.min(hn, 140) });
  } catch (_) {}
  root.querySelector('#home-quiz').addEventListener('click', () => { location.hash = `#/quiz?level=${level}`; });
  root.querySelector('#home-how').addEventListener('click', openHowTo);

  // 🎬 동사 액션 챌린지 — 이미 깬 팩이 있으면 홈 카드에 🏆 배지
  try {
    const vp = JSON.parse(localStorage.getItem('mm3d_verbs_progress_v1') || '{}') || {};
    const cleared = Math.max(0, (Number(vp.unlocked) || 1) - 1);
    const pel = root.querySelector('#home-verbs-progress');
    if (pel && cleared > 0) pel.textContent = `🏆 ${cleared}`;
  } catch (_) {}

  // 장소 카드
  root.querySelectorAll('[data-place]').forEach((btn) => {
    const open = () => {
      const id = btn.dataset.place;
      const p = PLACES.find((x) => x.id === id);
      if (!p) return;
      if (p.route) { location.hash = p.route; return; }
      if (p.status === 'live') { startDemo(level, p.theme || 'cafe'); return; }
      openModal(`
      <button class="x" data-close>✕</button>
      <h3>${esc(p.emoji)} ${esc(t(p.nameKey))}</h3>
      <p style="margin-top:6px">${esc(p.status === 'preview' ? t('place.previewMsg') : t('place.soonMsg'))}</p>
      <div style="border-radius:18px;overflow:hidden;margin-top:12px;box-shadow:var(--shadow2)">
        <img src="./${esc(p.img)}" alt="" style="width:100%;display:block">
      </div>
      <div class="row">
        <button class="btn btn-amber" id="pv-go">${esc(t('place.previewGo'))}</button>
        <button class="btn btn-white" data-close>${esc(t('common.close'))}</button>
      </div>`, {
        wide: true,
        onMount: () => document.querySelector('#pv-go')?.addEventListener('click', () => { closeModal(); startDemo(level); }),
      });
    };
    btn.addEventListener('click', (e) => {
      if (e.target.closest('a')) return; // 📖 웹진 칩 링크는 새 창으로만 열고 카드 진입은 막는다
      open();
    });
    btn.addEventListener('keydown', (e) => {
      if (e.target.closest('a')) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  });

  function startDemo(lv, placeCode = 'cafe') {
    const place = placeCode || 'cafe';
    const isCafe = place === 'cafe';
    const code = store.makeCode();
    const room = { code, place, people: 'solo', peopleLabel: t('create.peopleSolo'), level: lv, goal: isCafe ? 10 : 5, name: '', createdAt: new Date().toISOString() };
    store.saveRoom(room);
    location.hash = `#/play/${code}`;
  }

  // 내가 만든 방 (있으면)
  const rooms = store.listRooms();
  if (rooms.length) {
    const box = root.querySelector('#home-rooms');
    box.innerHTML = `<div class="wrap"><section class="section"><div class="sec-head"><div><h2>${esc(t('create.myRooms'))}</h2></div></div>
      <div class="card">${rooms.slice(0, 4).map((r) => `
        <div class="room-card">
          <span class="code">${esc(r.code)}</span>
          <span class="rmeta">${esc(t(placeTitleKey(r.place)))} · ${esc(r.level === 'inter' ? t('level.inter') : t('level.beginner'))} · ${esc(numUnit(r.goal, 'create.stampsUnit'))}</span>
          <a class="btn btn-sm btn-amber" href="#/play/${esc(r.code)}">${esc(t('home.enter'))}</a>
        </div>`).join('')}</div></section></div>`;
  }
}

function placeCard(p, i) {
  const statusChip = p.status === 'live'
    ? `<span class="chip live">${esc(t('home.live'))}</span>`
    : p.status === 'preview' ? `<span class="chip preview">${esc(t('home.preview'))}</span>` : `<span class="chip soon">${esc(t('home.soon'))}</span>`;
  const newChip = p.isNew ? `<span class="chip new" data-testid="${esc(p.id)}-new-chip">NEW</span>` : '';
  const go = p.status === 'live' ? t('home.enter') : p.status === 'preview' ? t('home.previewBtn') : t('home.soonBtn');
  // 카드 제목 이모지 중복 방지 — 이름 키에 이미 이모지가 있으면(☕ 카페 탈출 · 💇 미용실 …) place.emoji 를 또 붙이지 않는다
  const nm = t(p.nameKey);
  const titleTxt = `${p.emoji && !/^\p{Extended_Pictographic}/u.test(nm) ? p.emoji + ' ' : ''}${nm}`;
  return `
    <div class="place-card ${p.status === 'live' ? 'live' : p.status} ${p.route ? 'salon-card' : ''}" data-place="${p.id}" data-testid="place-${p.id}" role="button" tabindex="0">
      <div class="ph" style="background-image:url('./${esc(p.img)}')"></div>
      <div class="shade"></div>
      <div class="pc-top">${statusChip}${newChip}</div>
      <div class="pc-body">
        <h3>${esc(titleTxt)}</h3>
        <p>${esc(t(p.descKey))}</p>
        <div class="pc-actions">
          <span class="pc-go">${esc(go)}</span>
          ${p.id === 'cafe' ? `<a class="pc-go pc-talk" href="#/talk" data-testid="cafe-talk-badge">${esc(t('home.talkBadge'))}</a>` : ''}
          ${p.status === 'live' && p.theme ? themeChipHtml(p.theme, { testid: `wz-theme-chip-${p.theme}` }) : ''}
        </div>
      </div>
    </div>`;
}
