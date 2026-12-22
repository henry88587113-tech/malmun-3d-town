// 말문클릭 3D 한국어 타운 — 🏛️ TOPIK 시험장 탑다운 맵 렌더러 (플레이어 미니맵 + 16:9 중계화면 공용)
import {
  MAZE, ZONE_BOUNDS, ZONE_IDS, ZONE_EMOJI, GATES, DOOR_OPENING, CHECKPOINTS, computeWalls, st,
} from '../data/topik.js';

const WALLS = computeWalls();
const W = MAZE.COLS * MAZE.CELL, D = MAZE.ROWS * MAZE.CELL;

// world(x,z) → canvas(cx,cy) 매핑 (4:3 비율 유지 · 가운데 정렬)
function makeMapper(cw, ch, pad) {
  const availW = cw - pad * 2, availH = ch - pad * 2;
  const s = Math.min(availW / W, availH / D);
  const ox = (cw - W * s) / 2, oy = (ch - D * s) / 2;
  return {
    s,
    x: (wx) => ox + (wx + W / 2) * s,
    y: (wz) => oy + (wz + D / 2) * s,
    len: (m) => m * s,
  };
}

// 밝은 시험장 테마 (미니맵 · 중계화면 모두 밝고 또렷하게)
const ZONE_FILL = {
  mini: { A: '#e6d3ab', B: '#cfe3f7', C: '#d8efcf' },
  broadcast: { A: '#ead6a8', B: '#c6def5', C: '#cdebc3' },
};
const ZONE_LABEL = { A: '#7a4a12', B: '#123e6e', C: '#1d5a2a' };

export function drawTopikMap(canvas, opts = {}) {
  const {
    gatesOpen = [], avatar = null, targetCp = null, mode = 'mini',
    dpr = 1, showZones = false, labels = true, now = 0, checkpointState = null, track = null,
  } = opts;
  if (!canvas) return;
  const cw = canvas.clientWidth || 160, ch = canvas.clientHeight || 120;
  const pxW = Math.max(1, Math.round(cw * dpr)), pxH = Math.max(1, Math.round(ch * dpr));
  if (canvas.width !== pxW || canvas.height !== pxH) { canvas.width = pxW; canvas.height = pxH; }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  const bcast = mode === 'broadcast';
  const pad = bcast ? Math.max(14, cw * 0.03) : 5;
  const M = makeMapper(cw, ch, pad);
  const openSet = gatesOpen instanceof Set ? gatesOpen : new Set(gatesOpen || []);

  // 배경 (시험장 홀 전체 판)
  const bx0 = M.x(-W / 2), by0 = M.y(-D / 2), bw = M.len(W), bh = M.len(D);
  ctx.fillStyle = bcast ? '#f7f1e4' : 'rgba(248,242,228,.94)';
  roundRect(ctx, bx0 - 2, by0 - 2, bw + 4, bh + 4, bcast ? 10 : 7); ctx.fill();

  // 구역 바닥
  ZONE_IDS.forEach((z) => {
    const b = ZONE_BOUNDS[z];
    ctx.fillStyle = ZONE_FILL[mode === 'broadcast' ? 'broadcast' : 'mini'][z];
    ctx.fillRect(M.x(b.x1), M.y(b.z1), M.len(b.x2 - b.x1), M.len(b.z2 - b.z1));
  });
  // 구역 사이 옅은 경계선
  ctx.strokeStyle = 'rgba(120,90,40,.22)'; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(M.x(-4), M.y(-6)); ctx.lineTo(M.x(-4), M.y(6));
  ctx.moveTo(M.x(-4), M.y(0)); ctx.lineTo(M.x(8), M.y(0));
  ctx.stroke();

  // 구역 이름 (중계화면 · 큰 맵)
  if (showZones && labels) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const fs = Math.max(9, Math.min(15, bw * 0.03));
    ZONE_IDS.forEach((z) => {
      const b = ZONE_BOUNDS[z];
      const cx = M.x((b.x1 + b.x2) / 2), cy = M.y((b.z1 + b.z2) / 2);
      ctx.font = `900 ${fs}px "Noto Sans KR","Apple SD Gothic Neo",system-ui,sans-serif`;
      ctx.fillStyle = ZONE_LABEL[z];
      const nm = st('zone.' + z).split(' · ')[0];
      const txt = `${ZONE_EMOJI[z]} ${nm}`;
      const dy = z === 'A' ? -bh * 0.18 : z === 'B' ? -bh * 0.2 : bh * 0.2;
      ctx.fillText(txt, z === 'A' ? cx : z === 'B' ? M.x(b.x1 + (b.x2 - b.x1) * 0.5) : cx, cy + dy);
    });
  }

  // 내부 벽
  ctx.strokeStyle = bcast ? '#9a7b45' : '#a8874f'; ctx.lineCap = 'round';
  ctx.lineWidth = bcast ? Math.max(3, M.len(0.14)) : Math.max(2, M.len(0.13));
  ctx.beginPath();
  WALLS.vWalls.forEach((w) => { ctx.moveTo(M.x(w.x), M.y(w.z1)); ctx.lineTo(M.x(w.x), M.y(w.z2)); });
  WALLS.hWalls.forEach((w) => { ctx.moveTo(M.x(w.x1), M.y(w.z)); ctx.lineTo(M.x(w.x2), M.y(w.z)); });
  ctx.stroke();

  // 외벽
  ctx.lineWidth = bcast ? Math.max(4, M.len(0.22)) : Math.max(2.5, M.len(0.18));
  ctx.strokeStyle = bcast ? '#8a6a36' : '#9a7b45';
  ctx.strokeRect(M.x(-W / 2), M.y(-D / 2), M.len(W), M.len(D));

  // 게이트 2개
  GATES.forEach((g) => {
    const open = openSet.has(g.n);
    const cx = M.x(g.doorX), cy = M.y(g.doorZ);
    const thick = bcast ? Math.max(6, M.len(0.32)) : Math.max(4, M.len(0.3));
    const len = M.len(DOOR_OPENING);
    ctx.lineCap = 'round';
    ctx.strokeStyle = open ? '#16a566' : '#e04a34';
    ctx.lineWidth = thick;
    ctx.beginPath();
    if (g.axis === 'h') { ctx.moveTo(cx - len / 2, cy); ctx.lineTo(cx + len / 2, cy); }
    else { ctx.moveTo(cx, cy - len / 2); ctx.lineTo(cx, cy + len / 2); }
    ctx.stroke();
    // 게이트 배지
    const badgeR = bcast ? Math.max(9, M.len(0.3)) : Math.max(6.5, M.len(0.28));
    ctx.fillStyle = open ? '#0c7a4b' : '#b3261e';
    ctx.beginPath(); ctx.arc(cx, cy, badgeR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = open ? '#b8ffe0' : '#ffd0c4'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(badgeR * 1.1)}px system-ui,sans-serif`;
    ctx.fillText(open ? '✓' : String(g.n), cx, cy + 0.5);
  });

  // 체크포인트(장소) 마커 — 현재 목표는 펄스 링
  CHECKPOINTS.forEach((cp) => {
    const cx = M.x(cp.approach.x), cy = M.y(cp.approach.z);
    const isTarget = targetCp === cp.n;
    const done = checkpointState && checkpointState[cp.id];
    const r = bcast ? Math.max(8, M.len(0.26)) : Math.max(6, M.len(0.24));
    if (isTarget) {
      const pulseK = 0.5 + 0.5 * Math.sin(now * 4.2);
      ctx.strokeStyle = `rgba(255,150,30,${0.55 + pulseK * 0.4})`;
      ctx.lineWidth = bcast ? 3 : 2;
      ctx.beginPath(); ctx.arc(cx, cy, r * (1.45 + pulseK * 0.35), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = done ? '#16a566' : isTarget ? '#ff9a3c' : '#ffffff';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = done ? '#0b6b45' : isTarget ? '#b45309' : '#b89a6a'; ctx.lineWidth = 2; ctx.stroke();
    const emoji = cp.kind === 'ticket' ? '🎫' : cp.kind === 'finish' ? '🎓' : cp.id === 'listen' ? '🎧' : '📝';
    ctx.font = `${Math.round(r * 1.25)}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(done ? '✓' : emoji, cx, cy + 1);
  });

  // 플레이어 아바타 점 + 시선 화살표
  if (avatar && Number.isFinite(avatar.x) && Number.isFinite(avatar.z)) {
    const ax = M.x(avatar.x), ay = M.y(avatar.z);
    const rDot = bcast ? Math.max(6, M.len(0.28)) : Math.max(3.8, M.len(0.26));
    const glowR = rDot * 3.2;
    const grd = ctx.createRadialGradient(ax, ay, rDot * 0.4, ax, ay, glowR);
    grd.addColorStop(0, 'rgba(37,99,235,.65)');
    grd.addColorStop(0.5, 'rgba(37,99,235,.22)');
    grd.addColorStop(1, 'rgba(37,99,235,0)');
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(ax, ay, glowR, 0, Math.PI * 2); ctx.fill();
    const yaw = Number(avatar.yaw) || 0;
    const fx = Math.sin(yaw), fy = Math.cos(yaw);
    const tipX = ax + fx * rDot * 2.3, tipY = ay + fy * rDot * 2.3;
    const px = -fy, py = fx;
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(ax - fx * rDot * 0.4 + px * rDot * 0.95, ay - fy * rDot * 0.4 + py * rDot * 0.95);
    ctx.lineTo(ax - fx * rDot * 0.4 - px * rDot * 0.95, ay - fy * rDot * 0.4 - py * rDot * 0.95);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ax, ay, rDot, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = bcast ? 3 : 2; ctx.stroke();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
