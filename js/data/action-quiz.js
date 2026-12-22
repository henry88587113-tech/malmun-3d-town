// 말문클릭 3D 한국어 타운 — 🎯 미션 → 확인 문제 맥락 일치 매핑 (2026-12-22)
// · 3D 탈출에서 미션(예: 🧍 일어나 · 🙋 주문해 · 🏪 전자레인지 돌려)을 마치면
//   바로 그 동작·장소와 관련된 확인 문제가 나오도록 미션별 문제를 고릅니다.
//   (예전에는 랜덤 문제은행에서 뽑아 "일어서기" 직후 "요일: 토요일"처럼 엉뚱한 문제가 나왔습니다.)
// · 미션이 매핑에 없으면 테마 문제은행에서 미션 단어·동작 키워드로 자동 매칭하고,
//   그래도 없으면 null 을 돌려줘 호출한 쪽(play.js)이 기존 랜덤 문제로 폴백합니다.
import { INTER_QUESTIONS, buildActionPick, buildActionChoice } from './quiz.js';

// ---------- ① 동작 뜻 확인 (카페 10개 미션 + 모든 장소의 '안녕히 가세요') ----------
export const ACTION_QUIZ = {
  sit: { show: '앉아', options: ['🪑 의자에 앉아요', '🧍 일어서요', '🚶 걸어요'], tts: '앉아' },
  stand: { show: '일어나', options: ['🧍 일어서요', '🪑 의자에 앉아요', '👋 인사해요'], tts: '일어나' },
  greet: { show: '인사해', options: ['👋 손을 흔들며 인사해요', '💳 계산해요', '⏳ 기다려요'], tts: '인사해' },
  order: { show: '주문해', options: ['🙋 카운터에 주문해요', '🚶 나가요', '🪑 앉아요'], tts: '주문해' },
  liftCup: { show: '컵 들어', options: ['☕ 컵을 들어 올려요', '🥤 물을 마셔요', '💳 계산해요'], tts: '컵 들어' },
  drinkWater: { show: '물 마셔', options: ['🥤 물을 마셔요', '🍰 케이크를 먹어요', '☕ 컵을 들어요'], tts: '물 마셔' },
  eatCake: { show: '케이크 먹어', options: ['🍰 케이크를 먹어요', '🥤 물을 마셔요', '🙋 주문해요'], tts: '케이크 먹어' },
  wait: { show: '기다려', options: ['⏳ 잠깐 기다려요', '🚶 나가요', '💳 계산해요'], tts: '기다려' },
  pay: { show: '계산해', options: ['💳 카드로 계산해요', '🙋 주문해요', '🪑 앉아요'], tts: '계산해' },
  thank: { show: '고마워', options: ['🙏 고맙다고 인사해요', '👋 헤어질 때 인사해요', '🙇 미안하다고 말해요'], tts: '고마워' },
  bye: { show: '안녕히 가세요', options: ['👋 헤어질 때 인사해요', '🙏 고맙다고 인사해요', '🚶 들어와요'], tts: '안녕히 가세요' },
};

// ---------- ② 장소(편의점·병원·지하철) 미션 → 그 장소 문제은행의 관련 item/question ----------
export const THEME_ACTION_QUIZ = {
  conv: {
    convPick: ['q:cq1', 'item:cv-kimbap'],
    convDrink: ['q:cq8', 'item:cv-fridge'],
    convHeat: ['q:cq4', 'item:cv-microwave'],
    convPay: ['q:cq7', 'q:cq9', 'item:cv-counter'],
    convBye: ['curated:bye'],
    convOnePlusOne: ['q:cq13', 'q:cq3'],
    convReceipt: ['q:cq6', 'item:cv-receipt'],
    convBag: ['q:cq5', 'q:cq14', 'item:cv-bag'],
    convAtm: ['q:cq15', 'item:cv-atm'],
    convBye2: ['curated:bye'],
  },
  hospital: {
    hosReception: ['q:hq6', 'item:hs-reception'],
    hosWait: ['q:hq13', 'item:hs-waiting'],
    hosClinic: ['q:hq8', 'item:hs-care', 'q:hq11'],
    hosMedicine: ['q:hq14', 'item:hs-medicine'],
    hosBye: ['curated:bye'],
    hosSymptom: ['q:hq3', 'q:hq11', 'q:hq12'],
    hosInsurance: ['q:hq1', 'q:hq15', 'item:hs-insurance'],
    hosInjection: ['q:hq7', 'item:hs-injection'],
    hosDose: ['q:hq4', 'q:hq5', 'item:hs-aftermeal'],
    hosBye2: ['curated:bye'],
  },
  subway: {
    subCharge: ['q:sq5', 'item:sw-charger', 'item:sw-card'],
    subMap: ['q:sq14', 'item:sw-map'],
    subGate: ['q:sq7', 'item:sw-gate'],
    subPlatform: ['q:sq11', 'item:sw-platform'],
    subBye: ['curated:bye'],
    subTransfer: ['q:sq2', 'q:sq8', 'q:sq16'],
    subExitAsk: ['q:sq1', 'item:sw-exit'],
    subLast: ['q:sq4', 'item:sw-last'],
    subGate2: ['q:sq7', 'item:sw-card'],
    subBye2: ['curated:bye'],
  },
};

// ---------- ③ 카페 중급 미션 → 기존 카페 문장 문제(INTER_QUESTIONS) id ----------
export const CAFE_INTER_ACTION_QUIZ = {
  orderIced: ['is1', 'io3', 'io1'],
  askReceipt: ['ir1'],
  moveSeat: ['ir4'],
  askWifi: ['ir3'],
  takeout: ['io2'],
  addSugar: ['is6', 'io5'],
  bringStraw: ['ir2'],
  waitBuzzer: ['io6'],
  tidyTray: ['ir5'],
  bye: ['is2'],
};

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < String(str).length; i++) { h ^= String(str).charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function curatedQuestion(id, level, rng) {
  const c = ACTION_QUIZ[id];
  if (!c) return null;
  return buildActionChoice({
    id: 'aq-' + id, cat: 'action', show: c.show, promptKey: 'play.quizMeaningPrompt',
    options: c.options, answer: 0, tts: c.tts || c.show,
  }, level === 'inter' ? 'inter' : 'beginner', rng);
}

/**
 * 방금 끝낸 미션(action)과 맥락이 맞는 확인 문제 1개를 돌려줍니다.
 * @param {object} action actions.js / themes.js 의 미션 객체 (id, ko, match, say, ...)
 * @param {{theme?:object|null, level?:string, lang?:string, seed?:string|number|null}} opts
 * @returns {object|null} generateRound 와 같은 모양의 문제 | 매핑이 없으면 null(랜덤 폴백용)
 */
export function buildActionQuiz(action, { theme = null, level = 'beginner', lang = 'ko', seed = null } = {}) {
  if (!action || !action.id) return null;
  const rng = seed != null ? mulberry32(hashSeed(String(seed) + ':' + action.id)) : Math.random;
  const pickOne = (arr) => arr[Math.floor(rng() * arr.length)];
  const lvKey = level === 'inter' ? 'inter' : 'beginner';
  // ① 동작 뜻 확인 큐레이션 (카페 10미션 + 안녕히 가세요)
  if (ACTION_QUIZ[action.id]) return curatedQuestion(action.id, level, rng);
  // ② 테마 미션 매핑
  if (theme) {
    const items = Array.isArray(theme.items) ? theme.items : [];
    const qs = Array.isArray(theme.questions) ? theme.questions : [];
    const refs = (THEME_ACTION_QUIZ[theme.id] || {})[action.id];
    if (Array.isArray(refs)) {
      const built = [];
      refs.forEach((ref) => {
        const [kind, id] = String(ref).split(':');
        if (kind === 'curated') { const cq = curatedQuestion(id, level, rng); if (cq) built.push(cq); }
        else if (kind === 'item') {
          const it = items.find((x) => x.id === id);
          if (it) built.push(buildActionPick(it, theme.catKey, lang, rng, items));
        } else if (kind === 'q') {
          const q = qs.find((x) => x.id === id);
          if (q) built.push(buildActionChoice({ ...q, cat: theme.phraseCatKey }, lvKey, rng));
        }
      });
      if (built.length) return pickOne(built);
    }
    // ③ 매핑에 없으면 미션 단어·동작 키워드로 테마 문제은행에서 자동 매칭
    const keys = [action.ko, action.say, ...(action.match || [])]
      .map((s) => String(s || '').replace(/\s+/g, '')).filter((k) => k.length >= 2);
    const norm = (s) => String(s || '').replace(/\s+/g, '');
    const hitItems = items.filter((it) => keys.some((k) => norm(it.ko).includes(k) || k.includes(norm(it.ko))));
    const hitQs = qs.filter((q) => { const hay = norm([q.show, q.tts, ...(q.options || [])].join(' ')); return keys.some((k) => hay.includes(k)); });
    const built = [
      ...hitItems.map((it) => buildActionPick(it, theme.catKey, lang, rng, items)),
      ...hitQs.map((q) => buildActionChoice({ ...q, cat: theme.phraseCatKey }, lvKey, rng)),
    ];
    if (built.length) return pickOne(built);
    return null;
  }
  // ④ 카페 중급 미션 → 기존 카페 문장 문제
  if (level === 'inter' && Array.isArray(CAFE_INTER_ACTION_QUIZ[action.id])) {
    const built = CAFE_INTER_ACTION_QUIZ[action.id]
      .map((id) => INTER_QUESTIONS.find((q) => q.id === id))
      .filter(Boolean)
      .map((q) => buildActionChoice(q, 'inter', rng));
    if (built.length) return pickOne(built);
  }
  return null;
}
