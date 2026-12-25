// 말문 월드 3D — 빈칸 채우기 "문장만 읽어도 정답 1개" 회귀 감사 — `node tests/blank-single-answer-audit.mjs`
//  · 2026-12-25 성헌님 지적: 식당 rest-A2 "아이 [ ] 명 포함해서 세 명이에요" 는 한·두 둘 다 자연스러움(복수 정답).
//  · 모든 3D 미로(식당·미용실·공항·카페·편의점·병원·지하철) 빈칸 문항의 문장·보기가 다시 복수 정답 형태로 돌아가지 않도록 고정합니다.
//  · TOPIK 3D 빈칸 6문항은 실제 TOPIK 기출("가장 알맞은 것")이라 이 감사에서는 개수만 확인합니다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');

const loadMaze = async (name) => {
  const src = read(`js/data/${name}.js`).replace("import { getLang } from '../core/i18n.js';", "const getLang = () => 'ko';");
  return (await import(b64(src))).QUESTIONS;
};
const rest = await loadMaze('restaurant');
const salon = await loadMaze('salon');
const airport = await loadMaze('airport');
const quiz = await import(b64(read('js/data/quiz.js')));
const { THEMES } = await import(b64(read('js/data/themes.js')));

let pass = 0; const fails = [];
function check(name, ok, detail = '') { if (ok) pass += 1; else fails.push(`${name}${detail ? ' — ' + detail : ''}`); }

// 1) 3D 미로(식당·미용실·공항) 빈칸 — 수리된 문장·보기 고정
const EXP_MILE = {
  'rest-A2': { show: '어른 둘과 아이 [ ___ ] 명, 모두 세 명이에요', opts: ['한', '두', '세'], ko: '어른 둘과 아이 한 명, 모두 세 명이에요' },
  'rest-B2': { show: '여기 [ ___ ] 메뉴가 뭐예요?', opts: ['인기', '조용한', '넓은'], ko: '여기 인기 메뉴가 뭐예요?' },
  'rest-C3': { show: '국물은 밥에 말지 말고 [ ___ ] 주세요', opts: ['따로', '같이', '함께'], ko: '국물은 밥에 말지 말고 따로 주세요' },
  'salon-A2': { show: '자주 하는 디자이너님을 콕 집어 [ ___ ] 싶어요', opts: ['지정하고', '바꾸고', '취소하고'], ko: '자주 하는 디자이너님을 콕 집어 지정하고 싶어요' },
  'salon-B2': { show: '앞머리는 [ ___ ]만 잘라 주세요', opts: ['조금', '많이', '전혀'], ko: '앞머리는 조금만 잘라 주세요' },
  'salon-C3': { show: '수건이 다 젖었어요. 하나 [ ___ ] 주세요', opts: ['더', '덜', '안'], ko: '수건이 다 젖었어요. 하나 더 주세요' },
  'airport-A2': { show: '큰 가방 두 개를 비행기에 [ ___ ] 싶어요', opts: ['부치고', '들고', '찾고'], ko: '큰 가방 두 개를 비행기에 부치고 싶어요' },
  'airport-C1': { show: '면세점은 출국심사를 [ ___ ] 왼쪽에 있어요', opts: ['지나면', '타면', '넣으면'], ko: '면세점은 출국심사를 지나면 왼쪽에 있어요' },
  'airport-D2': { show: '탑승은 [ ___ ] 시작해요?', opts: ['몇 시에', '몇 개', '어느'], ko: '탑승은 몇 시에 시작해요?' },
};
for (const [label, Q] of [['restaurant', rest], ['salon', salon], ['airport', airport]]) {
  const blanks = Q.filter((q) => q.game === 'blank');
  check(`${label}: 빈칸 3문항`, blanks.length === 3, String(blanks.length));
  for (const q of blanks) {
    const exp = EXP_MILE[q.id];
    check(`${label} ${q.id}: 고정 문장`, exp && q.show === exp.show, `${q.show}`);
    check(`${label} ${q.id}: 고정 보기`, exp && q.options.map((o) => o.ko).join('|') === exp.opts.join('|'), q.options.map((o) => o.ko).join('|'));
    check(`${label} ${q.id}: 고정 완성 문장`, exp && q.ko === exp.ko, q.ko);
    check(`${label} ${q.id}: 정답 1개`, q.options.filter((o) => o.correct === true).length === 1);
    check(`${label} ${q.id}: 보기 3개 서로 다름`, new Set(q.options.map((o) => o.ko)).size === 3);
    const correct = q.options.find((o) => o.correct === true);
    check(`${label} ${q.id}: 빈칸+정답 === ko`, correct && q.show.replace(/\[\s*___\s*\]/, correct.ko) === q.ko);
    check(`${label} ${q.id}: EN meaning 한글 0`, !/[\uac00-\ud7a3]/.test(q.meaning[1]), q.meaning[1]);
    check(`${label} ${q.id}: EN hint Romanization + →`, /Romanization:/.test(q.hint[1]) && q.hint[1].includes('→'), q.hint[1]);
    q.options.forEach((o, i) => check(`${label} ${q.id}: option${i} EN 한글 0`, !/[\uac00-\ud7a3]/.test(o.tr[1]), o.tr[1]));
    if (q.note) check(`${label} ${q.id}: note EN 한글 0`, !/[\uac00-\ud7a3]/.test(q.note[1]), q.note[1]);
  }
}

// 2) 카페(quiz.js) · 편의점/병원/지하철(themes.js) 빈칸 — 수리 고정 + 원래부터 단일 정답이던 문항 개수 확인
const EXP_THEME = {
  'io1': { show: '아이스 아메리카노 한 잔을 ___', opts: ['주세요', '있어요', '아니에요'] },
  'io3': { show: '카페에서 차가운 커피를 시키고 싶어요. ___', opts: ['아이스로 주세요', '따뜻하게 주세요', '안 주셔도 돼요'] },
  'io4': { show: '커피 두 잔을 주문할 때: "커피 ___ 주세요."', opts: ['두 잔', '두 명', '두 시'] },
  'io5': { show: '설탕을 넣고 싶을 때: "설탕 ___ 주세요."', opts: ['넣어', '빼', '가'] },
  'ir6': { show: '점원에게 부탁할 때: "물 좀 더 ___"', opts: ['주세요', '먹어요', '자요'] },
  'ip1': { show: '출구 문에 크게 쓰여 있는 영어: ___', opts: ['EXIT', 'OPEN', 'MENU'] },
  'is2': { show: '카페에서 나갈 때 하는 인사: "안녕히 ___"', opts: ['가세요', '먹어요', '마셔요'] },
  'cq1': { show: '삼각김밥 두 개를 ___', opts: ['주세요', '있어요', '마셔요'] },
  'cq5': { show: '봉투 ___', opts: ['주세요', '마셔요', '가요'] },
  'cq8': { show: '편의점에서 음료를 차갑게 보관하는 곳: ___', opts: ['냉장고', '계산대', '전자레인지'] },
  'cq9': { show: '계산은 ___에서 해요', opts: ['계산대', '냉장고', '화장실'] },
  'cq12': { show: '전자레인지로 도시락을 ___ 주세요', opts: ['데워', '담아', '팔아'] },
  'cq15': { show: '현금을 찾는 기계: ___', opts: ['ATM', '냉장고', '전자레인지'] },
  'hq1': { show: '보험증 ___', opts: ['여기 있습니다', '맛있어요', '추워요'] },
  'hq5': { show: '이 약은 하루 세 번 ___', opts: ['드세요', '가세요', '사세요'] },
  'hq9': { show: '약국 ___', opts: ['어디예요', '맛있어요', '빨라요'] },
  'hq13': { show: '대기실에서 ___', opts: ['기다려요', '계산해요', '주문해요'] },
  'hq16': { show: '아파서 병원에 ___', opts: ['왔어요', '샀어요', '마셨어요'] },
  'sq2': { show: '시청역에서 ___', opts: ['갈아타요', '계산해요', '주문해요'] },
  'sq5': { show: '충전기에서 교통카드를 ___ 주세요', opts: ['충전해', '계산해', '주문해'] },
  'sq7': { show: '개찰구 단말기에 카드를 ___', opts: ['대요', '마셔요', '들어요'] },
  'sq10': { show: '2호선으로 ___', opts: ['갈아타요', '먹어요', '팔아요'] },
};
const themeQs = [
  ...quiz.INTER_QUESTIONS.filter((q) => q.promptKey === 'play.quizBlankPrompt'),
  ...Object.values(THEMES).flatMap((th) => th.questions.filter((q) => q.promptKey === 'play.quizBlankPrompt')),
];
check('카페·편의점·병원·지하철 빈칸 22문항', themeQs.length === 22, String(themeQs.length));
for (const q of themeQs) {
  const exp = EXP_THEME[q.id];
  check(`theme ${q.id}: 고정 문장`, exp && q.show === exp.show, `${q.show}`);
  check(`theme ${q.id}: 고정 보기`, exp && q.options.join('|') === exp.opts.join('|'), q.options.join('|'));
  check(`theme ${q.id}: 보기 3개 서로 다름`, new Set(q.options).size === 3);
  check(`theme ${q.id}: 정답 범위`, q.answer >= 0 && q.answer < q.options.length);
  check(`theme ${q.id}: tts 있음`, !!String(q.tts || '').trim());
}

// 3) TOPIK 3D 빈칸 6문항(실제 기출) — 개수 확인
const topikSrc = read('js/data/topik.js').replace("import { getLang } from '../core/i18n.js';", "const getLang = () => 'ko';");
const topik = (await import(b64(topikSrc))).QUESTIONS.filter((q) => q.game === 'blank');
check('TOPIK 3D 빈칸 6문항(기출)', topik.length === 6, String(topik.length));

console.log(`blank-single-answer-audit: ${pass} PASS · ${fails.length} FAIL`);
if (fails.length) {
  console.log('FAIL 목록:');
  fails.forEach((f) => console.log('  ✗ ' + f));
  process.exit(1);
}
console.log('✅ 빈칸 37문항(미로 9 · 카페·테마 22 · TOPIK 기출 6) — 수리 문장·보기 고정 · 복수 정답 회귀 0');
