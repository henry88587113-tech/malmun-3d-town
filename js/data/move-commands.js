// 말문클릭 3D 한국어 타운 — 한국어 음성 이동 · 동작 명령 (오프라인 0원 규칙 기반 복합문 파서 + 빠른 명령 버튼)
// 예: "일어나서 커피 주문해" → [일어서기 → 카운터로 → 주문 + 말하기]
//     "의자에 앉아" → [가까운 의자로 → 테이블 정면 → 좌판 높이로 앉기]
//     "컵 들고 창가에 앉아" → [컵 들기 → 창가 의자로 → 앉기]
import { BEGINNER_ACTIONS, INTER_ACTIONS } from './actions.js';

// 카페 안 목적지 (spot id 와 1:1) — lib/three/cafe.js 배치 기준
export const DEST = {
  counter: { id: 'counter', x: -2.2, z: -2.95, faceYaw: Math.PI, label: '카운터', labelKey: 'nav.cafe.counter', emoji: '☕' },
  menu: { id: 'menu', x: 2.6, z: -4.55, faceYaw: Math.PI, label: '메뉴판', labelKey: 'nav.cafe.menu', emoji: '📋' },
  pickup: { id: 'pickup', x: 0.55, z: -2.95, faceYaw: Math.PI, label: '픽업대', labelKey: 'nav.cafe.pickup', emoji: '🥤' },
  window: { id: 'window', x: -5.65, z: 0.75, faceYaw: -Math.PI / 2, label: '창가', labelKey: 'nav.cafe.window', emoji: '🪟' },
  exit: { id: 'exit', x: 5.25, z: -4.55, faceYaw: 3.044, label: '출구', labelKey: 'nav.cafe.exit', emoji: '🚪' },
  table: { id: 'table', x: -1.9, z: 2.05, faceYaw: Math.PI, label: '테이블', labelKey: 'nav.cafe.table', emoji: '🪑' },
};

export const DIR_DEFS = [
  { id: 'forward', keys: ['앞으로', '앞쪽', '전진', '직진', '앞', 'go forward', 'go straight', 'forward', 'straight'], vec: [0, 1], label: '앞으로 걸어가', chip: '⬆️ 앞으로 걸어가' },
  { id: 'back', keys: ['뒤로', '뒤쪽', '뒷쪽', '후진', '뒤', '돌아가', 'go back', 'go backward', 'backward', 'back'], vec: [0, -1], label: '뒤로 가', chip: '⬇️ 뒤로 가' },
  { id: 'left', keys: ['왼쪽', '좌측', '좌회전', '왼편', '왼쪽봐', 'go left', 'turn left', 'walk left', 'left'], vec: [-1, 0], label: '왼쪽으로 가', chip: '⬅️ 왼쪽으로 가' },
  { id: 'right', keys: ['오른쪽', '우측', '우회전', '오른편', '오른쪽봐', 'go right', 'turn right', 'walk right', 'right'], vec: [1, 0], label: '오른쪽으로 가', chip: '➡️ 오른쪽으로 가' },
];

export const GOTO_DEFS = [
  { id: 'goto-counter', dest: 'counter', keys: ['카운터', '주문대', '카운타'], label: '카운터로 가', chip: '☕ 카운터로 가' },
  { id: 'goto-menu', dest: 'menu', keys: ['메뉴판', '메뉴'], label: '메뉴판으로 가', chip: '📋 메뉴판으로 가' },
  { id: 'goto-window', dest: 'window', keys: ['창가', '창문', '창쪽'], label: '창가로 가', chip: '🪟 창가로 가' },
  { id: 'goto-pickup', dest: 'pickup', keys: ['픽업대', '픽업'], label: '픽업대로 가', chip: '🥤 픽업대로 가' },
  { id: 'goto-exit', dest: 'exit', keys: ['출구', '문앞', '문으로', '엑시트', 'exit'], label: '출구로 가', chip: '🚪 출구로 가' },
  { id: 'goto-table', dest: 'table', keys: ['테이블', '탁자'], label: '테이블로 가', chip: '🪑 테이블로 가' },
];

export const STOP_DEF = { id: 'stop', keys: ['멈춰', '정지', '그만', '스톱', 'stop'], label: '멈춰', chip: '⏹️ 멈춰' };

// 자주 쓰는 연속 명령 (말로 움직이기 모드의 강조 칩 — 누르면 그대로 실행)
export const CHAIN_CHIPS = [
  { id: 'chain-coffee', text: '커피 가져와', chip: '☕ 카운터 가서 커피 가져와' },
  { id: 'chain-sit', text: '자리에 앉아', chip: '🪑 빈 자리에 앉아' },
  { id: 'chain-order', text: '일어나서 커피 주문해', chip: '🧍☕ 일어나서 커피 주문해' },
  { id: 'chain-menu', text: '메뉴 봐', chip: '📋 메뉴 봐' },
  { id: 'chain-window-seat', text: '컵 들고 창가에 앉아', chip: '☕🪟 컵 들고 창가에 앉아' },
  { id: 'chain-door', text: '문 앞으로 가', chip: '🚪 문 앞으로 가' },
  { id: 'chain-pickup', text: '픽업대로 가', chip: '🥤 픽업대로 가' },
  { id: 'chain-greet', text: '손 흔들어 인사해', chip: '👋 손 흔들어 인사해' },
  { id: 'chain-jump', text: '점프해', chip: '🦘 점프해' },
  { id: 'chain-counter', text: '카운터로 가', chip: '☕ 카운터로 가' },
];

// 폴백 빠른 명령 버튼 (기존 말로 이동 패널용)
export const QUICK_MOVE_IDS = ['forward', 'back', 'left', 'right', 'goto-counter', 'goto-window', 'goto-exit', 'goto-table', 'stop'];
export const QUICK_ACTION_IDS = ['liftCup', 'drinkWater', 'sit', 'stand'];

export function quickMoveCommands() {
  return QUICK_MOVE_IDS.map((id) => {
    if (id === STOP_DEF.id) return { ...STOP_DEF, kind: 'stop' };
    const d = DIR_DEFS.find((x) => x.id === id);
    if (d) return { ...d, kind: 'walk' };
    const g = GOTO_DEFS.find((x) => x.id === id);
    return { ...g, kind: 'goto' };
  });
}

export function quickActionCommands() {
  const all = [...BEGINNER_ACTIONS, ...INTER_ACTIONS];
  return QUICK_ACTION_IDS.map((aid) => {
    const a = all.find((x) => x.id === aid);
    if (!a) return null;
    return { id: 'act-' + a.id, kind: 'action', actionId: a.id, anim: a.anim, label: a.ko, chip: `${a.emoji} ${a.ko}`, emoji: a.emoji, ko: a.ko };
  }).filter(Boolean);
}

function normText(text) {
  return String(text || '').toLowerCase().replace(/[\s.,!?~·'"’“”()[\]\-]/g, '');
}

function earliestIndex(norm, keys) {
  let best = -1, bestKey = '';
  keys.forEach((k) => {
    const kk = normText(k);
    if (!kk) return;
    const i = norm.indexOf(kk);
    if (i >= 0 && (best < 0 || i < best || (i === best && kk.length > bestKey.length))) { best = i; bestKey = kk; }
  });
  return { idx: best, key: bestKey };
}

// ---------- 복합문 파서 정의 (0원 규칙 기반) ----------
const DEST_KEYS = [
  { dest: 'counter', emoji: '☕', label: '카운터', keys: ['카운터', '주문대', '카운타', '계산대', '주문하는곳'] },
  { dest: 'menu', emoji: '📋', label: '메뉴판', keys: ['메뉴판', '메뉴'] },
  { dest: 'window', emoji: '🪟', label: '창가', keys: ['창가', '창문', '창쪽', '창가자리'] },
  { dest: 'pickup', emoji: '🥤', label: '픽업대', keys: ['픽업대', '픽업', '받는곳'] },
  { dest: 'exit', emoji: '🚪', label: '출구', keys: ['출구', '문앞', '문으로', '문쪽', '현관', '출입문', '엑시트', 'exit'] },
  { dest: 'table', emoji: '🪑', label: '테이블', keys: ['테이블', '탁자'] },
  { dest: 'chair', emoji: '🪑', label: '의자', keys: ['의자', '좌석', '자리'] },
];

const VERB_DEFS = [
  { t: 'stop', emoji: '⏹️', label: '멈추기', keys: ['멈춰', '멈춰줘', '멈춰요', '정지', '그만', '스톱', 'stop', 'freeze', 'halt'] },
  { t: 'stand', emoji: '🧍', label: '일어서기', keys: ['일어나', '일어서', '일어', '기립', 'stand'] },
  { t: 'sit', emoji: '🪑', label: '앉기', keys: ['앉아', '앉으', '앉자', '앉기', 'sit'] },
  { t: 'liftCup', emoji: '☕', label: '컵 들기', keys: ['컵들', '컵을들', '컵집', '컵잡', '컵올려'] },
  { t: 'drink', emoji: '🥤', label: '마시기', keys: ['마셔', '마시', '마실', '한모금', 'drink'] },
  { t: 'eat', emoji: '🍰', label: '먹기', keys: ['케이크', '먹어', '먹자', '먹기'] },
  { t: 'order', emoji: '🙋', label: '주문하기', keys: ['주문', '시켜줘', '시켜', '주세요'] },
  { t: 'place', emoji: '☕', label: '커피 내려놓기', keys: ['놓아', '놓고', '놓을', '내려놔', '내려놓', '컵놓', '올려놔'] },
  { t: 'wave', emoji: '👋', label: '손 흔들기', keys: ['손흔들', '손을흔들', '흔들어', '흔들', 'wave'] },
  { t: 'greet', emoji: '🙋', label: '인사하기', keys: ['인사해', '인사', '안녕', 'hello'] },
  { t: 'bow', emoji: '🙇', label: '절하기', keys: ['절해', '절하', '꾸벅', '큰절', 'bow'] },
  { t: 'jump', emoji: '🦘', label: '점프', keys: ['점프', '뛰어', '뛰어올라', 'jump'] },
  { t: 'clap', emoji: '👏', label: '박수', keys: ['박수', '짝짝', 'clap'] },
  { t: 'point', emoji: '👉', label: '가리키기', keys: ['가리켜', '가리키', '지목', 'point'] },
  { t: 'look', emoji: '👀', label: '바라보기', keys: ['바라봐', '쳐다봐', '구경', '봐', '보기', 'look'] },
  { t: 'pay', emoji: '💳', label: '계산하기', keys: ['계산', '결제', 'pay'] },
  { t: 'thank', emoji: '🙏', label: '감사 인사', keys: ['고마', '감사', 'thank'] },
  { t: 'wait', emoji: '⏳', label: '기다리기', keys: ['기다', '잠시', 'wait'] },
  { t: 'turn', emoji: '🔄', label: '돌아보기', keys: ['뒤돌', '돌아봐', '돌아', 'turn'] },
];

const ITEM_DEFS = [
  ['아이스아메리카노', '아이스 아메리카노 한 잔 주세요!'],
  ['아이스라떼', '아이스 라떼 한 잔 주세요!'],
  ['바닐라라떼', '바닐라 라떼 한 잔 주세요!'],
  ['카페라떼', '카페 라떼 한 잔 주세요!'],
  ['라떼', '카페 라떼 한 잔 주세요!'],
  ['딸기주스', '딸기 주스 한 잔 주세요!'],
  ['치즈케이크', '치즈 케이크 하나 주세요!'],
  ['케이크', '치즈 케이크 하나 주세요!'],
  ['크루아상', '크루아상 하나 주세요!'],
  ['생수', '생수 한 병 주세요!'],
  ['커피', '아메리카노 한 잔 주세요!'],
  ['아메리카노', '아메리카노 한 잔 주세요!'],
];

function detectOrderItem(norm) {
  for (const [k, text] of ITEM_DEFS) if (norm.includes(k)) return text;
  return '아메리카노 한 잔 주세요!';
}

/**
 * 한국어 문장에서 이동·동작 토큰을 **문장 순서대로** 뽑아낸다 (복합문 자동 분해).
 * @returns {Array<object>} 예: "일어나서 커피 주문해" → [{t:'stand'},{t:'order',item:'아메리카노 한 잔 주세요!'}]
 */
export function parseChain(text, destDefs = null) {
  const norm = normText(text);
  if (!norm) return [];

  // 1) 모든 후보 매치 수집 (테마가 destDefs 를 주면 그 테마의 목적지 목록을 사용)
  const cands = [];
  const pushCand = (key, idx, len, make) => {
    if (idx < 0 || !key) return;
    cands.push({ idx, len, end: idx + len, make });
  };
  (destDefs && destDefs.length ? destDefs : DEST_KEYS).forEach((d) => d.keys.forEach((k) => {
    const kk = normText(k); if (!kk) return;
    let from = 0;
    while (true) {
      const i = norm.indexOf(kk, from); if (i < 0) break;
      pushCand(kk, i, kk.length, () => ({ t: 'dest', dest: d.dest, emoji: d.emoji, label: d.labelKey || d.label || d.dest }));
      from = i + 1;
    }
  }));
  VERB_DEFS.forEach((v) => v.keys.forEach((k) => {
    const kk = normText(k); if (!kk) return;
    let from = 0;
    while (true) {
      const i = norm.indexOf(kk, from); if (i < 0) break;
      // '물어봐'의 '물' 같은 오탐 방지 불필요(규칙 단어는 구체적)
      pushCand(kk, i, kk.length, () => ({ t: v.t, emoji: v.emoji, label: v.label }));
      from = i + 1;
    }
  }));
  // '컵' + '들' 분리 문장도 컵 들기로 인식 ("컵 좀 들어")
  {
    const ic = norm.indexOf('컵');
    if (ic >= 0 && norm.includes('들', ic + 1) && norm.indexOf('들', ic + 1) - ic <= 4) {
      pushCand('컵들', ic, Math.max(2, norm.indexOf('들', ic + 1) + 1 - ic), () => ({ t: 'liftCup', emoji: '☕', label: '컵 들기' }));
    }
  }
  // ☕ 2026-12-29 cafefix1 — 일상 표현으로 커피를 "가져와 / 가져오라 / 가지러 가 / 받아와 / 한 잔 / 아메리카노" 라고 하면
  //   바로 카운터로 가서 주문하고 받아 온다 (order 토큰 · 0ms 규칙 파서 · AI 호출 없이 동작).
  //   단, "커피 마셔 / 커피 놓아 / 커피 들고 앉아" 처럼 다른 동작이 함께 있으면 그 동작을 우선한다.
  {
    const ITEM_KEYS = ITEM_DEFS.map(([k]) => normText(k));
    let itemHit = null;
    ITEM_KEYS.forEach((k) => {
      const i = k ? norm.indexOf(k) : -1;
      if (i >= 0 && (!itemHit || i < itemHit.i || (i === itemHit.i && k.length > itemHit.k.length))) itemHit = { k, i };
    });
    if (itemHit) {
      const FETCH_RE = /(가져|갖다|가지러|받아|받으러|주문|주세요|주시|시켜|사줘|뽑아|만들어|나와|한잔|주라|드려)/;
      const STRONG_FETCH_RE = /(가져|갖다|가지러|받아|받으러|주문|시켜)/;
      const hasFetch = FETCH_RE.test(norm);
      const strongFetch = STRONG_FETCH_RE.test(norm);
      const otherVerb = VERB_DEFS.some((v) => v.t !== 'order' && v.keys.some((k) => { const kk = normText(k); return kk && norm.includes(kk); }));
      const blockingVerb = VERB_DEFS.some((v) => ['place', 'liftCup', 'drink', 'eat', 'sit', 'stand', 'thank', 'wave', 'greet', 'pay'].includes(v.t) && v.keys.some((k) => { const kk = normText(k); return kk && norm.includes(kk); }));
      const anyVerb = VERB_DEFS.some((v) => v.keys.some((k) => { const kk = normText(k); return kk && norm.includes(kk); }));
      if ((!otherVerb && (hasFetch || !anyVerb)) || (strongFetch && !blockingVerb)) {
        pushCand(itemHit.k, itemHit.i, itemHit.k.length, () => ({ t: 'order', item: detectOrderItem(norm), emoji: '☕', label: '커피 주문해서 받기', fetch: true }));
      }
    }
  }
  // 방향 이동 (다른 목적지/동작이 없을 때만 사용)
  DIR_DEFS.forEach((d) => d.keys.forEach((k) => {
    const kk = normText(k); const i = norm.indexOf(kk);
    if (i >= 0) pushCand(kk, i, kk.length, () => ({ t: 'walkDir', vec: d.vec, label: d.label, emoji: '👣' }));
  }));
  // 나머지 카페 행동(와이파이·포장·설탕·빨대·진동벨·트레이·영수증·자리옮기·아이스)은 actions.js 키워드 폴백
  const ALL_ACTIONS = [...BEGINNER_ACTIONS, ...INTER_ACTIONS];
  const covered = new Set(['sit', 'stand', 'greet', 'order', 'orderIced', 'liftCup', 'drinkWater', 'eatCake', 'wait', 'pay', 'thank', 'bye']);
  ALL_ACTIONS.forEach((a) => {
    if (covered.has(a.id)) return;
    (a.match || []).forEach((k) => {
      const kk = normText(k); if (!kk) return;
      let from = 0;
      while (true) {
        const i = norm.indexOf(kk, from); if (i < 0) break;
        pushCand(kk, i, kk.length, () => ({ t: 'action', actionId: a.id, anim: a.anim, emoji: a.emoji, label: a.ko, ko: a.ko }));
        from = i + 1;
      }
    });
  });
  // '봐/보기'가 '메뉴' 같은 목적지와 붙지 않게: look 단어는 목적지 뒤에 있을 때만 자연스럽게 병합됨

  // 2) 겹치지 않게 앞에서부터(같은 위치면 긴 단어 우선) 선택
  cands.sort((a, b) => a.idx - b.idx || b.len - a.len);
  const picked = [];
  let lastEnd = -1;
  for (const c of cands) {
    if (c.idx < lastEnd) continue;
    picked.push(c);
    lastEnd = c.end;
  }
  if (!picked.length) return [];

  // 3) 의미 토큰으로 변환 + 목적지·동사 병합
  let out = picked.map((c) => ({ ...c.make(), idx: c.idx }));

  const merged = [];
  for (let i = 0; i < out.length; i++) {
    const cur = out[i];
    const next = out[i + 1];
    if (cur.t === 'dest') {
      // 1) 목적지 + sit → sitAt(그 근처 의자)
      const sitTok = out.slice(i + 1).find((o) => o.t === 'sit');
      const standBefore = out.slice(0, i).some((o) => o.t === 'stand');
      if (cur.dest === 'chair' && sitTok) continue; // 의자에 앉아 → sit 토큰이 처리
      if (sitTok && (cur.dest === 'window' || cur.dest === 'table') && !out.slice(0, i).some((o) => o.t === 'sit')) {
        sitTok.near = cur.dest;
        continue;
      }
      // 2) 목적지 + look ("메뉴 봐") → look(dest)
      if (next && next.t === 'look') {
        next.dest = cur.dest; next.emoji = cur.emoji;
        next.label = `${cur.label} ${cur.dest === 'chair' ? '보기' : '바라보기'}`;
        continue;
      }
      // 3) 목적지 + order("카운터 주문") → order 가 카운터로 감
      const orderTok = out.slice(i + 1).find((o) => o.t === 'order');
      if (orderTok && cur.dest === 'counter') continue;
      // 4) 이동 의도가 있는 문장(가/걸어/이동/데려/가줘) 또는 단독 목적지 → goto
      const goto = { t: 'goto', dest: cur.dest, emoji: cur.emoji, label: cur.label };
      // 같은 목적지가 이전 토큰과 중복이면 생략
      const prev = merged[merged.length - 1];
      if (prev && prev.t === 'goto' && prev.dest === cur.dest) continue;
      merged.push(goto);
      continue;
    }
    if (cur.t === 'order') {
      const prev = merged[merged.length - 1];
      if (prev && prev.t === 'order') continue; // "커피 주문해" 처럼 아이템 단어+주문 동사가 겹쳐도 한 번만
      const token = { t: 'order', item: detectOrderItem(norm), emoji: cur.emoji || '🙋', label: cur.label || '주문하기' };
      merged.push(token);
      continue;
    }
    if (cur.t === 'place') {
      const prev = merged[merged.length - 1];
      if (prev && prev.t === 'place') continue;
      merged.push({ t: 'place', emoji: '☕', label: cur.label || '커피 내려놓기' });
      continue;
    }
    if (cur.t === 'sit') {
      const tok = { t: 'sit', near: cur.near || null, emoji: '🪑', label: cur.label || '앉기' };
      merged.push(tok);
      continue;
    }
    const prev = merged[merged.length - 1];
    if (prev && prev.t === cur.t && cur.t !== 'speak') continue;
    if (cur.t === 'greet' && prev && prev.t === 'wave') continue; // "손 흔들어 인사해" → 한 번만
    merged.push(cur);
  }

  // '일어나서' 같은 경우: stand 뒤 다른 동작이 오면 그대로 순차 실행 (stand → ...)
  // "감사 인사해" → thank 하나만 (greet '인사' 중복 제거)
  const hasThank = merged.some((o) => o.t === 'thank');
  const finalOut = hasThank ? merged.filter((o) => o.t !== 'greet') : merged;
  return finalOut;
}

// 기존 호환: parseChain 결과를 옛 명령 형태로 변환
export function parseCommands(text) {
  return parseChain(text).map((tk) => ({ ...tk, kind: tk.t, id: tk.t + (tk.dest ? '-' + tk.dest : ''), chip: `${tk.emoji || ''} ${tk.label || ''}`.trim() }));
}

// 빠른 명령 버튼 id 로 토큰 찾기
export function findQuickCommand(id) {
  const all = [...quickMoveCommands(), ...quickActionCommands()];
  const hit = all.find((c) => c.id === id);
  if (hit) return hit;
  const chip = CHAIN_CHIPS.find((c) => c.id === id);
  if (chip) {
    const chain = parseChain(chip.text);
    return { id: chip.id, kind: 'chain', chain, label: chip.text, chip: chip.chip };
  }
  return null;
}

export function quickChainCommands() { return CHAIN_CHIPS.map((c) => ({ ...c })); }
