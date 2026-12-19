// 말문클릭 3D 한국어 타운 — 한국어 음성 이동 · 동작 명령 (파서 + 빠른 명령 버튼)
// 예: "앞으로 걸어가" · "오른쪽으로 가" · "카운터로 가" · "창가로 가" · "출구로 가" · "컵 들어" · "물 마셔" · "앉아" · "일어나"
import { BEGINNER_ACTIONS, INTER_ACTIONS } from './actions.js';

// 카페 안 목적지 좌표 (x, z) — lib/three/cafe.js 배치 기준
export const DEST = {
  counter: { x: -2.2, z: -3.0, label: '카운터', emoji: '☕' },
  window: { x: -5.6, z: 0.9, label: '창가', emoji: '🪟' },
  exit: { x: 4.9, z: -4.2, label: '출구', emoji: '🚪' },
  table: { x: -1.9, z: 2.0, label: '테이블', emoji: '🪑' },
};

// 카메라 기준 상대 방향: vec = [오른쪽(+), 앞쪽(+)]
export const DIR_DEFS = [
  { id: 'forward', keys: ['앞으로', '앞쪽', '전진', '앞'], vec: [0, 1], label: '앞으로 걸어가', chip: '⬆️ 앞으로 걸어가' },
  { id: 'back', keys: ['뒤로', '뒤쪽', '후진', '뒤'], vec: [0, -1], label: '뒤로 가', chip: '⬇️ 뒤로 가' },
  { id: 'left', keys: ['왼쪽', '좌측'], vec: [-1, 0], label: '왼쪽으로 가', chip: '⬅️ 왼쪽으로 가' },
  { id: 'right', keys: ['오른쪽', '우측'], vec: [1, 0], label: '오른쪽으로 가', chip: '➡️ 오른쪽으로 가' },
];

export const GOTO_DEFS = [
  { id: 'goto-counter', dest: 'counter', keys: ['카운터', '주문대', '카운타'], label: '카운터로 가', chip: '☕ 카운터로 가' },
  { id: 'goto-window', dest: 'window', keys: ['창가', '창문', '창쪽'], label: '창가로 가', chip: '🪟 창가로 가' },
  { id: 'goto-exit', dest: 'exit', keys: ['출구', '엑시트', '비상구', 'exit'], label: '출구로 가', chip: '🚪 출구로 가' },
  { id: 'goto-table', dest: 'table', keys: ['테이블', '탁자'], label: '테이블로 가', chip: '🪑 테이블로 가' },
];

export const STOP_DEF = { id: 'stop', keys: ['멈춰', '정지', '그만', '스톱', 'stop'], label: '멈춰', chip: '⏹️ 멈춰' };

// 폴백 빠른 명령 버튼 (음성 인식이 안 되는 브라우저·마이크 거부 시에도 한 번에 실행)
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
  return String(text || '').toLowerCase().replace(/[\s.,!?~·'"’“”()[\]]/g, '');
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

const ALL_ACTIONS = [...BEGINNER_ACTIONS, ...INTER_ACTIONS];

/**
 * 한국어 문장에서 이동/동작 명령을 순서대로 뽑아낸다.
 * 예: "앞으로 걸어가 오른쪽으로 가 컵 들어" → [forward, right, liftCup]
 * @returns {Array<object>} 명령 배열 (없으면 [])
 */
export function parseCommands(text) {
  const norm = normText(text);
  if (!norm) return [];
  const out = [];

  // 1) 방향 명령 (여러 개 허용: "앞으로 가 오른쪽으로 가")
  DIR_DEFS.forEach((d) => {
    const hit = earliestIndex(norm, d.keys);
    if (hit.idx >= 0) out.push({ idx: hit.idx, kind: 'walk', id: d.id, vec: d.vec, label: d.label, chip: d.chip });
  });

  // 2) 목적지 이동 (가장 먼저 나온 하나)
  let gotoBest = null;
  GOTO_DEFS.forEach((g) => {
    const hit = earliestIndex(norm, g.keys);
    if (hit.idx >= 0 && (!gotoBest || hit.idx < gotoBest.idx)) gotoBest = { idx: hit.idx, kind: 'goto', id: g.id, dest: g.dest, label: g.label, chip: g.chip };
  });
  if (gotoBest) out.push(gotoBest);

  // 3) 멈춰
  const stopHit = earliestIndex(norm, STOP_DEF.keys);
  if (stopHit.idx >= 0) out.push({ idx: stopHit.idx, kind: 'stop', id: STOP_DEF.id, label: STOP_DEF.label, chip: STOP_DEF.chip });

  // 4) 동작 명령 — 가장 먼저·가장 길게 일치하는 행동 하나
  let actBest = null;
  ALL_ACTIONS.forEach((a) => {
    (a.match || []).forEach((k) => {
      const kk = normText(k);
      if (!kk) return;
      let from = 0;
      while (true) {
        const i = norm.indexOf(kk, from);
        if (i < 0) break;
        // "물어봐"의 '물'은 마시기 명령이 아님
        if (kk === '물' && norm[i + 1] === '어') { from = i + 1; continue; }
        if (!actBest || i < actBest.idx || (i === actBest.idx && kk.length > actBest.key.length)) {
          actBest = { idx: i, key: kk, action: a };
        }
        break;
      }
    });
  });
  if (actBest) {
    const a = actBest.action;
    out.push({ idx: actBest.idx, kind: 'action', id: 'act-' + a.id, actionId: a.id, anim: a.anim, label: a.ko, chip: `${a.emoji} ${a.ko}`, emoji: a.emoji, ko: a.ko });
  }

  // 순서대로 정렬 + 같은 종류(동작·목적지)는 먼저 나온 것만
  out.sort((a, b) => a.idx - b.idx);
  const seen = new Set();
  const dedup = [];
  out.forEach((c) => {
    const k = c.kind === 'action' ? 'action' : c.kind === 'goto' ? 'goto' : c.id;
    if (seen.has(k)) return;
    seen.add(k);
    dedup.push(c);
  });
  return dedup;
}

export function findQuickCommand(id) {
  return [...quickMoveCommands(), ...quickActionCommands()].find((c) => c.id === id) || null;
}
