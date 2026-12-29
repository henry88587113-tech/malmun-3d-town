// 말문클릭 3D 한국어 타운 — 앱 라우터 (#/ , #/create, #/admin, #/play/:code, #/play?theme=conv|hospital|subway, #/tidy)
import { mountHome } from './screens/home.js?v=20261229-roulettecourse1';
import { mountMore } from './screens/more.js?v=20261229-roulettecourse1';
import { mountCreate } from './screens/create.js?v=20261229-roulettecourse1';
import { mountAdmin } from './screens/admin.js';
import { mountPlay } from './screens/play.js?v=20261229-roulettecourse1';
import { mountQuizOnly } from './screens/quizonly.js?v=20261229-roulettecourse1';
import { mountVerbs } from './screens/verbs.js?v=20261229-roulettecourse1';
import { mountSalon } from './screens/salon.js?v=20261229-roulettecourse1';
import { mountSalonBroadcast } from './screens/salon-broadcast.js?v=20261229-roulettecourse1';
import { mountRestaurant } from './screens/restaurant.js?v=20261229-roulettecourse1';
import { mountRestaurantBroadcast } from './screens/restaurant-broadcast.js?v=20261229-roulettecourse1';
import { mountAirport } from './screens/airport.js?v=20261229-roulettecourse1';
import { mountAirportBroadcast } from './screens/airport-broadcast.js?v=20261229-roulettecourse1';
import { mountTwentyQ } from './screens/twentyq.js?v=20261229-roulettecourse1';
import { mountSpeak } from './screens/speak.js?v=20261229-roulettecourse1';
import { mountTopik } from './screens/topik.js?v=20261229-roulettecourse1';
import { mountTopikBroadcast } from './screens/topik-broadcast.js?v=20261229-roulettecourse1';
import { mountScramble } from './screens/scramble.js?v=20261229-roulettecourse1';
// 🎮 2026-12-26 — 새 게임 공간 5곳 (#/studio · #/classroom · #/arcade · #/gallery · #/talk · #/escape)
import { mountZone } from './screens/zone.js?v=20261229-roulettecourse1';
import { mountEscape } from './screens/escape.js?v=20261229-roulettecourse1';
// 🧹 2026-12-28 — 싹 정리 단어 퍼즐 (#/tidy) · 11방 30세트 360장 · 성우 음성 · 쉬움/도전 60초 타이머
import { mountTidy } from './screens/tidy.js?v=20261229-roulettecourse1';
import { closeModal } from './core/ui.js';
import { captureRef, getRef as readRefTag } from './core/ref-tag.js?v=20261229-roulettecourse1';
import { getLang, t, esc } from './core/i18n.js';
import { initPwa } from './core/pwa.js';
import { isWebGLError, reportWebGLError, showWebGLFallback } from './core/webgl-fallback.js';
import { normalizePlace } from './data/places.js?v=20261229-roulettecourse1';
import * as store from './core/store.js';
import * as tutorial from './core/tutorial-overlay.js?v=20261229-roulettecourse1';
import * as bgm from './core/bgm.js?v=20261229-roulettecourse1';
import { buildClassroomContext, saveClassroomContext } from './core/classroom-bridge.js';

const root = document.getElementById('app');
let cleanup = null;
let current = { name: 'home' };

function parseHash() {
  const raw = (location.hash || '#/').replace(/^#/, '');
  const [pathPart, queryStr] = raw.split('?');
  const path = pathPart || '/';
  const query = {};
  new URLSearchParams(queryStr || '').forEach((v, k) => { query[k] = v; });
  let m;
  if (path === '/' || path === '') return { name: 'home', query };
  if (path.match(/^\/more\/?$/)) return { name: 'more', query };
  if (path.match(/^\/create\/?$/)) return { name: 'create', query };
  if (path.match(/^\/admin\/?$/)) return { name: 'admin', query };
  if (path.match(/^\/quiz\/?$/)) return { name: 'quiz', query };
  if (path.match(/^\/verbs\/?$/)) return { name: 'verbs', query };
  if (path.match(/^\/scramble\/?$/)) return { name: 'scramble', query };
  if (path.match(/^\/topik-broadcast\/?$/)) return { name: 'topik-broadcast', query };
  if (path.match(/^\/topik\/?$/)) return { name: 'topik', query };
  if (path.match(/^\/salon-broadcast\/?$/)) return { name: 'salon-broadcast', query };
  if (path.match(/^\/restaurant-broadcast\/?$/)) return { name: 'restaurant-broadcast', query };
  if (path.match(/^\/restaurant\/?$/)) return { name: 'restaurant', query };
  if (path.match(/^\/airport-broadcast\/?$/)) return { name: 'airport-broadcast', query };
  if (path.match(/^\/airport\/?$/)) return { name: 'airport', query };
  if (path.match(/^\/twentyq\/?$/)) return { name: 'twentyq', query };
  if (path.match(/^\/speak\/?$/)) return { name: 'speak', query };
  // 🎮 새 게임 공간 5곳 (2026-12-26)
  if ((m = path.match(/^\/(studio|classroom|arcade|gallery|talk)\/?$/))) return { name: 'zone', query, params: { space: m[1] } };
  if (path.match(/^\/escape\/?$/)) return { name: 'escape', query };
  if (path.match(/^\/tidy\/?$/)) return { name: 'tidy', query };
  if (path.match(/^\/salon\/?$/)) return { name: 'salon', query };
  if ((m = path.match(/^\/play\/([A-Za-z0-9_-]+)\/?$/))) return { name: 'play', query, params: { code: m[1] } };
  if (path.match(/^\/play\/?$/)) return { name: 'play', query, params: {} };
  return { name: 'home', query };
}
// 🎮 인터랙티브 튜토리얼 — 라우트 화면이 열리면 [?] 버튼을 달고, 처음 1번만 자동 표시한다.
//    live(실시간 대결·멀티 방)면 자동 표시 OFF — [?] 버튼으로만 수동 열람.
function armTutorial(key, { live = false, ready = null, delay = 350 } = {}) {
  try {
    tutorial.setTutorialLang(() => getLang());
    tutorial.mountHelpButton();
    tutorial.setTutorialCurrentKey(key);
    tutorial.maybeAutoShowTutorial(key, { live, ready, delay });
  } catch (e) { console.warn('[tutorial]', e && e.message); }
}
const isBattleQuery = (q) => !!(q && (q.mode === 'battle' || q.mode === 'tournament' || q.tournament === '1' || q.tournament === 'true'));

function render() {
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  try { closeModal(); } catch (_) {}
  try { tutorial.closeTutorial(); tutorial.setTutorialCurrentKey(''); } catch (_) {}
  document.body.classList.remove('play-mode');
  const route = parseHash();
  current = route;
  window.__mmRoute = route.name;
  // 🎵 배경음악 분위기: 방탈출 3D(#/escape)는 라이트 미스터리, 나머지(카페·마을·싹 정리 등)는 밝은 캐주얼 루프
  //    + 새 화면의 상단 바에 🎵/🔇 토글을 다시 붙인다
  try { bgm.setMood(route.name === 'escape' ? 'mystery' : 'bright'); } catch (_) {}
  setTimeout(() => { try { bgm.syncToggle(); } catch (_) {} }, 0);
  const rerender = () => render();
  let fallbackRoom = null;

  try {
    if (route.name === 'play') {
      document.body.classList.add('play-mode');
      // 방 설정 읽기: 저장된 방 → 없으면 기본 데모(카페·초보·10개)
      let room = route.params.code ? store.getRoom(route.params.code) : null;
      if (route.params.code && !room) {
        // 🚨 방 코드로 들어왔는데 저장된 방이 없어 조용히 데모로 대체됨 — 관제탑에 신고(개인정보 0)
        try { if (typeof window.bmnReportUserBlock === 'function') window.bmnReportUserBlock({ action: 'room_join', code: 'not-found', message: '방 코드로 저장된 방을 찾지 못해 데모로 대체 (' + String(route.params.code).slice(0, 12) + ')' }); } catch (_) {}
      }
      if (!room) {
        room = {
          code: route.params.code || 'DEMO', place: 'cafe', people: 'solo', level: route.query.level === 'inter' ? 'inter' : 'beginner',
          goal: Number(route.query.goal) || 10, learner: route.query.name || store.getSavedName() || t('play.guest'), demo: true,
        };
      }
      if (route.query.level) room = { ...room, level: route.query.level === 'inter' ? 'inter' : 'beginner' };
      if (route.query.goal) room = { ...room, goal: Number(route.query.goal) || 10 };
      if (route.query.theme) room = { ...room, place: normalizePlace(route.query.theme) };
      if (route.query.place) room = { ...room, place: normalizePlace(route.query.place) };
      room = { ...room, learner: room.name || room.learner || store.getSavedName() || t('play.guest') };
      fallbackRoom = room;
      const inst = mountPlay(root, { room, onExit: () => { location.hash = '#/'; } });
      cleanup = () => inst.cleanup();
      window.__mmPlay = inst;
      armTutorial('play', { live: !!(room.people && room.people !== 'solo') || isBattleQuery(route.query) || !!(route.query.people && route.query.people !== 'solo'), ready: () => !!root.querySelector('#pg-canvas') });
      return;
    }

    if (route.name === 'more') { mountMore(root, { rerender }); cleanup = null; }
    else if (route.name === 'create') { mountCreate(root, { rerender }); cleanup = null; }
    else if (route.name === 'admin') { mountAdmin(root, { rerender }); cleanup = null; }
    else if (route.name === 'quiz') { document.body.classList.remove('play-mode'); cleanup = mountQuizOnly(root, { rerender, query: route.query }); armTutorial('quiz', { ready: () => !!root.querySelector('#qz-opts') }); return; }
    else if (route.name === 'verbs') { document.body.classList.remove('play-mode'); cleanup = mountVerbs(root, { rerender, query: route.query }); armTutorial('verbs', { ready: () => { const p = root.querySelector('#vb-play'); return !!p && !p.hidden; } }); return; }
    else if (route.name === 'scramble') {
      // 🧩 한국어 문장 나열 (#/scramble · ?verbs=eat,drink 이어하기 · ?level=1)
      document.body.classList.remove('play-mode');
      cleanup = mountScramble(root, { rerender, query: route.query });
      armTutorial('scramble');
      return;
    }
    else if (route.name === 'topik') {
      // 🏛️ TOPIK 실전 시험장 3D (#/topik · ?mode=battle · ?tournament=1)
      document.body.classList.add('play-mode');
      const inst = mountTopik(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      window.__topikPlay = inst;
      armTutorial('topik', { live: isBattleQuery(route.query), ready: () => !!root.querySelector('#tp-pad') });
      return;
    }
    else if (route.name === 'topik-broadcast') {
      // 📺 TOPIK 실전 시험장 16:9 실시간 중계화면 (#/topik-broadcast)
      document.body.classList.remove('play-mode');
      const inst = mountTopikBroadcast(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      return;
    }
    else if (route.name === 'salon') {
      // 💇 미용실 3D 미로형 방탈출 (#/salon · ?mode=battle · ?tournament=1)
      document.body.classList.add('play-mode');
      const inst = mountSalon(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      window.__salonPlay = inst;
      armTutorial('salon', { live: isBattleQuery(route.query), ready: () => !!root.querySelector('#sal-pad') });
      return;
    }
    else if (route.name === 'salon-broadcast') {
      // 📺 미용실 미로 16:9 실시간 중계화면 (#/salon-broadcast)
      document.body.classList.remove('play-mode');
      const inst = mountSalonBroadcast(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      return;
    }
    else if (route.name === 'restaurant') {
      // 🍽️ 식당 3D 미로형 방탈출 (#/restaurant · ?mode=battle · ?tournament=1)
      document.body.classList.add('play-mode');
      const inst = mountRestaurant(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      window.__restaurantPlay = inst;
      armTutorial('restaurant', { live: isBattleQuery(route.query), ready: () => !!root.querySelector('#res-pad') });
      return;
    }
    else if (route.name === 'restaurant-broadcast') {
      // 📺 식당 미로 16:9 실시간 중계화면 (#/restaurant-broadcast)
      document.body.classList.remove('play-mode');
      const inst = mountRestaurantBroadcast(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      return;
    }
    else if (route.name === 'airport') {
      // ✈️ 인천공항 3D 미로형 방탈출 (#/airport · ?mode=battle · ?tournament=1)
      document.body.classList.add('play-mode');
      const inst = mountAirport(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      window.__airportPlay = inst;
      armTutorial('airport', { live: isBattleQuery(route.query), ready: () => !!root.querySelector('#air-pad') });
      return;
    }
    else if (route.name === 'airport-broadcast') {
      // 📺 인천공항 3D 16:9 실시간 중계화면 (#/airport-broadcast)
      document.body.classList.remove('play-mode');
      const inst = mountAirportBroadcast(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      return;
    }
    else if (route.name === 'twentyq') {
      // ❓ 스무고개 챌린지 (#/twentyq) — 대화형 AI 스무고개(말·글 자유 질문) + 1:1 AI 대결 · 한국어/English · 0원
      document.body.classList.remove('play-mode');
      cleanup = mountTwentyQ(root, { rerender, query: route.query });
      armTutorial('twentyq', { ready: () => !!root.querySelector('#tq-input') });
      return;
    }
    else if (route.name === 'speak') {
      // 🎙️ 한영 입트임 · 말하기 훈련 (#/speak) — 무료 AI 말하기 교정 + 성장 이력 · 한국어/English · 0원
      document.body.classList.remove('play-mode');
      cleanup = mountSpeak(root, { rerender, query: route.query });
      armTutorial('speak', { ready: () => !!root.querySelector('#sk-starters') });
      return;
    }
    else if (route.name === 'zone') {
      // 🎮 새 게임 공간 (#/studio · #/classroom · #/arcade · #/gallery · #/talk) — 자리마다 다른 게임 13종
      document.body.classList.add('play-mode');
      const inst = mountZone(root, { rerender, query: route.query, spaceId: route.params.space });
      cleanup = () => inst.cleanup();
      window.__zoneInst = inst;
      return;
    }
    else if (route.name === 'escape') {
      // 🔐 방탈출 3D (#/escape) — 잠긴 문 3~5개(보스 3연속) · 빛나는 출구
      document.body.classList.add('play-mode');
      const inst = mountEscape(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      window.__escapeInst = inst;
      return;
    }
    else if (route.name === 'tidy') {
      // 🧹 싹 정리 단어 퍼즐 (#/tidy?room=kitchen|…|home|cafe|transit|feel|verbs&set=1~10) — 11방 30세트 360장 · 성우 음성
      document.body.classList.remove('play-mode');
      const inst = mountTidy(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      window.__tidyPage = inst;
      return;
    }
    else { mountHome(root, { rerender }); cleanup = null; }

    window.scrollTo({ top: 0, behavior: 'auto' });
  } catch (e) {
    if (isWebGLError(e)) {
      // 3D 화면을 열지 못한 경우: 영문 오류 대신 친절한 7개국어 안전 화면 + [📝 2D 문제 풀이만 바로 열기]
      console.warn('[webgl] 3D 화면을 열지 못해 안전 화면으로 전환', e && e.message);
      reportWebGLError(e);
      document.body.classList.remove('play-mode');
      cleanup = null;
      window.__mmPlay = null;
      window.__mmWebglError = String((e && e.message) || e).slice(0, 200);
      const lv = fallbackRoom && fallbackRoom.level === 'inter' ? 'inter' : 'beginner';
      const goal = (fallbackRoom && fallbackRoom.goal) || 10;
      const quizHash = `#/quiz?level=${lv}&goal=${goal}`;
      showWebGLFallback(root, {
        error: e,
        roomLabel: fallbackRoom ? `${t('place.' + (fallbackRoom.place || 'cafe'))} · ${t('play.room')} ${fallbackRoom.code || 'DEMO'}` : '',
        onRetry: () => render(),
        onQuiz: () => { location.hash = quizHash; },
      });
    } else {
      console.error(e);
      root.innerHTML = `<div class="fatal-err"><h2>${esc(t('webgl.title'))}</h2><p>${esc(String((e && e.message) || e))}</p><a class="btn btn-amber" href="#/">${esc(t('webgl.home'))}</a></div>`;
    }
  }
}

window.addEventListener('hashchange', render);
window.__mmTutorial = tutorial; // QA·디버그용 (튜토리얼 모듈)
window.addEventListener('DOMContentLoaded', () => {});

// 🎓 말문클릭 교실 불빛길에서 온 주소(?from=malmun&sid=…&cls=…&week=…&theme=…&return=…)는
//    해시 라우트(#/quiz?…)로 옮겨 받아 시험 화면을 바로 연다.
//    (주소창 검색값을 비워 두어야 학생이 홈으로 돌아갈 때 교실 모드에 갇히지 않는다.)
(function adoptClassroomQuery() {
  try {
    if (!location.search) return;
    const sq = new URLSearchParams(location.search);
    if (sq.get('from') !== 'malmun') return;
    const hashRaw = (location.hash || '').replace(/^#/, '');
    const hashPath = (hashRaw.split('?')[0] || '/');
    const ctx = buildClassroomContext(Object.fromEntries(sq.entries()));
    if (ctx) saveClassroomContext(ctx);
    let target = '';
    if (!hashRaw || hashPath === '/' || hashPath === '') target = `#/quiz?${sq.toString()}`;
    else if (hashPath === '/quiz') target = `#/quiz?${sq.toString()}`;
    if (target) {
      history.replaceState(null, '', `${location.pathname}${target}`);
    }
  } catch (e) {
    console.warn('[classroom] query adopt skipped', e);
  }
})();

render();

// 🎵 2026-12-28: ₩0 Web Audio 절차적 배경음악 + TTS 덕킹 + 마이크 음소거 + 상단 바 🎵/🔇 토글 (localStorage mm3d_bgm_v1)
try { bgm.initBgm({ storageKey: 'mm3d_bgm_v1' }); } catch (e) { console.warn('[bgm]', e && e.message); }

// 🏷️ 유입 꼬리표(?from= · ?ref=) 90일 기억 — 선택 기능 · 아주 가볍고 안전 (네트워크 전송 없음)
try { captureRef(); } catch (_) {}

// 🌐 2026-12-26 gostop1: PLAY ON 3D 허브로 돌아가는 링크(← PLAY ON 3D)에 지금 화면 언어를 붙여 보낸다.
//   → 허브도 사용자가 고른 언어 그대로 열린다 (허브 ↔ 하위 3D 월드 언어 동기화).
try {
  document.addEventListener('click', (ev) => {
    const t = ev.target;
    const a = t && t.closest ? t.closest('a[href*="playon-3d"]') : null;
    if (!a) return;
    try {
      const u = new URL(a.getAttribute('href'), location.href);
      u.searchParams.set('lang', getLang());
      a.setAttribute('href', u.toString());
    } catch (_) {}
  }, true);
} catch (_) {}

// 부트 로딩 숨김
setTimeout(() => {
  const b = document.getElementById('boot-loading');
  if (b) { b.classList.add('done'); setTimeout(() => b.remove(), 420); }
}, 220);

initPwa();

// 다국어 초기 언어 적용
document.documentElement.lang = ({ ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-CN', vi: 'vi', id: 'id', es: 'es' })[getLang()] || 'ko';

// QA · 개발용 훅
window.__mm = {
  store,
  route: () => window.__mmRoute,
  goto(hash) { location.hash = hash; },
  getRef() { try { return readRefTag(); } catch (_) { return ''; } },
};
