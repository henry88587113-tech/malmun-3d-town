// 말문클릭 3D 한국어 타운 — 🧩 한국어 문장 나열 (#/scramble) 자동 감사 — `node tests/scramble-audit.mjs`
//  · sentence-scramble.json: Lv 1~5 × 6문장 = 30문장 · 완성 문장 = 블록 join · 방해 블록 중복 0 · 7개국어 뜻·힌트 · 로마자 · 조사·어미 배지
//  · scramble-core: ?verbs= 이어하기 랭킹 · 발화 매칭(관대한 한국어) · 뜻 인덱스(한국어 화면 정답 누출 0) · 진행도 · 공유/웹진 URL
//  · i18n sc.* 7개국어 · EN 한글 누출 0 · 결제·유료 문구 0
//  · 화면(scramble.js) 2회 반복 따라 읽기 · 2회 틀림 막힘 방지 · 홈 LIVE+NEW 카드 · verbs 완료 2번 버튼 → #/scramble?verbs=
//  · sw.js v33 · index.html 버전 · 히어로 SVG · CSS
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s, 'utf8').toString('base64');
const HANGUL = /[\uac00-\ud7a3]/;
const BAD_WORDS = /결제|유료|payment|paid|price|구독|subscription/i;

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}

// ---------- 1) 데이터 (sentence-scramble.json) ----------
const DATA = JSON.parse(read('js/data/sentence-scramble.json'));
const C = await import(b64(read('js/core/scramble-core.js')));

check('JSON: schemaVersion 1', DATA.schemaVersion === 1);
check('JSON: 확장 문서 _docs.howToAddSentence 존재', !!(DATA._docs && DATA._docs.howToAddSentence && DATA._docs.howToAddLevel && DATA._docs.wordsRule));
check('JSON: validateScrambleData 오류 0', C.validateScrambleData(DATA).length === 0, C.validateScrambleData(DATA).join(' | '));
check('JSON: 30문장', DATA.sentences.length === 30, String(DATA.sentences.length));
check('JSON: 레벨 5개', DATA.levels.length === 5 && DATA.levels.every((l) => l.level >= 1 && l.level <= 5));
{
  const byLv = {};
  DATA.sentences.forEach((s) => { byLv[s.level] = (byLv[s.level] || 0) + 1; });
  for (let l = 1; l <= 5; l += 1) check(`JSON: Lv ${l} 문장 6개`, byLv[l] === 6, String(byLv[l]));
  const ids = DATA.sentences.map((s) => s.id);
  check('JSON: id 고유 30개', new Set(ids).size === 30);
  check('JSON: id 규칙 k{level}_NN', DATA.sentences.every((s) => new RegExp(`^k${s.level}_0[1-6]$`).test(s.id)));

  const lv1 = DATA.sentences.filter((s) => s.level === 1);
  const lv2 = DATA.sentences.filter((s) => s.level === 2);
  const lv3 = DATA.sentences.filter((s) => s.level === 3);
  const lv4 = DATA.sentences.filter((s) => s.level === 4);
  const lv5 = DATA.sentences.filter((s) => s.level === 5);
  check('Lv 1 기초: 모두 3블록', lv1.every((s) => s.words.length === 3));
  check('Lv 2 기본: 모두 4블록', lv2.every((s) => s.words.length === 4));
  check('Lv 3 장소·시간: 모두 4블록 + 에/에서 사용', lv3.every((s) => s.words.length === 4 && /에|에서/.test(s.ko)) && lv3.some((s) => /에서/.test(s.ko)) && lv3.some((s) => /시에|집에|학교에/.test(s.ko)));
  check('Lv 4 높임말·과거·미래: 높임말(계세요·하세요) 2·과거(-았/었) 2·미래(-(으)ㄹ 거예요) 2', lv4.filter((s) => /세요/.test(s.ko)).length === 2 && lv4.filter((s) => s.badges.includes('-았/었')).length === 2 && lv4.filter((s) => s.badges.includes('-(으)ㄹ 거예요')).length === 2, lv4.map((s) => s.id).join(','));
  check('Lv 5 실전 확장: 모두 5블록 + 연결 어미(-고·-아서/어서·-면) 모두 포함', lv5.every((s) => s.words.length === 5) && lv5.some((s) => s.badges.includes('-고')) && lv5.some((s) => s.badges.includes('-아서/어서')) && lv5.some((s) => s.badges.includes('-면')), lv5.map((s) => s.badges.join('/')).join(' | '));
  check('모든 문장에 조사·어미 배지 ( badges )', DATA.sentences.every((s) => Array.isArray(s.badges) && s.badges.length > 0 && s.badges.every(Boolean)));
  check('배지 예: 은/는 · 을/를 · 에/에서 · 높임말 존재', DATA.sentences.some((s) => s.badges.includes('은/는')) && DATA.sentences.some((s) => s.badges.includes('을/를')) && DATA.sentences.some((s) => s.badges.includes('에서')) && DATA.sentences.some((s) => s.badges.includes('높임말')));
  check('모든 문장에 로마자 발음(roman)', DATA.sentences.every((s) => typeof s.roman === 'string' && /^[a-z0-9 .'-]+$/i.test(s.roman)));
  check('모든 문장에 웹진 key(wz=sentence-guide)', DATA.sentences.every((s) => s.wz === 'sentence-guide'));
  check('모든 문장에 방해 블록 1~2개', DATA.sentences.every((s) => Array.isArray(s.distractors) && s.distractors.length >= 1 && s.distractors.length <= 2));
  check('문장 부호는 마지막 블록에만 붙음', DATA.sentences.every((s) => s.words.slice(0, -1).every((w) => !/[.!?]$/.test(w)) && /[.!?]$/.test(s.words[s.words.length - 1])));
  let trLeak = [], hintShort = [];
  DATA.sentences.forEach((s) => {
    for (let i = 1; i < 7; i += 1) if (HANGUL.test(s.tr[i])) trLeak.push(s.id + ':' + i);
    if (!Array.isArray(s.hint) || s.hint.length !== 7 || s.hint.some((x) => !String(x || '').trim())) hintShort.push(s.id);
  });
  check('7개국어 뜻(tr[1..6]) 에 한글 누출 0', trLeak.length === 0, trLeak.join(','));
  check('7개국어 힌트(hint) 7개 모두', hintShort.length === 0, hintShort.join(','));
  check('레벨 제목·부제 7개국어 · 비한국어 한글 누출 0', DATA.levels.every((l) => l.title.length === 7 && l.subtitle.length === 7 && l.title.slice(1).every((x) => !HANGUL.test(x)) && l.subtitle.slice(1).every((x) => !HANGUL.test(x))));
  const verbIds = [...new Set(DATA.sentences.flatMap((s) => s.verbIds || []))];
  const VDATA = JSON.parse(read('js/data/verbs.json'));
  const ALL_VERBS = new Set(VDATA.packs.flatMap((p) => p.verbs.map((v) => v.id)));
  check('verbIds 모두 verbs.json 에 존재', verbIds.every((id) => ALL_VERBS.has(id)), verbIds.filter((id) => !ALL_VERBS.has(id)).join(','));
  check('?verbs= 매칭용 동사 14+ 커버', verbIds.length >= 14, String(verbIds.length));
}

// ---------- 2) scramble-core 순수 함수 ----------
check('parseVerbIds: "eat,drink,wake_up"', JSON.stringify(C.parseVerbIds('eat,drink,wake_up')) === JSON.stringify(['eat', 'drink', 'wake_up']));
check('parseVerbIds: 중복 제거·소문자', JSON.stringify(C.parseVerbIds('Eat, eat, DRINK ')) === JSON.stringify(['eat', 'drink']));
check('parseVerbIds: 안전하지 않은 값 무시', JSON.stringify(C.parseVerbIds('eat,<script>,__,a,drink')) === JSON.stringify(['eat', 'drink']));
check('parseVerbIds: 빈 값 → [] · 최대 12개', C.parseVerbIds('').length === 0 && C.parseVerbIds('aa,bb,cc,dd,ee,ff,gg,hh,ii,jj,kk,ll,mm,nn').length === 12);
check('verbIdsFromQuery: ?verbs= 우선 · 없으면 ?focus= · 빈 값 []', JSON.stringify(C.verbIdsFromQuery({ verbs: 'eat,drink' })) === JSON.stringify(['eat', 'drink']) && JSON.stringify(C.verbIdsFromQuery({ focus: 'run' })) === JSON.stringify(['run']) && C.verbIdsFromQuery({}).length === 0 && C.verbIdsFromQuery({ verbs: 'zzzz' }).length === 1);

{
  const ranked = C.rankFocusSentences(DATA.sentences, ['drink', 'eat']);
  check('rankFocusSentences: drink/eat 문장만 랭킹', ranked.length >= 6 && ranked.every((r) => r.hits.length > 0), String(ranked.length));
  // 동사 2개 들어간 문장(저는 배가 아파서 약을 먹었어요 → sick, take_medicine)이 먼저
  const r2 = C.rankFocusSentences(DATA.sentences, ['sick', 'take_medicine', 'drink']);
  check('rankFocusSentences: 동사 2개 문장이 첫 번째', r2.length > 0 && r2[0].sentence.id === 'k5_04' && r2[0].hits.length === 2, r2[0] && r2[0].sentence.id);
  check('rankFocusSentences: 모르는 동사만 → [] (graceful fallback)', C.rankFocusSentences(DATA.sentences, ['zzz_unknown']).length === 0);
  check('verbIdsFromQuery → rankFocusSentences: ?verbs=eat,drink 실제 매칭', C.rankFocusSentences(DATA.sentences, C.verbIdsFromQuery({ verbs: 'eat,drink' })).length >= 6);
}

check('matchSentenceSay: 정확히 같은 문장', C.matchSentenceSay('저는 물을 마셔요', '저는 물을 마셔요.') === true);
check('matchSentenceSay: 띄어쓰기 무시', C.matchSentenceSay('저는물을마셔요', '저는 물을 마셔요.') === true);
check('matchSentenceSay: 조금 다른 발음도 통과(받침 여유)', C.matchSentenceSay('저는 무를 마셔요', '저는 물을 마셔요.') === true);
check('matchSentenceSay: 앞부분만 말해도 통과(관대)', C.matchSentenceSay('저는 물을', '저는 물을 마셔요.') === true);
check('matchSentenceSay: 전혀 다른 말 → false', C.matchSentenceSay('안녕하세요', '저는 물을 마셔요.') === false);
check('matchSentenceSay: 빈 발화 → false', C.matchSentenceSay('', '저는 물을 마셔요.') === false);

{
  const s = DATA.sentences[0]; // k1_01
  check('scrambleMeaning(ko): 정답 한국어 문장을 그대로 노출하지 않고 영어 뜻(tr[1])', C.scrambleMeaning(s, 'ko') === 'I drink water.' && C.scrambleMeaning(s, 'ko') !== s.ko);
  check('scrambleMeaning(en): 영어 뜻', C.scrambleMeaning(s, 'en') === 'I drink water.');
  check('scrambleMeaning(ja): 일본어 뜻', C.scrambleMeaning(s, 'ja') === '私は水を飲みます。');
  check('scrambleMeaning(zh/vi/id/es): 각 언어 뜻', C.scrambleMeaning(s, 'zh') === '我喝水。' && C.scrambleMeaning(s, 'vi') === 'Tôi uống nước.' && C.scrambleMeaning(s, 'id') === 'Saya minum air.' && C.scrambleMeaning(s, 'es') === 'Yo bebo agua.');
  check('scrambleMeaning: 모두 비어 있지 않음(30문장)', DATA.sentences.every((x) => ['ko', 'en', 'ja', 'zh', 'vi', 'id', 'es'].every((lg) => String(C.scrambleMeaning(x, lg)).trim().length > 0)));
  check('scrambleMeaning: 비한국어 화면에 한국어 누출 0', DATA.sentences.every((x) => ['en', 'ja', 'zh', 'vi', 'id', 'es'].every((lg) => !HANGUL.test(C.scrambleMeaning(x, lg)))));
}

check('shareScrambleUrl: ?from=share#/scramble', C.shareScrambleUrl('https://henry88587113-tech.github.io/malmun-3d-town/') === 'https://henry88587113-tech.github.io/malmun-3d-town/?from=share#/scramble');
check('shareScrambleUrl: 기존 query 제거', C.shareScrambleUrl('https://x/y/?a=1#/foo') === 'https://x/y/?from=share#/scramble');
check('sentenceGuideUrl: 문장 연결 웹진 #/sentence-guide?verbs=…&from=malmun3d', C.sentenceGuideUrl(['eat', 'drink']) === 'https://henry88587113-tech.github.io/korean-click-flow/#/sentence-guide?verbs=eat,drink&from=malmun3d');
check('sentenceGuideUrl: 동사 없으면 from 만', C.sentenceGuideUrl([]) === 'https://henry88587113-tech.github.io/korean-click-flow/#/sentence-guide?from=malmun3d');

{
  const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
  const st = mem();
  check('진행도 키 mm3d_scramble_progress_v1', C.SCRAMBLE_PROGRESS_KEY === 'mm3d_scramble_progress_v1');
  const p0 = C.readScrambleProgress(st);
  check('빈 저장소 → 기본 진행도', p0.levelDone && Object.keys(p0.levelDone).length === 0 && p0.review.length === 0);
  p0.levelDone['1'] = { total: 6, score: 60 };
  p0.sentences['1'] = { k1_01: { ok: true, first: true, revealed: false }, k1_02: { ok: true, first: false, revealed: false }, k1_03: { ok: false, first: false, revealed: true } };
  C.saveScrambleProgress(p0, st);
  const p1 = C.readScrambleProgress(st);
  check('저장→다시 읽기 유지', p1.levelDone['1'] && p1.sentences['1'].k1_01.first === true);
  check('깨진 저장값도 안전하게 기본값', C.readScrambleProgress({ getItem: () => '{broken', setItem() {} }).review.length === 0);
  const lv1 = { level: 1, sentences: DATA.sentences.filter((s) => s.level === 1) };
  const st1 = C.progressOfLevel(lv1, p1);
  check('progressOfLevel: done 3/6 · first 1 · reveal 1 · complete true', st1.done === 3 && st1.total === 6 && st1.first === 1 && st1.reveal === 1 && st1.complete === true, JSON.stringify(st1));
  C.resetScrambleProgress(st);
  check('resetScrambleProgress', C.readScrambleProgress(st).review.length === 0 && Object.keys(C.readScrambleProgress(st).levelDone).length === 0);
}

// ---------- 3) i18n sc.* 7개국어 · EN 한글 누출 0 ----------
const DICT = (await import(b64(read('js/data/i18n-dict.js')))).DICT;
const scrSrc = read('js/screens/scramble.js');
{
  const used = new Set();
  [...scrSrc.matchAll(/\bt\(\s*'([a-zA-Z0-9_.]+)'/g)].forEach((m) => used.add(m[1]));
  [...scrSrc.matchAll(/'(sc\.[a-zA-Z0-9_.]+)'/g)].forEach((m) => used.add(m[1]));
  const missing = [...used].filter((k) => k.startsWith('sc.') && !k.endsWith('.') && !DICT[k]);
  check('scramble.js 가 쓰는 sc.* 키 모두 사전에 존재', missing.length === 0, missing.join(','));
  const scKeys = Object.keys(DICT).filter((k) => k.startsWith('sc.'));
  check('사전 sc.* 키 65+', scKeys.length >= 65, String(scKeys.length));
  const badLen = [], leaks = [], badWords = [];
  scKeys.forEach((k) => {
    const row = DICT[k];
    if (!Array.isArray(row) || row.length !== 7 || row.some((x) => !String(x || '').trim())) badLen.push(k);
    for (let i = 1; i < 7; i += 1) if (HANGUL.test(String(row[i]))) leaks.push(k + ':' + i);
    row.forEach((x) => { if (BAD_WORDS.test(String(x))) badWords.push(k); });
  });
  check('sc.* 모든 키 7개국어 비어 있지 않음', badLen.length === 0, badLen.join(','));
  check('sc.* 비한국어(EN·JA·ZH·VI·ID·ES) 한글 누출 0', leaks.length === 0, leaks.join(','));
  check('sc.* 결제·유료·구독 문구 0', badWords.length === 0, badWords.join(','));
  check('sc.read* 키 13+ · 2회 반복 따라 읽기 문구', scKeys.filter((k) => k.startsWith('sc.read')).length >= 13 && DICT['sc.readOneMore'][0] === '잘했어요! 한 번 더 읽어 보세요! (1 / 2)' && DICT['sc.readFinished'][0] === '🎉 2번 완주! 정말 잘했어요!' && DICT['sc.readFallback'][0] === '🐢 0.75x 듣고 넘어가기' && DICT['sc.readSkip'][0] === '이번엔 건너뛰기 →');
  check('sc.title = 🧩 한국어 문장 나열 · sc.readBadge = 🎤 2회 반복 따라 읽기', DICT['sc.title'][0] === '🧩 한국어 문장 나열' && DICT['sc.readBadge'][0] === '🎤 2회 반복 따라 읽기');
  const ph = ['sc.metaLevels', 'sc.clearedLevels', 'sc.doneN', 'sc.blocksRange', 'sc.count', 'sc.slotAria', 'sc.tapFollow', 'sc.levelDone', 'sc.levelDoneSub', 'sc.shareText', 'sc.nextLevel', 'sc.readCountAria', 'sc.focusSub', 'sc.focusChip', 'sc.romanHint', 'sc.blocksN', 'sc.sentencesN'];
  const phBad = ph.filter((k) => !DICT[k] || !DICT[k].every((x) => /\{\w+\}/.test(x)));
  check('sc.* 자리 표시자({n}·{i}…) 7개국어 모두 유지', phBad.length === 0, phBad.join(','));
  check('vb.loopGuide 7개국어 · EN 한글 0', Array.isArray(DICT['vb.loopGuide']) && DICT['vb.loopGuide'].length === 7 && !HANGUL.test(DICT['vb.loopGuide'][1]));
  check('place.scramble / place.scrambleD 7개국어 · EN 한글 0', DICT['place.scramble'].length === 7 && DICT['place.scrambleD'].length === 7 && DICT['place.scramble'].slice(1).every((x) => !HANGUL.test(x)) && DICT['place.scrambleD'].slice(1).every((x) => !HANGUL.test(x)));
}

// ---------- 4) 화면(scramble.js) 필수 기능 ----------
['export function mountScramble', 'window.__mmScramble', 'header(\'scramble\')', 'sc-read-sentence', 'sc-read-msg', 'sc-read-fallback', 'sc-read-skip', 'sc-mic',
 'sc-in-play', 'sc-confetti', 'sc-slots', 'sc-bank', 'sc-badge-chip', 'sc-guide-link', 'sc-roman',
 'enterRead(', 'state.readCount += 1', 'state.readDone = true', 'readAttemptFail(', 'micUnavailable(', 'fallbackRead(', 'skipRead(',
 'speak(s.ko, { rate: slow ? 0.75 : 0.92 })', 'speak(s.ko, { rate: 0.75 })', 'getSR()', "r.lang = 'ko-KR'",
 'matchSentenceSay(', 'speechDiff(', "t('sc.readOneMore')", "t('sc.readFinished')", "t('sc.readTryAgain')", "t('sc.readFallback')", "t('sc.readSkip')",
 'markReview(', 'removeReview(', 'markSentence(', 'markLevelDone(', 'shareScrambleUrl(', 'shareDone(', 'sentenceGuideUrl(',
 'verbIdsFromQuery(', 'rankFocusSentences(', 'loadVerbsData()', "t('sc.focusNone')", 'sc-focus-chip',
 'HAPPY_LAUGH', 'vb-2d', 'scrambleLevelTitle', 'buildScrambleLevels', '무한 확장형'].forEach((needle) => {
  check(`scramble.js: ${needle}`, scrSrc.includes(needle));
});
check('scramble.js: 2회 틀림 규칙 (1회 힌트 hintOn · 2회 정답 revealed · 따라 누르기 followed)', scrSrc.includes('state.hintOn = true') && scrSrc.includes('state.revealed = true') && scrSrc.includes('state.followed += 1') && scrSrc.includes("state.wrong === 1"));
check('scramble.js: 조립 성공 → enterRead(s) (바로 다음 문장 아님)', /onCorrect\(s\)[\s\S]{0,1600}enterRead\(s\);/.test(scrSrc));
check('scramble.js: 정답 따라 누르기 통과 → enterRead(currentSentence())', scrSrc.includes('enterRead(currentSentence());'));
check('scramble.js: 2회 완주 0.8초 자동 전환 + [다음 문장] 수동 전환', /later\(\(\) => \{[\s\S]{0,260}\}, 800\);/.test(scrSrc) && scrSrc.includes("t('sc.lastNext')"));
check('scramble.js: ko-KR 마이크 · 마이크 미지원 시 폴백 표시', scrSrc.includes("r.lang = 'ko-KR'") && scrSrc.includes('state.readNoMic = !getSR()'));
check('scramble.js: 한국어 화면 뜻은 영어(정답 누출 0) — scrambleMeaning(s, getLang())', scrSrc.includes('scrambleMeaning(s, getLang())'));

// ---------- 5) 라우트 · 홈 카드 · verbs 이어하기 · 버전 ----------
const app = read('js/app.js');
check('app.js: #/scramble 라우트 + mountScramble', app.includes("/^\\/scramble\\/?$/") && app.includes("name: 'scramble'") && app.includes('mountScramble') && app.includes("screens/scramble.js?v=20261222-scramble1"));
const places = read('js/data/places.js');
check('places.js: scramble LIVE+NEW 카드 (#/scramble · scramble-hero.svg · createHidden)', /id: 'scramble'[\s\S]*?status: 'live'[\s\S]*?route: '#\/scramble'[\s\S]*?isNew: true[\s\S]*?createHidden: true/.test(places) && places.includes('assets/scramble-hero.svg') && places.includes("nameKey: 'place.scramble'"));
check('scramble-hero.svg 존재 · 유효 SVG · 영문 라벨', fs.existsSync(path.join(ROOT, 'assets/scramble-hero.svg')) && read('assets/scramble-hero.svg').includes('<svg') && read('assets/scramble-hero.svg').trim().endsWith('</svg>') && !HANGUL.test(read('assets/scramble-hero.svg')));
const homeSrc = read('js/screens/home.js');
check('home.js: 히어로 태그에 place.scramble', homeSrc.includes("t('place.scramble')"));
const verbsSrc = read('js/screens/verbs.js');
check('verbs.js: 2번 버튼 vb-loop-sentence → #/scramble?verbs=… (앱 안 이동)', verbsSrc.includes('function scrambleLoopUrl(verbs)') && verbsSrc.includes('href="${esc(scrambleLoopUrl(pack.verbs))}"') && verbsSrc.includes('return `#/scramble?verbs=${ids.join(\',\')}&from=daily`;'));
check('verbs.js: 외부 말문클릭 문장 연결 웹진 링크 유지(vb-loop-guide)', verbsSrc.includes('id="vb-loop-guide"') && verbsSrc.includes('href="${esc(sentenceGuideUrl(pack.verbs))}" target="_blank" rel="noopener"'));
const sw = read('sw.js');
check('sw.js: VERSION v33-2026-12-22-scramble1', sw.includes("'malmun3d-v33-2026-12-22-scramble1'") && sw.includes("const V = '20261222-scramble1'"));
check('sw.js: CORE 에 scramble-core·scramble.js·sentence-scramble.json·scramble-hero.svg', sw.includes('scramble-core.js?v=${V}') && sw.includes('screens/scramble.js?v=${V}') && sw.includes('data/sentence-scramble.json?v=${V}') && sw.includes('assets/scramble-hero.svg'));
const html = read('index.html');
check('index.html: 제목·설명에 🧩 한국어 문장 나열 · style/app scramble1', html.includes('🧩 한국어 문장 나열') && html.includes('style.css?v=20261222-scramble1') && html.includes('app.js?v=20261222-scramble1'));

// ---------- 6) CSS ----------
const css = read('css/style.css');
[['.sc-level-card', '레벨 카드'], ['.sc-level-grid', '레벨 그리드'], ['.sc-tile', '블록'], ['.sc-slot', '빈칸'], ['.sc-badge-chip', '조사·어미 배지'],
 ['.sc-read-sentence', '따라 읽기 큰 문장'], ['.sc-read-msg', '따라 읽기 안내'], ['.sc-read-skip-link', '건너뛰기 링크'],
 ['body.sc-in-play .topbar', '상단 바 고정 풀기'], ['.sc-play .sc-top', '플레이 상단 바 sticky'], ['.sc-panel.is-read > .sc-slots', '따라 읽기 때 조립 숨김'],
 ['.sc-guide-link', '웹진 링크'], ['.sc-hint-roman', '로마자 힌트'], ['.sc-read-roman', '읽기 로마자'], ['.sc-2d', null]].forEach(([sel, label]) => {
  if (label === null) return;
  check(`CSS: ${sel} (${label})`, css.includes(sel));
});
check('CSS: sc-tile 최소 48px+ 모바일 · sc-slot 44px+ 모바일', /\.sc-tile\s*\{[^}]*min-height:\s*56px/.test(css) && /\.sc-slot\s*\{[^}]*min-height:\s*52px/.test(css) && css.includes('.sc-tile { min-width: 48px; min-height: 48px;'));
check('CSS: 따라 읽기 48px+ 버튼 (vb-big-btn 공통 64px · 모바일 54px)', /\.vb-big-btn\s*\{[^}]*min-height:\s*64px/.test(css));

if (fails.length) {
  console.error(`❌ scramble-audit: ${pass} PASS / ${fails.length} FAIL`);
  fails.forEach((f) => console.error('  - ' + f));
  process.exit(1);
}
console.log(`✅ scramble-audit: ${pass} PASS / 0 FAIL — 30문장(5레벨×6) · 7개국어 · ?verbs= 이어하기 · 2회 반복 따라 읽기 · 2회 틀림 규칙 · 홈 LIVE+NEW · SW v33`);
