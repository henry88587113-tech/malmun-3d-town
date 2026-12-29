// 말문클릭 3D 한국어 타운 — 🏛️ TOPIK 실전 시험장 3D 공간 (3구역 · 게이트 2개 · 밝은 시험장 홀)
//  · 8×6 칸(2m = 16m×12m) 밝은 시험장: A 입구·수험표 확인(수험표 데스크·물품 보관함·대기 벤치·안내 포스터)
//  → B 듣기 구역(대형 화이트보드·벽시계·스피커 단상·스피커 타워 2개·마이크·ON AIR 램프·청취석)
//  → C 읽기·빈칸 구역(시험 책상 6개+의자·수험표·OMR 답안지·연필·읽기 데스크 1·2·감독 안내판) → 합격증 발급 데스크(증서·금색 도장·리본·호출벨)
import { THREE, canvasTex, labelSprite, roundRect } from './engine.js?v=20261229-roulettecourse1';
import {
  MAZE, ZONE_BOUNDS, ZONE_IDS, ZONE_EMOJI, GATES, DOOR_OPENING, computeWalls, cellCenter,
  st, pickLang,
} from '../data/topik.js';

const CELL = MAZE.CELL, WALL_H = MAZE.WALL_H, WALL_T = MAZE.WALL_T, OUTER_H = MAZE.OUTER_H, OUTER_T = MAZE.OUTER_T;

const std = (color, { rough = 0.8, metal = 0.03, ...rest } = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...rest });

function bx(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
function cy(rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 18) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
function sp(r, mat, x = 0, y = 0, z = 0, seg = 16) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.7))), mat);
  m.position.set(x, y, z); m.castShadow = true; return m;
}

// ---------- 바닥 텍스처 (구역별 · 밝고 산뜻하게) ----------
function floorTex(zone) {
  if (zone === 'A') {
    // A 입구 — 따뜻한 크림 체크 타일
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#efe2c9'; ctx.fillRect(0, 0, w, h);
      const n = 4, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#e6d4b2' : '#f5ead6';
        ctx.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(i * s + 8, j * s + 8, s * 0.3, 4);
      }
      ctx.strokeStyle = '#d6c19b'; ctx.lineWidth = 3;
      for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
    }, { repeat: [3, 3] });
  }
  if (zone === 'B') {
    // B 듣기 구역 — 밝은 하늘빛 체크 타일
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#e4edf5'; ctx.fillRect(0, 0, w, h);
      const n = 6, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#d8e6f2' : '#eef4fa';
        ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(i * s + 5, j * s + 5, s * 0.34, 3);
      }
      ctx.strokeStyle = '#c3d6e6'; ctx.lineWidth = 3;
      for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
    }, { repeat: [3, 2] });
  }
  // C 읽기·빈칸 구역 — 밝은 세이지 민트 체크 타일
  return canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e2eed6'; ctx.fillRect(0, 0, w, h);
    const n = 6, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#d4e6c4' : '#eaf3e0';
      ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      ctx.fillStyle = 'rgba(255,255,255,.38)'; ctx.fillRect(i * s + 5, j * s + 5, s * 0.34, 3);
    }
    ctx.strokeStyle = '#bcd3a4'; ctx.lineWidth = 3;
    for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
  }, { repeat: [3, 2] });
}

function signTex(w, h, draw) { return canvasTex(w, h, draw); }
function boardMesh(tex, w, h, { frame = '#b9aa8f', frameW = 0.07 } = {}) {
  const g = new THREE.Group();
  const fr = bx(w + frameW * 2, h + frameW * 2, 0.06, std(frame, { rough: 0.55 }), 0, 0, -0.035);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  face.position.z = 0.005;
  g.add(fr, face);
  return g;
}

function makePosterTexture(title, sub, c1, c2, emoji) {
  return signTex(512, 512, (ctx, w, h) => {
    const grd = ctx.createLinearGradient(0, 0, w, h); grd.addColorStop(0, c1); grd.addColorStop(1, c2);
    ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.22, 150, 0, Math.PI * 2); ctx.fill();
    ctx.font = '900 170px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(emoji, w / 2, h * 0.36);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 78px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText(title, w / 2, h * 0.64);
    ctx.font = '800 42px system-ui,sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.fillText(sub, w / 2, h * 0.8);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 12; ctx.strokeRect(14, 14, w - 28, h - 28);
  });
}

export function buildTopik(scene, { tex } = {}) {
  const group = new THREE.Group();
  scene.add(group);
  const updaters = [];
  const addUpdater = (fn) => { updaters.push(fn); return fn; };
  const W = MAZE.COLS * CELL, D = MAZE.ROWS * CELL;

  // ---------- 바닥 ----------
  const baseFloor = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.6, D + 0.6), std('#e8e0d0', { rough: 0.9 }));
  baseFloor.rotation.x = -Math.PI / 2; baseFloor.position.y = -0.02; baseFloor.receiveShadow = true; group.add(baseFloor);
  ZONE_IDS.forEach((z, zi) => {
    const b = ZONE_BOUNDS[z];
    const mat = new THREE.MeshStandardMaterial({ map: floorTex(z), roughness: 0.78, metalness: 0.02 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b.x2 - b.x1, b.z2 - b.z1), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set((b.x1 + b.x2) / 2, 0.002 + zi * 0.0012, (b.z1 + b.z2) / 2);
    m.receiveShadow = true; group.add(m);
  });

  // ---------- 공통 재질 (밝은 시험장) ----------
  const wallMat = std('#f8f3e7', { rough: 0.92 });
  const capMat = std('#d6c29a', { rough: 0.5, metal: 0.25 });
  const outerMat = std('#f2e8d6', { rough: 0.9 });
  const outerCapMat = std('#d9c7a6', { rough: 0.5, metal: 0.25 });
  const skirtMat = std('#c9b58f', { rough: 0.7 });
  const goldMat = std('#e0b64e', { rough: 0.3, metal: 0.7 });
  const chromeMat = std('#dfe5ea', { rough: 0.18, metal: 0.85 });
  const darkMat = std('#3b4250', { rough: 0.55 });
  const whiteMat = std('#ffffff', { rough: 0.5 });
  const woodMat = std('#d9a66a', { rough: 0.62 });
  const woodDark = std('#b4804a', { rough: 0.62 });
  const frameMat = std('#c9b28a', { rough: 0.55 });
  const pastelBlue = std('#a9cde8', { rough: 0.7 });
  const pastelMint = std('#b8dfc4', { rough: 0.7 });
  const pastelYellow = std('#f2dfa4', { rough: 0.7 });
  const pastelPink = std('#f0c3c0', { rough: 0.7 });

  // ---------- 외벽 4면 ----------
  group.add(bx(W + OUTER_T * 2, OUTER_H, OUTER_T, outerMat, 0, OUTER_H / 2, -D / 2 - OUTER_T / 2)); // 앞(북)
  group.add(bx(OUTER_T, OUTER_H, D + OUTER_T * 2, outerMat, -W / 2 - OUTER_T / 2, OUTER_H / 2, 0)); // 왼
  group.add(bx(W + OUTER_T * 2, OUTER_H, OUTER_T, outerMat, 0, OUTER_H / 2, D / 2 + OUTER_T / 2));   // 뒤(남)
  group.add(bx(OUTER_T, OUTER_H, D + OUTER_T * 2, outerMat, W / 2 + OUTER_T / 2, OUTER_H / 2, 0));   // 오른
  // 외벽 상단 몰딩 + 걸레받이
  group.add(bx(W + OUTER_T * 2 + 0.1, 0.09, OUTER_T + 0.14, outerCapMat, 0, OUTER_H + 0.045, -D / 2 - OUTER_T / 2));
  group.add(bx(OUTER_T + 0.14, 0.09, D + OUTER_T * 2 + 0.1, outerCapMat, -W / 2 - OUTER_T / 2, OUTER_H + 0.045, 0));
  group.add(bx(W + OUTER_T * 2 + 0.1, 0.09, OUTER_T + 0.14, outerCapMat, 0, OUTER_H + 0.045, D / 2 + OUTER_T / 2));
  group.add(bx(OUTER_T + 0.14, 0.09, D + OUTER_T * 2 + 0.1, outerCapMat, W / 2 + OUTER_T / 2, OUTER_H + 0.045, 0));
  group.add(bx(W, 0.16, 0.04, skirtMat, 0, 0.08, -D / 2 + 0.02));
  group.add(bx(0.04, 0.16, D, skirtMat, -W / 2 + 0.02, 0.08, 0));
  group.add(bx(W, 0.16, 0.04, skirtMat, 0, 0.08, D / 2 - 0.02));
  group.add(bx(0.04, 0.16, D, skirtMat, W / 2 - 0.02, 0.08, 0));

  // ---------- 내부 벽 ----------
  const { vWalls, hWalls } = computeWalls();
  vWalls.forEach((w) => {
    group.add(bx(WALL_T, WALL_H, CELL, wallMat, w.x, WALL_H / 2, w.z));
    group.add(bx(WALL_T + 0.08, 0.07, CELL + 0.04, capMat, w.x, WALL_H + 0.035, w.z));
  });
  hWalls.forEach((w) => {
    group.add(bx(CELL, WALL_H, WALL_T, wallMat, w.x, WALL_H / 2, w.z));
    group.add(bx(CELL + 0.04, 0.07, WALL_T + 0.08, capMat, w.x, WALL_H + 0.035, w.z));
  });

  // ---------- 게이트 2개 (입장 게이트 · 읽기 구역 게이트) ----------
  const GATE_COLORS = { 1: '#5b9bd5', 2: '#59a96a' };
  const gateObjs = [];
  function buildGate(g) {
    const grp = new THREE.Group(); group.add(grp);
    const half = DOOR_OPENING / 2, stub = (CELL - DOOR_OPENING) / 2;
    const panelColor = GATE_COLORS[g.n] || '#5b9bd5';
    let pivot, pivotPos, panelMesh;
    if (g.axis === 'v') {
      [-1, 1].forEach((s) => {
        grp.add(bx(WALL_T, WALL_H, stub, wallMat, g.x, WALL_H / 2, g.z + s * (half + stub / 2)));
        grp.add(bx(WALL_T + 0.08, 0.07, stub + 0.02, capMat, g.x, WALL_H + 0.035, g.z + s * (half + stub / 2)));
        grp.add(bx(0.18, 1.86, 0.18, frameMat, g.x, 0.93, g.z + s * (half - 0.02)));
      });
      grp.add(bx(0.3, 0.16, DOOR_OPENING + 0.36, frameMat, g.x, 1.94, g.z));
      grp.add(bx(WALL_T, WALL_H - 2.02, DOOR_OPENING + 0.02, wallMat, g.x, 2.02 + (WALL_H - 2.02) / 2, g.z));
      pivotPos = { x: g.x, z: g.z - half + 0.03 };
      pivot = new THREE.Group(); pivot.position.set(pivotPos.x, 0, pivotPos.z); grp.add(pivot);
      panelMesh = bx(0.07, 1.78, DOOR_OPENING - 0.06, std(panelColor, { rough: 0.45 }), 0, 0.9, (DOOR_OPENING - 0.06) / 2 + 0.03);
      pivot.add(panelMesh);
      pivot.add(bx(0.085, 0.07, DOOR_OPENING - 0.14, goldMat, 0, 1.78, (DOOR_OPENING - 0.06) / 2 + 0.03));
      // 유리창 (밝은 반투명)
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.9), new THREE.MeshStandardMaterial({ color: '#d6eefa', transparent: true, opacity: 0.55, roughness: 0.08, metalness: 0.1 }));
      glass.rotation.y = Math.PI / 2; glass.position.set(-0.04, 1.26, (DOOR_OPENING - 0.06) / 2 + 0.03); pivot.add(glass);
      const glass2 = glass.clone(); glass2.rotation.y = -Math.PI / 2; glass2.position.x = 0.04; pivot.add(glass2);
      // 번호 배지 (양면)
      const plaqueTex = signTex(256, 256, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = panelColor; ctx.beginPath(); ctx.arc(w / 2, h / 2, 104, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = 14; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 108px system-ui,sans-serif'; ctx.fillText(String(g.n), w / 2, h / 2 + 8);
      });
      const pq = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ map: plaqueTex, transparent: true }));
      pq.rotation.y = -Math.PI / 2; pq.position.set(-0.042, 0.72, (DOOR_OPENING - 0.06) / 2 + 0.03); pivot.add(pq);
      const pq2 = pq.clone(); pq2.rotation.y = Math.PI / 2; pq2.position.x = 0.042; pivot.add(pq2);
      pivot.add(bx(0.12, 0.05, 0.18, goldMat, 0, 0.98, DOOR_OPENING - 0.2));
    } else {
      [-1, 1].forEach((s) => {
        grp.add(bx(stub, WALL_H, WALL_T, wallMat, g.x + s * (half + stub / 2), WALL_H / 2, g.z));
        grp.add(bx(stub + 0.02, 0.07, WALL_T + 0.08, capMat, g.x + s * (half + stub / 2), WALL_H + 0.035, g.z));
        grp.add(bx(0.18, 1.86, 0.18, frameMat, g.x + s * (half - 0.02), 0.93, g.z));
      });
      grp.add(bx(DOOR_OPENING + 0.36, 0.16, 0.3, frameMat, g.x, 1.94, g.z));
      grp.add(bx(DOOR_OPENING + 0.02, WALL_H - 2.02, WALL_T, wallMat, g.x, 2.02 + (WALL_H - 2.02) / 2, g.z));
      pivotPos = { x: g.x - half + 0.03, z: g.z };
      pivot = new THREE.Group(); pivot.position.set(pivotPos.x, 0, pivotPos.z); grp.add(pivot);
      panelMesh = bx(DOOR_OPENING - 0.06, 1.78, 0.07, std(panelColor, { rough: 0.45 }), (DOOR_OPENING - 0.06) / 2 + 0.03, 0.9, 0);
      pivot.add(panelMesh);
      pivot.add(bx(DOOR_OPENING - 0.14, 0.07, 0.085, goldMat, (DOOR_OPENING - 0.06) / 2 + 0.03, 1.78, 0));
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.9), new THREE.MeshStandardMaterial({ color: '#d6eefa', transparent: true, opacity: 0.55, roughness: 0.08, metalness: 0.1 }));
      glass.position.set((DOOR_OPENING - 0.06) / 2 + 0.03, 1.26, -0.04); pivot.add(glass);
      const glass2 = glass.clone(); glass2.rotation.y = Math.PI; glass2.position.z = 0.04; pivot.add(glass2);
      const plaqueTex = signTex(256, 256, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = panelColor; ctx.beginPath(); ctx.arc(w / 2, h / 2, 104, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = 14; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 108px system-ui,sans-serif'; ctx.fillText(String(g.n), w / 2, h / 2 + 8);
      });
      const pq = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ map: plaqueTex, transparent: true }));
      pq.position.set((DOOR_OPENING - 0.06) / 2 + 0.03, 0.72, -0.042); pivot.add(pq);
      const pq2 = pq.clone(); pq2.rotation.y = Math.PI; pq2.position.z = 0.042; pivot.add(pq2);
      pivot.add(bx(0.18, 0.05, 0.12, goldMat, DOOR_OPENING - 0.2, 0.98, 0));
    }
    // 잠금 / 열림 스프라이트
    const lockSprite = labelSprite(`🔒 ${g.n}`, { bg: 'rgba(190,60,50,.94)', color: '#fff', size: 36, border: '#ffd0c4', pad: 14 });
    lockSprite.scale.multiplyScalar(0.5); lockSprite.position.set(g.x, 2.34, g.z); grp.add(lockSprite);
    const openSprite = labelSprite(`🟢 ${g.n}`, { bg: 'rgba(16,130,80,.94)', color: '#e6fff2', size: 36, border: '#8ff5c4', pad: 14 });
    openSprite.scale.multiplyScalar(0.5); openSprite.position.set(g.x, 2.34, g.z); openSprite.visible = false; grp.add(openSprite);
    const glow = new THREE.PointLight('#4dffab', 0, 5.2, 2); glow.position.set(g.x, 1.5, g.z); grp.add(glow);
    return { n: g.n, axis: g.axis, pivot, swing: g.swing, angle: 0, target: 0, open: false, lockSprite, openSprite, glow, glowTarget: 0, x: g.x, z: g.z };
  }
  GATES.forEach((g) => gateObjs.push(buildGate(g)));
  addUpdater((dt, t) => {
    gateObjs.forEach((dr) => {
      dr.angle += (dr.target - dr.angle) * Math.min(1, dt * 4.2);
      dr.pivot.rotation.y = dr.angle;
      dr.glow.intensity += (dr.glowTarget - dr.glow.intensity) * Math.min(1, dt * 3.2);
      if (dr.glowTarget > 0) dr.glow.intensity = dr.glowTarget * (0.8 + Math.sin(t * 3.4) * 0.15);
      dr.lockSprite.material.opacity = 0.88 + Math.sin(t * 3 + dr.n) * 0.1;
    });
  });
  function setGateOpen(n, open = true) {
    const dr = gateObjs.find((d) => d.n === n); if (!dr) return;
    dr.open = !!open;
    dr.target = dr.open ? dr.swing * 1.82 : 0;
    dr.lockSprite.visible = !dr.open;
    dr.openSprite.visible = dr.open;
    dr.glowTarget = dr.open ? 16 : 0;
  }
  function isGateOpen(n) { const dr = gateObjs.find((d) => d.n === n); return !!(dr && dr.open); }

  // ---------- 소품 헬퍼 ----------
  function makePlant(x, z, scale = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); group.add(g);
    g.add(cy(0.22, 0.17, 0.34, std('#f1e9dc', { rough: 0.6 }), 0, 0.17, 0));
    g.add(cy(0.2, 0.2, 0.03, std('#8a6a4a', { rough: 0.95 }), 0, 0.345, 0));
    g.add(cy(0.03, 0.04, 0.5, std('#8a6a40', { rough: 0.9 }), 0, 0.58, 0));
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const leaf = sp(0.17, std(i % 2 ? '#4aa86b' : '#5fbd7f', { rough: 0.75 }), Math.cos(a) * 0.19, 0.86 + (i % 3) * 0.08, Math.sin(a) * 0.19);
      leaf.scale.set(1.35, 0.34, 0.7); leaf.rotation.y = -a; leaf.rotation.z = 0.3; g.add(leaf);
    }
    const top = sp(0.14, std('#5fbd7f', { rough: 0.75 }), 0, 1.06, 0); top.scale.set(1.2, 0.45, 0.8); g.add(top);
    return g;
  }

  // 학생용 시험 책상 + 의자 + 시험지·OMR·연필·수험번호
  function makeExamDesk(x, z, rotY = 0, { no = '01', color = pastelYellow, paper = true } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const topMat = std('#e7c78d', { rough: 0.55 });
    const legMat = std('#b98a56', { rough: 0.6 });
    // 상판 · 책꽂이 · 다리
    g.add(bx(1.02, 0.055, 0.62, topMat, 0, 0.735, 0));
    g.add(bx(0.98, 0.14, 0.5, std(color, { rough: 0.7 }), 0, 0.64, 0));
    [[-0.45, -0.26], [0.45, -0.26], [-0.45, 0.26], [0.45, 0.26]].forEach(([dx, dz]) => g.add(cy(0.024, 0.028, 0.65, legMat, dx, 0.325, dz, 8)));
    // 의자 (등받이 로컬 -z · 앉는 사람은 +z를 봄) → 책상 뒤(로컬 +z? 책상 앞은 -z)
    const chair = new THREE.Group(); chair.position.set(0, 0, 0.56); g.add(chair);
    chair.add(bx(0.42, 0.05, 0.42, legMat, 0, 0.45, 0));
    chair.add(bx(0.36, 0.05, 0.36, std(color, { rough: 0.8 }), 0, 0.49, 0.01));
    chair.add(bx(0.42, 0.42, 0.05, legMat, 0, 0.7, 0.19));
    [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([dx, dz]) => chair.add(cy(0.022, 0.025, 0.45, legMat, dx, 0.225, dz, 8)));
    if (paper) {
      const TY = 0.77;
      // 시험지 (흰 종이 + 글줄)
      const sheetTex = signTex(256, 340, (ctx, w, h) => {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#c9d4e0'; ctx.lineWidth = 4; ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.fillStyle = '#334155'; ctx.font = '900 26px "Noto Sans KR",sans-serif'; ctx.fillText('TOPIK', 20, 40);
        ctx.fillStyle = '#94a3b8'; for (let i = 0; i < 8; i++) ctx.fillRect(20, 62 + i * 30, w - 40 - (i % 3) * 24, 8);
      });
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshBasicMaterial({ map: sheetTex }));
      sheet.rotation.x = -Math.PI / 2; sheet.rotation.z = 0.06; sheet.position.set(-0.22, TY + 0.002, 0.0); g.add(sheet);
      // OMR 답안지 (분홍 = pastel)
      const omr = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.34), std('#f6d7d4', { rough: 0.8 }));
      omr.rotation.x = -Math.PI / 2; omr.rotation.z = -0.05; omr.position.set(0.12, TY + 0.002, 0.04); g.add(omr);
      for (let i = 0; i < 4; i++) g.add(cy(0.014, 0.014, 0.002, std('#e4a6a0', { rough: 0.6 }), 0.04 + (i % 2) * 0.09, TY + 0.006, -0.08 + Math.floor(i / 2) * 0.1));
      // 연필 · 지우개
      const pen = cy(0.012, 0.012, 0.22, std('#f0b429', { rough: 0.5 }), 0.32, TY + 0.02, 0.12, 8); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.5; g.add(pen);
      g.add(bx(0.07, 0.025, 0.04, std('#8fb6e8', { rough: 0.7 }), 0.34, TY + 0.014, -0.06));
      // 수험번호 카드
      const noTex = signTex(160, 96, (ctx, w, h) => {
        ctx.fillStyle = '#fffdf5'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#b89a6a'; ctx.lineWidth = 5; ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = '#7a4a12'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 46px "Noto Sans KR",sans-serif'; ctx.fillText(no, w / 2, h / 2 + 2);
      });
      const card = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshBasicMaterial({ map: noTex }));
      card.rotation.x = -Math.PI / 2; card.position.set(0.36, TY + 0.003, -0.23); g.add(card);
    }
    return g;
  }

  // 수험표 데스크 (구역 A)
  function makeTicketDesk(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(1.62, 0.94, 0.6, std('#f7efdf', { rough: 0.55 }), 0, 0.47, 0));
    g.add(bx(1.7, 0.07, 0.7, std('#c9a063', { rough: 0.45 }), 0, 0.975, 0));
    g.add(bx(1.64, 0.1, 0.62, goldMat, 0, 0.1, 0));
    // 앞면 간판
    const frontTex = signTex(640, 230, (ctx, w, h) => {
      ctx.fillStyle = '#fbf4e4'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#7a4a12'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 82px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🎫 수험표 배부', w / 2, 84);
      ctx.font = '800 40px system-ui,sans-serif'; ctx.fillStyle = '#b07a3c'; ctx.fillText('EXAM TICKET · TOPIK I / II', w / 2, 168);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.52), new THREE.MeshBasicMaterial({ map: frontTex }));
    fp.position.set(0, 0.52, 0.305); g.add(fp);
    // 데스크 위: 수험표 더미 · 도장 · 노트북 · 펜꽂이 · 호출벨 · 미니 입간판
    for (let i = 0; i < 5; i++) {
      const card = bx(0.24, 0.008, 0.16, std(i % 2 ? '#fffdf5' : '#fff3d6', { rough: 0.7 }), -0.52 + i * 0.012, 1.015 + i * 0.008, 0.04 - i * 0.006);
      card.rotation.y = 0.08 * i; g.add(card);
    }
    // 도장 (손잡이 + 받침)
    g.add(cy(0.05, 0.06, 0.04, woodDark, -0.2, 1.02, 0.2, 14));
    g.add(cy(0.022, 0.03, 0.12, woodDark, -0.2, 1.1, 0.2, 12));
    g.add(cy(0.05, 0.05, 0.03, std('#c9402a', { rough: 0.5 }), -0.2, 1.18, 0.2, 14));
    // 예약 명단 태블릿
    const tab = new THREE.Group(); tab.position.set(0.18, 1.02, 0.02); tab.rotation.x = -0.32; g.add(tab);
    tab.add(bx(0.42, 0.03, 0.3, darkMat, 0, 0, 0));
    const tabScr = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.24), new THREE.MeshBasicMaterial({ map: signTex(256, 180, (ctx, w, h) => {
      ctx.fillStyle = '#eaf6ff'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1d4e89'; ctx.textAlign = 'center'; ctx.font = '900 34px "Noto Sans KR",sans-serif'; ctx.fillText('수험표 발급 명단', w / 2, 40);
      ctx.fillStyle = '#334155'; ctx.font = '700 24px "Noto Sans KR",sans-serif'; ctx.fillText('TOPIK I · 1~2급', w / 2, 86); ctx.fillText('TOPIK II · 3~6급', w / 2, 124); ctx.fillText('오늘 시험 · 09:10', w / 2, 158);
    }) }));
    tabScr.rotation.x = -Math.PI / 2; tabScr.position.y = 0.017; tab.add(tabScr);
    // 펜꽂이 · 호출벨 · 작은 화분
    g.add(cy(0.055, 0.05, 0.12, std('#7fb6e8', { rough: 0.5 }), 0.56, 1.06, 0.14, 12));
    [['#e04a3a', 0.02], ['#2f7fd0', -0.02], ['#3fbf7a', 0.04]].forEach(([c, dx]) => { const p = cy(0.008, 0.008, 0.16, std(c, { rough: 0.5 }), 0.56 + dx, 1.16, 0.14, 8); p.rotation.z = dx * 6; g.add(p); });
    const bellBase = cy(0.08, 0.1, 0.03, goldMat, 0.56, 1.03, -0.14, 18); g.add(bellBase);
    g.add(sp(0.072, goldMat, 0.56, 1.07, -0.14, 18));
    // 수험표 안내 입간판 (데스크 옆)
    const stand = new THREE.Group(); stand.position.set(0.95, 0, 0.1); stand.rotation.y = -0.2; g.add(stand);
    stand.add(cy(0.16, 0.18, 0.04, std('#b9c0c6', { rough: 0.4, metal: 0.5 }), 0, 0.02, 0, 16));
    stand.add(cy(0.02, 0.02, 0.86, chromeMat, 0, 0.45, 0, 10));
    const stTex = signTex(360, 460, (ctx, w, h) => {
      ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#5b9bd5'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.textAlign = 'center'; ctx.fillStyle = '#1d4e89';
      ctx.font = '900 50px "Noto Sans KR",sans-serif'; ctx.fillText('🎫 수험표', w / 2, 92);
      ctx.font = '800 38px "Noto Sans KR",sans-serif'; ctx.fillStyle = '#2563eb'; ctx.fillText('TOPIK I', w / 2, 170); ctx.fillStyle = '#7c3aed'; ctx.fillText('TOPIK II', w / 2, 224);
      ctx.fillStyle = '#64748b'; ctx.font = '700 30px "Noto Sans KR",sans-serif'; ctx.fillText('급수를 고르고', w / 2, 300); ctx.fillText('수험표를 받으세요', w / 2, 344);
    });
    const sb = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.54), new THREE.MeshBasicMaterial({ map: stTex, side: THREE.DoubleSide }));
    sb.position.set(0, 1.22, 0); stand.add(sb);
    return g;
  }

  // 물품 보관함 (왼쪽 벽 · 구역 A)
  function makeLockers(x, z, rotY = 0, n = 3) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const body = std('#cfe0ee', { rough: 0.55 });
    const door = std('#e6f0f8', { rough: 0.5 });
    g.add(bx(0.42, 1.72, 0.5 * n, body, 0, 0.86, 0));
    for (let i = 0; i < n; i++) {
      const dz = -0.5 * (n - 1) / 2 + i * 0.5;
      g.add(bx(0.03, 1.56, 0.44, door, 0.215, 0.88, dz));
      g.add(cy(0.022, 0.022, 0.05, goldMat, 0.245, 0.95, dz + 0.14, 8));
      g.add(bx(0.02, 0.06, 0.1, std('#8aa6bd', { rough: 0.5 }), 0.24, 1.44, dz));
    }
    return g;
  }

  // 대기 벤치 (입구)
  function makeBench(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const seat = std('#a8cde8', { rough: 0.8 });
    g.add(bx(1.4, 0.1, 0.42, seat, 0, 0.44, 0));
    g.add(bx(1.4, 0.4, 0.08, seat, 0, 0.66, 0.2));
    [-0.6, 0.6].forEach((dx) => { g.add(bx(0.08, 0.42, 0.38, woodDark, dx, 0.21, 0)); });
    return g;
  }

  // 화이트보드 + 벽시계 (듣기 구역 앞벽)
  function makeWhiteboard() {
    const t = signTex(1280, 420, (ctx, w, h) => {
      ctx.fillStyle = '#fbfdff'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c7d6e4'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#1d4e89'; ctx.textAlign = 'left'; ctx.font = '900 62px "Noto Sans KR","Apple SD Gothic Neo",sans-serif';
      ctx.fillText('🎧 듣기 구역 · LISTENING TEST', 40, 84);
      ctx.fillStyle = '#2563eb'; ctx.font = '800 38px system-ui,sans-serif';
      ctx.fillText('TOPIK I · II 실전 모의고사 — 말문클릭 TOPIK 시험장', 40, 138);
      ctx.strokeStyle = '#dbe6f0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(40, 162); ctx.lineTo(w - 40, 162); ctx.stroke();
      ctx.fillStyle = '#334155'; ctx.font = '800 36px "Noto Sans KR",sans-serif';
      ctx.fillText('1. 수험표와 신분증을 책상 위에 놓으십시오.', 48, 216);
      ctx.fillText('2. 듣기 방송은 자동으로 나옵니다. 필요하면 0.75x로 다시 들어도 됩니다.', 48, 272);
      ctx.fillText('3. 보기를 고르기 전에 문제와 보기의 뜻을 꼭 확인하십시오.', 48, 328);
      ctx.fillStyle = '#94a3b8'; ctx.font = '700 28px system-ui,sans-serif'; ctx.fillText('들려주는 음성을 잘 듣고 알맞은 답을 고르세요 · LISTEN CAREFULLY AND CHOOSE THE BEST ANSWER', 48, 384);
    });
    const b = boardMesh(t, 5.4, 1.78, { frame: '#c7d3de', frameW: 0.08 });
    b.position.set(0.6, 1.92, -5.85); group.add(b);
    // 화이트보드 아래 분필 받침
    group.add(bx(5.5, 0.06, 0.12, std('#c7d3de', { rough: 0.5 }), 0.6, 1.0, -5.78));
    group.add(bx(0.12, 0.03, 0.03, std('#e04a3a', { rough: 0.7 }), 0.2, 1.045, -5.78));
    group.add(bx(0.12, 0.03, 0.03, std('#2f7fd0', { rough: 0.7 }), 0.36, 1.045, -5.78));
  }
  function makeWallClock() {
    const g = new THREE.Group(); g.position.set(0.6, 2.67, -5.83); group.add(g);
    const faceTex = signTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 120, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4a5568'; ctx.lineWidth = 12; ctx.stroke();
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.fillStyle = i % 3 === 0 ? '#1d4e89' : '#64748b'; ctx.beginPath(); ctx.arc(w / 2 + Math.cos(a) * 98, h / 2 + Math.sin(a) * 98, i % 3 === 0 ? 7 : 4, 0, Math.PI * 2); ctx.fill(); }
    });
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), new THREE.MeshBasicMaterial({ map: faceTex, transparent: true }));
    face.position.z = 0.02; g.add(face);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.04, 32), std('#c7d3de', { rough: 0.4, metal: 0.4 }))).rotation.x = Math.PI / 2;
    const hourH = new THREE.Group(); const minH = new THREE.Group(); g.add(hourH, minH);
    hourH.add(bx(0.03, 0.15, 0.015, darkMat, 0, 0.07, 0.04));
    minH.add(bx(0.022, 0.23, 0.015, std('#1d4e89', { rough: 0.5 }), 0, 0.11, 0.045));
    g.add(cy(0.02, 0.02, 0.03, std('#e04a3a', { rough: 0.5 }), 0, 0, 0.05, 10));
    addUpdater(() => {
      const d = new Date(); const m = d.getMinutes() + d.getSeconds() / 60; const h = (d.getHours() % 12) + m / 60;
      minH.rotation.z = -(m / 60) * Math.PI * 2; hourH.rotation.z = -(h / 12) * Math.PI * 2;
    });
    return g;
  }

  // 듣기 구역 단상 (스피커 타워 2개 · 마이크 · 노트북 · ON AIR 램프)
  function makePodium(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    // 단상 바닥
    g.add(bx(2.4, 0.12, 1.0, std('#d9e4ee', { rough: 0.6 }), 0, 0.06, 0));
    // 강사 데스크
    g.add(bx(1.5, 0.9, 0.62, std('#f4f1e8', { rough: 0.55 }), 0, 0.57, 0));
    g.add(bx(1.58, 0.07, 0.7, std('#7fb6e8', { rough: 0.45 }), 0, 1.06, 0));
    g.add(bx(1.52, 0.1, 0.64, goldMat, 0, 0.18, 0));
    const frontTex = signTex(640, 220, (ctx, w, h) => {
      ctx.fillStyle = '#f0f7ff'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#5b9bd5'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#1d4e89'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 74px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🎧 듣기 안내 · LISTENING', w / 2, 82);
      ctx.font = '800 38px system-ui,sans-serif'; ctx.fillStyle = '#3b6ea5'; ctx.fillText('방송을 잘 듣고 답을 고르세요', w / 2, 160);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.46), new THREE.MeshBasicMaterial({ map: frontTex }));
    fp.position.set(0, 0.6, 0.315); g.add(fp);
    // 노트북
    const lap = new THREE.Group(); lap.position.set(-0.3, 1.1, 0); g.add(lap);
    lap.add(bx(0.46, 0.025, 0.32, darkMat, 0, 0.012, 0));
    const scr = bx(0.44, 0.3, 0.02, darkMat, 0, 0.16, -0.15); scr.rotation.x = -0.22; lap.add(scr);
    const scrFace = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.25), new THREE.MeshBasicMaterial({ map: signTex(256, 160, (ctx, w, h) => {
      ctx.fillStyle = '#eef6ff'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1d4e89'; ctx.textAlign = 'center'; ctx.font = '900 30px "Noto Sans KR",sans-serif'; ctx.fillText('듣기 방송 준비', w / 2, 44);
      ctx.fillStyle = '#2563eb'; ctx.font = '800 24px system-ui,sans-serif'; ctx.fillText('ON AIR ▶', w / 2, 92); ctx.fillStyle = '#64748b'; ctx.font = '700 20px "Noto Sans KR",sans-serif'; ctx.fillText('5문제 · 0.75x OK', w / 2, 130);
    }) }));
    scrFace.position.set(0, 0.16, -0.138); scrFace.rotation.x = -0.22; lap.add(scrFace);
    // 마이크 스탠드
    const mic = new THREE.Group(); mic.position.set(0.32, 1.1, 0.05); g.add(mic);
    mic.add(cy(0.09, 0.11, 0.03, darkMat, 0, 0.015, 0, 16));
    mic.add(cy(0.015, 0.015, 0.5, chromeMat, 0, 0.27, 0, 8));
    const micHead = sp(0.055, darkMat, 0, 0.55, 0.05, 14); micHead.scale.set(1, 1.25, 1); mic.add(micHead);
    g.add(bx(0.09, 0.03, 0.09, std('#1d4e89', { rough: 0.6 }), 0.48, 1.1, -0.16));
    // ON AIR 램프 (빨강) + 받침
    const lampBase = bx(0.7, 0.08, 0.1, darkMat, 0, 1.2, -0.3); g.add(lampBase);
    const onAirTex = signTex(320, 110, (ctx, w, h) => {
      ctx.fillStyle = '#2a0c0a'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ff5a4a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 58px system-ui,sans-serif'; ctx.fillText('● ON AIR', w / 2, h / 2 + 2);
    });
    const onAir = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.2), new THREE.MeshBasicMaterial({ map: onAirTex }));
    onAir.position.set(0, 1.36, -0.24); g.add(onAir);
    const onAirLight = new THREE.PointLight('#ff6a55', 6, 4, 2); onAirLight.position.set(0, 1.3, 0.1); g.add(onAirLight);
    addUpdater((dt, t) => { onAirLight.intensity = 4.2 + Math.sin(t * 2.6) * 1.8; });
    // 스피커 타워 2개 (양옆 · 아래 큰 콘 + 위 작은 콘)
    [-1.42, 1.42].forEach((dx) => {
      const spk = new THREE.Group(); spk.position.set(dx, 0.12, -0.05); g.add(spk);
      spk.add(bx(0.52, 1.5, 0.44, std('#4a5568', { rough: 0.5 }), 0, 0.75, 0));
      spk.add(bx(0.56, 0.05, 0.48, std('#2f3745', { rough: 0.5 }), 0, 1.52, 0));
      [[0.48, 0.2], [0.95, 0.15], [1.28, 0.1]].forEach(([yy, r]) => {
        const cone = cy(r, r, 0.03, std('#e2e8f0', { rough: 0.45 }), 0, yy, 0.225, 20); cone.rotation.x = Math.PI / 2; spk.add(cone);
        const cap = cy(r * 0.35, r * 0.35, 0.04, std('#64748b', { rough: 0.5 }), 0, yy, 0.232, 12); cap.rotation.x = Math.PI / 2; spk.add(cap);
      });
      const led = bx(0.06, 0.03, 0.02, new THREE.MeshBasicMaterial({ color: '#4dff9d' }), 0.16, 1.44, 0.225); spk.add(led);
    });
    // 음표 스프라이트 (둥둥)
    const notes = [];
    ['♪', '♫'].forEach((ch, i) => {
      const s = labelSprite(ch, { bg: 'rgba(255,255,255,0)', color: '#2563eb', size: 46, pad: 8 });
      s.scale.multiplyScalar(0.7); s.position.set(-0.4 + i * 0.8, 1.9, 0.1); g.add(s); notes.push({ s, y0: 1.9, ph: i * 2.1 });
    });
    addUpdater((dt, t) => { notes.forEach((n) => { n.s.position.y = n.y0 + Math.sin(t * 1.8 + n.ph) * 0.12; n.s.material.opacity = 0.6 + Math.sin(t * 1.8 + n.ph) * 0.3; }); });
    return g;
  }

  // 읽기 데스크 (체크포인트 1·2)
  function makeReadingDesk(x, z, rotY, { title, sub, color = pastelMint, emoji = '📝' }) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(1.3, 0.92, 0.62, std('#f7efdf', { rough: 0.55 }), 0, 0.46, 0));
    g.add(bx(1.38, 0.07, 0.72, std('#c9a063', { rough: 0.45 }), 0, 0.955, 0));
    g.add(bx(1.32, 0.1, 0.64, goldMat, 0, 0.1, 0));
    const t = signTex(560, 220, (ctx, w, h) => {
      ctx.fillStyle = '#f4fbf0'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#5aa86a'; ctx.lineWidth = 11; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#1d5a2a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 68px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText(`${emoji} ${title}`, w / 2, 80);
      ctx.font = '800 38px "Noto Sans KR",sans-serif'; ctx.fillStyle = '#3f7a4f'; ctx.fillText(sub, w / 2, 152);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.46), new THREE.MeshBasicMaterial({ map: t }));
    fp.position.set(0, 0.56, 0.315); g.add(fp);
    // 책상 위: 시험지 묶음 · 태블릿(문제 범위 표시) · 펜 · 화분
    for (let i = 0; i < 4; i++) g.add(bx(0.34, 0.02, 0.25, std(i % 2 ? '#ffffff' : '#f2f7ff', { rough: 0.7 }), -0.36, 1.0 + i * 0.02, 0.02));
    const tab = new THREE.Group(); tab.position.set(0.08, 1.0, -0.02); tab.rotation.x = -0.3; g.add(tab);
    tab.add(bx(0.46, 0.03, 0.32, darkMat, 0, 0, 0));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.26), new THREE.MeshBasicMaterial({ map: signTex(256, 170, (ctx, w, h) => {
      ctx.fillStyle = '#eefaf0'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1d5a2a'; ctx.textAlign = 'center'; ctx.font = '900 34px "Noto Sans KR",sans-serif'; ctx.fillText(title, w / 2, 44);
      ctx.fillStyle = '#2563eb'; ctx.font = '800 28px "Noto Sans KR",sans-serif'; ctx.fillText(sub, w / 2, 94); ctx.fillStyle = '#64748b'; ctx.font = '700 22px "Noto Sans KR",sans-serif'; ctx.fillText('말문클릭 TOPIK', w / 2, 138);
    }) }));
    scr.rotation.x = -Math.PI / 2; scr.position.y = 0.017; tab.add(scr);
    const pen = cy(0.012, 0.012, 0.22, std('#2563eb', { rough: 0.5 }), 0.5, 1.02, 0.16, 8); pen.rotation.z = Math.PI / 2; g.add(pen);
    g.add(cy(0.06, 0.05, 0.1, std('#f1e9dc', { rough: 0.6 }), 0.52, 1.04, -0.18, 12));
    const leaf = sp(0.09, std('#5fbd7f', { rough: 0.7 }), 0.52, 1.14, -0.18); leaf.scale.set(1.2, 0.7, 1); g.add(leaf);
    // 옆에 작은 안내 입간판
    const stand = new THREE.Group(); stand.position.set(0.62, 0, 0.18); stand.rotation.y = rotY > 0 ? 0.25 : -0.25; g.add(stand);
    stand.add(cy(0.15, 0.17, 0.04, std('#b9c0c6', { rough: 0.4, metal: 0.5 }), 0, 0.02, 0, 16));
    stand.add(cy(0.02, 0.02, 0.8, chromeMat, 0, 0.42, 0, 10));
    const stx = signTex(260, 300, (ctx, w, h) => {
      ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#5aa86a'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.textAlign = 'center'; ctx.fillStyle = '#1d5a2a'; ctx.font = '900 46px "Noto Sans KR",sans-serif'; ctx.fillText(emoji, w / 2, 70);
      ctx.font = '900 38px "Noto Sans KR",sans-serif'; ctx.fillText(title, w / 2, 132); ctx.fillStyle = '#2563eb'; ctx.font = '800 30px "Noto Sans KR",sans-serif'; ctx.fillText(sub, w / 2, 190); ctx.fillStyle = '#64748b'; ctx.font = '700 26px "Noto Sans KR",sans-serif'; ctx.fillText('도착하면 시작', w / 2, 248);
    });
    const sb = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.44), new THREE.MeshBasicMaterial({ map: stx, side: THREE.DoubleSide }));
    sb.position.set(0, 1.16, 0); stand.add(sb);
    return g;
  }

  // 합격증 발급 데스크 (결과)
  function makeCertDesk(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(1.56, 0.94, 0.62, std('#fbf5e6', { rough: 0.5 }), 0, 0.47, 0));
    g.add(bx(1.64, 0.07, 0.72, std('#d9b25f', { rough: 0.35, metal: 0.55 }), 0, 0.98, 0));
    g.add(bx(1.58, 0.11, 0.64, goldMat, 0, 0.1, 0));
    const t = signTex(640, 230, (ctx, w, h) => {
      const grd = ctx.createLinearGradient(0, 0, w, h); grd.addColorStop(0, '#fff8e3'); grd.addColorStop(1, '#ffe9b5'); ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c9a03a'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#7a4a12'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 78px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🎓 합격증 발급', w / 2, 86);
      ctx.font = '800 38px system-ui,sans-serif'; ctx.fillStyle = '#a8792a'; ctx.fillText('RESULT CERTIFICATE · MOCK', w / 2, 166);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.5), new THREE.MeshBasicMaterial({ map: t }));
    fp.position.set(0, 0.54, 0.315); g.add(fp);
    // 증서 더미 (금색 테두리 증서 3장)
    for (let i = 0; i < 3; i++) {
      g.add(bx(0.46, 0.012, 0.34, std('#fffdf2', { rough: 0.6 }), -0.42, 1.015 + i * 0.013, 0.04));
      g.add(bx(0.48, 0.008, 0.36, std('#d9b25f', { rough: 0.4, metal: 0.4 }), -0.42, 1.009 + i * 0.013, 0.04));
    }
    // 큰 금색 도장 (원판 + 손잡이)
    g.add(cy(0.12, 0.13, 0.04, goldMat, 0.02, 1.02, 0.1, 22));
    g.add(cy(0.05, 0.06, 0.16, woodDark, 0.02, 1.12, 0.1, 14));
    g.add(sp(0.06, goldMat, 0.02, 1.22, 0.1, 16));
    // 리본 · 호출벨 · 작은 화분
    g.add(bx(0.24, 0.02, 0.08, std('#e0506a', { rough: 0.6 }), -0.06, 1.0, -0.18));
    g.add(bx(0.08, 0.02, 0.2, std('#e0506a', { rough: 0.6 }), -0.06, 1.0, -0.18));
    g.add(cy(0.07, 0.09, 0.03, goldMat, 0.52, 1.02, -0.1, 16));
    g.add(sp(0.065, goldMat, 0.52, 1.06, -0.1, 16));
    g.add(cy(0.06, 0.05, 0.1, std('#f1e9dc', { rough: 0.6 }), 0.56, 1.04, 0.18, 12));
    const leaf = sp(0.09, std('#5fbd7f', { rough: 0.7 }), 0.56, 1.14, 0.18); leaf.scale.set(1.2, 0.7, 1); g.add(leaf);
    // 황금 조명
    const gl = new THREE.PointLight('#ffe7a8', 6, 4.5, 2); gl.position.set(0, 1.5, 0.3); g.add(gl);
    return g;
  }

  // 청취석 (듣기 구역 학생 책상 1개)
  function makeListenDesk(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(0.9, 0.05, 0.55, std('#e7c78d', { rough: 0.55 }), 0, 0.72, 0));
    g.add(bx(0.86, 0.14, 0.44, pastelBlue, 0, 0.63, 0));
    [[-0.38, -0.22], [0.38, -0.22], [-0.38, 0.22], [0.38, 0.22]].forEach(([dx, dz]) => g.add(cy(0.022, 0.026, 0.64, woodDark, dx, 0.32, dz, 8)));
    g.add(bx(0.4, 0.05, 0.4, std('#e7c78d', { rough: 0.6 }), 0, 0.45, 0.5));
    g.add(bx(0.4, 0.38, 0.05, std('#e7c78d', { rough: 0.6 }), 0, 0.68, 0.68));
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), std('#ffffff', { rough: 0.8 }));
    paper.rotation.x = -Math.PI / 2; paper.position.set(0, 0.75, 0.02); g.add(paper);
    return g;
  }

  // 안내 게시판 (벽면)
  function makeNoticeBoard(w, h, tex, x, y, z, rotY) {
    const b = boardMesh(tex, w, h, { frame: '#d9c7a6', frameW: 0.06 });
    b.position.set(x, y, z); b.rotation.y = rotY; group.add(b);
    return b;
  }

  // 창문 (밖은 밝은 하늘)
  function makeWindow(x, y, z, rotY = 0, w = 1.5, h = 1.15) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; group.add(g);
    const skyTex = signTex(512, 384, (ctx, cw, ch) => {
      const grd = ctx.createLinearGradient(0, 0, 0, ch); grd.addColorStop(0, '#9fd4ff'); grd.addColorStop(0.65, '#d9efff'); grd.addColorStop(1, '#f7fbff');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      [[120, 120, 70], [180, 110, 55], [390, 170, 60], [450, 160, 48]].forEach(([cx, cy_, r]) => { ctx.beginPath(); ctx.arc(cx, cy_, r, 0, Math.PI * 2); ctx.fill(); });
      // 멀리 보이는 학교 건물 실루엣
      ctx.fillStyle = 'rgba(140,180,215,.5)'; ctx.fillRect(0, ch - 80, cw, 80);
      ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 8; i++) ctx.fillRect(30 + i * 60, ch - 60, 26, 24);
    });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: skyTex }));
    pane.position.z = 0.01; g.add(pane);
    // 창틀
    const fm = std('#ffffff', { rough: 0.5 });
    g.add(bx(w + 0.14, 0.08, 0.12, fm, 0, h / 2 + 0.04, 0));
    g.add(bx(w + 0.14, 0.1, 0.16, fm, 0, -h / 2 - 0.05, 0.02));
    g.add(bx(0.08, h, 0.12, fm, -w / 2, 0, 0));
    g.add(bx(0.08, h, 0.12, fm, w / 2, 0, 0));
    g.add(bx(0.05, h, 0.08, fm, 0, 0, 0.005));
    g.add(bx(w, 0.05, 0.08, fm, 0, 0, 0.005));
    // 햇살
    const lt = new THREE.PointLight('#fff2cc', 5, 6, 2); lt.position.set(0, 0, 0.8); g.add(lt);
    return g;
  }

  // 바닥 스텝 표시 (① 수험표 ② 듣기 ③ 읽기 ④ 결과)
  function makeFloorLabel(text, x, z, color = '#1d4e89', w = 1.6) {
    const t = signTex(768, 192, (ctx, cw, ch) => {
      ctx.clearRect(0, 0, cw, ch);
      ctx.fillStyle = 'rgba(255,255,255,.82)'; roundRect(ctx, 6, 6, cw - 12, ch - 12, 70); ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 12; roundRect(ctx, 10, 10, cw - 20, ch - 20, 64); ctx.stroke();
      ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 96px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText(text, cw / 2, ch / 2 + 4);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.25), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.022, z); m.renderOrder = 2; group.add(m);
    return m;
  }

  // ---------- 소품 배치 ----------
  const obstacles = [];
  const obs = (x, z, r) => obstacles.push({ x, z, r });

  // ── A 입구 · 수험표 확인 (cols 0-1 × rows 0-5)
  makeFloorLabel('🎫 1. 수험표', -6.55, 3.4, '#b45309', 1.5);
  makeTicketDesk(-7.0, -0.55, 0); obs(-7.0, -0.55, 0.55);
  makeLockers(-7.72, 2.0, Math.PI / 2 * 0, 3); obs(-7.72, 2.0, 0.35);
  makeBench(-7.55, 4.1, Math.PI / 2); obs(-7.55, 4.1, 0.42);
  makePlant(-7.66, 5.45, 0.9); obs(-7.66, 5.45, 0.24);
  makePlant(-7.62, -5.2, 1.0); obs(-7.62, -5.2, 0.26);
  // 입구 매트
  {
    const t = signTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#dbe9f6'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#5b9bd5'; ctx.lineWidth = 12; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#1d4e89'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 78px system-ui,sans-serif'; ctx.fillText('WELCOME', w / 2, h / 2 - 22);
      ctx.font = '800 46px "Noto Sans KR",sans-serif'; ctx.fillStyle = '#3b6ea5'; ctx.fillText('TOPIK 실전 시험장', w / 2, h / 2 + 56);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.78), new THREE.MeshBasicMaterial({ map: t }));
    m.rotation.x = -Math.PI / 2; m.position.set(-6.9, 0.016, 5.35); group.add(m);
  }
  // A 왼쪽 벽 포스터 2장
  {
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88), new THREE.MeshBasicMaterial({ map: makePosterTexture('TOPIK', 'REAL EXAM HALL', '#1d4e89', '#5b9bd5', '🏛️') }));
    p1.rotation.y = Math.PI / 2; p1.position.set(-7.86, 1.55, -2.4); group.add(p1);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88), new THREE.MeshBasicMaterial({ map: makePosterTexture('READY', 'TICKET · ID · PEN', '#1d5a2a', '#5aa86a', '📝') }));
    p2.rotation.y = Math.PI / 2; p2.position.set(-7.86, 1.55, -3.9); group.add(p2);
  }
  // A 안내 표지 (벽면 · 입구 쪽)
  makeNoticeBoard(1.7, 0.66, signTex(900, 320, (ctx, w, h) => {
    ctx.fillStyle = '#f7fbff'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5b9bd5'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#1d4e89'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 72px "Noto Sans KR",sans-serif'; ctx.fillText('🎫 수험표 데스크에서 급수를 고르세요', w / 2, 108);
    ctx.font = '800 44px "Noto Sans KR",sans-serif'; ctx.fillStyle = '#3b6ea5'; ctx.fillText('TOPIK I (초급 1~2급) · TOPIK II (중급 3~6급)', w / 2, 204);
  }), -3.88, 1.95, 1.6, Math.PI / 2);

  // ── B 듣기 구역 (cols 2-7 × rows 0-2)
  makeWhiteboard();
  makeWallClock();
  makePodium(1.0, -4.55, 0); obs(1.0, -4.55, 0.78);
  obs(-0.42, -4.6, 0.36); obs(2.42, -4.6, 0.36);
  makeListenDesk(-1.7, -1.15, 0); obs(-1.7, -1.15, 0.45);
  makeListenDesk(3.9, -1.15, 0); obs(3.9, -1.15, 0.45);
  makePlant(7.55, -5.45, 1.05); obs(7.55, -5.45, 0.26);
  makePlant(-3.6, -5.5, 0.9); obs(-3.6, -5.5, 0.24);
  // B 바닥 라벨 (입구 쪽)
  makeFloorLabel('🎧 2. 듣기 구역', 3.0, -2.2, '#1d4e89', 1.7);
  // 동쪽 벽 창문 2개 (B 구역 · 밝은 햇살)
  makeWindow(7.84, 1.8, -4.6, -Math.PI / 2, 1.5, 1.15);
  makeWindow(7.84, 1.8, -2.7, -Math.PI / 2, 1.5, 1.15);
  // 서쪽 벽 (x=-3.89) 시험 안내 게시판
  makeNoticeBoard(1.9, 0.9, signTex(960, 460, (ctx, w, h) => {
    ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#7a4a12'; ctx.textAlign = 'left'; ctx.font = '900 64px "Noto Sans KR",sans-serif'; ctx.fillText('📢 듣기 구역 안내', 40, 80);
    ctx.fillStyle = '#334155'; ctx.font = '800 40px "Noto Sans KR",sans-serif';
    ctx.fillText('· 음성은 자동으로 재생됩니다', 46, 150);
    ctx.fillText('· 안 들리면 🐢 0.75x 느리게 듣기', 46, 214);
    ctx.fillText('· 정답을 본 뒤 지문과 해석을 확인', 46, 278);
    ctx.fillText('· 5문제를 모두 풀면 2번 게이트 OPEN', 46, 342);
    ctx.fillStyle = '#3b6ea5'; ctx.font = '800 30px system-ui,sans-serif'; ctx.fillText('TOPIK LISTENING · 5 QUESTIONS', 46, 418);
  }), -3.87, 1.78, -1.2, Math.PI / 2);
  // B/C 경계 벽 (z=-0.1 · B 쪽) 시험 유의사항
  makeNoticeBoard(1.9, 0.62, signTex(1000, 320, (ctx, w, h) => {
    ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#7a4a12'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 64px "Noto Sans KR",sans-serif'; ctx.fillText('⚠ 시험 유의사항', w / 2, 86);
    ctx.fillStyle = '#334155'; ctx.font = '800 36px "Noto Sans KR",sans-serif'; ctx.fillText('수험표 · 신분증 책상 위 · 문제는 스스로 풀기', w / 2, 178);
    ctx.fillText('2회 틀리면 정답과 해설 공개 · 오답노트 저장', w / 2, 240);
  }), -1.6, 1.55, -0.12, Math.PI);

  // ── C 읽기·빈칸 구역 (cols 2-7 × rows 3-5)
  makeFloorLabel('📝 3. 읽기·빈칸 구역', 2.6, 1.15, '#1d5a2a', 1.8);
  // 시험 책상 6개 (2줄 × 3열)
  const deskColors = [pastelYellow, pastelMint, pastelPink, pastelBlue, pastelYellow, pastelMint];
  const deskPos = [[-3.0, 3.75], [-0.8, 3.75], [1.5, 3.75], [-3.0, 5.05], [-0.8, 5.05], [1.5, 5.05]];
  deskPos.forEach(([dx, dz], i) => {
    makeExamDesk(dx, dz, Math.PI, { no: `0${i + 1}`, color: deskColors[i] });
    obs(dx, dz - 0.12, 0.52);
  });
  // 읽기 데스크 1 (CP3)
  makeReadingDesk(-3.45, 1.95, Math.PI / 2, { title: '읽기 데스크 1', sub: '1~5 · 어휘·문법·빈칸', emoji: '📝', color: pastelMint }); obs(-3.45, 1.95, 0.52);
  // 읽기 데스크 2 (CP4)
  makeReadingDesk(7.35, 1.95, -Math.PI / 2, { title: '읽기 데스크 2', sub: '6~10 · 순서·독해', emoji: '📝', color: pastelMint }); obs(7.35, 1.95, 0.52);
  // 합격증 발급 데스크 (CP5)
  makeCertDesk(7.2, 5.1, -Math.PI / 2); obs(7.2, 5.1, 0.55);
  makeFloorLabel('🎓 4. 결과 확인', 4.8, 4.55, '#a8792a', 1.6);
  makePlant(-3.6, 5.5, 0.95); obs(-3.6, 5.5, 0.24);
  makePlant(4.05, 5.5, 0.95); obs(4.05, 5.5, 0.24);

  // C 쪽 경계벽(z=+0.1) 간판 · 남쪽 벽 배너 · 서/동쪽 벽 포스터
  {
    const t = signTex(1100, 150, (ctx, w, h) => {
      ctx.fillStyle = '#eef8ea'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#5aa86a'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#1d5a2a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 62px "Noto Sans KR",sans-serif'; ctx.fillText('📝 읽기·빈칸 구역 · READING & BLANK ZONE', w / 2, h / 2 + 2);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.36), new THREE.MeshBasicMaterial({ map: t }));
    m.position.set(4.2, 1.72, 0.12); group.add(m);
  }
  {
    // 남쪽 벽 큰 배너
    const t = signTex(1536, 160, (ctx, w, h) => {
      ctx.fillStyle = '#1d4e89'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff3d0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 78px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🏛️ 말문클릭 TOPIK 실전 시험장 · MALMUNCLICK TOPIK', w / 2, h / 2 + 2);
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.62), new THREE.MeshBasicMaterial({ map: t }));
    sign.position.set(0.8, 2.55, 5.85); sign.rotation.y = Math.PI; group.add(sign);
  }
  {
    // 동쪽 벽 포스터 2장 (C 구역 · 읽기 위쪽)
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), new THREE.MeshBasicMaterial({ map: makePosterTexture('READING', 'TOPIK II · 3~6급', '#1d5a2a', '#5aa86a', '📖') }));
    p1.rotation.y = -Math.PI / 2; p1.position.set(7.86, 1.6, 3.7); group.add(p1);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), new THREE.MeshBasicMaterial({ map: makePosterTexture('BLANK', 'FILL IN THE ( )', '#1d4e89', '#5b9bd5', '✏️') }));
    p2.rotation.y = -Math.PI / 2; p2.position.set(7.86, 1.6, 4.7); group.add(p2);
    // 서쪽 벽 포스터 (C 구역)
    const p3 = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: makePosterTexture('TOPIK I', 'BEGINNER 1~2급', '#b45309', '#f2b35c', '🌱') }));
    p3.rotation.y = Math.PI / 2; p3.position.set(-3.87, 1.55, 3.2); group.add(p3);
    const p4 = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: makePosterTexture('TOPIK II', 'INTERMEDIATE 3~6급', '#4c1d95', '#8b5cf6', '🔥') }));
    p4.rotation.y = Math.PI / 2; p4.position.set(-3.87, 1.55, 4.8); group.add(p4);
  }
  // 서쪽 벽 게시판 (C 구역) — 오답 복습 안내
  makeNoticeBoard(1.5, 0.7, signTex(900, 420, (ctx, w, h) => {
    ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c9a03a'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#7a4a12'; ctx.textAlign = 'center'; ctx.font = '900 66px "Noto Sans KR",sans-serif'; ctx.fillText('📝 2회 틀림 규칙', w / 2, 92);
    ctx.fillStyle = '#334155'; ctx.font = '800 40px "Noto Sans KR",sans-serif';
    ctx.fillText('1회 틀림 → 💡 힌트', w / 2, 178);
    ctx.fillText('2회 틀림 → 정답 + 해설 + 오답노트', w / 2, 250);
    ctx.fillStyle = '#2563eb'; ctx.font = '800 32px "Noto Sans KR",sans-serif'; ctx.fillText('틀린 문제는 웹진으로 바로 복습!', w / 2, 332);
  }), -3.87, 1.85, -3.0, Math.PI / 2);

  // ---------- 구역 표지 (벽면 간판 + 떠 있는 이름표) ----------
  ZONE_IDS.forEach((z) => {
    const b = ZONE_BOUNDS[z];
    const name = `${ZONE_EMOJI[z]} ${st('zone.' + z)}`;
    const sp1 = labelSprite(name, { bg: 'rgba(255,252,244,.92)', color: '#1d4e89', size: 30, border: '#d9b25f', pad: 14 });
    sp1.scale.multiplyScalar(0.62);
    sp1.position.set((b.x1 + b.x2) / 2, 2.7, (b.z1 + b.z2) / 2 + (z === 'A' ? 2.5 : 0));
    group.add(sp1);
  });
  // 게이트 위 이름표
  const g1Label = labelSprite(`🚪 ${st('gate.1')}`, { bg: 'rgba(255,252,244,.94)', color: '#1d4e89', size: 30, border: '#5b9bd5', pad: 12 });
  g1Label.scale.multiplyScalar(0.58); g1Label.position.set(-4, 2.15, -4.05); group.add(g1Label);
  const g2Label = labelSprite(`🚪 ${st('gate.2')}`, { bg: 'rgba(255,252,244,.94)', color: '#1d5a2a', size: 30, border: '#5aa86a', pad: 12 });
  g2Label.scale.multiplyScalar(0.58); g2Label.position.set(1.0, 2.15, -0.65); group.add(g2Label);
  // 체크포인트 위 떠 있는 이름표 (현재 목표를 화면에서 한눈에)
  const cpLabels = [
    ['cp.ticket', -6.75, 2.25, 0.35],
    ['cp.listen', 1.0, 2.5, -3.2],
    ['cp.read1', -3.2, 2.25, 1.9],
    ['cp.read2', 7.1, 2.25, 1.9],
    ['cp.cert', 6.9, 2.3, 5.1],
  ];
  cpLabels.forEach(([k, x, y, z]) => {
    const s = labelSprite(st(k), { bg: 'rgba(255,255,255,.94)', color: '#5a3418', size: 26, border: '#e0b64e', pad: 12 });
    s.scale.multiplyScalar(0.52); s.position.set(x, y, z); group.add(s);
  });

  // ---------- 천장 조명 (밝은 교실 형광등 패널) ----------
  const ceilingMat = new THREE.MeshBasicMaterial({ color: '#fffdf4' });
  const ceilingBox = new THREE.MeshStandardMaterial({ color: '#f6f3ec', roughness: 0.8, emissive: '#fff8e8', emissiveIntensity: 0.35 });
  [[-6, 0, 5.8, 1.2], [-1.5, -1.6, 3.2, 1.0], [1.2, -4.2, 3.2, 1.0], [5.2, -4.2, 3.2, 1.0], [1.2, 2.4, 3.2, 1.0], [5.2, 2.4, 3.2, 1.0], [-1.5, 4.9, 3.2, 1.0], [2.6, 5.0, 3.2, 1.0]].forEach(([x, z, w, d]) => {
    const panel = bx(w, 0.04, d, ceilingMat, x, 2.92, z); panel.castShadow = false; group.add(panel);
    const frame = bx(w + 0.08, 0.05, d + 0.08, ceilingBox, x, 2.95, z); frame.castShadow = false; group.add(frame);
  });

  // ---------- 구역별 밝은 조명 ----------
  [[-6, 2.5, 1.5, '#fff3dc', 10], [-6, 2.5, -3.5, '#dcefff', 8], [1, 2.6, -3.0, '#eef6ff', 14], [5.5, 2.6, -2.5, '#fff7e8', 10], [-1.5, 2.6, 3.2, '#fff6dc', 12], [4.8, 2.6, 3.2, '#f0fff0', 12]].forEach(([x, y, z, c, i]) => {
    const l = new THREE.PointLight(c, i, 11, 2); l.position.set(x, y, z); group.add(l);
  });
  // 창가 햇살 (동쪽)
  const sunGlow = new THREE.PointLight('#ffe9b5', 8, 8, 2); sunGlow.position.set(6.8, 2.0, -3.6); group.add(sunGlow);

  // ---------- 먼지 · 빛 입자 ----------
  {
    const n = 70; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); const meta = [];
    for (let i = 0; i < n; i++) { meta.push({ x: -7.4 + Math.random() * 14.8, y: 0.6 + Math.random() * 1.9, z: -5.4 + Math.random() * 10.8, ph: Math.random() * 6.28, sp: 0.1 + Math.random() * 0.2 }); pos[i * 3] = meta[i].x; pos[i * 3 + 1] = meta[i].y; pos[i * 3 + 2] = meta[i].z; }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.035, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    group.add(pts);
    addUpdater((dt, t) => { const a = geo.attributes.position.array; for (let i = 0; i < n; i++) { const m = meta[i]; a[i * 3 + 1] = m.y + Math.sin(t * m.sp + m.ph) * 0.25; a[i * 3] = m.x + Math.cos(t * m.sp * 0.7 + m.ph) * 0.15; } geo.attributes.position.needsUpdate = true; });
  }

  return {
    group,
    bounds: { W, D, H: OUTER_H },
    center: new THREE.Vector3(0, 0, 0),
    walkBounds: { minX: -7.66, maxX: 7.66, minZ: -5.66, maxZ: 5.66 },
    obstacles,
    gates: gateObjs,
    setGateOpen, isGateOpen,
    update(dt, t) { updaters.forEach((fn) => { try { fn(dt, t); } catch (e) { console.warn('[topik updater]', e); } }); },
  };
}
