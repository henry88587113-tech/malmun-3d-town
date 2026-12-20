// 말문클릭 3D 한국어 타운 — 🏥 병원 탈출 3D 공간 (접수 데스크 · 대기 의자 · 진료실 · 주사실/검사 · 약국 창구 · EXIT 문)
import { THREE, canvasTex, labelSprite } from './engine.js';
import { buildRoomShell, finalizeRoom, std, signTexture } from './room-kit.js';

const D = 12.6;

export function buildHospital(scene, { tex, stations = {} } = {}) {
  const shell = buildRoomShell(scene, {
    tex,
    floor: { color: '#eef4f8', line: '#d3e2ec', cells: 4 },
    wallBack: { color: '#f7fbfd' },
    wallLeft: { color: '#f1f7fb' },
    wallRight: { color: '#f1f7fb' },
    wallFront: { color: '#f5fafc' },
    ceilingColor: '#f8fcfe',
    exitColor: '#25e086',
    murals: [
      // 왼쪽 벽 대기실 사진 (병원 분위기)
      { img: 'hospital-hero.jpg', x: -7.68, y: 2.75, z: 1.2, w: 5.2, h: 1.65, rotY: Math.PI / 2, frameColor: '#3b6e8c' },
      // 오른쪽 벽 창 (서울 거리 실사) — 검사실 뒤쪽
      { img: 'seoul-street.jpg', x: 7.68, y: 2.15, z: 1.9, w: 4.6, h: 2.4, rotY: -Math.PI / 2, frameColor: '#3b6e8c' },
      // 앞벽 사진
      { img: 'hospital-hero.jpg', x: 3.9, y: 2.35, z: 6.17, w: 4.2, h: 2.25, rotY: Math.PI, frameColor: '#3b6e8c' },
    ],
  });
  const g = shell.group;
  const updaters = shell.addUpdater;

  // ---------- 병원 초록 십자 로고 (뒤벽 위) ----------
  const crossTex = signTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#16a56a';
    ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(w / 2 - 46, h / 2 - 150, 92, 300);
    ctx.fillRect(w / 2 - 150, h / 2 - 46, 300, 92);
  });
  const cross = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), new THREE.MeshBasicMaterial({ map: crossTex, transparent: true }));
  cross.position.set(-5.8, 3.25, -D / 2 + 0.14); g.add(cross);

  const brandTex = signTexture(1024, 170, (ctx, w, h) => {
    const grd = ctx.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#0e8ea8'); grd.addColorStop(1, '#0b7390');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 74px "Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    ctx.fillText('🏥 말문 병원', w / 2, h / 2 + 2);
  });
  const brand = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.82), new THREE.MeshBasicMaterial({ map: brandTex }));
  brand.position.set(-2.4, 3.35, -D / 2 + 0.14); g.add(brand);
  const brandFrame = new THREE.Mesh(new THREE.BoxGeometry(5.36, 0.96, 0.07), std('#0a5c74', { rough: 0.6 }));
  brandFrame.position.set(-2.4, 3.35, -D / 2 + 0.09); g.add(brandFrame);

  // ---------- 접수 데스크 (왼쪽 뒤) — world x -4.5 .. 0.1 ----------
  const rec = new THREE.Group(); rec.position.set(-2.2, 0, -4.3); g.add(rec);
  const recBody = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.02, 0.95), std('#ffffff', { rough: 0.55 }));
  recBody.position.y = 0.51; recBody.castShadow = recBody.receiveShadow = true; rec.add(recBody);
  const recStripe = new THREE.Mesh(new THREE.BoxGeometry(4.62, 0.18, 0.97), std('#12a7c7', { rough: 0.5 }));
  recStripe.position.y = 0.74; rec.add(recStripe);
  const recTop = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.09, 1.15), std('#e3edf3', { rough: 0.4 }));
  recTop.position.y = 1.05; recTop.castShadow = true; rec.add(recTop);
  // 유리 칸막이
  const partGlass = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.85, 0.04), new THREE.MeshPhysicalMaterial({ color: '#d9f2ff', transparent: true, opacity: 0.26, roughness: 0.08, transmission: 0.55 }));
  partGlass.position.set(0, 1.55, -0.12); rec.add(partGlass);
  [-2.15, 2.15].forEach((x) => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.9, 0.07), std('#9fb6c4', { rough: 0.4, metal: 0.4 })); post.position.set(x, 1.55, -0.12); rec.add(post); });
  // 컴퓨터 2대
  [-1.2, 0.9].forEach((x) => {
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.05), std('#23323c', { rough: 0.4 })); mon.position.set(x, 1.44, 0.08); mon.rotation.x = -0.12; rec.add(mon);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.29), new THREE.MeshBasicMaterial({ color: '#9fe6ff' })); scr.position.set(x, 1.44, 0.11); scr.rotation.x = -0.12; rec.add(scr);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), std('#23323c', { rough: 0.5 })); stand.position.set(x, 1.19, 0.08); rec.add(stand);
  });
  // 번호표 뽑기 기계 (데스크 왼쪽 끝)
  const ticketM = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.55, 0.3), std('#f3f8fa', { rough: 0.5 })); ticketM.position.set(-2.0, 1.38, 0.1); rec.add(ticketM);
  const tScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.12), new THREE.MeshBasicMaterial({ color: '#ffb703' })); tScreen.position.set(-2.0, 1.56, 0.26); rec.add(tScreen);
  // 접수 간판 (데스크 위)
  const recSignTex = signTexture(768, 150, (ctx, w, h) => {
    ctx.fillStyle = '#0e8ea8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 74px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillText('📋 접수 · 수납', w / 2, h / 2 + 2);
  });
  const recSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.5), new THREE.MeshBasicMaterial({ map: recSignTex }));
  recSign.position.set(-2.2, 2.55, -D / 2 + 0.14); g.add(recSign);

  // ---------- 대기 의자 4개 (왼쪽 벽 x=-5.4, z=-0.6..3.0, +x 방향) ----------
  const chairSpots = [];
  [-0.6, 0.6, 1.8, 3.0].forEach((z, i) => {
    const ch = new THREE.Group(); ch.position.set(-5.4, 0, z); ch.rotation.y = Math.PI / 2; g.add(ch);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.5), std('#2f8fb0', { rough: 0.7 })); seat.position.y = 0.46; seat.castShadow = true; ch.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.54, 0.07), std('#2f8fb0', { rough: 0.7 })); back.position.set(0, 0.74, -0.21); back.castShadow = true; ch.add(back);
    [-0.2, 0.2].forEach((lx) => [-0.19, 0.19].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.45, 6), std('#8b9aa3', { rough: 0.4, metal: 0.4 })); leg.position.set(lx, 0.225, lz); ch.add(leg);
    }));
    chairSpots.push({
      id: `wait-seat-${i}`, kind: 'seat', x: -5.4, z, y: 0, seatY: 0.5, faceYaw: Math.PI / 2,
      label: '대기 의자', emoji: '🪑',
    });
  });
  // 대기실 안내판 + TV + 정수기
  const waitSign = labelSprite('🪑 대기실', { bg: 'rgba(18,167,199,.95)', color: '#fff', size: 36, border: '#bdf3ff' });
  waitSign.scale.multiplyScalar(0.66); waitSign.position.set(-6.9, 3.1, 1.2); waitSign.rotation.y = Math.PI / 2; g.add(waitSign);
  const tv = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 1.3), std('#1e293b', { rough: 0.4 })); tv.position.set(-7.55, 2.95, 1.2); g.add(tv);
  const tvScr = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.62), new THREE.MeshBasicMaterial({ color: '#7dd3fc' })); tvScr.rotation.y = Math.PI / 2; tvScr.position.set(-7.5, 2.95, 1.2); g.add(tvScr);
  updaters((dt, t) => { tvScr.material.color.setHSL(0.55, 0.7, 0.6 + Math.sin(t * 1.7) * 0.12); });
  const cooler = new THREE.Group(); cooler.position.set(-7.2, 0, 4.3); g.add(cooler);
  cooler.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.15, 0.55), std('#f4f7f9', { rough: 0.45 })).translateY(0.575));
  const coolerTop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.4, 14), std('#bfe6f5', { rough: 0.3 })); coolerTop.position.y = 1.35; cooler.add(coolerTop);

  // ---------- 진료실 (뒤벽 오른쪽 x 0.9..4.2) ----------
  const clinicWallMat = std('#e6f0f5', { rough: 0.9 });
  const part1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.7, 2.0), clinicWallMat); part1.position.set(0.85, 1.35, -5.3); g.add(part1);
  const part2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 2.0), clinicWallMat); part2.position.set(0.85, 3.1, -5.3); g.add(part2);
  const clinicSign = labelSprite('🩺 진료실', { bg: 'rgba(14,142,168,.95)', color: '#fff', size: 36, border: '#bdf3ff' });
  clinicSign.scale.multiplyScalar(0.66); clinicSign.position.set(1.7, 2.65, -4.6); g.add(clinicSign);

  const clinic = new THREE.Group(); g.add(clinic);
  // 의사 책상
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.92, 0.8), std('#f6fafc', { rough: 0.5 })); desk.position.set(2.2, 0.46, -5.35); desk.castShadow = true; clinic.add(desk);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.07, 0.9), std('#dce9ef', { rough: 0.4 })); deskTop.position.set(2.2, 0.955, -5.35); clinic.add(deskTop);
  const docMon = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.05), std('#23323c', { rough: 0.4 })); docMon.position.set(1.8, 1.22, -5.45); clinic.add(docMon);
  const docScr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.27), new THREE.MeshBasicMaterial({ color: '#9fe6ff' })); docScr.position.set(1.8, 1.22, -5.42); clinic.add(docScr);
  // 의사 의자
  const dchair = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.52), std('#2b3440', { rough: 0.7 })); dchair.position.set(2.4, 0.5, -6.0); clinic.add(dchair);
  // 진찰대 (침대)
  const bed = new THREE.Group(); bed.position.set(3.55, 0, -5.35); clinic.add(bed);
  bed.add(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 1.85), std('#eef3f6', { rough: 0.6 })).translateY(0.3));
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 1.5), std('#8fd8ea', { rough: 0.85 })); sheet.position.set(0, 0.62, 0.12); bed.add(sheet);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.34), std('#ffffff', { rough: 0.85 })); pillow.position.set(0, 0.68, -0.7); bed.add(pillow);
  // 청진기 · 서류
  const chart = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.42), std('#fff7cc', { rough: 0.8 })); chart.position.set(2.65, 1.0, -5.3); clinic.add(chart);

  // ---------- 주사실 · 검사 (오른쪽 벽 x≈7.1, z -1.5) ----------
  const labSign = labelSprite('💉 주사실 · 검사', { bg: 'rgba(124,58,237,.92)', color: '#fff', size: 36, border: '#ddd0ff' });
  labSign.scale.multiplyScalar(0.66); labSign.position.set(7.55, 2.85, -1.5); labSign.rotation.y = -Math.PI / 2; g.add(labSign);
  const lab = new THREE.Group(); g.add(lab);
  // 주사용 침대
  const labBed = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 1.9), std('#f1f6f8', { rough: 0.6 })); labBed.position.set(7.15, 0.3, -1.5); lab.add(labBed);
  const labSheet = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 1.55), std('#c4b5fd', { rough: 0.85 })); labSheet.position.set(7.15, 0.62, -1.5); lab.add(labSheet);
  // 링거대 (IV stand)
  const iv = new THREE.Group(); iv.position.set(6.75, 0, -2.6); lab.add(iv);
  iv.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.75, 8), std('#cbd5e1', { rough: 0.3, metal: 0.7 })).translateY(0.88));
  const ivBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 12), std('#94a3b8', { rough: 0.4, metal: 0.4 })); ivBase.position.y = 0.02; iv.add(ivBase);
  const ivBag = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.06), new THREE.MeshPhysicalMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.75, roughness: 0.2 })); ivBag.position.set(0, 1.62, 0.02); iv.add(ivBag);
  // 검사용 약품 캐비닛 + 트레이
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.75, 1.4), std('#e6f1f6', { rough: 0.55 })); cab.position.set(7.35, 0.875, -0.1); lab.add(cab);
  for (let i = 0; i < 4; i++) {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.18, 8), std(['#93c5fd', '#fca5a5', '#86efac', '#fde68a'][i], { rough: 0.5 }));
    jar.position.set(7.08, 0.5 + i * 0.36, 0.0); lab.add(jar);
  }

  // ---------- 약국 창구 (앞벽 중앙) ----------
  const pharm = new THREE.Group(); pharm.position.set(-1.0, 0, 5.95); g.add(pharm);
  pharm.add(new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 0.68), std('#ffffff', { rough: 0.55 })).translateY(0.525));
  const phStripe = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.18, 0.7), std('#2e9e6a', { rough: 0.5 })); phStripe.position.y = 0.75; pharm.add(phStripe);
  const phTop = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.09, 0.82), std('#e0efe6', { rough: 0.4 })); phTop.position.y = 1.07; pharm.add(phTop);
  const phGlass = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.04), new THREE.MeshPhysicalMaterial({ color: '#d9f7ea', transparent: true, opacity: 0.25, roughness: 0.08, transmission: 0.55 })); phGlass.position.set(0, 1.55, 0.1); pharm.add(phGlass);
  const phSignTex = signTexture(768, 150, (ctx, w, h) => {
    ctx.fillStyle = '#1c8a58'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 74px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillText('💊 약국 · 조제실', w / 2, h / 2 + 2);
  });
  const phSign = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.54), new THREE.MeshBasicMaterial({ map: phSignTex }));
  phSign.position.set(-1.0, 2.55, 6.17); phSign.rotation.y = Math.PI; g.add(phSign);
  // 약 봉투 & 약통 진열
  for (let i = 0; i < 5; i++) {
    const pill = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 10), std(['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#c084fc'][i], { rough: 0.5 }));
    pill.position.set(-2.2 + i * 0.6, 1.18, 6.0); g.add(pill);
  }

  // ---------- 천장 안내판 · 시계 · 손 소독제 ----------
  const dirTex = signTexture(1024, 140, (ctx, w, h) => {
    ctx.fillStyle = '#0f4c5c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 52px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillText('⬅ 접수 · 대기실      진료실 · 주사실 ➡      ⬇ 약국', w / 2, h / 2 + 2);
  });
  const dirSign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.66), new THREE.MeshBasicMaterial({ map: dirTex, side: THREE.DoubleSide }));
  dirSign.position.set(0.2, 3.45, 0.4); g.add(dirSign);
  const rod1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6), std('#64748b', { rough: 0.4, metal: 0.6 })); rod1.position.set(-1.8, 3.95, 0.4); g.add(rod1);
  const rod2 = rod1.clone(); rod2.position.x = 2.2; g.add(rod2);
  // 시계
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 24), std('#ffffff', { rough: 0.4 })); clock.rotation.x = Math.PI / 2; clock.position.set(0.9, 3.3, 6.05); g.add(clock);
  // 손 소독제 스탠드
  const san = new THREE.Group(); san.position.set(3.7, 0, 0.4); g.add(san);
  san.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.0, 8), std('#b6c2cc', { rough: 0.4, metal: 0.5 })).translateY(0.5));
  san.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.16), std('#e0f2fe', { rough: 0.4 })).translateY(1.12));
  // 화분 · 휠체어 장식
  const pot = new THREE.Group(); pot.position.set(-6.8, 0, -0.6); g.add(pot);
  pot.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.4, 14), std('#c9b8a8', { rough: 0.9 })).translateY(0.2));
  for (let i = 0; i < 6; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), std('#3f8a4f', { rough: 0.85 }));
    leaf.scale.set(1, 0.4, 1.5); leaf.position.set(-6.8 + Math.cos(i * 1.05) * 0.2, 0.55 + (i % 3) * 0.1, -0.6 + Math.sin(i * 1.05) * 0.2); leaf.rotation.y = i * 1.05; g.add(leaf);
  }

  // ---------- 스테이션 좌표 · 장애물 ----------
  const st = stations;
  const standSpots = [
    { id: 'reception', kind: 'stand', x: st.reception?.x ?? -2.2, z: st.reception?.z ?? -2.95, y: 0, faceYaw: Math.PI, label: '접수 데스크', emoji: '📋' },
    { id: 'clinic', kind: 'stand', x: st.clinic?.x ?? 2.6, z: st.clinic?.z ?? -3.9, y: 0, faceYaw: Math.PI, label: '진료실', emoji: '🩺' },
    { id: 'lab', kind: 'stand', x: st.lab?.x ?? 6.1, z: st.lab?.z ?? -1.5, y: 0, faceYaw: Math.PI / 2, label: '주사실', emoji: '💉' },
    { id: 'pharmacy', kind: 'stand', x: st.pharmacy?.x ?? -1.0, z: st.pharmacy?.z ?? 4.4, y: 0, faceYaw: 0, label: '약국 창구', emoji: '💊' },
    { id: 'waiting', kind: 'stand', x: st.waiting?.x ?? -4.6, z: st.waiting?.z ?? 1.2, y: 0, faceYaw: -Math.PI / 2, label: '대기실', emoji: '🪑' },
    { id: 'exit', kind: 'stand', x: st.exit?.x ?? 5.25, z: st.exit?.z ?? -4.55, y: 0, faceYaw: st.exit?.faceYaw ?? 3.044, label: '출구', emoji: '🚪' },
  ];
  const obstacles = [
    // 접수 데스크
    { x: -3.7, z: -4.3, r: 0.82 }, { x: -2.2, z: -4.3, r: 0.82 }, { x: -0.7, z: -4.3, r: 0.82 },
    // 진료실 파티션 · 책상 · 진찰대
    { x: 0.85, z: -5.3, r: 0.5 }, { x: 2.2, z: -5.4, r: 0.85 }, { x: 3.6, z: -5.4, r: 0.72 },
    // 주사실 침대 · 캐비닛 · 링거대
    { x: 7.15, z: -1.5, r: 0.82 }, { x: 7.35, z: -0.1, r: 0.62 }, { x: 6.75, z: -2.6, r: 0.36 },
    // 약국 창구
    { x: -2.0, z: 5.95, r: 0.68 }, { x: -1.0, z: 5.95, r: 0.68 }, { x: 0.0, z: 5.95, r: 0.68 },
    // 정수기 · 화분 · 손 소독제
    { x: -7.2, z: 4.3, r: 0.46 }, { x: -6.8, z: -0.6, r: 0.4 }, { x: 3.7, z: 0.4, r: 0.3 },
  ];
  const walkBounds = { minX: -7.0, maxX: 7.0, minZ: -5.5, maxZ: 5.5 };
  return finalizeRoom({ shell, spots: [...chairSpots, ...standSpots], obstacles, walkBounds });
}
