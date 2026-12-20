// 말문클릭 3D 한국어 타운 — 공통 3D 실내 셸 (바닥 · 벽 · 천장 조명 · EXIT 문 · 먼지 입자)
// 편의점(conv) · 병원(hospital) · 지하철(subway) 3개 테마가 같은 규격(W 15.6 × D 12.6 × H 4.1)과
// 같은 EXIT 문 위치(뒤벽 오른쪽)를 쓰도록 카페(cafe.js)와 동일한 구조로 분리한 공통 빌더입니다.
import { THREE, canvasTex, labelSprite } from './engine.js';

const A = (f) => `./assets/${f}`;

export function std(color, opts = {}) {
  const { rough, metal, ...rest } = opts;
  return new THREE.MeshStandardMaterial({ color, roughness: rough ?? 0.75, metalness: metal ?? 0.03, ...rest });
}

// 타일 바닥 캔버스 텍스처 (실사 사진이 없는 실내용 — 가볍고 0원)
export function tileTexture(base = '#e9e4da', line = '#cfc7b8', size = 512, cells = 4) {
  return canvasTex(size, size, (ctx, w, h) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    const step = w / cells;
    for (let i = 0; i < cells; i++) {
      for (let j = 0; j < cells; j++) {
        // 은은한 타일 명암 차이
        ctx.fillStyle = `rgba(255,255,255,${((i + j) % 2) ? 0.10 : 0.0})`;
        ctx.fillRect(i * step, j * step, step, step);
      }
    }
    ctx.strokeStyle = line; ctx.lineWidth = 2;
    for (let i = 0; i <= cells; i++) {
      ctx.beginPath(); ctx.moveTo(i * step, 0); ctx.lineTo(i * step, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * step); ctx.lineTo(w, i * step); ctx.stroke();
    }
  }, { repeat: [8, 6] });
}

// 한글/영문 간판 캔버스 텍스처
export function signTexture(w, h, draw) {
  return canvasTex(w, h, draw);
}

export function buildRoomShell(scene, {
  tex,
  W = 15.6, D = 12.6, H = 4.1,
  floor = { color: '#e9e4da', line: '#cfc7b8' },
  wallBack = { color: '#f1ece3' },
  wallLeft = { color: '#eee8de' },
  wallRight = { color: '#eee8de' },
  wallFront = { color: '#eee8de' },
  ceilingColor = '#f5f2ec',
  exitColor = '#25e086',
  murals = [],            // [{ img, x, y, z, w, h, rotY, frame }]
  spots = [],             // 3D 스테이션 좌표 (테마가 채움)
  obstacles = [],
  walkBounds = { minX: -7.0, maxX: 7.0, minZ: -5.5, maxZ: 5.5 },
} = {}) {
  const group = new THREE.Group();
  scene.add(group);
  const updaters = [];
  const addUpdater = (fn) => { updaters.push(fn); return fn; };

  // ---------- 바닥 ----------
  let floorMat;
  if (floor.img) {
    const ft = tex.load(A(floor.img), { repeat: floor.repeat || [11, 9] });
    ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
    ft.repeat.set(...(floor.repeat || [11, 9]));
    floorMat = new THREE.MeshStandardMaterial({ map: ft, roughness: floor.rough ?? 0.62, metalness: 0.04 });
  } else {
    const t = tileTexture(floor.color || '#e9e4da', floor.line || '#cfc7b8', 512, floor.cells || 4);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...(floor.repeat || [7, 5.6]));
    floorMat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.66, metalness: 0.04 });
    if (floor.tint) floorMat.color.set(floor.tint);
  }
  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // ---------- 벽 4면 ----------
  const makeWallMat = (spec, repX, repY) => {
    if (spec.img) {
      const t = tex.load(A(spec.img), { repeat: [repX, repY] });
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repX, repY);
      return new THREE.MeshStandardMaterial({ map: t, roughness: spec.rough ?? 0.9 });
    }
    return std(spec.color || '#efe9de', { rough: 0.95 });
  };
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.2), makeWallMat(wallBack, 11, 2.8));
  backWall.position.set(0, H / 2, -D / 2); backWall.receiveShadow = true; group.add(backWall);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, H, D), makeWallMat(wallLeft, 9, 2.8));
  leftWall.position.set(-W / 2, H / 2, 0); leftWall.receiveShadow = true; group.add(leftWall);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, H, D), makeWallMat(wallRight, 9, 2.8));
  rightWall.position.set(W / 2, H / 2, 0); rightWall.receiveShadow = true; group.add(rightWall);
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.2), makeWallMat(wallFront, 11, 2.8));
  frontWall.position.set(0, H / 2, D / 2); frontWall.receiveShadow = true; group.add(frontWall);

  // 벽 하단 걸레받이(공통 마감)
  const baseMat = std('#cfc8bc', { rough: 0.8 });
  [[0, -D / 2 + 0.12, W], [-W / 2 + 0.12, 0, D], [W / 2 - 0.12, 0, D], [0, D / 2 - 0.12, W]].forEach(([x, z, len], i) => {
    const isSide = i === 1 || i === 2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(isSide ? 0.05 : len, 0.12, isSide ? len : 0.05), baseMat);
    b.position.set(x, 0.06, z); group.add(b);
  });

  // 실사 사진 머럴(액자)
  murals.forEach((m) => {
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.h), new THREE.MeshBasicMaterial({ map: tex.load(A(m.img)) }));
    pic.position.set(m.x, m.y, m.z); if (m.rotY) pic.rotation.y = m.rotY;
    group.add(pic);
    if (m.frame !== false) {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(m.w + 0.16, m.h + 0.16, 0.06), std(m.frameColor || '#3a3a3a', { rough: 0.8 }));
      fr.position.set(m.x, m.y, m.z); if (m.rotY) fr.rotation.y = m.rotY;
      // 액자 테두리는 사진보다 살짝 뒤로
      const eps = 0.045;
      fr.position.x += Math.sin(m.rotY || 0) * eps;
      fr.position.z += Math.cos(m.rotY || 0) * -eps * (Math.abs(m.rotY || 0) > 1 ? 1 : 1);
      fr.scale.set(1, 1, 1);
      group.add(fr);
    }
  });

  // ---------- 천장 ----------
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(ceilingColor, { rough: 1 }));
  ceiling.rotation.x = Math.PI / 2; ceiling.position.y = H; group.add(ceiling);
  // 천장 매입 조명 (은은한 원형)
  const lampMat = new THREE.MeshBasicMaterial({ color: '#fff7e6' });
  for (let ix = -2; ix <= 2; ix++) for (let iz = -2; iz <= 2; iz++) {
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.26, 18), lampMat);
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(ix * 2.8, H - 0.02, iz * 2.3);
    group.add(lamp);
  }
  // 실내 보조 조명 2개 (테마 색감에 맞춰 부드럽게 — 흰 벽이 날아가지 않게 낮게)
  const fillA = new THREE.PointLight('#ffffff', 8, 18, 2); fillA.position.set(2.5, 3.4, 1.5); group.add(fillA);
  const fillB = new THREE.PointLight('#ffffff', 5, 14, 2); fillB.position.set(-4.5, 3.0, -2.5); group.add(fillB);

  // ---------- 출구 EXIT 문 (뒤벽 오른쪽 · 카페와 동일 위치/동작) ----------
  const exitGroup = new THREE.Group();
  exitGroup.position.set(5.4, 0, -D / 2 + 0.22);
  exitGroup.rotation.y = Math.PI / 2;
  group.add(exitGroup);
  const doorFrameMat = std('#3b2a1c', { rough: 0.55 });
  const dfTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 1.7), doorFrameMat);
  dfTop.position.set(0, 2.6, 0); exitGroup.add(dfTop);
  [-0.85, 0.85].forEach((dz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.6, 0.16), doorFrameMat);
    post.position.set(0, 1.3, dz); exitGroup.add(post);
  });
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0, 0, -0.72);
  exitGroup.add(doorPivot);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.5, 1.44), std('#8d6540', { rough: 0.6 }));
  door.position.set(0, 1.25, 0.72); door.castShadow = true; doorPivot.add(door);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), std('#d8c8a8', { rough: 0.25, metal: 0.85 }));
  handle.rotation.x = Math.PI / 2; handle.position.set(-0.1, 1.1, 1.28); doorPivot.add(handle);
  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: tex.load(A('seoul-street.jpg')), transparent: true, opacity: 0.85 }));
  doorGlass.rotation.y = -Math.PI / 2; doorGlass.position.set(-0.06, 1.75, 0.72); doorPivot.add(doorGlass);

  const exitSignTex = canvasTex(512, 200, (ctx, w, h) => {
    ctx.fillStyle = '#0e1a12'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = exitColor; ctx.font = '900 96px system-ui,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('EXIT', w / 2, h / 2 + 4);
    ctx.fillStyle = exitColor; ctx.globalAlpha = 0.25;
    ctx.fillRect(16, 16, w - 32, h - 32); ctx.globalAlpha = 1;
    ctx.strokeStyle = exitColor; ctx.lineWidth = 6; ctx.strokeRect(16, 16, w - 32, h - 32);
  });
  const exitSign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.58), new THREE.MeshBasicMaterial({ map: exitSignTex }));
  exitSign.rotation.y = -Math.PI / 2; exitSign.position.set(-0.15, 2.92, 0); exitGroup.add(exitSign);
  const exitGlow = new THREE.PointLight('#28ff9a', 0, 5, 2);
  exitGlow.position.set(-0.6, 2.4, 0); exitGroup.add(exitGlow);
  const exitLockSprite = labelSprite('🔒 잠김', { bg: 'rgba(120,20,20,.9)', color: '#fff', size: 40 });
  exitLockSprite.position.set(-0.6, 1.6, 0.75); exitGroup.add(exitLockSprite);
  const mat0 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), std('#5b4636', { rough: 0.95 }));
  mat0.rotation.x = -Math.PI / 2; mat0.position.set(-0.9, 0.014, 0); mat0.rotation.z = Math.PI / 2; exitGroup.add(mat0);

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
  addUpdater((dt) => {
    const targetAngle = exitOpen ? -1.15 : 0;
    doorAngle += (targetAngle - doorAngle) * Math.min(1, dt * 3.4);
    doorPivot.rotation.y = doorAngle;
  });

  // ---------- 떠다니는 빛 입자 (생동감) ----------
  const dustCount = 70;
  const dustGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(dustCount * 3);
  const dMeta = [];
  for (let i = 0; i < dustCount; i++) {
    dMeta.push({ x: -W / 2 + 0.8 + Math.random() * (W - 1.6), y: 0.6 + Math.random() * 2.8, z: -D / 2 + 1 + Math.random() * (D - 2), ph: Math.random() * 6.28, sp: 0.12 + Math.random() * 0.22 });
    dPos[i * 3] = dMeta[i].x; dPos[i * 3 + 1] = dMeta[i].y; dPos[i * 3 + 2] = dMeta[i].z;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: '#ffffff', size: 0.04, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
  const dust = new THREE.Points(dustGeo, dustMat); group.add(dust);
  addUpdater((dt, t) => {
    const arr = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      const m = dMeta[i];
      arr[i * 3 + 1] = m.y + Math.sin(t * m.sp + m.ph) * 0.32;
      arr[i * 3] = m.x + Math.cos(t * m.sp * 0.7 + m.ph) * 0.2;
    }
    dustGeo.attributes.position.needsUpdate = true;
  });

  return {
    group, W, D, H,
    bounds: { W, D, H },
    addUpdater,
    setExitOpen, isExitOpen: () => exitOpen,
    exitPosition: new THREE.Vector3(5.4, 0, -D / 2 + 1.5),
    center: new THREE.Vector3(0, 0, 0),
    spots, obstacles, walkBounds,
    update(dt, t) { updaters.forEach((fn) => fn(dt, t)); },
  };
}

// 테마 3D 빌더가 공통으로 돌려주는 결과 객체 조립 (애니메이션은 shell.addUpdater 로 등록)
export function finalizeRoom({ shell, spots, obstacles, walkBounds }) {
  return {
    group: shell.group, updaters: [],
    setExitOpen: shell.setExitOpen, isExitOpen: shell.isExitOpen,
    exitPosition: shell.exitPosition, center: new THREE.Vector3(0, 0, 0),
    bounds: shell.bounds, spots, obstacles, walkBounds,
    update(dt, t) { shell.update(dt, t); },
  };
}
