/**
 * TOPIK 3D 모의고사 완료 요약 — 순수 계산 (브라우저·노드 공용, 의존성 0)
 *
 * 2026-12-28 Wave 2 버그 수리: "11/15 → 89% · 오답 0" 이 잘못 보이던 문제.
 *  · 정답률(%) = 첫 시도 정답 수 / 전체 문항 수   → 11/15 = 73%
 *  · 오답 수    = 전체 문항 수 - 정답 수            → 11/15 = 4개
 *  · 복습 목록  = answers 중 !correct 인 문항 전부   (예전에는 '나중에 복습'(공개·시간초과)만 세어 0으로 보였다)
 *  · 점수율(%) = 점수 / 만점                        → 1335/1500 = 89% (이제 '점수율' 라벨로 분리 표시)
 */
export const TOPIK_TOTAL_Q = 15;
export const TOPIK_MAX_SCORE = 1500;

export function summarizeTopikResult({ answers = [], correct = 0, total = TOPIK_TOTAL_Q, score = 0, maxScore = TOPIK_MAX_SCORE } = {}) {
  const list = Array.isArray(answers) ? answers.filter(Boolean) : [];
  const totalQ = Number(total) > 0 ? Math.round(Number(total)) : TOPIK_TOTAL_Q;
  // answers 가 있으면 그 안의 correct 로, 없으면 play.correct 로 센다(둘 다 '첫 시도 정답' 기준).
  const correctCount = list.length ? list.filter((a) => a.correct === true).length : Math.max(0, Math.min(totalQ, Math.round(Number(correct) || 0)));
  const wrongAnswers = list.filter((a) => a.correct !== true);
  const wrongCount = Math.max(totalQ - correctCount, 0);
  const accuracyPct = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;
  const max = Number(maxScore) > 0 ? Number(maxScore) : TOPIK_MAX_SCORE;
  const sc = Math.max(0, Math.min(max, Number(score) || 0));
  const scorePct = max > 0 ? Math.round((sc / max) * 100) : 0;
  return { totalQ, correctCount, wrongCount, wrongAnswers, accuracyPct, scorePct, score: sc, maxScore: max };
}
