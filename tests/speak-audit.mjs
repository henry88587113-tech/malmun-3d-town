// 말문클릭 3D 한국어 타운 — 🎙️ 한영 입트임 (#/speak) 자동 감사 — `node tests/speak-audit.mjs`
//  · 성장 이력(mm3d_speak_history_v1): 누적 대화·문장 수·오늘 말한 수·스트릭·복습 노트(최근 20건) 계산
//  · 기본 속도 0.8x (0.75x·0.8x·1.0x) · localStorage 저장 · 연습 언어 기본값/저장
//  · /api/tutor 프롬프트에 "비난 없이 한 번만 바른 표현으로 교정 + 짧은 1문장 질문 (1~2문장 이내)" 포함
//  · 응답 파서(canonical·raw) · 교정 문장 · i18n 홈 카드 7개국어 · English UI 한글 누출 0
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');
const HANGUL = /[\uac00-\ud7a3]/;

const C = await import(b64(read('js/core/speak-core.js')));

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}

// 가짜 localStorage (Node 테스트용)
function memStore() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    _map: m,
  };
}

// ---------- 1) 속도 설정 ----------
check('속도 3단계 0.75/0.8/1.0', JSON.stringify(C.SPEAK_RATES) === JSON.stringify([0.75, 0.8, 1]));
check('초보 기본 속도 0.8x', C.SPEAK_DEFAULT_RATE === 0.8);
check('빈 저장소 → 기본 0.8x', C.loadSpeakRate(memStore()) === 0.8);
{
  const st = memStore();
  check('saveSpeakRate(1) → 1 저장', C.saveSpeakRate(1, st) === 1 && C.loadSpeakRate(st) === 1);
  check('saveSpeakRate(0.75) → 0.75 저장', C.saveSpeakRate(0.75, st) === 0.75 && C.loadSpeakRate(st) === 0.75);
  check('알 수 없는 값은 기본 0.8x 로', C.saveSpeakRate(3, st) === 0.8 && C.loadSpeakRate(st) === 0.8);
  check('속도 라벨 1 → 1.0x', C.rateLabel(1) === '1.0x' && C.rateLabel(0.8) === '0.8x' && C.rateLabel(0.75) === '0.75x');
}

// ---------- 2) 연습 언어 기본값 ----------
check('언어 저장 없음 + 한국어 기기 → ko', C.loadSpeakLang(memStore(), 'ko') === 'ko');
check('언어 저장 없음 + 외국어 기기 → en', C.loadSpeakLang(memStore(), 'en') === 'en');
{
  const st = memStore();
  C.saveSpeakLang('en', st);
  check('언어 저장 후 en 유지', C.loadSpeakLang(st, 'ko') === 'en');
  C.saveSpeakLang('ko', st);
  check('언어 저장 후 ko 유지', C.loadSpeakLang(st, 'en') === 'ko');
  check('otherLang ko↔en', C.otherLang('ko') === 'en' && C.otherLang('en') === 'ko');
}

// ---------- 3) 문장 수 ----------
check('문장 수: 빈 문자열 0', C.sentenceCount('') === 0 && C.sentenceCount('   ') === 0);
check('문장 수: 한 문장', C.sentenceCount('어제 카페에 가요') === 1);
check('문장 수: 두 문장', C.sentenceCount('Hello! How are you?') === 2);
check('문장 수: 한국어 두 문장', C.sentenceCount('안녕하세요. 오늘 날씨가 좋아요!') === 2);
check('문장 수: 줄바꿈 포함', C.sentenceCount('하나\n둘') === 2);

// ---------- 4) 성장 이력 적립 ----------
const day1 = new Date(2026, 11, 22, 10, 0, 0); // 2026-12-22
check('dayKey 로컬 날짜', C.dayKey(day1) === '2026-12-22');
check('prevDayKey 하루 전', C.prevDayKey(day1) === '2026-12-21');

let h = C.normalizeHistory(null);
check('빈 기록 기본값 0', h.conversations === 0 && h.sentences === 0 && h.todayCount === 0 && h.streak === 0 && h.notes.length === 0);

let rec = C.recordSpeakTurn(h, { said: '어제 카페에 가요', natural: '어제 카페에 갔어요', tip: '과거는 갔어요', lang: 'ko', at: day1 });
check('1턴: 누적 대화 +1', rec.history.conversations === 1);
check('1턴: 문장 수 +1', rec.history.sentences === 1 && rec.sentencesAdded === 1);
check('1턴: 오늘 말한 수 +1', rec.history.todayCount === 1 && rec.history.todayDate === '2026-12-22');
check('1턴: 스트릭 1', rec.history.streak === 1 && rec.history.lastDay === '2026-12-22');
check('1턴: 복습 노트 1건 (내가 한 말 → 자연스러운 표현)', rec.addedNote && rec.history.notes.length === 1 && rec.history.notes[0].said === '어제 카페에 가요' && rec.history.notes[0].natural === '어제 카페에 갔어요' && rec.history.notes[0].tip === '과거는 갔어요');

// 같은 날 2번째 턴 (두 문장, 교정 없음)
rec = C.recordSpeakTurn(rec.history, { said: '안녕하세요. 반가워요!', natural: '', lang: 'ko', at: new Date(2026, 11, 22, 11, 0, 0) });
check('2턴: 누적 대화 2 · 문장 +2 (총 3)', rec.history.conversations === 2 && rec.history.sentences === 3 && rec.history.todayCount === 3);
check('2턴: 같은 날 스트릭 유지 1', rec.history.streak === 1);
check('2턴: 교정 없으면 노트 추가 안 함', rec.addedNote === null && rec.history.notes.length === 1);

// 교정이 원문과 사실상 같으면 노트 X
rec = C.recordSpeakTurn(rec.history, { said: '안녕하세요!', natural: '안녕하세요.', lang: 'ko', at: new Date(2026, 11, 22, 11, 30, 0) });
check('원문과 같은 교정은 노트에 넣지 않음', rec.addedNote === null && rec.history.notes.length === 1);

// 다음 날 → 스트릭 2, 오늘 말한 수 리셋 후 +1
rec = C.recordSpeakTurn(rec.history, { said: 'I go to a café yesterday.', natural: 'I went to a café yesterday.', tip: 'Use the past tense.', lang: 'en', at: new Date(2026, 11, 23, 9, 0, 0) });
check('다음 날: 스트릭 2', rec.history.streak === 2 && rec.history.lastDay === '2026-12-23');
check('다음 날: 오늘 말한 수 1 로 리셋', rec.history.todayCount === 1 && rec.history.todayDate === '2026-12-23');
check('다음 날: 누적 대화 4 · 문장 5', rec.history.conversations === 4 && rec.history.sentences === 5);
check('EN 교정 노트 lang=en', rec.history.notes[0].lang === 'en' && rec.history.notes.length === 2);

// 하루 건너뛰면 스트릭 1부터
rec = C.recordSpeakTurn(rec.history, { said: '오늘 날씨가 좋아요.', natural: '', lang: 'ko', at: new Date(2026, 11, 25, 9, 0, 0) });
check('건너뛰면 스트릭 1부터', rec.history.streak === 1);

// currentStreak: 오늘/어제는 유지, 그 이전은 0
check('currentStreak 오늘=유지', C.currentStreak({ ...rec.history, lastDay: '2026-12-25', streak: 3 }, new Date(2026, 11, 25, 20, 0, 0)) === 3);
check('currentStreak 어제=유지', C.currentStreak({ ...rec.history, lastDay: '2026-12-25', streak: 3 }, new Date(2026, 11, 26, 20, 0, 0)) === 3);
check('currentStreak 그제=0', C.currentStreak({ ...rec.history, lastDay: '2026-12-25', streak: 3 }, new Date(2026, 11, 27, 0, 1, 0)) === 0);

// 복습 노트 최근 20건 제한
let h20 = C.normalizeHistory(null);
for (let i = 0; i < 25; i += 1) {
  h20 = C.recordSpeakTurn(h20, { said: `문장 ${i} 가요`, natural: `문장 ${i} 갔어요`, lang: 'ko', at: day1 }).history;
}
check('복습 노트 최근 20건만 유지', h20.notes.length === 20 && h20.notes[0].said === '문장 24 가요' && h20.notes[19].said === '문장 5 가요');
// 같은 교정은 중복 쌓지 않고 맨 위로
h20 = C.recordSpeakTurn(h20, { said: '문장 10 가요', natural: '문장 10 갔어요', lang: 'ko', at: day1 }).history;
check('같은 교정은 중복 없이 맨 위로', h20.notes.length === 20 && h20.notes[0].said === '문장 10 가요' && h20.notes.filter((n) => n.said === '문장 10 가요').length === 1);

// 저장 → 새로고침(다시 load) 유지 + 날짜 지나면 오늘 말한 수 0
{
  const st = memStore();
  C.saveSpeakHistory(h20, st);
  const again = C.loadSpeakHistory(st, day1);
  check('저장 후 다시 읽기 유지 (새로고침)', again.conversations === h20.conversations && again.sentences === h20.sentences && again.notes.length === 20);
  const nextDay = C.loadSpeakHistory(st, new Date(2026, 11, 23, 8, 0, 0));
  check('날이 바뀌면 오늘 말한 수 0', nextDay.todayCount === 0 && nextDay.todayDate === '2026-12-23');
  check('저장 키 이름 mm3d_speak_history_v1', st._map.has('mm3d_speak_history_v1'));
  check('깨진 저장값도 안전하게 기본값', C.loadSpeakHistory({ getItem: () => '{broken', setItem() {} }, day1).conversations === 0);
}

// ---------- 5) AI 지시문 (/api/tutor systemPrompt) ----------
const pKo = C.buildSpeakPrompt('ko');
check('KO 프롬프트: 비난 없이 한 번만 교정', pKo.includes('비난 없이 한 번만 바른 표현으로 교정'));
check('KO 프롬프트: 짧은 1문장 질문', pKo.includes('짧은 1문장 질문'));
check('KO 프롬프트: 1~2문장 이내', pKo.includes('1~2문장 이내'));
check('KO 프롬프트: 자연스럽게는 교정 형식', pKo.includes("자연스럽게는 '바른 표현'이라고 해요!"));
const pEn = C.buildSpeakPrompt('en');
check('EN 프롬프트: never blame + correct once', /never blame/i.test(pEn) && /correct it ONCE/i.test(pEn));
check('EN 프롬프트: one short follow-up question + 1-2 sentences', /ONE short follow-up question/i.test(pEn) && /1-2 sentences/i.test(pEn));
check('EN 프롬프트: 한글 0', !HANGUL.test(pEn));

// ---------- 6) /api/tutor 응답 파서 ----------
{
  const body = {
    ok: true, reply: "자연스럽게는 '어제 카페에 갔어요'라고 해요! 거기서 뭘 마셨어요?",
    correction: { original: '어제 카페에 가요', corrected: '어제 카페에 갔어요', hasIssues: true, issues: [{ from: '가요', to: '갔어요', why: '어제 일은 과거형으로 말해요.' }] },
    tip: '과거는 갔어요', nextQuestion: '거기서 뭘 마셨어요?',
  };
  const r = C.parseTutorResult(body, '어제 카페에 가요');
  check('파서(canonical): reply', r && r.reply.includes('어제 카페에 갔어요'));
  check('파서(canonical): natural 교정 추출', r && r.natural === '어제 카페에 갔어요' && r.hasIssues === true);
  check('파서(canonical): tip·issues', r && r.tip === '과거는 갔어요' && r.issues[0].from === '가요' && r.issues[0].to === '갔어요');
  check('파서: ok:false → null', C.parseTutorResult({ ok: false, error: { code: 'all_providers_failed' } }, 'x') === null);
  check('파서: 빈 응답 → null', C.parseTutorResult({ ok: true, reply: '', correction: { hasIssues: false, corrected: '' } }, 'x') === null);
  const noFix = C.parseTutorResult({ ok: true, reply: '오, 좋아요! 뭐 좋아하세요?', correction: { original: '좋아요', corrected: '', hasIssues: false, issues: [] }, tip: '', nextQuestion: '뭐 좋아하세요?' }, '좋아요');
  check('파서: 틀린 게 없으면 natural=""', noFix && noFix.natural === '' && noFix.reply === '오, 좋아요! 뭐 좋아하세요?');
  const raw = C.parseTutorResult({ ok: true, data: { reply: 'Nice! What did you eat?', correction: { has_issues: true, corrected: 'I went to a café yesterday.' }, tip: 'past tense' } }, 'I go to a café yesterday.');
  check('파서(raw data): English 교정 추출', raw && raw.natural === 'I went to a café yesterday.' && raw.reply === 'Nice! What did you eat?');
  const same = C.parseTutorResult({ ok: true, reply: 'Good!', correction: { hasIssues: true, corrected: '안녕하세요.', issues: [] } }, '안녕하세요!');
  check('파서: 원문과 같으면 natural=""', same && same.natural === '');
}
check('교정 문장 KO', C.correctionSentence('어제 카페에 갔어요', 'ko') === "자연스럽게는 '어제 카페에 갔어요'이라고 해요!");
check('교정 문장 EN', C.correctionSentence('I went yesterday.', 'en') === "Better way: 'I went yesterday.'");

// ---------- 7) 홈 카드 · i18n · 라우트 · 버전 ----------
const placesSrc = read('js/data/places.js');
check('places.js 에 speak 카드 (route #/speak · isNew · createHidden)', /id: 'speak'[\s\S]*?route: '#\/speak'[\s\S]*?isNew: true[\s\S]*?createHidden: true/.test(placesSrc));
check('speak 히어로 이미지 존재', fs.existsSync(path.join(ROOT, 'assets/speak-hero.svg')));
check('speak 히어로 SVG 유효', read('assets/speak-hero.svg').includes('<svg') && read('assets/speak-hero.svg').trim().endsWith('</svg>'));

const dictMod = await import(b64(read('js/data/i18n-dict.js')));
const DICT = dictMod.DICT;
check('DICT place.speak 7개국어', Array.isArray(DICT['place.speak']) && DICT['place.speak'].length === 7 && DICT['place.speak'].every(Boolean));
check('DICT place.speakD 7개국어', Array.isArray(DICT['place.speakD']) && DICT['place.speakD'].length === 7 && DICT['place.speakD'].every(Boolean));
check('DICT place.speak 한국어 제목 = 한영 입트임 · 말하기 훈련 (홈 카드가 🎙️ 를 앞에 붙임)', DICT['place.speak'][0] === '한영 입트임 · 말하기 훈련' && placesSrc.includes("emoji: '🎙️'"));
for (let i = 1; i < 7; i += 1) {
  check(`DICT place.speak[${i}] 한글 누출 0`, !HANGUL.test(DICT['place.speak'][i]), DICT['place.speak'][i]);
  check(`DICT place.speakD[${i}] 한글 누출 0`, !HANGUL.test(DICT['place.speakD'][i]), DICT['place.speakD'][i]);
}

const appSrc = read('js/app.js');
check('app.js: #/speak 라우트', /path\.match\(\/\^\\\/speak/.test(appSrc) && appSrc.includes("route.name === 'speak'") && appSrc.includes('mountSpeak'));
const swSrc = read('sw.js');
check('sw.js: VERSION malmun3d-v54-2026-12-29-roulettecourse1', swSrc.includes("'malmun3d-v54-2026-12-29-roulettecourse1'"));
check('sw.js: CORE 에 speak-core·speak.js·speak-hero', swSrc.includes('speak-core.js') && swSrc.includes('screens/speak.js') && swSrc.includes('assets/speak-hero.svg'));
const htmlSrc = read('index.html');
check('index.html: 스타일·앱 버전 zones1', htmlSrc.includes('style.css?v=20261229-roulettecourse1') && htmlSrc.includes('app.js?v=20261229-roulettecourse1'));

// ---------- 8) speak.js (화면) — English 문구 한글 누출 0 · 필수 요소 존재 ----------
const speakSrc = read('js/screens/speak.js');
const txMatch = speakSrc.match(/const TXT = (\{[\s\S]*?\n\});/);
check('speak.js TXT 표 파싱', !!txMatch);
if (txMatch) {
  const TXT = new Function(`return ${txMatch[1]}`)();
  let bad = [];
  for (const [k, row] of Object.entries(TXT)) {
    check(`TXT ${k}: [ko, en] 2개`, Array.isArray(row) && row.length === 2 && row.every(Boolean));
    if (HANGUL.test(row[1])) bad.push(k);
  }
  check('EN TXT 한글 누출 0', bad.length === 0, bad.join(','));
  check('TXT 에 말하기 성장 이력 4지표', !!TXT.statConv && !!TXT.statSent && !!TXT.statToday && !!TXT.statStreak);
  check('TXT 에 0.75x 다시 듣기', TXT.listen075[0].includes('0.75x 다시 듣기'));
  check('TXT 에 공유·내 공부 이력·단독 앱', TXT.share[0].includes('친구에게 공유하기') && TXT.myHistory[0].includes('내 공부 이력 (말문클릭)') && TXT.driveLine[0].includes('운전·산책할 땐 단독 앱'));
  check('TXT 에 비로그인 기기 저장 안내', TXT.saveNote[0].includes('로그인 없이 이 기기에만 저장'));
}
check('speak.js: mm3d_speak_history_v1 사용 (speak-core 경유)', speakSrc.includes('recordSpeakTurn') && speakSrc.includes('loadSpeakHistory'));
check('speak.js: classroom-bridge 연결', speakSrc.includes('writeSpeakStats') && speakSrc.includes('DEFAULT_RETURN_URL'));
check('speak.js: /api/tutor 무료 호출', speakSrc.includes('AI_TUTOR_URL') && speakSrc.includes("tier: 'free'"));
check('speak.js: TTS 성우 + 폴백', speakSrc.includes('neuralSpeak') && speakSrc.includes('speechSynthesis'));
check('speak.js: 공유 ?from=share#/speak', speakSrc.includes('?from=share#/speak'));
check('speak.js: drive-tikitaka 링크 ?from=malmun3d', speakSrc.includes('https://henry88587113-tech.github.io/drive-tikitaka/?from=malmun3d'));

// classroom-bridge: speakStats 병합이 기존 필드를 보존하는지 (소스 검사)
const cbSrc = read('js/core/classroom-bridge.js');
check('classroom-bridge: writeSpeakStats 존재', cbSrc.includes('export function writeSpeakStats'));
check('classroom-bridge: speakStats 병합 시 raw 보존', /raw\.speakStats = clean;[\s\S]*?localStorage\.setItem\(SHADOW_KEY, JSON\.stringify\(raw\)\)/.test(cbSrc));
check('classroom-bridge: 스탬프에 speakStats 포함', cbSrc.includes('speakStats: readSpeakStats()'));

// 표준 출력
if (fails.length) {
  console.error(`❌ speak-audit: ${pass} PASS / ${fails.length} FAIL`);
  fails.forEach((f) => console.error('  - ' + f));
  process.exit(1);
}
console.log(`✅ speak-audit: ${pass} PASS / 0 FAIL`);
