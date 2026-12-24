// 말문클릭 3D 한국어 타운 — localStorage 저장소 (방 · 학습 기록 · 직접 추가 문제)
const K_ROOMS = 'mm3d_rooms_v1';
const K_PLAYS = 'mm3d_plays_v1';
const K_CUSTOM = 'mm3d_custom_q_v1';
const K_NAME = 'mm3d_name_v1';

function read(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (_) { return fallback; }
}
function reportBlock(action, code, message) {
  try { if (typeof window !== 'undefined' && typeof window.bmnReportUserBlock === 'function') window.bmnReportUserBlock({ action: action, code: code, message: message }); } catch (_) {}
}
function write(key, val, action) {
  try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) {
    console.warn('[store]', e);
    // 🚨 조용한 저장 실패(localStorage 용량 초과·차단) 신고 — 관제탑 「사용자 실시간 막힘」(개인정보 0)
    reportBlock(action || 'score_save', (e && e.name === 'QuotaExceededError') ? 'storage-full' : 'storage-write-failed', '학습 기록·방 저장 실패 (' + key + ')');
    return false;
  }
}

// ---------- 이름 ----------
export function getSavedName() { try { return localStorage.getItem(K_NAME) || ''; } catch (_) { return ''; } }
export function saveName(name) { try { localStorage.setItem(K_NAME, String(name || '').slice(0, 20)); } catch (_) {} }

// ---------- 방 ----------
export function listRooms() { return read(K_ROOMS, []); }
export function getRoom(code) { return listRooms().find((r) => r.code === code) || null; }
export function makeCode() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rooms = listRooms();
  for (let t = 0; t < 50; t++) {
    let c = '';
    for (let i = 0; i < 5; i++) c += abc[Math.floor(Math.random() * abc.length)];
    if (!rooms.some((r) => r.code === c)) return c;
  }
  return 'R' + Date.now().toString(36).toUpperCase().slice(-4);
}
export function saveRoom(room) {
  const rooms = listRooms().filter((r) => r.code !== room.code);
  rooms.unshift(room);
  write(K_ROOMS, rooms.slice(0, 60), 'room_create');
  return room;
}
export function deleteRoom(code) {
  write(K_ROOMS, listRooms().filter((r) => r.code !== code));
  write(K_PLAYS, listPlays().filter((p) => p.roomCode !== code));
}

// ---------- 학습 기록 ----------
export function listPlays() { return read(K_PLAYS, []); }
export function savePlay(play) {
  const all = listPlays();
  all.unshift(play);
  write(K_PLAYS, all.slice(0, 1500), 'score_save');
  return play;
}
// 관리자 샘플(데모) 데이터 일괄 저장 / 초기화
export function savePlaysBulk(plays) {
  const real = listPlays().filter((p) => !p.demo);
  const merged = [...real, ...plays];
  merged.sort((a, b) => new Date(b.endedAt || b.startedAt || 0) - new Date(a.endedAt || a.startedAt || 0));
  write(K_PLAYS, merged.slice(0, 1500));
  return merged.length;
}
export function clearDemoPlays() { write(K_PLAYS, listPlays().filter((p) => !p.demo)); }
export function clearAll() { write(K_PLAYS, []); write(K_ROOMS, []); write(K_CUSTOM, []); }

// ---------- 직접 추가 문제 ----------
export function listCustom() { return read(K_CUSTOM, []); }
export function addCustom(q) {
  const all = listCustom();
  const id = 'q' + Date.now().toString(36) + Math.floor(Math.random() * 99);
  const item = { id, level: q.level || 'beginner', cat: 'custom', show: q.show, options: q.options, answer: q.answer, promptKey: 'play.quizOptions', tts: q.show, createdAt: new Date().toISOString() };
  all.unshift(item);
  write(K_CUSTOM, all.slice(0, 400));
  return item;
}
export function deleteCustom(id) { write(K_CUSTOM, listCustom().filter((q) => q.id !== id)); }

// 음성 발화 정확도(%) — 저장된 값이 있으면 그대로, 없으면 첫 시도 성공률(스탬프 / (스탬프 + 실패 시도))로 계산
export function speechAccOf(p) {
  if (!p) return null;
  if (typeof p.speechAcc === 'number' && !Number.isNaN(p.speechAcc)) return Math.max(0, Math.min(100, Math.round(p.speechAcc)));
  if (p.mode === 'quiz') return null;
  const ok = Number(p.stamps) || 0, tries = Number(p.attempts) || 0;
  if (!ok && !tries) return null;
  return Math.max(0, Math.min(100, Math.round((ok / (ok + tries)) * 100)));
}

// ---------- 집계 ----------
export function computeStats(plays = listPlays()) {
  const learners = new Map();
  let correct = 0, total = 0, ms = 0, completed = 0, stampSum = 0, stampGoalSum = 0;
  let speechSum = 0, speechN = 0, demoPlays = 0;
  const catMap = new Map();
  plays.forEach((p) => {
    correct += p.correct || 0; total += p.total || 0; ms += p.durationMs || 0;
    if (p.completed) completed++;
    if (p.demo) demoPlays++;
    stampSum += p.stamps || 0; stampGoalSum += p.goal || 0;
    const sa = speechAccOf(p);
    if (sa != null) { speechSum += sa; speechN++; }
    (p.answers || []).forEach((a) => {
      if (!catMap.has(a.cat)) catMap.set(a.cat, { cat: a.cat, correct: 0, total: 0 });
      const c = catMap.get(a.cat); c.total++; if (a.correct) c.correct++;
    });
    const name = p.learner || '—';
    if (!learners.has(name)) learners.set(name, { name, plays: 0, ms: 0, scoreSum: 0, correct: 0, total: 0, stamps: 0, goal: 0, last: null, completed: 0, cats: new Map(), speechSum: 0, speechN: 0, demoPlays: 0, realPlays: 0, expr: new Map() });
    const L = learners.get(name);
    L.plays++; L.ms += p.durationMs || 0; L.scoreSum += p.score || 0; L.stamps += p.stamps || 0; L.goal += p.goal || 0;
    L.correct += p.correct || 0; L.total += p.total || 0;
    if (p.completed) L.completed++;
    if (p.demo) L.demoPlays++; else L.realPlays++;
    if (sa != null) { L.speechSum += sa; L.speechN++; }
    if (!L.last || new Date(p.endedAt) > new Date(L.last)) L.last = p.endedAt;
    (p.answers || []).forEach((a) => {
      if (!L.cats.has(a.cat)) L.cats.set(a.cat, { cat: a.cat, correct: 0, total: 0 });
      const c = L.cats.get(a.cat); c.total++; if (a.correct) c.correct++;
      if (!a.correct) {
        const lb = a.label || a.qid;
        if (!L.expr.has(lb)) L.expr.set(lb, { label: lb, cat: a.cat, wrong: 0, total: 0 });
        const e = L.expr.get(lb); e.wrong++; e.total++;
      } else if (L.expr.has(a.label || a.qid)) {
        L.expr.get(a.label || a.qid).total++;
      }
    });
  });
  const cats = [...catMap.values()].map((c) => ({ ...c, pct: c.total ? Math.round((c.correct / c.total) * 100) : 0 })).sort((a, b) => a.pct - b.pct);
  const students = [...learners.values()].map((L) => {
    const sc = [...L.cats.values()].map((c) => ({ ...c, pct: c.total ? Math.round((c.correct / c.total) * 100) : 0 })).sort((a, b) => a.pct - b.pct);
    return {
      name: L.name, plays: L.plays, ms: L.ms, avgScore: L.plays ? Math.round(L.scoreSum / L.plays) : 0, scoreTotal: L.scoreSum,
      acc: L.total ? Math.round((L.correct / L.total) * 100) : 0, stampRate: L.goal ? Math.round((L.stamps / L.goal) * 100) : 0,
      stamps: L.stamps, goal: L.goal, last: L.last, completed: L.completed, cats: sc,
      speechAcc: L.speechN ? Math.round(L.speechSum / L.speechN) : null,
      demoPlays: L.demoPlays, realPlays: L.realPlays, isDemo: L.demoPlays > 0 && L.realPlays === 0,
      weakExpr: [...L.expr.values()].sort((a, b) => b.wrong - a.wrong || a.label.localeCompare(b.label)).slice(0, 4),
      weak: sc.filter((c) => c.total >= 2 && c.pct < 70).slice(0, 3),
      strong: [...sc].reverse().filter((c) => c.total >= 2 && c.pct >= 85).slice(0, 3),
    };
  }).sort((a, b) => (new Date(b.last) - new Date(a.last)));
  return {
    students, cats,
    plays: plays.length, playsCount: plays.length, learners: students.length, ms, completed,
    acc: total ? Math.round((correct / total) * 100) : 0,
    completionRate: plays.length ? Math.round((completed / plays.length) * 100) : 0,
    stampRate: stampGoalSum ? Math.round((stampSum / stampGoalSum) * 100) : 0,
    speechAcc: speechN ? Math.round(speechSum / speechN) : 0, speechCount: speechN,
    totalCorrect: correct, totalQuestions: total, demoPlays, realPlays: plays.length - demoPlays,
  };
}
