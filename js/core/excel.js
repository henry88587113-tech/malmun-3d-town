// 말문클릭 3D 한국어 타운 — 학습 결과 엑셀(.xlsx) 원클릭 다운로드 (SheetJS 로컬 번들)
import { computeStats, listPlays, listRooms } from './store.js';
import { CATEGORY_KEYS } from '../data/quiz.js';
import { t, pick, getLang } from './i18n.js';

function catName(cat) {
  const key = CATEGORY_KEYS[cat];
  if (key) return t(key);
  return cat;
}

export function exportExcel() {
  if (typeof window.XLSX === 'undefined') return { ok: false, reason: 'xlsx-missing' };
  const plays = listPlays();
  const stats = computeStats(plays);
  const rooms = listRooms();
  const now = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}_${p(now.getHours())}${p(now.getMinutes())}`;

  // 1) 요약
  const summary = [
    ['말문클릭 3D 한국어 타운 — 학습 효과 분석 리포트', ''],
    ['내려받은 시각', `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())} ${p(now.getHours())}:${p(now.getMinutes())}`],
    ['', ''],
    ['학습자 수', stats.learners],
    ['총 플레이 수', stats.playsCount],
    ['총 학습 시간(분)', Math.round(stats.ms / 60000)],
    ['평균 정답률(%)', stats.acc],
    ['평균 음성 발화 정확도(%)', stats.speechAcc],
    ['완주율(%)', stats.completionRate],
    ['평균 스탬프 달성률(%)', stats.stampRate],
    ['전체 정답 수', stats.totalCorrect],
    ['전체 문제 수', stats.totalQuestions],
    ['', ''],
    ['영역별 정답률', ''],
    ...stats.cats.map((c) => [catName(c.cat), `${c.pct}%  (${c.correct}/${c.total})`]),
  ];
  const ws1 = window.XLSX.utils.aoa_to_sheet(summary);
  ws1['!cols'] = [{ wch: 30 }, { wch: 28 }];

  // 2) 학생별
  const s2 = [['학생', '플레이 수', '총 시간(분)', '총점', '평균 점수', '스탬프 달성률(%)', '정답률(%)', '발화 정확도(%)', '완주 수', '최근 활동', '취약 영역', '취약 표현', '강한 영역']];
  stats.students.forEach((s) => {
    s2.push([
      s.name, s.plays, Math.round(s.ms / 60000), s.scoreTotal || 0, s.avgScore, s.stampRate, s.acc, s.speechAcc == null ? '—' : s.speechAcc, s.completed,
      fmt(s.last), s.weak.map((c) => `${catName(c.cat)} ${c.pct}%`).join(' / ') || '—',
      s.weakExpr.map((e) => e.label).join(' / ') || '—',
      s.strong.map((c) => `${catName(c.cat)} ${c.pct}%`).join(' / ') || '—',
    ]);
  });
  const ws2 = window.XLSX.utils.aoa_to_sheet(s2);
  ws2['!cols'] = [{ wch: 16 }, { wch: 9 }, { wch: 12 }, { wch: 8 }, { wch: 10 }, { wch: 16 }, { wch: 11 }, { wch: 13 }, { wch: 8 }, { wch: 18 }, { wch: 30 }, { wch: 30 }, { wch: 30 }];

  // 3) 전체 이력
  const s3 = [['시간', '학습자', '방 코드', '장소', '레벨', '스탬프', '목표', '점수', '정답', '문제 수', '시간(초)', '완주', '문제별 결과']];
  plays.forEach((pl) => {
    s3.push([
      fmt(pl.endedAt || pl.startedAt), pl.learner || '—', pl.roomCode || '—', pl.place || 'cafe', pl.level === 'inter' ? '중급' : '초보',
      pl.stamps || 0, pl.goal || 0, pl.score || 0, pl.correct || 0, pl.total || 0, Math.round((pl.durationMs || 0) / 1000),
      pl.completed ? 'O' : 'X',
      (pl.answers || []).map((a) => `${a.qid}:${a.correct ? 'O' : 'X'}`).join(' '),
    ]);
  });
  const ws3 = window.XLSX.utils.aoa_to_sheet(s3);
  ws3['!cols'] = [{ wch: 18 }, { wch: 14 }, { wch: 10 }, { wch: 8 }, { wch: 7 }, { wch: 8 }, { wch: 7 }, { wch: 7 }, { wch: 7 }, { wch: 8 }, { wch: 9 }, { wch: 6 }, { wch: 60 }];

  // 4) 문제별 상세 (학습자 × 문항)
  const s4 = [['학습자', '시간', '레벨', '문항 ID', '영역', '결과']];
  plays.forEach((pl) => (pl.answers || []).forEach((a) => {
    s4.push([pl.learner || '—', fmt(pl.endedAt), pl.level === 'inter' ? '중급' : '초보', a.qid, catName(a.cat), a.correct ? '정답' : '오답']);
  }));
  const ws4 = window.XLSX.utils.aoa_to_sheet(s4);
  ws4['!cols'] = [{ wch: 14 }, { wch: 18 }, { wch: 7 }, { wch: 12 }, { wch: 14 }, { wch: 7 }];

  // 5) 방 목록
  const s5 = [['방 코드', '장소', '인원수', '레벨', '목표 스탬프', '만든 사람', '만든 시각']];
  rooms.forEach((r) => s5.push([r.code, r.place, r.peopleLabel || r.people, r.level === 'inter' ? '중급' : '초보', r.goal, r.name || '—', fmt(r.createdAt)]));
  const ws5 = window.XLSX.utils.aoa_to_sheet(s5);
  ws5['!cols'] = [{ wch: 10 }, { wch: 10 }, { wch: 14 }, { wch: 7 }, { wch: 12 }, { wch: 14 }, { wch: 18 }];

  const wb = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(wb, ws1, '요약');
  window.XLSX.utils.book_append_sheet(wb, ws2, '학생별');
  window.XLSX.utils.book_append_sheet(wb, ws3, '전체이력');
  window.XLSX.utils.book_append_sheet(wb, ws4, '문제별상세');
  window.XLSX.utils.book_append_sheet(wb, ws5, '방목록');
  const name = `말문클릭3D타운_학습분석_${stamp}.xlsx`;
  window.XLSX.writeFile(wb, name, { compression: true });
  return { ok: true, name, stats };
}

function fmt(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
