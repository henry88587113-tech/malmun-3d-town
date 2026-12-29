// 말문클릭 3D 한국어 타운 — 실사 한국 카페 3D 공간 (사진 텍스처 + 3D 가구 · 소품 · 파티클)
import { THREE, canvasTex, labelSprite, roundRect } from './engine.js';

const A = (f) => `./assets/${f}`;

function std(color, opts = {}) {
  const { rough, metal, ...rest } = opts;
  return new THREE.MeshStandardMaterial({ color, roughness: rough ?? 0.75, metalness: metal ?? 0.03, ...rest });
}

export function buildCafe(scene, { tex }) {
  const group = new THREE.Group();
  scene.add(group);
  const updaters = [];
  const W = 15.6, D = 12.6, H = 4.1;

  // ---------- 바닥 ----------
  const floorTex = tex.load(A('wood-floor.jpg'), { repeat: [11, 9] });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(11, 9);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62, metalness: 0.05 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // 러그 (카페 포인트)
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.65, 40), std('#9d7a5c', { rough: 0.98 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.4, 0.012, 1.6); rug.receiveShadow = true;
  group.add(rug);

  // ---------- 벽 ----------
  const brickBack = tex.load(A('brick.jpg'), { repeat: [11, 2.8] });
  brickBack.wrapS = brickBack.wrapT = THREE.RepeatWrapping; brickBack.repeat.set(11, 2.8);
  const brickSide = tex.load(A('brick.jpg'), { repeat: [9, 2.8] });
  brickSide.wrapS = brickSide.wrapT = THREE.RepeatWrapping; brickSide.repeat.set(9, 2.8);
  const wallMat = new THREE.MeshStandardMaterial({ map: brickBack, roughness: 0.92 });
  const wallMatSide = new THREE.MeshStandardMaterial({ map: brickSide, roughness: 0.92 });
  const plainWall = std('#efe3d4', { rough: 0.95 });

  // 뒷벽 (z = -D/2) — 아래쪽 벽돌, 위쪽은 사진 머럴
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.2), wallMat);
  backWall.position.set(0, H / 2, -D / 2);
  backWall.receiveShadow = true;
  group.add(backWall);
  // 뒷벽 대형 실사 사진 (액자) — 카운터 뒤
  const muralTex = tex.load(A('cafe-interior-a.jpg'));
  const MW = 5.4, MH = 2.35;
  const mural = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshBasicMaterial({ map: muralTex }));
  mural.position.set(-2.6, 2.62, -D / 2 + 0.13);
  group.add(mural);
  const muralFrame = new THREE.Mesh(new THREE.BoxGeometry(MW + 0.16, MH + 0.16, 0.06), std('#3a2617', { rough: 0.8 }));
  muralFrame.position.set(-2.6, 2.62, -D / 2 + 0.09);
  group.add(muralFrame);
  // 뒷벽 오른쪽 실사 사진 액자 (작게)
  const mural2 = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.7), new THREE.MeshBasicMaterial({ map: tex.load(A('coffee-cup.jpg')) }));
  mural2.position.set(5.9, 2.75, -D / 2 + 0.13);
  group.add(mural2);
  const mural2Frame = new THREE.Mesh(new THREE.BoxGeometry(2.66, 1.86, 0.06), std('#3a2617', { rough: 0.8 }));
  mural2Frame.position.set(5.9, 2.75, -D / 2 + 0.09);
  group.add(mural2Frame);

  // 왼쪽 벽: 큰 창 (서울 거리 사진 + 햇살)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, H, D), plainWall);
  leftWall.position.set(-W / 2, H / 2, 0);
  leftWall.receiveShadow = true;
  group.add(leftWall);
  const streetTex = tex.load(A('seoul-street.jpg'));
  const winW = 5.4, winH = 2.5;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), new THREE.MeshBasicMaterial({ map: streetTex }));
  win.rotation.y = Math.PI / 2;
  win.position.set(-W / 2 + 0.11, 2.1, 0.6);
  group.add(win);
  // 창틀
  const frameMat = std('#4a3324', { rough: 0.6 });
  const frameThick = 0.09;
  [[0, winH / 2], [0, -winH / 2]].forEach(([x, y]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, frameThick, winW), frameMat);
    bar.position.set(-W / 2 + 0.16, 2.1 + y, 0.6); group.add(bar);
  });
  [-winW / 2, 0, winW / 2].forEach((dx) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, winH, frameThick), frameMat);
    bar.position.set(-W / 2 + 0.16, 2.1, 0.6 + dx); group.add(bar);
  });
  // 햇살 빛줄기 (반투명 애디티브 평면)
  const beamMat = new THREE.MeshBasicMaterial({ color: '#ffe6b8', transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 7.5), beamMat.clone());
    beam.material.opacity = 0.055 + i * 0.012;
    beam.position.set(-W / 2 + 2.6 + i * 0.55, 1.55, 0.6 + (i - 1.5) * 1.15);
    beam.rotation.set(0, Math.PI / 2, -0.62);
    group.add(beam);
    updaters.push((dt, t) => { beam.material.opacity = (0.05 + i * 0.012) * (0.82 + Math.sin(t * 0.55 + i) * 0.18); });
  }

  // 오른쪽 벽 + 출구 EXIT 문
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, H, D), wallMatSide);
  rightWall.position.set(W / 2, H / 2, 0);
  rightWall.receiveShadow = true;
  group.add(rightWall);
  // 오른쪽 벽 실사 사진 프레임 2개
  ['cafe-interior-b.jpg', 'cafe-interior-d.jpg'].forEach((f, i) => {
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.7), new THREE.MeshBasicMaterial({ map: tex.load(A(f)) }));
    pf.rotation.y = -Math.PI / 2;
    pf.position.set(W / 2 - 0.11, 2.05, -3.0 + i * 3.2);
    group.add(pf);
    const pfr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.84, 2.44), std('#3a2617', { rough: 0.8 }));
    pfr.position.set(W / 2 - 0.07, 2.05, -3.0 + i * 3.2);
    group.add(pfr);
  });

  // 앞벽 (z = +D/2) — 창가 시트 + 유리창
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.2), wallMatSide);
  frontWall.position.set(0, H / 2, D / 2);
  group.add(frontWall);
  // 앞벽 통유리 (서울 카페 창가 사진) + 창틀
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 2.5), new THREE.MeshBasicMaterial({ map: tex.load(A('cafe-interior-e.jpg')) }));
  frontGlass.position.set(-1.6, 2.15, D / 2 - 0.11);
  frontGlass.rotation.y = Math.PI;
  group.add(frontGlass);
  [[-1.6, 2.15 + 1.3], [-1.6, 2.15 - 1.3]].forEach(([x, y]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.1, 0.14), frameMat);
    bar.position.set(x, y, D / 2 - 0.14); group.add(bar);
  });
  [-4.7, -1.6, 1.5].forEach((x) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.6, 0.14), frameMat);
    bar.position.set(x, 2.15, D / 2 - 0.14); group.add(bar);
  });
  // 앞벽 사진 액자 + 스탠딩 테이블 + 옷걸이
  const frontPhoto = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.7), new THREE.MeshBasicMaterial({ map: tex.load(A('cafe-interior-b.jpg')) }));
  frontPhoto.position.set(4.4, 2.2, D / 2 - 0.17);
  frontPhoto.rotation.y = Math.PI;
  group.add(frontPhoto);
  const frontPhotoFrame = new THREE.Mesh(new THREE.BoxGeometry(2.56, 1.86, 0.06), std('#3a2617', { rough: 0.8 }));
  frontPhotoFrame.position.set(4.4, 2.2, D / 2 - 0.1);
  group.add(frontPhotoFrame);
  [[2.4, 4.6], [6.0, 2.4]].forEach(([x, z]) => {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 20), std('#8a5f38', { rough: 0.7 }));
    st.position.set(x, 1.05, z); st.castShadow = true; group.add(st);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 1.02, 10), std('#3a2b20', { rough: 0.5, metal: 0.35 }));
    p2.position.set(x, 0.52, z); group.add(p2);
    // ☕ 2026-12-29 cafefix1: 시작부터 테이블 위에 커피잔이 놓여 있으면 "주문해서 받아온다"는 느낌이 안 살아서
    //   장식용 컵은 치우고 작은 냄킨·메뉴 카드로 바꿨다. 커피잔은 주문 후에만 생긴다.
    const menuCard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.22), std('#fff7e8', { rough: 0.8 }));
    menuCard.position.set(x + 0.12, 1.086, z - 0.08); menuCard.rotation.y = 0.35; group.add(menuCard);
  });
  // 옷걸이 (문 옆)
  const rack = new THREE.Group();
  rack.position.set(6.9, 0, D / 2 - 0.7);
  group.add(rack);
  const rackPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.75, 8), std('#2f2a24', { rough: 0.4, metal: 0.5 }));
  rackPole.position.y = 0.87; rack.add(rackPole);
  const rackTop = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), std('#2f2a24', { rough: 0.4, metal: 0.5 }));
  rackTop.rotation.z = Math.PI / 2; rackTop.position.y = 1.72; rack.add(rackTop);

  // 천장
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std('#f3ece2', { rough: 1 }));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  group.add(ceiling);
  // 천장 매입 조명
  for (let ix = -2; ix <= 2; ix++) for (let iz = -2; iz <= 2; iz++) {
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), new THREE.MeshBasicMaterial({ color: '#fff3d6' }));
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(ix * 2.8, H - 0.02, iz * 2.3);
    group.add(lamp);
  }

  // ---------- 카운터 ----------
  const counterGroup = new THREE.Group();
  counterGroup.position.set(-2.2, 0, -4.3);
  group.add(counterGroup);
  const woodTex = tex.load(A('wood.jpg'), { repeat: [2, 1] });
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55, metalness: 0.04 });
  const counterBody = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.02, 1.1), woodMat);
  counterBody.position.set(0, 0.51, 0);
  counterBody.castShadow = counterBody.receiveShadow = true;
  counterGroup.add(counterBody);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.1, 1.3), std('#e9d9c0', { rough: 0.42 }));
  counterTop.position.set(0, 1.07, 0);
  counterTop.castShadow = true;
  counterGroup.add(counterTop);
  // 카운터 앞 장식 패널(사진)
  const panelTex = tex.load(A('barista.jpg'));
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.78), new THREE.MeshBasicMaterial({ map: panelTex }));
  panel.position.set(1.9, 0.52, 0.57);
  counterGroup.add(panel);

  // 에스프레소 머신 (3D + 실사 패널)
  const esp = new THREE.Group();
  esp.position.set(-1.0, 1.12, 0);
  counterGroup.add(esp);
  const espTex = tex.load(A('espresso.jpg'));
  const espBody = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.66, 0.5), new THREE.MeshStandardMaterial({ map: espTex, roughness: 0.42, metalness: 0.35 }));
  espBody.position.y = 0.33; espBody.castShadow = true;
  esp.add(espBody);
  esp.add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.07, 0.55), std('#c9c4bd', { rough: 0.3, metal: 0.7 })).translateY(0.69));
  for (const dx of [-0.3, 0.3]) {
    const portafilter = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 8), std('#2b2b2b', { rough: 0.4, metal: 0.5 }));
    portafilter.position.set(dx, 0.16, 0.3); esp.add(portafilter);
    const cupSmall = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.08, 12), std('#ffffff', { rough: 0.3 }));
    cupSmall.position.set(dx, 0.05, 0.31); esp.add(cupSmall);
  }
  // 스팀 노브
  for (const dx of [-0.55, 0.55]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 6), std('#d8d4cc', { rough: 0.3, metal: 0.8 }));
    rod.position.set(dx, 0.3, 0.28); rod.rotation.z = dx > 0 ? 0.4 : -0.4; esp.add(rod);
  }

  // 케이크 쇼케이스 (유리 진열장 + 케이크)
  const showcase = new THREE.Group();
  showcase.position.set(1.7, 1.12, 0.05);
  counterGroup.add(showcase);
  showcase.add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.7), std('#f0e6d6', { rough: 0.4 })).translateY(0.03));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 0.7), new THREE.MeshPhysicalMaterial({ color: '#dff1ff', transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0, transmission: 0.6 }));
  glass.position.y = 0.3;
  showcase.add(glass);
  const cakeColors = ['#ffd9a8', '#ffb3c7', '#c8a06a', '#ffe9c9'];
  for (let i = 0; i < 4; i++) {
    const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 14), std(cakeColors[i], { rough: 0.85 }));
    cake.position.set(-0.52 + i * 0.35, 0.12, 0.02);
    showcase.add(cake);
  }

  // 컵 진열 + 메뉴판 지지대
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.1, 12), std(i % 2 ? '#f7f3ec' : '#e9c9a3', { rough: 0.4 }));
    c.position.set(-2.9 + i * 0.16, 1.17, 0.05);
    counterGroup.add(c);
  }

  // ---------- 한국어 메뉴판 (캔버스 텍스처) ----------
  const menuTex = canvasTex(1024, 620, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2b1b11'); g.addColorStop(1, '#1b110a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#3a2617'; roundRect(ctx, 18, 18, w - 36, h - 36, 26); ctx.fill();
    ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = 6; roundRect(ctx, 30, 30, w - 60, h - 60, 22); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd98b';
    ctx.font = '900 66px "Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    ctx.fillText('☕  메 뉴 판', w / 2, 108);
    ctx.font = '700 30px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillStyle = '#e8c9a0';
    ctx.fillText('MALMUN CLICK CAFÉ  ·  서울', w / 2, 156);
    const items = [
      ['아메리카노', '4,500'], ['카페 라떼', '5,000'], ['바닐라 라떼', '5,500'],
      ['아이스 아메리카노', '4,800'], ['딸기 주스', '5,500'], ['치즈 케이크', '6,500'],
      ['크루아상', '4,000'], ['생수', '1,500'],
    ];
    ctx.textAlign = 'left'; ctx.font = '800 38px "Noto Sans KR","Malgun Gothic",sans-serif';
    items.forEach(([nm, price], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 88 + col * 450, y = 232 + row * 92;
      ctx.fillStyle = i % 2 ? '#f7e8d2' : '#fff4e2';
      ctx.fillText(nm, x, y);
      ctx.fillStyle = '#ffcf5a';
      ctx.textAlign = 'right';
      ctx.fillText(price + '원', x + 360, y);
      ctx.textAlign = 'left';
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9a06a'; ctx.font = '700 26px sans-serif';
    ctx.fillText('주문은 카운터에서 · Wi-Fi: malmun_cafe · 화장실은 오른쪽', w / 2, h - 46);
  });
  const menuBoard = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.06), new THREE.MeshBasicMaterial({ map: menuTex }));
  menuBoard.position.set(2.6, 2.95, -D / 2 + 0.14);
  group.add(menuBoard);
  const menuFrame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.26, 0.08), std('#3a2617', { rough: 0.8 }));
  menuFrame.position.set(2.6, 2.95, -D / 2 + 0.08);
  group.add(menuFrame);
  // 메뉴판 스포트 조명
  const menuSpot = new THREE.SpotLight('#fff0cc', 30, 8, 0.62, 0.5, 1.6);
  menuSpot.position.set(2.6, 3.9, -D / 2 + 1.6);
  menuSpot.target.position.set(2.6, 2.95, -D / 2);
  group.add(menuSpot, menuSpot.target);

  // ---------- 선반 + 화분 ----------
  for (let i = 0; i < 2; i++) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.07, 0.34), std('#6b4726', { rough: 0.7 }));
    shelf.position.set(-6.6, 2.4 + i * 0.72, -D / 2 + 0.28);
    group.add(shelf);
    for (let j = 0; j < 4; j++) {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 10), std(j % 2 ? '#c9a06a' : '#8aa87f', { rough: 0.6 }));
      jar.position.set(-7.4 + j * 0.5, 2.4 + i * 0.72 + 0.15, -D / 2 + 0.28);
      group.add(jar);
    }
  }
  // 화분 2개
  [[-6.4, 0, 4.6], [5.4, 0, -3.2]].forEach(([x, , z]) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.42, 14), std('#a9622f', { rough: 0.9 }));
    pot.position.set(x, 0.21, z); pot.castShadow = true; group.add(pot);
    const leafMat = std('#3f8a4f', { rough: 0.85 });
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), leafMat);
      leaf.scale.set(1, 0.35, 1.5);
      leaf.position.set(x + Math.cos(i * 1.05) * 0.22, 0.56 + (i % 3) * 0.1, z + Math.sin(i * 1.05) * 0.22);
      leaf.rotation.y = i * 1.05;
      group.add(leaf);
    }
  });

  // ---------- 테이블 · 의자 ----------
  const tableGroup = new THREE.Group();
  group.add(tableGroup);
  const tableSpots = [[-4.1, 2.0], [-1.9, 1.2], [-6.0, -0.4], [-4.4, 4.4], [-1.4, 4.2], [-3.2, -2.4]];
  const chairs = [];
  const chairSpots = [];   // 정밀 착석 좌표 (좌판 높이·테이블 정면 방향)
  const tableObstacles = [];
  tableSpots.forEach(([x, z], idx) => {
    tableObstacles.push({ x, z, r: 0.72 });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.07, 24), woodMat);
    top.position.set(x, 0.76, z); top.castShadow = top.receiveShadow = true;
    tableGroup.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.74, 10), std('#3a2b20', { rough: 0.6, metal: 0.3 }));
    leg.position.set(x, 0.37, z); leg.castShadow = true;
    tableGroup.add(leg);
    // ☕ 2026-12-29 cafefix1: 테이블 위 기본 커피잔·케이크 접시 제거 — 빈 테이블에서 시작하고,
    //   카운터에서 주문해 받은 커피가 이 테이블 위에 놓인다(addCoffeeCup).
    // 의자 2개 (등받이가 바깥쪽 → 사람은 테이블 정면을 바라보고 앉음)
    [[0.86, 0], [-0.86, 0]].forEach(([dx, dz], ci) => {
      const ch = new THREE.Group();
      ch.position.set(x + dx, 0, z + dz);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.46), std('#7a5232', { rough: 0.8 }));
      seat.position.y = 0.45; seat.castShadow = true; ch.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.07), std('#7a5232', { rough: 0.8 }));
      back.position.set(0, 0.72, 0.2); back.castShadow = true; ch.add(back);
      [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].forEach(([lx, lz]) => {
        const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 6), std('#3a2b20', { rough: 0.5, metal: 0.3 }));
        l.position.set(lx, 0.22, lz); ch.add(l);
      });
      // dx>0(오른쪽 의자) → 테이블(-x)을 바라봄 (yaw -π/2), dx<0 → +x 를 바라봄 (yaw +π/2)
      ch.rotation.y = dx > 0 ? Math.PI / 2 : -Math.PI / 2;
      tableGroup.add(ch);
      chairs.push(ch);
      chairSpots.push({
        id: `chair-${idx}${dx > 0 ? 'e' : 'w'}`, kind: 'seat',
        x: x + dx, z: z + dz, y: 0, seatY: 0.485,
        faceYaw: dx > 0 ? -Math.PI / 2 : Math.PI / 2,
        tableX: x, tableZ: z, label: '의자', emoji: '🪑',
      });
    });
  });

  // 창가 바 좌석 (높은 스툴 — 좌판 y=0.75, 창문 쪽(-x)을 바라봄) + 창가 바 테이블 선반
  const WIN_BAR_Y = 0.96;
  const winBar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 5.4), std('#8a5f38', { rough: 0.65 }));
  winBar.position.set(-7.32, WIN_BAR_Y - 0.03, 0.75); winBar.castShadow = winBar.receiveShadow = true;
  group.add(winBar);
  [-1.4, 0.1, 1.6, 2.9].forEach((bz) => {
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.05), std('#3a2b20', { rough: 0.5, metal: 0.4 }));
    br.position.set(-7.3, WIN_BAR_Y - 0.1, bz); group.add(br);
  });
  const stoolSpots = [];
  for (let i = 0; i < 4; i++) {
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.06, 16), std('#6b4726', { rough: 0.7 }));
    stool.position.set(-W / 2 + 1.05, 0.72, -1.2 + i * 1.3); stool.castShadow = true;
    group.add(stool);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.7, 8), std('#3a2b20', { rough: 0.4, metal: 0.4 }));
    pole.position.set(-W / 2 + 1.05, 0.36, -1.2 + i * 1.3);
    group.add(pole);
    stoolSpots.push({
      id: `stool-${i}`, kind: 'seat', tag: 'window',
      x: -W / 2 + 1.05, z: -1.2 + i * 1.3, y: 0, seatY: 0.75,
      faceYaw: -Math.PI / 2, label: '창가 의자', emoji: '🪟',
      barX: -7.25, barY: WIN_BAR_Y, barZ: -1.2 + i * 1.3,
    });
  }

  // ---------- 출구 EXIT 문 ----------
  const exitGroup = new THREE.Group();
  exitGroup.position.set(5.4, 0, -D / 2 + 0.22);
  exitGroup.rotation.y = Math.PI / 2;
  group.add(exitGroup);
  // 문틀
  const doorFrameMat = std('#3b2a1c', { rough: 0.55 });
  const dfTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 1.7), doorFrameMat);
  dfTop.position.set(0, 2.6, 0); exitGroup.add(dfTop);
  [-0.85, 0.85].forEach((dz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.6, 0.16), doorFrameMat);
    post.position.set(0, 1.3, dz); exitGroup.add(post);
  });
  // 문짝 (경첩 회전)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0, 0, -0.72);
  exitGroup.add(doorPivot);
  const doorMat = std('#8d6540', { rough: 0.6 });
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.5, 1.44), doorMat);
  door.position.set(0, 1.25, 0.72);
  door.castShadow = true;
  doorPivot.add(door);
  // 손잡이
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), std('#d8c8a8', { rough: 0.25, metal: 0.85 }));
  handle.rotation.x = Math.PI / 2;
  handle.position.set(-0.1, 1.1, 1.28);
  doorPivot.add(handle);
  // 유리창 (문 위쪽)
  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: tex.load(A('seoul-street.jpg')), transparent: true, opacity: 0.85 }));
  doorGlass.rotation.y = -Math.PI / 2;
  doorGlass.position.set(-0.06, 1.75, 0.72);
  doorPivot.add(doorGlass);
  // EXIT 사인 + 잠금 표시
  const exitSignTex = canvasTex(512, 200, (ctx, w, h) => {
    ctx.fillStyle = '#0e1a12'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#25e086'; ctx.font = '900 96px system-ui,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('EXIT', w / 2, h / 2 + 4);
    ctx.fillStyle = '#25e086'; ctx.globalAlpha = 0.25;
    ctx.fillRect(16, 16, w - 32, h - 32); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#25e086'; ctx.lineWidth = 6; ctx.strokeRect(16, 16, w - 32, h - 32);
  });
  const exitSign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.58), new THREE.MeshBasicMaterial({ map: exitSignTex }));
  exitSign.rotation.y = -Math.PI / 2;
  exitSign.position.set(-0.15, 2.92, 0);
  exitGroup.add(exitSign);
  const exitGlow = new THREE.PointLight('#28ff9a', 0, 5, 2);
  exitGlow.position.set(-0.6, 2.4, 0);
  exitGroup.add(exitGlow);
  const exitLockSprite = labelSprite('🔒 잠김', { bg: 'rgba(120,20,20,.9)', color: '#fff', size: 40 });
  exitLockSprite.position.set(-0.6, 1.6, 0.75);
  exitGroup.add(exitLockSprite);
  // 바닥 매트
  const mat0 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), std('#5b4636', { rough: 0.95 }));
  mat0.rotation.x = -Math.PI / 2; mat0.position.set(-0.9, 0.014, 0); mat0.rotation.z = Math.PI / 2;
  exitGroup.add(mat0);

  // ---------- 회전 사인 · 팬 ----------
  const spinSign = new THREE.Group();
  spinSign.position.set(-4.6, 3.35, -1.6);
  group.add(spinSign);
  const spinTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#ffd98b'); g.addColorStop(1, '#c98a3e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a2f1a'; ctx.lineWidth = 14; ctx.stroke();
    ctx.fillStyle = '#3a2312'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 92px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillText('OPEN', w / 2, h / 2 - 30);
    ctx.font = '800 58px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillText('영업 중', w / 2, h / 2 + 60);
  });
  const spinFace = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: spinTex, transparent: true, side: THREE.DoubleSide }));
  spinSign.add(spinFace);
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 6), std('#4a4038', { rough: 0.4, metal: 0.6 }));
  wire.position.set(0, 1.05, 0);
  spinSign.add(wire);
  updaters.push((dt, t) => { spinSign.rotation.y += dt * 0.9; spinSign.position.y = 3.35 + Math.sin(t * 1.1) * 0.04; });

  // 천장 팬
  const fan = new THREE.Group();
  fan.position.set(0.6, H - 0.3, 0.4);
  group.add(fan);
  const fanRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), std('#4a4038', { rough: 0.5, metal: 0.5 }));
  fanRod.position.y = 0.3; fan.add(fanRod);
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.09, 12), std('#3a2b20', { rough: 0.5 }));
  fan.add(fanHub);
  const bladeGroup = new THREE.Group();
  fan.add(bladeGroup);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.18), std('#8d6540', { rough: 0.6 }));
    blade.position.set(0, -0.02, 0);
    const pivot = new THREE.Group();
    pivot.rotation.y = (i * Math.PI) / 2;
    blade.position.x = 0.5;
    pivot.add(blade);
    bladeGroup.add(pivot);
  }
  updaters.push((dt) => { bladeGroup.rotation.y += dt * 1.5; });

  // 펜던트 조명 (테이블 위)
  [[-4.1, 2.0], [-1.9, 1.2], [-6.0, -0.4]].forEach(([x, z]) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.1, 5), std('#2b2b2b', { rough: 0.5 }));
    cord.position.set(x, H - 0.55, z); group.add(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.28, 16, 1, true), std('#2f2a24', { rough: 0.5, side: THREE.DoubleSide }));
    shade.position.set(x, H - 1.15, z); group.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffe9b8' }));
    bulb.position.set(x, H - 1.24, z); group.add(bulb);
    const pl = new THREE.PointLight('#ffd79a', 9, 6.5, 2);
    pl.position.set(x, H - 1.3, z); group.add(pl);
  });

  // ---------- 커피 김 파티클 ----------
  // ☕ 2026-12-29 cafefix1: 테이블 위 커피잔이 없어졌으므로 김은 에스프레소 머신에서만 피어오른다.
  //   주문해 받은 커피잔을 테이블에 놓으면 addCoffeeCup 이 그 컵 위로 따뜻한 김을 따로 띄운다.
  const steamSpots = [new THREE.Vector3(-3.2, 1.55, -4.35)]; // 에스프레소 머신 스팀

  const steamTex = canvasTex(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,.85)');
    g.addColorStop(0.5, 'rgba(255,250,240,.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  const steamCount = 16;
  const steamGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(steamCount * 3);
  const sMeta = [];
  for (let i = 0; i < steamCount; i++) {
    const spot = steamSpots[i % steamSpots.length];
    sMeta.push({ spot, life: Math.random(), speed: 0.35 + Math.random() * 0.35, wobble: Math.random() * 6.28, drift: (Math.random() - 0.5) * 0.12 });
    sPos[i * 3] = spot.x; sPos[i * 3 + 1] = spot.y; sPos[i * 3 + 2] = spot.z;
  }
  steamGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const steamMat = new THREE.PointsMaterial({ map: steamTex, size: 0.3, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, color: '#fff6e8' });
  const steam = new THREE.Points(steamGeo, steamMat);
  group.add(steam);
  updaters.push((dt, t) => {
    const arr = steamGeo.attributes.position.array;
    for (let i = 0; i < steamCount; i++) {
      const m = sMeta[i];
      m.life += dt * m.speed;
      if (m.life > 1) m.life -= 1;
      const l = m.life;
      arr[i * 3] = m.spot.x + Math.sin(t * 1.3 + m.wobble) * 0.06 * l + m.drift * l;
      arr[i * 3 + 1] = m.spot.y + l * 1.15;
      arr[i * 3 + 2] = m.spot.z + Math.cos(t * 1.1 + m.wobble) * 0.06 * l;
    }
    steamGeo.attributes.position.needsUpdate = true;
    steamMat.opacity = 0.5;
  });

  // ---------- 창밖 먼지(빛 입자) ----------
  const dustCount = 90;
  const dustGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(dustCount * 3);
  const dMeta = [];
  for (let i = 0; i < dustCount; i++) {
    dMeta.push({ x: -W / 2 + 0.6 + Math.random() * 6, y: 0.6 + Math.random() * 2.6, z: -3 + Math.random() * 7, ph: Math.random() * 6.28, sp: 0.15 + Math.random() * 0.25 });
    dPos[i * 3] = dMeta[i].x; dPos[i * 3 + 1] = dMeta[i].y; dPos[i * 3 + 2] = dMeta[i].z;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: '#fff0cf', size: 0.045, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending });
  const dust = new THREE.Points(dustGeo, dustMat);
  group.add(dust);
  updaters.push((dt, t) => {
    const arr = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      const m = dMeta[i];
      arr[i * 3 + 1] = m.y + Math.sin(t * m.sp + m.ph) * 0.35;
      arr[i * 3] = m.x + Math.cos(t * m.sp * 0.7 + m.ph) * 0.25;
    }
    dustGeo.attributes.position.needsUpdate = true;
  });

  // ---------- 출구 상태 ----------
  let exitOpen = false;
  let doorAngle = 0;
  function setExitOpen(open) {
    exitOpen = open;
    exitLockSprite.visible = !open;
    exitGlow.intensity = open ? 22 : 0;
    exitSign.material.color.set(open ? '#ffffff' : '#8a8a8a');
    if (open) {
      exitLockSprite.material.map?.dispose?.();
    }
  }
  updaters.push((dt) => {
    const targetAngle = exitOpen ? -1.15 : 0;
    doorAngle += (targetAngle - doorAngle) * Math.min(1, dt * 3.4);
    doorPivot.rotation.y = doorAngle;
  });

  // ---------- 정밀 이동 좌표(spots) · 장애물(obstacles) 등록 ----------
  // ☕ 2026-12-26 — 💬 토크 테이블 스테이션 표시 (홈 카페 카드 [토크 테이블] 배지 · 플레이 상단 [💬 토크 테이블] 버튼 → #/talk)
  // 2026-12-28: 모바일 3D 화면 가운데서 아바타를 가리던 큰 라벨 → 작고 높게(천장 쪽) 축소
  {
    const talkRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.64, 36), new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
    talkRing.rotation.x = -Math.PI / 2; talkRing.position.set(-1.9, 0.03, 2.05); group.add(talkRing);
    const talkSign = labelSprite('💬 토크 테이블', { size: 30, bg: 'rgba(70,40,16,.9)', color: '#fff4d6', border: 'rgba(255,210,110,.9)', pad: 14 });
    talkSign.scale.multiplyScalar(0.62);
    talkSign.position.set(-1.9, 2.5, 1.2); group.add(talkSign);
    updaters.push((dt, t) => { talkRing.material.opacity = 0.68 + 0.26 * Math.sin(t * 3); });
  }
  const standSpots = [
    { id: 'counter', kind: 'stand', x: -2.2, z: -2.95, y: 0, faceYaw: Math.PI, label: '카운터', emoji: '☕' },
    { id: 'menu', kind: 'stand', x: 2.6, z: -4.55, y: 0, faceYaw: Math.PI, label: '메뉴판', emoji: '📋' },
    { id: 'pickup', kind: 'stand', x: 0.55, z: -2.95, y: 0, faceYaw: Math.PI, label: '픽업대', emoji: '🥤' },
    { id: 'window', kind: 'stand', x: -5.65, z: 0.75, y: 0, faceYaw: -Math.PI / 2, label: '창가', emoji: '🪟' },
    { id: 'exit', kind: 'stand', x: 5.25, z: -4.55, y: 0, faceYaw: Math.atan2(5.4 - 5.25, -D / 2 + 0.22 - (-4.55)), label: '출구', emoji: '🚪' },
    { id: 'table', kind: 'stand', x: -1.9, z: 2.05, y: 0, faceYaw: Math.PI, label: '테이블', emoji: '🪑' },
  ];
  const spots = [...chairSpots, ...stoolSpots, ...standSpots];
  const obstacles = [
    ...tableObstacles,
    // 카운터 (x -5.4..1.0, z -4.85..-3.75)
    { x: -4.4, z: -4.3, r: 0.95 }, { x: -2.2, z: -4.3, r: 0.95 }, { x: 0.0, z: -4.3, r: 0.95 },
    // 화분 · 스탠딩 테이블
    { x: -6.4, z: 4.6, r: 0.5 }, { x: 5.4, z: -3.2, r: 0.55 },
    { x: 2.4, z: 4.6, r: 0.55 }, { x: 6.0, z: 2.4, r: 0.55 },
    // 옷걸이
    { x: 6.9, z: 5.6, r: 0.45 },
  ];
  const walkBounds = { minX: -7.0, maxX: 7.0, minZ: -5.5, maxZ: 5.5 };

  // ---------- ☕ 주문 후 생기는 커피잔 (손에 들고 오다가 테이블/창가 바에 놓으면 여기에 만든다) ----------
  const coffees = [];
  const TABLE_TOP_Y = 0.795; // 테이블 상판 윗면 (원통 y=0.76 · 두께 0.07)
  const cupSteamTex = canvasTex(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,.9)');
    g.addColorStop(0.5, 'rgba(255,250,240,.38)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  function addCoffeeCup({ x, y = TABLE_TOP_Y, z, ice = false, sparkle = true } = {}) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    group.add(g);
    // 받침 접시 + 컵 + 커피 + 손잡이 (가벼운 원통 4개 — 성능 부담 0)
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.098, 0.012, 20), std('#f4efe6', { rough: 0.3 }));
    saucer.position.y = 0.006; g.add(saucer);
    const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.042, 0.105, 18), std('#ffffff', { rough: 0.22 }));
    cupBody.position.y = 0.012 + 0.0525; cupBody.castShadow = true; g.add(cupBody);
    const surfCol = ice ? '#c98a52' : '#5a3216';
    const sur = new THREE.Mesh(new THREE.CircleGeometry(0.046, 16), std(surfCol, { rough: 0.3 }));
    sur.rotation.x = -Math.PI / 2; sur.position.y = 0.114; g.add(sur);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.005, 6, 20), std('#ffffff', { rough: 0.25 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.1165; g.add(rim);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 6, 14, Math.PI * 1.35), std('#ffffff', { rough: 0.25 }));
    handle.position.set(0.06, 0.066, 0); handle.rotation.y = Math.PI / 2; g.add(handle);
    if (ice) {
      for (const [ix, iz, ry] of [[-0.012, 0.008, 0.3], [0.014, -0.01, 0.9]]) {
        const cube = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.02, 0.026), new THREE.MeshStandardMaterial({ color: '#eaf6ff', transparent: true, opacity: 0.75, roughness: 0.1 }));
        cube.position.set(ix, 0.118, iz); cube.rotation.y = ry; g.add(cube);
      }
    }
    // 따뜻한 김 — 컵 위로 6개 입자 (뜨거운 커피만)
    let steamFn = null;
    if (!ice) {
      const N = 6;
      const sg = new THREE.BufferGeometry();
      const sp = new Float32Array(N * 3);
      const meta = [];
      for (let i = 0; i < N; i++) {
        meta.push({ life: i / N, sp: 0.32 + Math.random() * 0.2, wb: Math.random() * 6.28 });
        sp[i * 3] = x; sp[i * 3 + 1] = y + 0.13; sp[i * 3 + 2] = z;
      }
      sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
      const sm = new THREE.PointsMaterial({ map: cupSteamTex, size: 0.17, transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending, color: '#fff8ec' });
      const pts = new THREE.Points(sg, sm);
      pts.renderOrder = 5;
      group.add(pts);
      steamFn = (dt, t) => {
        const a = sg.attributes.position.array;
        for (let i = 0; i < N; i++) {
          const m = meta[i];
          m.life += dt * m.sp; if (m.life > 1) m.life -= 1;
          const l = m.life;
          a[i * 3] = x + Math.sin(t * 1.4 + m.wb) * 0.05 * l;
          a[i * 3 + 1] = y + 0.13 + l * 0.5;
          a[i * 3 + 2] = z + Math.cos(t * 1.2 + m.wb) * 0.05 * l;
        }
        sg.attributes.position.needsUpdate = true;
        sm.opacity = 0.5 + Math.sin(t * 2.1) * 0.08;
      };
      updaters.push(steamFn);
    }
    // ✨ 놓는 순간 반짝 — 바닥 링이 퍼지며 사라짐
    let ring = null; let ringFn = null;
    if (sparkle) {
      ring = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.16, 28), new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + 0.02, z); ring.renderOrder = 21;
      group.add(ring);
      let rt = 0;
      ringFn = (dt) => {
        rt += dt; const k = Math.min(1, rt / 0.8);
        ring.scale.setScalar(1 + k * 3.2);
        ring.material.opacity = (1 - k) * 0.9;
        if (k >= 1) {
          ring.visible = false; ring.material.opacity = 0;
          const i1 = updaters.indexOf(ringFn); if (i1 >= 0) updaters.splice(i1, 1);
          ringFn = null;
        }
      };
      updaters.push(ringFn);
    }
    const handleObj = {
      group: g, x, y, z, ice,
      dispose() {
        group.remove(g);
        if (steamFn) { const i = updaters.indexOf(steamFn); if (i >= 0) updaters.splice(i, 1); steamFn = null; }
        if (ringFn) { const i = updaters.indexOf(ringFn); if (i >= 0) updaters.splice(i, 1); ringFn = null; }
        g.traverse((o) => { if (o.isMesh) { o.geometry?.dispose?.(); o.material?.dispose?.(); } });
        const ci = coffees.indexOf(handleObj); if (ci >= 0) coffees.splice(ci, 1);
      },
    };
    coffees.push(handleObj);
    return handleObj;
  }
  function removeAllCoffeeCups() { [...coffees].forEach((c) => c.dispose()); }

  return {
    group, updaters, setExitOpen, isExitOpen: () => exitOpen,
    addCoffeeCup, removeAllCoffeeCups, coffees, tableTopY: TABLE_TOP_Y, windowBarY: WIN_BAR_Y,
    exitPosition: new THREE.Vector3(5.4, 0, -D / 2 + 1.5),
    center: new THREE.Vector3(0, 0, 0),
    bounds: { W, D, H },
    spots, obstacles, walkBounds,
    update(dt, t) { updaters.forEach((fn) => fn(dt, t)); },
  };
}
