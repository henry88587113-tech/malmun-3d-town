// 2026-12-28 🌊 Wave 2 — TOPIK 3D 완료 화면 "11/15 → 89% · 오답 0" 버그 회귀 감사
//   node tests/topik-complete-audit.mjs
//  ① 정답률(%) = 첫 시도 정답 수 / 전체 문항 (11/15 → 73%, 89% 아님)
//  ② 오답 수   = 전체 - 정답 (11/15 → 4개) · 오답 0 아님
//  ③ 복습 목록 = answers 중 !correct 문항 전부 (reviewLater 가 비어 있어도)
//  ④ 점수율(%) = 점수/만점 (1335/1500 → 89%) 은 '점수율' 라벨로 분리
//  ⑤ 화면·i18n 7개국어 · SW v51 등록
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');
const { summarizeTopikResult } = await import(b64(read('js/core/topik-summary.js')));
let pass = 0; const fails = [];
const ok = (n, c, d = '') => { if (c) pass += 1; else fails.push(`${n}${d ? ' — ' + d : ''}`); };

// 11/15 정답 · 4문제 오답(첫 시도 오답) · 점수 1335/1500(89%) · reviewLater 비어 있음(감사 재현 조건)
const answers = [];
for (let i = 1; i <= 15; i++) answers.push({ qid: `q${i}`, correct: i <= 11, revealed: false, timeout: false });
const s = summarizeTopikResult({ answers, correct: 11, total: 15, score: 1335, maxScore: 1500 });
ok('① 11/15 → 정답률 73%', s.accuracyPct === 73, String(s.accuracyPct));
ok('② 11/15 → 오답 4개', s.wrongCount === 4, String(s.wrongCount));
ok('③ 복습 목록 = 틀린 문항 4개(q12~q15)', s.wrongAnswers.length === 4 && s.wrongAnswers.map((a) => a.qid).join(',') === 'q12,q13,q14,q15');
ok('④ 점수율 1335/1500 = 89%', s.scorePct === 89, String(s.scorePct));
ok('① 정답률 ≠ 점수율 (73 ≠ 89)', s.accuracyPct !== s.scorePct);

// 만점
const all = summarizeTopikResult({ answers: answers.map((a) => ({ ...a, correct: true })), total: 15, score: 1500, maxScore: 1500 });
ok('만점: 정답률 100% · 오답 0 · 점수율 100%', all.accuracyPct === 100 && all.wrongCount === 0 && all.scorePct === 100 && all.wrongAnswers.length === 0);
// answers 없이 correct 만 (구버전 저장 기록)
const legacy = summarizeTopikResult({ answers: [], correct: 11, total: 15, score: 900, maxScore: 1500 });
ok('answers 없음(correct 만): 73% · 오답 4', legacy.accuracyPct === 73 && legacy.wrongCount === 4 && legacy.scorePct === 60);
// 미응답 포함: 11개 정답만 기록되고 4문항 미응답
const partial = summarizeTopikResult({ answers: answers.slice(0, 11), correct: 11, total: 15, score: 1200, maxScore: 1500 });
ok('11개 응답·4개 미응답: 73% · 오답 4', partial.accuracyPct === 73 && partial.wrongCount === 4 && partial.wrongAnswers.length === 0);
// 0문항
const zero = summarizeTopikResult({ answers: [], correct: 0, total: 15, score: 0 });
ok('0/15: 0% · 오답 15', zero.accuracyPct === 0 && zero.wrongCount === 15);

// ── 화면·정적 검사 ──
const src = read('js/screens/topik.js');
ok('⑤ showComplete 가 summarizeTopikResult 사용', /function showComplete\(play\)[\s\S]{0,900}summarizeTopikResult\(/.test(src));
ok('③ 복습 목록 = sum.wrongAnswers (reviewLater 아님)', src.includes('sum.wrongAnswers.map((a) => questionById(a.qid))'));
ok('② 오답 배지 숫자 = sum.wrongCount', src.includes("st('done.reviewBadge', { n: sum.wrongCount })"));
ok('⑤ 정답률 칸 data-testid="topik-accuracy"', src.includes('data-testid="topik-accuracy"') && src.includes('${sum.accuracyPct}%'));
ok('⑤ 오답 칸 data-testid="topik-wrong-count"', src.includes('data-testid="topik-wrong-count"') && src.includes('${sum.wrongCount}</b>'));
ok('④ 점수율 칸·배지 분리', src.includes('data-testid="topik-scorepct"') && src.includes("st('done.scorePct', { p: g.pct })") && !/gradeBadgeHtml[\s\S]{0,400}done\.pct/.test(src));
ok('⑤ SW CORE 에 topik-summary 등록', read('sw.js').includes('./js/core/topik-summary.js?v=${V}'));
const dict = read('js/data/topik.js');
for (const k of ['done.scorePct', 'done.scorePctLabel', 'done.accuracy', 'done.wrongCount', 'done.reviewBadge', 'done.reviewNote']) {
  const m = dict.match(new RegExp("'" + k.replace('.', '\\.') + "':\\s*R\\(([^\\n]+)\\)"));
  ok(`⑤ i18n ${k} · 7개국어`, !!m && (m[1].match(/'/g) || []).length >= 14, m ? 'langs<7' : 'missing');
}
ok('⑤ ko: 정답률/점수율/오답 라벨', dict.includes("'done.accuracy': R('정답률'") && dict.includes("'done.scorePct': R('점수율 {p}%'") && dict.includes("'done.wrongCount': R('오답'"));
const ver = read('sw.js').match(/const VERSION = '([^']+)'/);
ok('⑤ SW 버전 v51 wave2b', ver && ver[1] === 'malmun3d-v54-2026-12-29-roulettecourse1', ver && ver[1]);

if (fails.length) { console.log(`TOPIK 완료 요약 감사: ${pass} PASS · ${fails.length} FAIL`); fails.forEach((f) => console.log('  ✗ ' + f)); process.exit(1); }
console.log(`🏛️ TOPIK 완료 요약 감사: ${pass} PASS · FAIL 0 — 11/15 → 73% · 오답 4개 · 복습 4문항 · 점수율 89%`);
