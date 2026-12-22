// 말문 월드 습관 엔진 · 말하기 교정 diff · 언어 자동 감지 · i18n 단위 감사 — `node tests/habit-audit.mjs`
//  · js/core/verbs-habit.js (순수 로직) + js/core/lang-default.js + js/data/i18n-dict.js (새 키 7개국어)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const dataUrl = (rel) => 'data:text/javascript;base64,' + Buffer.from(fs.readFileSync(path.join(ROOT, rel), 'utf8'), 'utf8').toString('base64');

const H = await import(dataUrl('js/core/verbs-habit.js'));
const LD = await import(dataUrl('js/core/lang-default.js'));
const DICT = (await import(dataUrl('js/data/i18n-dict.js'))).DICT;

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ============ 1) 🌐 언어 자동 감지 (외국인 기본 영어) ============
check('lang: ko-KR → ko', LD.pickDefaultLang('ko-KR') === 'ko');
check('lang: ko → ko', LD.pickDefaultLang('ko') === 'ko');
check('lang: en-US → en', LD.pickDefaultLang('en-US') === 'en');
check('lang: fr-FR → en (지원 안 하는 외국어는 영어)', LD.pickDefaultLang('fr-FR') === 'en');
check('lang: de-DE → en', LD.pickDefaultLang('de-DE') === 'en');
check('lang: ja-JP → ja', LD.pickDefaultLang('ja-JP') === 'ja');
check('lang: zh-CN → zh', LD.pickDefaultLang('zh-CN') === 'zh');
check('lang: vi-VN → vi', LD.pickDefaultLang('vi-VN') === 'vi');
check('lang: id-ID → id', LD.pickDefaultLang('id-ID') === 'id');
check('lang: es-ES → es', LD.pickDefaultLang('es-ES') === 'es');
check('lang: empty → en', LD.pickDefaultLang('') === 'en');
check('lang: navigator fr-FR/en-US → en', LD.pickDefaultLangFromNavigator({ languages: ['fr-FR', 'en-US'], language: 'fr-FR' }) === 'en');
check('lang: navigator ko-KR/en-US → ko', LD.pickDefaultLangFromNavigator({ languages: ['ko-KR', 'en-US'], language: 'ko-KR' }) === 'ko');
check('lang: navigator null → en', LD.pickDefaultLangFromNavigator(null) === 'en');

// ============ 2) 날짜 도우미 ============
check('dayStr formats local date', H.dayStr(new Date(2026, 11, 22)) === '2026-12-22');
check('addDays -1', H.addDays('2026-12-22', -1) === '2026-12-21');
check('addDays month crossing', H.addDays('2026-01-01', -1) === '2025-12-31');
check('addDays leap year Feb', H.addDays('2028-02-28', 1) === '2028-02-29');
check('addDays non-leap Feb', H.addDays('2026-02-28', 1) === '2026-03-01');
check('dayNumber +1 = +1 day', H.dayNumber('2026-12-23') - H.dayNumber('2026-12-22') === 1);

// ============ 3) 🔥 스트릭 ============
let h = H.emptyHabit();
check('emptyHabit shape', h.streak === 0 && h.lastDay === '' && eq(h.days, {}) && eq(h.srs, {}));
check('normalizeHabit garbage → empty', eq(H.normalizeHabit('nope'), H.emptyHabit()));
check('normalizeHabit keeps srs', H.normalizeHabit({ srs: { eat: { day: '2026-12-21', count: 2 } } }).srs.eat.day === '2026-12-21');

h = H.addVerbToday(h, '2026-12-21', 'wake_up');
check('day1 streak=1', h.streak === 1 && h.lastDay === '2026-12-21' && h.days['2026-12-21'].count === 1);
h = H.addVerbToday(h, '2026-12-21', 'wash_up');
check('same day count=2, streak still 1', h.days['2026-12-21'].count === 2 && h.streak === 1 && h.totalDone === 2);
h = H.addVerbToday(h, '2026-12-21', 'wash_up');
check('same verb twice same day not double-counted', h.days['2026-12-21'].count === 2 && h.totalDone === 2);
h = H.addVerbToday(h, '2026-12-22', 'eat');
check('next day streak=2', h.streak === 2 && h.lastDay === '2026-12-22' && h.best === 2);
h = H.addVerbToday(h, '2026-12-24', 'drink');
check('skipped a day → streak resets to 1', h.streak === 1 && h.lastDay === '2026-12-24' && h.best === 2);

check('streakInfo today', (() => { const s = H.streakInfo(h, '2026-12-24'); return s.streak === 1 && s.active && s.alive && s.hint === 'today'; })());
check('streakInfo pending (yesterday)', (() => { const s = H.streakInfo(h, '2026-12-25'); return s.streak === 1 && !s.active && s.alive && s.hint === 'pending'; })());
check('streakInfo start (2 days later)', (() => { const s = H.streakInfo(h, '2026-12-26'); return s.streak === 0 && !s.alive && s.hint === 'start'; })());
check('countOn yesterday', H.countOn(h, '2026-12-21') === 2 && H.countOn(h, '2026-12-23') === 0);

// ============ 4) 🔁 SRS 최소형 (틀린 동사 자동 재출제) ============
let hs = H.recordWrong(H.emptyHabit(), 'drink', '2026-12-21');
hs = H.recordWrong(hs, 'eat', '2026-12-22');
check('recordWrong stores day & count', hs.srs.drink.day === '2026-12-21' && hs.srs.drink.count === 1);
check('dueSrsIds: 어제 이전에 틀린 것만 (오늘 틀린 eat 제외)', eq(H.dueSrsIds(hs, '2026-12-22'), ['drink']));
check('dueSrsIds next day: 오래된 순 (drink 먼저)', eq(H.dueSrsIds(hs, '2026-12-23'), ['drink', 'eat']));
const fixedDay = H.tryFixSrs(hs, 'drink', '2026-12-22');
check('tryFixSrs: 어제 틀린 동사를 오늘 맞히면 삭제 + 그 날짜 반환', fixedDay === '2026-12-21' && !hs.srs.drink);
check('tryFixSrs: 오늘 틀린 동사는 아직 유지', H.tryFixSrs(hs, 'eat', '2026-12-22') === null && !!hs.srs.eat);
check('tryFixSrs: 없는 동사 null', H.tryFixSrs(hs, 'nope', '2026-12-22') === null);

// ============ 5) 🎯 3단계 풀 · 오늘의 3분 미션 ============
const ALL_IDS = Array.from({ length: 60 }, (_, i) => 'v' + (i + 1));
check('level pool 10 / 30 / 60', H.levelPoolIds(ALL_IDS, 1).length === 10 && H.levelPoolIds(ALL_IDS, 2).length === 30 && H.levelPoolIds(ALL_IDS, 3).length === 60);
check('level1 pool = first 10', eq(H.levelPoolIds(ALL_IDS, 1), ALL_IDS.slice(0, 10)));

const today = '2026-12-22';
let habit = H.recordWrong(H.emptyHabit(), 'v7', '2026-12-21');   // 어제 틀린 동사 (level1 풀 안)
const m1 = H.buildDailyMission({ allIds: ALL_IDS, progress: {}, level: 1, habit, accessibleIds: ALL_IDS, today });
check('mission: 5개', m1.length === 5, JSON.stringify(m1));
check('mission: 어제 틀린 동사가 첫 문항!', m1[0] === 'v7', JSON.stringify(m1));
check('mission: 중복 0', new Set(m1).size === m1.length);
check('mission: level1 풀(앞 10개) 안에서만', m1.every((id) => ALL_IDS.slice(0, 10).includes(id)), JSON.stringify(m1));
check('mission: 같은 날 같은 입력 → 같은 미션(결정적)', eq(m1, H.buildDailyMission({ allIds: ALL_IDS, progress: {}, level: 1, habit, accessibleIds: ALL_IDS, today })));

// 비로그인(1팩 6개만 열림) → 무료 로그인 게이트를 넘지 않음
const guestAcc = ALL_IDS.slice(0, 6);
const mGuest = H.buildDailyMission({ allIds: ALL_IDS, progress: {}, level: 3, habit: H.recordWrong(H.emptyHabit(), 'v50', '2026-12-21'), accessibleIds: guestAcc, today });
check('mission(게스트): 접근 가능한 동사만', mGuest.every((id) => guestAcc.includes(id)), JSON.stringify(mGuest));
check('mission(게스트): 잠긴 팩의 SRS(v50)는 넣지 않음', !mGuest.includes('v50'));
check('mission(게스트): 5개', mGuest.length === 5);

// 오늘 이미 한 동사는 뒤로
let doneHabit = H.emptyHabit();
for (const id of ['v1', 'v2', 'v3']) doneHabit = H.addVerbToday(doneHabit, today, id);
const m2 = H.buildDailyMission({ allIds: ALL_IDS, progress: {}, level: 1, habit: doneHabit, accessibleIds: ALL_IDS, today });
check('mission: 오늘 이미 한 동사(v1·v2·v3)는 먼저 나오지 않음', !m2.some((id) => ['v1', 'v2', 'v3'].includes(id)), JSON.stringify(m2));

// level2 = 30개, inter 로그인 사용자
const m3 = H.buildDailyMission({ allIds: ALL_IDS, progress: {}, level: 2, habit: H.emptyHabit(), accessibleIds: ALL_IDS, today });
check('mission level2: 앞 30개 안', m3.length === 5 && m3.every((id) => ALL_IDS.slice(0, 30).includes(id)));

let hm = H.markMissionDone(H.emptyHabit(), today, m1);
check('markMissionDone / missionDoneToday', H.missionDoneToday(hm, today) && !H.missionDoneToday(hm, '2026-12-23') && hm.missions[today].count === 5);

// ============ 6) 🗺️ 동네 지도 4곳 · 실력 게이지 ============
const done = new Set(ALL_IDS.slice(0, 5));
let st = H.placeStats(ALL_IDS, done);
check('placeStats 카페 5/10 = 50%', st.cafe.done === 5 && st.cafe.total === 10 && st.cafe.pct === 50 && !st.cafe.doneAll);
check('placeStats 나머지 0%', st.conv.pct === 0 && st.hospital.pct === 0 && st.subway.pct === 0);
st = H.placeStats(ALL_IDS, new Set(ALL_IDS));
check('placeStats 모두 완료 → 4곳 doneAll', H.PLACE_KEYS.every((k) => st[k].doneAll && st[k].pct === 100));
const packs = [{ id: 1, verbs: ALL_IDS.slice(0, 6).map((id) => ({ id })) }, { id: 2, verbs: ALL_IDS.slice(6, 12).map((id) => ({ id })) }];
const prog = { tenseVerbs: { present: { 1: ALL_IDS.slice(0, 5) }, past: {}, future: {} } };
check('skillPct: level1 풀 10개 중 5개 = 50%', H.skillPct({ allIds: ALL_IDS, progress: prog, level: 1, accessibleIds: ALL_IDS, packs }) === 50);
check('completedVerbSet merges tenses', H.completedVerbSet({ tenseVerbs: { present: { 1: ['v1'] }, past: { 1: ['v2'] }, future: {} } }, packs).size === 2);

// ============ 7) 🎤 따라 말하기 색깔 교정 diff ============
let d = H.speechDiff('이 닦아요', '이를 닦아요');
check('diff: 빠진 조사 → vb.corrParticle 를', d.coach.key === 'vb.corrParticle' && d.coach.vars.p === '를', JSON.stringify(d.coach));
check('diff: 정답 ' + JSON.stringify(d.targetWords.map((w) => w.chars.map((c) => c.ch + c.state))), eq(d.targetWords[0].chars.map((c) => [c.ch, c.state]), [['이', 'hit'], ['를', 'miss']]) && d.targetWords[1].chars.every((c) => c.state === 'hit'));
check('diff: 내가 말한 것 = 모두 hit', d.heardWords.every((w) => w.chars.every((c) => c.state === 'hit')));
check('diff: missingParticles = [를]', eq(d.missingParticles, ['를']));
check('diff: ratio = 4/5', Math.abs(d.ratio - 0.8) < 1e-9);

d = H.speechDiff('', '일어나요');
check('diff: 발화 없음 → vb.coachListen · empty', d.coach.key === 'vb.coachListen' && d.empty === true);

d = H.speechDiff('일어나', '일어나요');
check('diff: 어미 빠짐 → vb.corrMissing', d.coach.key === 'vb.corrMissing' && d.coach.vars.w === '일어나요', JSON.stringify(d.coach));

d = H.speechDiff('머거요', '먹어요');
check('diff: 글자 달라짐 → vb.corrWord (머→먹)', d.coach.key === 'vb.corrWord' && d.coach.vars.a === '머' && d.coach.vars.b === '먹', JSON.stringify(d.coach));
check('diff: 달라진 글자는 sub 상태', d.targetWords[0].chars[0].state === 'sub' && d.heardWords[0].chars[0].state === 'sub');

d = H.speechDiff('일어나요 진짜', '일어나요');
check('diff: 군더더기 단어 → vb.corrExtra 진짜', d.coach.key === 'vb.corrExtra' && d.coach.vars.w === '진짜', JSON.stringify(d.coach));
check('diff: extra 상태', d.heardWords[1].chars.every((c) => c.state === 'extra'));

d = H.speechDiff('일어나요', '일어나요');
check('diff: 똑같이 말함 → 모두 hit · coachAgain', d.targetWords.every((w) => w.chars.every((c) => c.state === 'hit')) && d.coach.key === 'vb.coachAgain' && Math.abs(d.ratio - 1) < 1e-9);

d = H.speechDiff('이름 닦아요', '이를 닦아요');
check('diff: 를↔름 달라짐은 조사로 치지 않음(글자 sub)', d.missingParticles.length === 0 && d.coach.key === 'vb.corrWord');

d = H.speechDiff('약 먹어요', '약을 먹어요');
check('diff: 조사 을 빠짐 (2음절 단어 끝)', d.coach.key === 'vb.corrParticle' && d.coach.vars.p === '을', JSON.stringify(d.coach));

d = H.speechDiff('이 닦아요', '이를 닦아요');
check('diff: heardWords 2단어, targetWords 2단어', d.heardWords.length === 2 && d.targetWords.length === 2);

// ============ 8) 📤 공유 URL (?from=share) ============
check('shareUrl adds ?from=share#/verbs', H.shareUrl('https://henry88587113-tech.github.io/malmun-3d-town/') === 'https://henry88587113-tech.github.io/malmun-3d-town/?from=share#/verbs');
check('shareUrl strips existing hash/query', H.shareUrl('https://x.io/app/?v=1#/verbs') === 'https://x.io/app/?from=share#/verbs');
const pl = H.sharePayload('https://x.io/app/', ['eat', 'drink', 'sleep', 'run', 'walk']);
check('sharePayload n=5 · list 3개 + …', pl.n === 5 && pl.list === 'eat · drink · sleep…' && pl.url === 'https://x.io/app/?from=share#/verbs');
check('sharePayload 2개는 말줄임 없음', H.sharePayload('https://x.io/app/', ['eat', 'drink']).list === 'eat · drink');

// ============ 9) 🌐 i18n 새 키 (7개국어 · EN 한글 누출 0 · 결제 문구 0) ============
const NEW_KEYS = [
  'lang.label', 'vb.enHint', 'vb.onboardTitle', 'vb.onboardSub', 'vb.level1Title', 'vb.level1Desc', 'vb.level2Title', 'vb.level2Desc',
  'vb.level3Title', 'vb.level3Desc', 'vb.levelChange', 'vb.ctaToday', 'vb.ctaTodaySub', 'vb.ctaTodayAgain', 'vb.dailyChip',
  'vb.streakN', 'vb.streakStart', 'vb.streakHit', 'vb.streakPending', 'vb.streakZero', 'vb.todayCount', 'vb.srsReady', 'vb.srsBadge', 'vb.srsWin',
  'vb.growMore', 'vb.growSame', 'vb.growFirst', 'vb.growDown', 'vb.gaugeLabel', 'vb.mapTitle', 'vb.mapHint', 'vb.map.cafe', 'vb.map.conv',
  'vb.map.hospital', 'vb.map.subway', 'vb.corrTitle', 'vb.corrHeard', 'vb.corrTarget', 'vb.corrParticle', 'vb.corrParticles', 'vb.corrWord',
  'vb.corrMissing', 'vb.corrExtra', 'vb.coachAgain', 'vb.coachListen', 'vb.corrListenSlow', 'vb.corrSayAgain', 'vb.share', 'vb.shareTitle',
  'vb.shareText', 'vb.shareCopied', 'vb.fromShare', 'vb.morePacks', 'vb.dailyDoneTitle', 'vb.dailyDoneSub', 'vb.lookLabel', 'vb.lookTitle', 'vb.looksAria',
];
const HANGUL = /[\uac00-\ud7a3]/;
const BAD_WORDS = /결제|유료|payment|paid|price|구독|subscription/i;
for (const k of NEW_KEYS) {
  const row = DICT[k];
  check(`dict ${k}: 7개 언어 존재`, Array.isArray(row) && row.length === 7 && row.every((s) => typeof s === 'string' && s.trim().length > 0), row ? String(row.length) : 'missing');
  if (!row) continue;
  row.forEach((s, i) => {
    if (i !== 0) check(`dict ${k}[${i}]: 한글 누출 0`, !HANGUL.test(s), s);
    check(`dict ${k}[${i}]: 결제/유료 문구 0`, !BAD_WORDS.test(s), s);
  });
}
check('vb.ctaToday = ▶ 오늘 3분 시작', DICT['vb.ctaToday'][0] === '▶ 오늘 3분 시작');
check('vb.srsWin = 🎉 어제 틀린 거 오늘 맞혔어요!', DICT['vb.srsWin'][0] === '🎉 어제 틀린 거 오늘 맞혔어요!');
check('vb.growMore has {n} & {x}', DICT['vb.growMore'][0].includes('{n}') && DICT['vb.growMore'][0].includes('{x}'));
check('vb.corrParticle has {p} (예: 조사 \'{p}\'이 빠졌어요!)', DICT['vb.corrParticle'][0] === "조사 '{p}'이 빠졌어요!");
check('vb.shareText has {n} {list} {url}', ['{n}', '{list}', '{url}'].every((v) => DICT['vb.shareText'][0].includes(v)));
check('vb.packDone 중복 🎉 제거', !DICT['vb.packDone'][0].includes('🎉') && DICT['vb.packDone'][0].includes('{done}') && DICT['vb.packDone'][0].includes('{total}'));

// ============ 결과 ============
if (fails.length) {
  console.error(`HABIT AUDIT: PASS ${pass} · FAIL ${fails.length}`);
  for (const f of fails.slice(0, 60)) console.error('  FAIL', f);
  process.exit(1);
}
console.log(`HABIT AUDIT: PASS ${pass} · FAIL 0 — 스트릭 · SRS · 오늘의 3분 · 동네 지도 · 색깔 교정 diff · ?from=share · 🌐 자동 언어 · i18n 7개국어`);
