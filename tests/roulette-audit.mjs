// 🎡 3D 월드 «한글 소리 룰렛 (가나다 휠)» 오버레이 플레이 자동 감사 — `node tests/roulette-audit.mjs`
//  · games/hangul-roulette.html (140개 원어민 MP3 base64 내장 · 외부 URL 0 · 금지 상표어 0 · 3모드)
//  · 3D 홈 「입문자 코너」 입구 카드 + #/more 게임 메뉴 카드 + 아케이드(arcade) 바로 플레이 버튼
//  · 오버레이 모듈(닫기 → 3D 복귀 · 3D BGM 정지/복원 · postMessage 출처 확인)
//  · ⭐ 140칸 도장 — localStorage(hangul_roulette_stamps_v1) + student_history.hangul_stamps 병합 저장
//  · 통합 학생 이력(student_history · site malmun · game hangul_roulette) 합산
//  · i18n 7개국어 · SW malmun3d-v54-2026-12-29-roulettecourse1 + CORE 등록
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DICT } from '../js/data/i18n-dict.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1; else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}

const RL = read('games/hangul-roulette.html');
const OV = read('js/core/roulette-overlay.js');
const HIS = read('js/core/lingo-history.js');
const HOME = read('js/screens/home.js');
const MORE = read('js/screens/more.js');
const ZONE = read('js/screens/zone.js');
const SW = read('sw.js');
const HTML = read('index.html');

// ① 게임 HTML
check('① games/hangul-roulette.html 존재 · 400KB 이상 · 기본 언어 ko', exists('games/hangul-roulette.html') && RL.length > 400000 && RL.includes('<html lang="ko">'));
for (const bad of ['사천성', '산성비', '한컴', 'VocaDrop', 'Shisen', 'ttori', 'HangulWithTtori']) {
  check(`① 금지 상표어 0 (${bad})`, !RL.toLowerCase().includes(bad.toLowerCase()));
}
check('① 외부 URL · fetch · 유료 API 0', !/https?:\/\//i.test(RL) && !/\bfetch\s*\(/.test(RL) && !/generativelanguage|openai|gemini|stripe/i.test(RL));
const rawM = RL.match(/const RAW = (\[.*?\]);\nconst CONSONANTS/s);
const raw = rawM ? JSON.parse(rawM[1]) : [];
check('① 원어민 MP3 140개(base64 내장) · 140음절 전부 다름', raw.length === 140 && new Set(raw.map((r) => r[0])).size === 140 && raw.every((r) => r[4] && r[4].startsWith('SUQz') && r[4].length > 1000));

// ② 3모드 · 따라하기 · 도장판 · BGM
check('② 3모드 (자유 돌리기 · 소리 퀴즈 · 따라하기)', RL.includes('data-testid="mode-free"') && RL.includes('data-testid="mode-quiz"') && RL.includes('data-testid="mode-repeat"') && RL.includes("modeRepeat: \"따라하기\""));
check('② 🎤 따라하기 SpeechRecognition ko-KR + '+"'직접 체크' 대체 버튼", RL.includes('window.SpeechRecognition || window.webkitSpeechRecognition') && RL.includes('rec.lang = "ko-KR"') && RL.includes('data-testid="self-check-btn"') && RL.includes('function selfAnswer()'));
check('② ⭐ 140칸 도장판(14×10) · localStorage hangul_roulette_stamps_v1', RL.includes('data-testid="stamp-board"') && RL.includes('const STAMP_KEY = "hangul_roulette_stamps_v1";') && RL.includes('b.className = "bcell bsyl"'));
check('② 부모 postMessage (READY · STAMP · STAMPS · COMPLETE · MIC)', ['HANGUL_ROULETTE_READY', 'HANGUL_ROULETTE_STAMP', 'HANGUL_ROULETTE_STAMPS', 'HANGUL_ROULETTE_COMPLETE', 'HANGUL_ROULETTE_MIC'].every((t) => RL.includes(t)));
check('② BGM 0.36 / 덕킹 0.06 / 마이크 0 · 🎵 토글 · 첫 탭 가드', RL.includes('var BGM_VOL = { normal: 0.36, duck: 0.06, mic: 0 };') && RL.includes('data-testid="bgm-btn"') && RL.includes('function bgmGesture'));

// ③ 입구 — 홈 입문자 코너 · 게임 메뉴 · 아케이드
check('③ 홈 입문자 코너 카드 + openRoulette 연결', HOME.includes('roulette-entry-section') && HOME.includes('data-testid="roulette-entry-btn"') && HOME.includes("openRoulette()") && HOME.includes("import { openRoulette }"));
check('③ 홈 도장 진행 배지 (hangul_roulette_stamps_v1)', HOME.includes('hangul_roulette_stamps_v1') && HOME.includes('home.rouletteDone'));
check('③ #/more 게임 메뉴 카드', MORE.includes('rouletteCard()') && MORE.includes('data-testid="more-roulette"') && MORE.includes("openRoulette()"));
check('③ 아케이드(PC방) 바로 플레이 버튼', ZONE.includes('data-testid="zone-roulette"') && ZONE.includes("t('zone.roulette')") && ZONE.includes("openRoulette()"));

// ④ 오버레이 모듈
check('④ 오버레이: 같은 출처 게임 파일 · ✕ 닫기 → 3D 복귀', OV.includes("const FILE = 'games/hangul-roulette.html';") && OV.includes("'rl3d-overlay'") && OV.includes('data-act="close"') && OV.includes('closeRoulette()'));
check('④ 오버레이 동안 3D BGM 끄고 닫으면 복원', OV.includes('window.__bgm.setOn(false)') && OV.includes('window.__bgm.setOn(true)'));
check('④ postMessage 출처 확인 + 이벤트 처리 (READY · STAMP · COMPLETE)', OV.includes('e.source !== st.frame.contentWindow') && OV.includes('HANGUL_ROULETTE_READY') && OV.includes('HANGUL_ROULETTE_STAMP') && OV.includes('HANGUL_ROULETTE_COMPLETE'));
check('④ iframe allow autoplay · microphone · fullscreen · lang 전달', OV.includes('allow="autoplay; microphone; fullscreen"') && OV.includes('?lang=${lang}&embed=1'));

// ⑤ 통합 학생 이력 + 도장 Firestore 동기화
check('⑤ recordLingoHistory (site malmun · game hangul_roulette) · store.savePlay', OV.includes("const SITE = 'malmun'") && OV.includes("const GAME_KEY = 'hangul_roulette'") && OV.includes('recordLingoHistory(') && OV.includes('store.savePlay('));
check('⑤ 도장 클라우드 병합 저장 — student_history.hangul_stamps (먼저 익힌 시각 유지)', HIS.includes('export async function saveHangulStamps') && HIS.includes('export async function readHangulStamps') && HIS.includes('hangul_stamps: mergeHangulStamps(') && HIS.includes("['key', 'v', 'hangul_stamps', 'updated_at']"));
check('⑤ 도장 저장 디바운스 · 닫을 때 마지막 저장', OV.includes('scheduleCloudSave') && OV.includes('saveHangulStamps(local)'));

// ⑥ i18n 7개국어 · SW · 기존 기능 보존
for (const k of ['home.rouletteBadge', 'home.rouletteTitle', 'home.rouletteDesc', 'home.rouletteMeta', 'home.rouletteCta', 'home.rouletteDone', 'more.rouletteTag', 'more.rouletteFoot', 'zone.roulette', 'rl.title', 'rl.close', 'rl.toast']) {
  const row = DICT[k];
  check(`⑥ i18n 키 ${k} · 7개국어 빈 값 0`, Array.isArray(row) && row.length === 7 && row.every((v) => String(v || '').trim().length > 0));
}
const enRow = (k) => DICT[k][1];
check('⑥ EN 문구 한글 누출 0 (home.rouletteTitle · home.rouletteCta · rl.toast)', !/[가-힣]/.test(enRow('home.rouletteTitle')) && !/[가-힣]/.test(enRow('home.rouletteCta')) && !/[가-힣]/.test(enRow('rl.toast')) && !/[가-힣]/.test(enRow('zone.roulette')));
check('⑥ SW VERSION malmun3d-v54-2026-12-29-roulettecourse1 + 룰렛 CORE 등록', SW.includes("'malmun3d-v54-2026-12-29-roulettecourse1'") && SW.includes('const V = \'20261229-roulettecourse1\'') && SW.includes('roulette-overlay.js') && SW.includes('./games/hangul-roulette.html'));
check('⑥ index.html 새 버전 태그 ?v=20261229-roulettecourse1', HTML.includes('style.css?v=20261229-roulettecourse1') && HTML.includes('app.js?v=20261229-roulettecourse1'));
check('⑥ 기존 기능 보존 (BGM 덕킹 · 링고 오버레이 · 싹 정리 · #/speak)', exists('js/core/bgm.js') && exists('js/core/lingo-overlay.js') && exists('js/screens/tidy.js') && exists('js/screens/speak.js') && read('js/core/lingo-overlay.js').includes('openLingo'));

console.log(`🎡 ROULETTE 3D AUDIT (malmun): PASS ${pass} · FAIL ${fails.length}`);
fails.slice(0, 20).forEach((f) => console.log('  ✗ ' + f));
if (fails.length) process.exit(1);
console.log('PASS ✅ 한글 소리 룰렛 3D 오버레이 + 입문자 코너 + 도장·이력 합산');
