// 말문클릭 3D 한국어 타운 — 🚇 지하철 탈출 3D 공간 (매표소·충전기 · 노선도 · 개찰구 · 승강장 스크린도어 · EXIT 문)
import { THREE, canvasTex, labelSprite } from './engine.js';
import { buildRoomShell, finalizeRoom, std, signTexture } from './room-kit.js';

const A = (f) => `./assets/${f}`;
const D = 12.6;

export function buildSubway(scene, { tex, stations = {} } = {}) {
  const shell = buildRoomShell(scene, {
    tex,
    floor: { color: '#e3e7ec', line: '#b8c1cb', cells: 4 },
    wallBack: { color: '#f0f3f6' },
    wallLeft: { color: '#eceff3' },
    wallRight: { color: '#eceff3' },
    wallFront: { color: '#e8edf2' },
    ceilingColor: '#f4f6f8',
    exitColor: '#25e086',
    murals: [
      // 왼쪽 벽 지하철 실사 사진
      { img: 'subway-hero.jpg', x: -7.68, y: 2.35, z: 0.9, w: 5.6, h: 2.5, rotY: Math.PI / 2, frameColor: '#2b3a55' },
      // 오른쪽 벽 사진
      { img: 'subway-hero.jpg', x: 7.68, y: 2.35, z: 0.0, w: 5.2, h: 2.4, rotY: -Math.PI / 2, frameColor: '#2b3a55' },
    ],
  });
  const g = shell.group;
  const updaters = shell.addUpdater;

  // ---------- 바닥 안전선 (노란 점자 유도블록 · 승강장 경계선) ----------
  const yellowMat = std('#f5c518', { rough: 0.75 });
  const tactile = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 0.28), yellowMat);
  tactile.rotation.x = -Math.PI / 2; tactile.position.set(-0.6, 0.013, 2.2); g.add(tactile);
  const platLine = new THREE.Mesh(new THREE.PlaneGeometry(10.0, 0.2), yellowMat);
  platLine.rotation.x = -Math.PI / 2; platLine.position.set(-0.8, 0.014, 4.95); g.add(platLine);
  // 승강장 바닥 띠 (살짝 다른 색)
  const platFloor = new THREE.Mesh(new THREE.PlaneGeometry(13.0, 2.4), std('#cfd6de', { rough: 0.72 }));
  platFloor.rotation.x = -Math.PI / 2; platFloor.position.set(-0.6, 0.011, 5.2); g.add(platFloor);

  // ---------- 뒤벽 역 이름 간판 ----------
  const brandTex = signTexture(1024, 160, (ctx, w, h) => {
    ctx.fillStyle = '#1f3a68'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 80px "Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    ctx.fillText('🚇 말문역', w / 2 - 90, h / 2 + 2);
    ctx.fillStyle = '#ffd166'; ctx.font = '800 46px system-ui,sans-serif';
    ctx.fillText('Malmun Stn', w - 220, h / 2 + 4);
    ctx.fillStyle = '#2f9e5a'; ctx.fillRect(0, 0, w, 12);
    ctx.fillStyle = '#3b82f6'; ctx.fillRect(0, h - 12, w, 12);
  });
  const brand = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.85), new THREE.MeshBasicMaterial({ map: brandTex }));
  brand.position.set(-1.4, 3.38, -D / 2 + 0.14); g.add(brand);
  const brandFrame = new THREE.Mesh(new THREE.BoxGeometry(5.56, 0.98, 0.07), std('#162a4d', { rough: 0.6 }));
  brandFrame.position.set(-1.4, 3.38, -D / 2 + 0.09); g.add(brandFrame);

  // ---------- 매표소 · 교통카드 충전기 (뒤벽 왼쪽) ----------
  const booth = new THREE.Group(); booth.position.set(-2.0, 0, -4.35); g.add(booth);
  booth.add(new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.02, 0.95), std('#f3f5f8', { rough: 0.55 })).translateY(0.51));
  const boothStripe = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.18, 0.97), std('#2f6fe0', { rough: 0.5 })); boothStripe.position.y = 0.74; booth.add(boothStripe);
  booth.add(new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.09, 1.12), std('#dfe4ea', { rough: 0.4 })).translateY(1.05));
  const boothGlass = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.04), new THREE.MeshPhysicalMaterial({ color: '#d9ecff', transparent: true, opacity: 0.26, roughness: 0.08, transmission: 0.55 })); boothGlass.position.set(0, 1.55, 0.05); booth.add(boothGlass);
  const boothSignTex = signTexture(768, 150, (ctx, w, h) => {
    ctx.fillStyle = '#1f3a68'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 70px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillText('🎫 매표소 · 충전기', w / 2, h / 2 + 2);
  });
  const boothSign = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.55), new THREE.MeshBasicMaterial({ map: boothSignTex }));
  boothSign.position.set(-2.0, 2.6, -D / 2 + 0.14); g.add(boothSign);

  // 충전기 키오스크 2대 (매표소 왼쪽)
  [-5.4, -4.55].forEach((x, i) => {
    const k = new THREE.Group(); k.position.set(x, 0, -4.5); g.add(k);
    k.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.85, 0.55), std('#2b4c8c', { rough: 0.45, metal: 0.2 })).translateY(0.925));
    const scrTex = signTexture(200, 160, (ctx, w, h) => {
      ctx.fillStyle = '#0c2444'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#7dd3fc'; ctx.textAlign = 'center'; ctx.font = '900 34px "Noto Sans KR",sans-serif';
      ctx.fillText('충전', w / 2, 60); ctx.fillStyle = '#fff'; ctx.font = '700 26px "Noto Sans KR",sans-serif';
      ctx.fillText('1만 · 3만', w / 2, 112);
    });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.36), new THREE.MeshBasicMaterial({ map: scrTex })); scr.position.set(0, 1.35, 0.281); k.add(scr);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.06), std('#ffd166', { rough: 0.4 })); pad.position.set(0, 1.0, 0.29); k.add(pad);
    const led = new THREE.PointLight('#9ad8ff', 2.4, 1.8, 2); led.position.set(0, 1.4, 0.6); k.add(led);
  });

  // ---------- 노선도 (뒤벽 오른쪽 x 1.0..4.2) ----------
  const mapTex = canvasTex(1024, 620, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1f3a68'; ctx.lineWidth = 14; ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#1f3a68'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 54px "Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    ctx.fillText('🗺️ 노선도  말문 클릭 호선', w / 2, 62);
    // 2호선 (초록 · 곡선)
    const lines = [
      { color: '#2f9e5a', name: '2호선', pts: [[90, 470], [260, 300], [450, 250], [620, 330], [800, 180], [930, 230]], names: ['시청', '을지로', '말문역', '강남', '역삼', '선릉'] },
      { color: '#3b82f6', name: '1호선', pts: [[90, 200], [260, 300], [450, 420], [620, 330], [800, 450], [930, 390]], names: ['서울역', '시청', '종각', '을지로', '신당', '성수'] },
      { color: '#f59e0b', name: '3호선', pts: [[140, 545], [380, 480], [620, 330], [820, 520], [930, 520]], names: ['교대', '충무로', '을지로', '압구정', '신사'] },
    ];
    lines.forEach((ln) => {
      ctx.strokeStyle = ln.color; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ln.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      ln.pts.forEach(([x, y], i) => {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = ln.color; ctx.lineWidth = 8; ctx.stroke();
        ctx.fillStyle = '#1f2937'; ctx.font = '800 26px "Noto Sans KR","Malgun Gothic",sans-serif';
        ctx.fillText(ln.names[i], x, y + 44);
      });
      ctx.fillStyle = ln.color; ctx.font = '900 30px "Noto Sans KR","Malgun Gothic",sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(ln.name, 40, 110 + lines.indexOf(ln) * 0);
      ctx.textAlign = 'center';
    });
    ctx.fillStyle = '#b91c1c'; ctx.font = '900 32px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillText('🔴 현위치', w - 140, 120);
    ctx.fillStyle = '#111827'; ctx.font = '700 26px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillText('환승역: 시청 · 을지로 · 말문역', w / 2, h - 38);
  });
  const mapBoard = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.88), new THREE.MeshBasicMaterial({ map: mapTex }));
  mapBoard.position.set(2.6, 2.2, -D / 2 + 0.14); g.add(mapBoard);
  const mapFrame = new THREE.Mesh(new THREE.BoxGeometry(3.26, 2.02, 0.07), std('#162a4d', { rough: 0.6 }));
  mapFrame.position.set(2.6, 2.2, -D / 2 + 0.09); g.add(mapFrame);
  const mapLight = new THREE.PointLight('#ffffff', 8, 4.5, 2); mapLight.position.set(2.6, 3.1, -D / 2 + 1.0); g.add(mapLight);

  // ---------- 개찰구 (z≈1.2, x = -1.3 · 0.3 · 1.9) ----------
  const gateXS = [-1.3, 0.3, 1.9];
  gateXS.forEach((x, i) => {
    const gt = new THREE.Group(); gt.position.set(x, 0, 1.2); g.add(gt);
    gt.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.0, 1.15), std('#d7dde4', { rough: 0.45, metal: 0.25 })).translateY(0.5));
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 1.17), std('#2f6fe0', { rough: 0.4 })); top.position.y = 1.03; gt.add(top);
    // 카드 태그 패드
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.3), std('#1e293b', { rough: 0.4 })); pad.position.set(0, 1.07, 0.32); gt.add(pad);
    const padGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshBasicMaterial({ color: i === 1 ? '#4ade80' : '#60a5fa' })); padGlow.rotation.x = -Math.PI / 2; padGlow.position.set(0, 1.1, 0.32); gt.add(padGlow);
    // 유리 플랩 (좌우)
    const flapMat = new THREE.MeshPhysicalMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.42, roughness: 0.15 });
    [-1, 1].forEach((s) => {
      const fl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.5, 0.04), flapMat); fl.position.set(s * 0.42, 0.55, 0); gt.add(fl);
    });
    const arrow = labelSprite(i === 1 ? '⬆️ 입장' : '⬆️', { bg: 'rgba(47,111,224,.95)', color: '#fff', size: 28 });
    arrow.scale.multiplyScalar(0.6); arrow.position.set(0, 1.42, 0); gt.add(arrow);
  });
  // 개찰구 위 안내판
  const gateSignTex = signTexture(768, 120, (ctx, w, h) => {
    ctx.fillStyle = '#2f6fe0'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 56px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillText('🛂 개찰구 · 교통카드 대는 곳', w / 2, h / 2 + 2);
  });
  const gateSign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.54), new THREE.MeshBasicMaterial({ map: gateSignTex }));
  gateSign.rotation.y = Math.PI; gateSign.position.set(0.3, 2.55, 0.45); g.add(gateSign);
  const grod1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.2, 6), std('#64748b', { rough: 0.4, metal: 0.6 })); grod1.position.set(-1.0, 3.15, 0.45); g.add(grod1);
  const grod2 = grod1.clone(); grod2.position.x = 1.6; g.add(grod2);

  // ---------- 승강장 (앞벽 z≈6.2) 스크린도어 + 전동차 ----------
  const trainTex = tex.load(A('subway-hero.jpg'));
  const trainBack = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.3), new THREE.MeshBasicMaterial({ map: trainTex }));
  trainBack.position.set(-0.6, 1.65, 6.2); trainBack.rotation.y = Math.PI; g.add(trainBack);
  const doorMat = std('#9aa8b8', { rough: 0.35, metal: 0.55 });
  const sdGlassMat = new THREE.MeshPhysicalMaterial({ color: '#cfe9ff', transparent: true, opacity: 0.3, roughness: 0.06, transmission: 0.55 });
  for (let i = 0; i < 4; i++) {
    const cx = -5.1 + i * 2.55;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.5, 0.09), doorMat); frame.position.set(cx, 1.25, 5.99); g.add(frame);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(2.25, 2.3, 0.03), sdGlassMat); glass.position.set(cx, 1.25, 5.94); g.add(glass);
    const split = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.3, 0.05), doorMat); split.position.set(cx, 1.25, 5.92); g.add(split);
    const plast = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 1.4), std('#ffd166', { rough: 0.6 })); plast.position.set(cx + 0.35, 1.1, 5.91); plast.rotation.y = Math.PI; g.add(plast);
  }
  const platSignTex = signTexture(900, 130, (ctx, w, h) => {
    ctx.fillStyle = '#2f9e5a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 58px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillText('🛤️ 승강장 · 강남 방향  (2호선)', w / 2, h / 2 + 2);
  });
  const platSign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.66), new THREE.MeshBasicMaterial({ map: platSignTex, side: THREE.DoubleSide }));
  platSign.position.set(-1.0, 3.15, 5.55); g.add(platSign);
  const prod1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 6), std('#64748b', { rough: 0.4, metal: 0.6 })); prod1.position.set(-2.6, 3.72, 5.55); g.add(prod1);
  const prod2 = prod1.clone(); prod2.position.x = 0.6; g.add(prod2);
  // 승강장 벤치
  const bench = new THREE.Group(); bench.position.set(3.6, 0, 5.6); g.add(bench);
  bench.add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.55), std('#8b5e3c', { rough: 0.7 })).translateY(0.46));
  [-1.0, 1.0].forEach((x) => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.5), std('#4b5563', { rough: 0.5 })); leg.position.set(x, 0.23, 0); bench.add(leg); });

  // ---------- 천장 안내판 · 시계 ----------
  const hangTex = signTexture(1024, 120, (ctx, w, h) => {
    ctx.fillStyle = '#0f2a4a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 50px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillText('⬅ 매표소 · 충전기      노선도 · 개찰구 ➡      ⬇ 승강장', w / 2, h / 2 + 2);
  });
  const hang = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.58), new THREE.MeshBasicMaterial({ map: hangTex, side: THREE.DoubleSide }));
  hang.position.set(0.0, 3.45, -0.6); g.add(hang);
  const hrod1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6), std('#64748b', { rough: 0.4, metal: 0.6 })); hrod1.position.set(-2.0, 3.92, -0.6); g.add(hrod1);
  const hrod2 = hrod1.clone(); hrod2.position.x = 2.0; g.add(hrod2);

  // ---------- 스테이션 좌표 · 장애물 ----------
  const st = stations;
  const spots = [
    { id: 'ticket', kind: 'stand', x: st.ticket?.x ?? -2.2, z: st.ticket?.z ?? -2.95, y: 0, faceYaw: Math.PI, label: '매표소', emoji: '💳' },
    { id: 'map', kind: 'stand', x: st.map?.x ?? 2.6, z: st.map?.z ?? -3.9, y: 0, faceYaw: Math.PI, label: '노선도', emoji: '🗺️' },
    { id: 'gate', kind: 'stand', x: st.gate?.x ?? 0.3, z: st.gate?.z ?? 0.2, y: 0, faceYaw: 0, label: '개찰구', emoji: '🛂' },
    { id: 'platform', kind: 'stand', x: st.platform?.x ?? -1.0, z: st.platform?.z ?? 4.3, y: 0, faceYaw: 0, label: '승강장', emoji: '🛤️' },
    { id: 'exit', kind: 'stand', x: st.exit?.x ?? 5.25, z: st.exit?.z ?? -4.55, y: 0, faceYaw: st.exit?.faceYaw ?? 3.044, label: '출구', emoji: '🚪' },
  ];
  const obstacles = [
    // 매표소 · 충전기
    { x: -3.0, z: -4.35, r: 0.8 }, { x: -2.0, z: -4.35, r: 0.8 }, { x: -1.0, z: -4.35, r: 0.8 },
    { x: -5.4, z: -4.5, r: 0.55 }, { x: -4.55, z: -4.5, r: 0.55 },
    // 개찰구 3대 (사이 간격으로 통과 가능)
    { x: -1.3, z: 1.2, r: 0.44 }, { x: 0.3, z: 1.2, r: 0.44 }, { x: 1.9, z: 1.2, r: 0.44 },
    // 승강장 벤치
    { x: 2.7, z: 5.6, r: 0.55 }, { x: 3.6, z: 5.6, r: 0.55 }, { x: 4.5, z: 5.6, r: 0.55 },
  ];
  const walkBounds = { minX: -7.0, maxX: 7.0, minZ: -5.5, maxZ: 5.5 };
  return finalizeRoom({ shell, spots, obstacles, walkBounds });
}
