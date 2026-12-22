// 말문 월드 — 🔁 완료 화면 이어하기 3버튼 루프 자동 감사 — `node tests/loop-audit.mjs`
//  · 현재 구역 · X개 더 채우기 (verbs-habit: currentZone · zoneRemainingIds · continueInfo)
//  · 🗣️ AI 1분 대화 오프닝 (speak-core: parseLoopVerbIds · buildLoopPrompt · buildLoopOpeningAsk / loop-starters: 60동사)
//  · 🧩 문장 만들기 링크 (korean-click-flow/#/sentence-guide?verbs=…)
//  · 동사 칩 발음·뜻 힌트 · 동네 지도 라벨 줄바꿈 CSS · 7개국어 i18n(EN 한글 누출 0) · 버전/SW
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const dataUrl = (rel) => 'data:text/javascript;base64,' + Buffer.from(read(rel), 'utf8').toString('base64');
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const H = await import(dataUrl('js/core/verbs-habit.js'));
const SC = await import(dataUrl('js/core/speak-core.js'));
const LS = await import(dataUrl('js/data/loop-starters.js'));
const DICT = (await import(dataUrl('js/data/i18n-dict.js'))).DICT;
const VDATA = JSON.parse(read('js/data/verbs.json'));
const flatVerbs = VDATA.packs.flatMap((p) => p.verbs || []);
const ALL_IDS = flatVerbs.map((v) => v.id);
const VERB_BY_ID = Object.fromEntries(flatVerbs.map((v) => [v.id, v]));

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}
const HANGUL = /[\uac00-\ud7a3]/;
const BAD_WORDS = /결제|유료|payment|paid|price|구독|subscription/i;

// ---------- 1) 현재 구역 · continueInfo ----------
{
  const packs = VDATA.packs.map((p) => ({ id: p.id, verbs: p.verbs.map((v) => ({ id: v.id })) }));
  const mkProg = (done) => ({ tenseVerbs: { present: { 1: done.filter((id) => (VERB_BY_ID[id] || {}).pack === 1), 2: done.filter((id) => (VERB_BY_ID[id] || {}).pack === 2), 3: done.filter((id) => (VERB_BY_ID[id] || {}).pack === 3), 4: done.filter((id) => (VERB_BY_ID[id] || {}).pack === 4), 5: done.filter((id) => (VERB_BY_ID[id] || {}).pack === 5), 6: done.filter((id) => (VERB_BY_ID[id] || {}).pack === 6), 7: done.filter((id) => (VERB_BY_ID[id] || {}).pack === 7), 8: done.filter((id) => (VERB_BY_ID[id] || {}).pack === 8), 9: done.filter((id) => (VERB_BY_ID[id] || {}).pack === 9), 10: done.filter((id) => (VERB_BY_ID[id] || {}).pack === 10) }, past: {}, future: {} } });

  const c0 = H.currentZone(ALL_IDS, new Set());
  check('currentZone: 아무것도 안 했을 때 = 카페', c0 && c0.key === 'cafe' && c0.remaining === 10);
  check('currentZone: 5/10 → 카페 5개 남음', (() => { const z = H.currentZone(ALL_IDS, new Set(ALL_IDS.slice(0, 5))); return z.key === 'cafe' && z.done === 5 && z.remaining === 5; })());
  check('currentZone: 카페 10/10 → 다음 구역 편의점 20개', (() => { const z = H.currentZone(ALL_IDS, new Set(ALL_IDS.slice(0, 10))); return z.key === 'conv' && z.remaining === 20; })());
  check('currentZone: 편의점 다 채우면 병원', (() => { const z = H.currentZone(ALL_IDS, new Set(ALL_IDS.slice(0, 30))); return z.key === 'hospital' && z.remaining === 15; })());
  check('currentZone: 병원 다 채우면 지하철', (() => { const z = H.currentZone(ALL_IDS, new Set(ALL_IDS.slice(0, 45))); return z.key === 'subway' && z.remaining === 15; })());
  check('currentZone: 60/60 모두 완료 → null', H.currentZone(ALL_IDS, new Set(ALL_IDS)) === null);

  check('zoneRemainingIds: 카페 남은 3개 = 마지막 3개', eq(H.zoneRemainingIds(ALL_IDS, new Set(ALL_IDS.slice(0, 7)), 'cafe'), ALL_IDS.slice(7, 10)));
  check('zoneRemainingIds: 모르는 구역 → []', eq(H.zoneRemainingIds(ALL_IDS, new Set(), 'nope'), []));

  // 로그인(전체 접근): 카페 5개 완료 → 카페 5개 남음 · available 5 · locked 0
  const ciIn = H.continueInfo({ allIds: ALL_IDS, progress: mkProg(ALL_IDS.slice(0, 5)), packs, accessibleIds: ALL_IDS });
  check('continueInfo(로그인): zoneKey cafe · remaining 5 · available 5 · locked 0', ciIn.zoneKey === 'cafe' && ciIn.remaining === 5 && ciIn.available.length === 5 && ciIn.locked === 0 && !ciIn.allDone, JSON.stringify(ciIn));
  check('continueInfo(로그인): available = 아직 안 한 카페 동사', eq(ciIn.available, ALL_IDS.slice(5, 10)));

  // 비로그인(1팩 6개만 접근): 카페 5개 완료 → 지금 열 수 있는 건 1개, 나머지 4개는 무료 로그인
  const guestAcc = ALL_IDS.slice(0, 6);
  const ciGuest = H.continueInfo({ allIds: ALL_IDS, progress: mkProg(ALL_IDS.slice(0, 5)), packs, accessibleIds: guestAcc });
  check('continueInfo(게스트): remaining 5 · available 1 (v6) · locked 4', ciGuest.remaining === 5 && eq(ciGuest.available, [ALL_IDS[5]]) && ciGuest.locked === 4, JSON.stringify(ciGuest));
  const ciGuest2 = H.continueInfo({ allIds: ALL_IDS, progress: mkProg(guestAcc), packs, accessibleIds: guestAcc });
  check('continueInfo(게스트 6개 완료): available 0 · locked 4 · remaining 4', ciGuest2.remaining === 4 && ciGuest2.available.length === 0 && ciGuest2.locked === 4, JSON.stringify(ciGuest2));

  // 시제가 달라도(과거·미래) 완료한 동사는 채워진 것
  const progPast = { tenseVerbs: { present: {}, past: { 1: ALL_IDS.slice(0, 10) }, future: {} } };
  const ciPast = H.continueInfo({ allIds: ALL_IDS, progress: progPast, packs, accessibleIds: ALL_IDS });
  check('continueInfo: 과거 시제로 완료해도 카페 10/10 → 편의점', ciPast.zoneKey === 'conv' && ciPast.remaining === 20);

  const ciAll = H.continueInfo({ allIds: ALL_IDS, progress: mkProg(ALL_IDS), packs, accessibleIds: ALL_IDS });
  check('continueInfo: 60/60 → allDone', ciAll.allDone === true && ciAll.zoneKey === null && ciAll.remaining === 0);
}

// ---------- 2) 🗣️ 로컬 폴백 스타터 — 60동사 전부 ----------
{
  const ids = flatVerbs.map((v) => v.id);
  check('LOOP_STARTERS: 60동사 모두 존재', ids.every((id) => !!LS.LOOP_STARTERS[id]) && Object.keys(LS.LOOP_STARTERS).length === 60, String(Object.keys(LS.LOOP_STARTERS).length));
  let badDict = [], badPrompt = [];
  ids.forEach((id) => {
    const st = LS.LOOP_STARTERS[id];
    if (!st || !st.dict || !HANGUL.test(st.dict)) badDict.push(id);
    if (!st || !st.prompt || !st.prompt.includes(`'${st.dict}'`) || !st.prompt.endsWith('?')) badPrompt.push(id);
  });
  check('LOOP_STARTERS: 모든 dict = 한글 기본형', badDict.length === 0, badDict.join(','));
  check("LOOP_STARTERS: 모든 prompt = '기본형' + 질문으로 끝남", badPrompt.length === 0, badPrompt.join(','));
  check("eat 로컬 첫 질문 = 방금 '먹다' 배우셨죠! 오늘 뭐 먹었어요?", LS.loopOpeningLocal([VERB_BY_ID.eat]) === "방금 '먹다' 배우셨죠! 오늘 뭐 먹었어요?");
  check('loopOpeningLocal: 동사가 없으면 빈 문자열', LS.loopOpeningLocal([]) === '');
  check('loopOpeningLocal: 모르는 동사 id → 일반 문장', LS.loopOpeningLocal([{ id: 'zzz', ko: '테스트해요', mean: { ko: '테스트' } }]).includes('테스트해요'));
  check('loopOpeningLocal(en): 영어 안내 문장', /^You just learned/.test(LS.loopOpeningLocal([VERB_BY_ID.eat], { lang: 'en' })) && LS.loopOpeningLocal([VERB_BY_ID.eat], { lang: 'en' }).includes('먹다'));
  check('loopDictForms: 5동사 → 기본형 5개', eq(LS.loopDictForms(['eat', 'drink', 'wake_up', 'put_on', 'wash_up'].map((id) => VERB_BY_ID[id])), ['먹다', '마시다', '일어나다', '입다', '씻다']));
}

// ---------- 3) speak-core: 오프닝 파싱·지시문 ----------
{
  check('parseLoopVerbIds: "eat,drink,wake_up"', eq(SC.parseLoopVerbIds('eat,drink,wake_up'), ['eat', 'drink', 'wake_up']));
  check('parseLoopVerbIds: 중복 제거 · 소문자', eq(SC.parseLoopVerbIds('Eat,eat, DRINK '), ['eat', 'drink']));
  check('parseLoopVerbIds: 안전하지 않은 값 무시', eq(SC.parseLoopVerbIds('eat,<script>,__,a,drink'), ['eat', 'drink']));
  check('parseLoopVerbIds: 빈 값 → []', eq(SC.parseLoopVerbIds(''), []) && eq(SC.parseLoopVerbIds(null), []));
  check('parseLoopVerbIds: 최대 10개', SC.parseLoopVerbIds(ALL_IDS).length === 10);

  const words = ['먹어요', '마셔요', '일어나요', '입어요', '씻어요'];
  const pOpen = SC.buildLoopPrompt(words, 'ko', { opening: true });
  check('buildLoopPrompt(ko, opening): 동사 목록 + 예시 + 교정 금지', pOpen.includes('먹어요, 마셔요, 일어나요, 입어요, 씻어요') && pOpen.includes("방금 '먹다' 배우셨죠! 오늘 뭐 드셨어요?") && pOpen.includes('교정하지 마라') && pOpen.includes('1~2문장'));
  const pCont = SC.buildLoopPrompt(words, 'ko');
  check('buildLoopPrompt(ko, 계속): 첫 마디 문구 없음 + 동사 활용', pCont.includes('먹어요') && !pCont.includes('첫 마디') && pCont.includes('활용'));
  check('buildLoopPrompt(en): 영어 지시문(한글 없음)', !HANGUL.test(SC.buildLoopPrompt(['meogeoyo', 'masyeoyo'], 'en', { opening: true })) && /1-2/.test(SC.buildLoopPrompt(['meogeoyo', 'masyeoyo'], 'en', { opening: true })));
  check('buildLoopPrompt: 빈 목록 → ""', SC.buildLoopPrompt([], 'ko') === '');
  check('buildLoopOpeningAsk(ko): 오늘 배운 동사', SC.buildLoopOpeningAsk(words, 'ko').includes('오늘 배운 동사: 먹어요, 마셔요, 일어나요, 입어요, 씻어요'));
  check('buildLoopOpeningAsk(en): 영어 문구(한글 없음)', !HANGUL.test(SC.buildLoopOpeningAsk(['meogeoyo', 'masyeoyo'], 'en')) && SC.buildLoopOpeningAsk(['meogeoyo', 'masyeoyo'], 'en').includes("Today's verbs"));
  // 기존 교정 프롬프트는 그대로
  check('buildSpeakPrompt 기존 규칙 유지', SC.buildSpeakPrompt('ko').includes('비난 없이 한 번만 바른 표현으로 교정'));
}

// ---------- 4) i18n — 새 키 7개국어 (EN 등 한글 누출 0 · 결제 문구 0 · 자리표시자) ----------
{
  const NEW_KEYS = ['vb.loopTitle', 'vb.loopMore', 'vb.loopMoreLocked', 'vb.loopGuestNote', 'vb.loopSentence', 'vb.loopRealLabel', 'vb.loopRestaurant', 'vb.loopSalon', 'vb.loopSpeak', 'vb.chipAria', 'vb.zoneChip', 'vb.zoneDoneTitle', 'vb.zoneDoneSub'];
  NEW_KEYS.forEach((k) => {
    const row = DICT[k];
    check(`dict ${k}: 7개 언어`, Array.isArray(row) && row.length === 7 && row.every((s) => typeof s === 'string' && s.trim().length > 0), row ? String(row.length) : 'missing');
    if (!row) return;
    row.forEach((s, i) => {
      if (i !== 0) check(`dict ${k}[${i}]: 한글 누출 0`, !HANGUL.test(s), s);
      check(`dict ${k}[${i}]: 결제/유료 문구 0`, !BAD_WORDS.test(s), s);
    });
  });
  check('vb.loopMore = ▶ {zone} {n}개 더 채우기', DICT['vb.loopMore'][0] === '▶ {zone} {n}개 더 채우기');
  check('vb.loopSentence = 🧩 방금 배운 동사로 문장 만들기 →', DICT['vb.loopSentence'][0] === '🧩 방금 배운 동사로 문장 만들기 →');
  check('vb.loopSpeak = 🗣️ 오늘 {n}동사로 AI랑 1분 대화 →', DICT['vb.loopSpeak'][0] === '🗣️ 오늘 {n}동사로 AI랑 1분 대화 →');
  ['vb.loopMore', 'vb.loopMoreLocked', 'vb.zoneDoneTitle'].forEach((k) => check(`${k}: {zone} 자리표시자`, DICT[k].every((s) => s.includes('{zone}'))));
  ['vb.loopMore', 'vb.loopMoreLocked', 'vb.loopGuestNote', 'vb.loopSpeak', 'vb.zoneChip'].forEach((k) => check(`${k}: {n} 자리표시자`, DICT[k].every((s) => s.includes('{n}'))));
  check('vb.chipAria: {word} 자리표시자', DICT['vb.chipAria'].every((s) => s.includes('{word}')));

  // verbs.js 가 쓰는 모든 'vb.*' 키가 사전에 있음
  const verbsSrc = read('js/screens/verbs.js');
  const used = new Set([...verbsSrc.matchAll(/\bt\('([a-zA-Z0-9_.]+)'/g)].map((m) => m[1]).filter((k) => k.startsWith('vb.') && !k.endsWith('.')));
  const missing = [...used].filter((k) => !DICT[k]);
  check('verbs.js 사용 vb.* 키 모두 사전에 존재', missing.length === 0, missing.join(','));
  // MAP_KEY 동적 키들 실제 존재
  ['vb.map.cafe', 'vb.map.conv', 'vb.map.hospital', 'vb.map.subway'].forEach((k) => check(`dict ${k} 존재`, !!DICT[k]));
}

// ---------- 5) verbs.js — 3버튼 루프 배선 ----------
{
  const src = read('js/screens/verbs.js');
  check('import continueInfo + KCF_ORIGIN', src.includes('continueInfo,') && src.includes('webzineUrl, KCF_ORIGIN'));
  check('1번 버튼: vb-loop-more · vb-loop-primary', src.includes('id="vb-loop-more"') && src.includes('data-testid="vb-loop-more"') && src.includes('vb-loop-primary'));
  check('1번 버튼 동작: startZoneMission → beginSession(zone pack)', src.includes('function startZoneMission(ci)') && src.includes('beginSession(zonePack, { daily: false') && src.includes('openGuestLoginModal(); return false;'));
  check('구역 팩은 virtual+zone, daily 아님', src.includes("id: `zone_${ci.zoneKey}`, virtual: true, daily: false, zone: true, zoneKey: ci.zoneKey"));
  check('finishPack: virtual → daily 만 오늘의 3분 완료, zone 은 renderZoneDone', src.includes("if (pack.daily) {") && src.includes('renderZoneDone(pack);') && src.includes("function renderZoneDone(pack) { renderLoopDone(pack, 'zone'); }"));
  check('2번 버튼: vb-loop-sentence → 말문 월드 #/scramble?verbs=… (20261222-scramble1)', src.includes('id="vb-loop-sentence"') && src.includes('data-testid="vb-loop-sentence"') && src.includes('href="${esc(scrambleLoopUrl(pack.verbs))}"') && src.includes('return `#/scramble?verbs=${ids.join(\',\')}&from=daily`;'));
  check('외부 말문클릭 문장 연결 웹진 링크 유지: vb-loop-guide → korean-click-flow/#/sentence-guide?verbs=…', src.includes('id="vb-loop-guide"') && src.includes('href="${esc(sentenceGuideUrl(pack.verbs))}" target="_blank" rel="noopener"') && src.includes('return `${KCF_ORIGIN}#/sentence-guide?verbs=${ids.join(\',\')}&from=malmun3d`;'));
  check('실전 빠른 링크: #/restaurant · #/salon', src.includes('id="vb-loop-restaurant"') && src.includes('href="#/restaurant"') && src.includes('id="vb-loop-salon"') && src.includes('href="#/salon"'));
  check('3번 버튼: vb-loop-speak → #/speak?verbs=…', src.includes('id="vb-loop-speak"') && src.includes('data-testid="vb-loop-speak"') && src.includes('#/speak?verbs=${ids.join(\',\')}&from=daily'));
  check('동사 칩: 버튼 + data-vid + 발음/뜻 힌트', src.includes('function doneVerbsHtml(verbs)') && src.includes('class="vb-done-verb" data-vid=') && src.includes('id="vb-verb-hint"') && src.includes('speak(form, { rate: 0.8 })') && src.includes('bindDoneVerbs(play, pack.verbs || [])'));
  check('renderLoopDone: 두 완료 화면 모두 3버튼 루프', src.includes('function renderLoopDone(pack, mode = \'daily\')') && src.includes('vb-loop" data-testid="vb-loop"'));
  check('vb-done-minor: 공유·팩 목록은 아래 보조 버튼', src.includes('vb-done-actions vb-done-minor') && src.includes('id="vb-share"') && src.includes('id="vb-done-packs"'));
  check('게스트 안내(잠긴 동사 수)', src.includes('vb-loop-guest-note') && src.includes("t('vb.loopGuestNote', { n: ci.locked })") && src.includes("t('vb.loopMoreLocked'"));
}

// ---------- 6) speak.js — verbs=… 오프닝 (무료 /api/tutor + 로컬 폴백) ----------
{
  const src = read('js/screens/speak.js');
  check('speak.js: query.verbs 파싱 → 한국어 연습으로 시작', src.includes('parseLoopVerbIds(query.verbs)') && src.includes("S = freshState('ko');") && src.includes("S.practiceLang = 'ko'"));
  check('speak.js: AI 첫 질문 호출 (/api/tutor tier free)', src.includes('async function fetchLoopOpening(words)') && src.includes("tier: 'free'") && src.includes('buildLoopPrompt(words, \'ko\', { opening: true })') && src.includes('buildLoopOpeningAsk(words, \'ko\')'));
  check('speak.js: 실패/시간초과 → loopOpeningLocal 폴백', src.includes('loopOpeningLocal(verbs, { lang: S.practiceLang })') && src.includes('LOOP_OPENING_TIMEOUT_MS'));
  check('speak.js: 오늘 배운 동사 배너 + 칩 발음 듣기', src.includes('function loopBannerHtml()') && src.includes('data-testid="sk-loop-chip"') && src.includes('speakText(word, { rate: 0.8, lang: \'ko\' })'));
  check('speak.js: 이어지는 대화에도 오늘 동사 활용 지시', src.includes("buildLoopPrompt(S.loopWords, 'ko')"));
  check('speak.js: 대화가 시작되면 redraw 뒤 startLoopOpening()', src.includes('if (loopIds.length) startLoopOpening();'));
  // TXT 새 문구 [ko, en] · EN 한글 없음
  const txMatch = src.match(/const TXT = (\{[\s\S]*?\n\});/);
  if (txMatch) {
    const TXT = new Function(`return ${txMatch[1]}`)();
    ['loopLabel', 'loopThinking', 'loopChipHint'].forEach((k) => {
      check(`TXT ${k}: [ko, en]`, Array.isArray(TXT[k]) && TXT[k].length === 2 && TXT[k].every(Boolean));
      check(`TXT ${k}: EN 한글 누출 0`, TXT[k] && !HANGUL.test(TXT[k][1]), TXT[k] && TXT[k][1]);
    });
  } else check('speak.js TXT 표 파싱', false);
}

// ---------- 7) CSS — 지도 라벨 줄바꿈 수리 · 48px+ 터치 ----------
{
  const css = read('css/style.css');
  const nameRule = (css.match(/\.vb-map-name\s*\{[^}]*\}/) || [''])[0];
  check('.vb-map-name: keep-all + balance + 중앙 정렬', nameRule.includes('word-break: keep-all') && nameRule.includes('text-wrap: balance') && nameRule.includes('text-align: center'));
  check('.vb-loop-primary / secondary 스타일 존재', css.includes('.vb-loop-primary {') && css.includes('.vb-loop-secondary {') && css.includes('.vb-loop-real-link {') && css.includes('.vb-loop-guest-note {'));
  check('.vb-done-verb: 최소 48px 버튼 스타일', /\.vb-done-verb\s*\{[^}]*min-height:\s*48px/.test(css));
  check('.sk-loop-banner · .sk-loop-chip (48px+)', css.includes('.sk-loop-banner {') && /\.sk-loop-chip\s*\{[^}]*min-height:\s*48px/.test(css));
}

// ---------- 8) 버전 · SW · 캐시 ----------
{
  const sw = read('sw.js');
  check("sw.js VERSION = malmun3d-v34-2026-12-23-wadiz1", sw.includes("'malmun3d-v35-2026-12-23-airport15'"));
  check('sw.js CORE: loop-starters.js 캐시', sw.includes('data/loop-starters.js?v=${V}') && sw.includes('core/speak-core.js?v=${V}') && sw.includes('screens/speak.js?v=${V}') && sw.includes('screens/verbs.js?v=${V}'));
  const html = read('index.html');
  check('index.html: style/app scramble1 버전', html.includes('style.css?v=20261223-airport15') && html.includes('app.js?v=20261223-airport15'));
  const app = read('js/app.js');
  check('app.js: verbs/speak/home loop1 버전', app.includes("screens/verbs.js?v=20261223-wadiz1") && app.includes("screens/speak.js?v=20261222-loop1") && app.includes("screens/home.js?v=20261223-wadiz1"));
  check('speak.js: 같은 verbs.js 모듈 인스턴스 재사용(loadVerbsData)', read('js/screens/speak.js').includes("from './verbs.js?v=20261223-wadiz1'"));
}

// ---------- 결과 ----------
if (fails.length) {
  console.error(`LOOP AUDIT: PASS ${pass} · FAIL ${fails.length}`);
  for (const f of fails.slice(0, 80)) console.error('  FAIL', f);
  process.exit(1);
}
console.log(`✅ LOOP AUDIT: PASS ${pass} / FAIL 0 — 3버튼 이어하기 루프 · 현재 구역 X개 더 채우기 · 문장 만들기 링크 · AI 1분 대화 오프닝(60동사 폴백) · 동사 칩 발음/뜻 · 지도 라벨 · 7개국어`);
