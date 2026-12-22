// 말문 월드 3D 탈출 — 🎯 미션 → 확인 문제 문맥 일치 감사 — `node tests/action-quiz-audit.mjs`
//  · 카페 초·중급 20미션 + 편의점·병원·지하철 30미션 = 50미션 모두
//    "방금 한 미션과 같은 동작·장소" 확인 문제가 나오는지 검사합니다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const quizUrl = b64(read('js/data/quiz.js'));
const aqUrl = b64(read('js/data/action-quiz.js').replace("from './quiz.js'", `from '${quizUrl}'`));
const AQ = await import(aqUrl);
const { BEGINNER_ACTIONS, INTER_ACTIONS } = await import(b64(read('js/data/actions.js')));
const { THEMES, themeActions } = await import(b64(read('js/data/themes.js')));

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}
const norm = (s) => String(s || '').replace(/\s+/g, '');

function validQuestion(q, name) {
  check(`${name}: 문제 있음`, !!q);
  if (!q) return;
  check(`${name}: 보기 3개`, Array.isArray(q.options) && q.options.length === 3, JSON.stringify(q.options));
  check(`${name}: 보기 중복 0`, new Set(q.options).size === 3, JSON.stringify(q.options));
  check(`${name}: 단일 정답(범위·텍스트)`, q.answer >= 0 && q.answer < q.options.length && q.options[q.answer] === q.answerText, `${q.answer}/${q.answerText}`);
  check(`${name}: 정답 보기가 다른 보기에 중복 안 됨`, q.options.filter((o) => o === q.answerText).length === 1);
  check(`${name}: show 있음`, !!q.show && !!String(q.show.value || '').trim());
  check(`${name}: promptKey 있음`, !!q.promptKey);
  check(`${name}: tts 있음`, !!String(q.tts || '').trim());
}

// ---------- 1) 카페 미션 (초급 10 + 중급 10) ----------
const DUMP = {
  sit: '앉', stand: '일어', greet: '인사', order: '주문', liftCup: '컵', drinkWater: '물', eatCake: '케이크', wait: '기다', pay: '계산', thank: '고마',
  orderIced: '아이스', askReceipt: '영수증', moveSeat: '자리', askWifi: '와이파이', takeout: '포장', addSugar: '설탕', bringStraw: '빨대', waitBuzzer: '진동벨', tidyTray: '트레이', bye: '안녕히',
};
for (const [lvl, list] of [['beginner', BEGINNER_ACTIONS], ['inter', INTER_ACTIONS]]) {
  for (const a of list) {
    const name = `cafe ${lvl} ${a.id}(${a.ko})`;
    const q = AQ.buildActionQuiz(a, { theme: null, level: lvl, lang: 'ko', seed: 't:' + a.id });
    validQuestion(q, name);
    if (!q) continue;
    const hay = norm([q.show.value, q.tts, ...q.options, q.answerText].join(' '));
    check(`${name}: 미션과 같은 맥락 키워드(${DUMP[a.id]}) 포함`, hay.includes(norm(DUMP[a.id])), `${q.show.value} | ${q.options.join('/')}`);
    check(`${name}: 요일·숫자·색상 엉뚱 문제 아님`, q.cat !== 'day' && q.cat !== 'number' && q.cat !== 'color', String(q.cat));
    check(`${name}: 결정적(같은 seed → 같은 문제)`, AQ.buildActionQuiz(a, { theme: null, level: lvl, lang: 'ko', seed: 't:' + a.id }).id === q.id);
  }
}

// ---------- 2) 장소 테마 미션 (편의점·병원·지하철 × 초·중급) ----------
const THEME_HINT = {
  convPick: ['삼각김밥', '김밥'], convDrink: ['음료', '냉장고'], convHeat: ['전자레인지'], convPay: ['계산'], convBye: ['안녕히', '헤어질', '인사'],
  convOnePlusOne: ['1+1'], convReceipt: ['영수증'], convBag: ['봉투', '포장'], convAtm: ['ATM', '현금'], convBye2: ['안녕히', '헤어질', '인사'],
  hosReception: ['접수'], hosWait: ['대기실', '기다려', '의자'], hosClinic: ['진료', '머리', '아파'], hosMedicine: ['약'], hosBye: ['안녕히', '헤어질', '인사'],
  hosSymptom: ['증상', '열', '목', '아파'], hosInsurance: ['보험증'], hosInjection: ['주사'], hosDose: ['식후', '약', '먹'], hosBye2: ['안녕히', '헤어질', '인사'],
  subCharge: ['충전', '교통카드'], subMap: ['노선도'], subGate: ['개찰구', '카드'], subPlatform: ['승강장'], subBye: ['안녕히', '헤어질', '인사'],
  subTransfer: ['환승', '갈아타'], subExitAsk: ['출구'], subLast: ['막차'], subGate2: ['교통카드', '개찰구'], subBye2: ['안녕히', '헤어질', '인사'],
};
for (const [tid, th] of Object.entries(THEMES)) {
  for (const lvl of ['beginner', 'inter']) {
    for (const a of themeActions(th, lvl)) {
      const name = `${tid} ${lvl} ${a.id}(${a.ko})`;
      const q = AQ.buildActionQuiz(a, { theme: th, level: lvl, lang: 'ko', seed: 't:' + a.id });
      validQuestion(q, name);
      if (!q) continue;
      const hay = norm([q.show.value, q.tts, ...q.options, q.answerText].join(' '));
      const hints = THEME_HINT[a.id] || [a.ko];
      check(`${name}: 미션과 같은 장소·동작 맥락(${hints.join('/')})`, hints.some((k) => hay.includes(norm(k))), `${q.show.value} | ${q.options.join('/')}`);
    }
  }
}

// ---------- 3) 실제 실행과 같은 호출 (play.js renderQuiz) ----------
const stand = BEGINNER_ACTIONS.find((a) => a.id === 'stand');
const qStand = AQ.buildActionQuiz(stand, { theme: null, level: 'beginner', lang: 'ko', seed: 'demo:1:stand:ko' });
check('일어나 직후 확인 문제 = 일어나 뜻 문제', qStand && qStand.show.value === '일어나' && qStand.options[qStand.answer].includes('일어서'), JSON.stringify(qStand && { show: qStand.show.value, opts: qStand.options }));
check('일어나 직후 문제에 요일(토요일) 없음', qStand && !JSON.stringify(qStand).includes('요일') && !JSON.stringify(qStand).includes('토요일'));

// 미션이 매핑에 없고 키워드도 없으면 null → 호출 쪽이 기존 랜덤 문제로 폴백
const unknown = AQ.buildActionQuiz({ id: 'zzz_unknown', ko: '춤춰', match: ['춤'] }, { theme: THEMES.conv, level: 'beginner', lang: 'ko', seed: 1 });
check('매핑 없는 미션은 null (안전 폴백)', unknown === null);
check('미션 없으면 null', AQ.buildActionQuiz(null) === null);

if (fails.length) {
  console.error(`ACTION QUIZ AUDIT: PASS ${pass} · FAIL ${fails.length}`);
  for (const f of fails.slice(0, 60)) console.error('  FAIL', f);
  process.exit(1);
}
console.log(`ACTION QUIZ AUDIT: PASS ${pass} · FAIL 0 — 50개 미션 모두 같은 동작·장소 확인 문제로 매칭`);
