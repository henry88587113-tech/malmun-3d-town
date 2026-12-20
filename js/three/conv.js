// 말문클릭 3D 한국어 타운 — 🏪 편의점 탈출 3D 공간 (계산대 · 진열대 · 냉장고 · 전자레인지 · ATM · 봉투대 · EXIT 문)
import { THREE, canvasTex, labelSprite, roundRect } from './engine.js';
import { buildRoomShell, finalizeRoom, std, signTexture } from './room-kit.js';

const A = (f) => `./assets/${f}`;
const D = 12.6, H = 4.1;

export function buildConv(scene, { tex, stations = {} } = {}) {
  const shell = buildRoomShell(scene, {
    tex,
    floor: { color: '#eff4ef', line: '#cfdcd2', cells: 4 },
    wallBack: { color: '#f5f8f4' },
    wallLeft: { color: '#eef3ee' },
    wallRight: { color: '#eef3ee' },
    wallFront: { color: '#f2f5f0' },
    ceilingColor: '#f7faf5',
    exitColor: '#25e086',
    murals: [
      // 오른쪽 벽 큰 창 (서울 거리 실사) — rotY -π/2
      { img: 'seoul-street.jpg', x: 7.68, y: 2.15, z: 0.6, w: 5.4, h: 2.5, rotY: -Math.PI / 2, frameColor: '#2f3a33' },
      // 앞벽 실사 액자 (편의점 분위기)
      { img: 'convenience-hero.jpg', x: 3.9, y: 2.35, z: 6.17, w: 4.2, h: 2.4, rotY: Math.PI, frameColor: '#2f3a33' },
    ],
  });
  const g = shell.group;
  const updaters = shell.addUpdater;

  // ---------- 바닥 초록 포인트 매트 (입구 쪽) ----------
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5), std('#bfe9cf', { rough: 0.95 }));
  mat.rotation.x = -Math.PI / 2; mat.position.set(0.8, 0.012, 2.1); mat.receiveShadow = true;
  g.add(mat);

  // ---------- 큰 간판 (뒤벽) : 말문 편의점 24시 ----------
  const brandTex = signTexture(1024, 180, (ctx, w, h) => {
    const grd = ctx.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#12a35c'); grd.addColorStop(1, '#0c7c45');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 78px "Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    ctx.fillText('🏪 말문 편의점', w / 2 - 90, h / 2 + 2);
    ctx.fillStyle = '#ffe066'; ctx.font = '900 64px system-ui,sans-serif';
    ctx.fillText('24시', w - 190, h / 2 + 2);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, h - 16, w, 16);
  });
  const brand = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 0.95), new THREE.MeshBasicMaterial({ map: brandTex }));
  brand.position.set(0.4, 3.42, -D / 2 + 0.14);
  g.add(brand);
  const brandFrame = new THREE.Mesh(new THREE.BoxGeometry(8.78, 1.1, 0.07), std('#0a5a33', { rough: 0.6 }));
  brandFrame.position.set(0.4, 3.42, -D / 2 + 0.09);
  g.add(brandFrame);

  // ---------- 계산대 (왼쪽 뒤) — world x -4.6 .. 1.4 ----------
  const cg = new THREE.Group();
  cg.position.set(-1.6, 0, -4.35);
  g.add(cg);
  const counterBody = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.0, 1.05), std('#eef3ec', { rough: 0.6 }));
  counterBody.position.y = 0.5; counterBody.castShadow = counterBody.receiveShadow = true;
  cg.add(counterBody);
  const counterStripe = new THREE.Mesh(new THREE.BoxGeometry(6.02, 0.16, 1.07), std('#12a35c', { rough: 0.55 }));
  counterStripe.position.y = 0.72; cg.add(counterStripe);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.09, 1.25), std('#d9e4db', { rough: 0.4 }));
  counterTop.position.y = 1.045; counterTop.castShadow = true; cg.add(counterTop);

  // POS 계산대 (모니터 + 카드 단말기 + 바코드 스캐너) — world x -1.6
  const pos = new THREE.Group(); pos.position.set(0.0, 1.09, 0.05); cg.add(pos);
  const posBase = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.42), std('#2b3330', { rough: 0.5 })); pos.add(posBase);
  const posStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.3, 10), std('#2b3330', { rough: 0.5 })); posStem.position.y = 0.19; pos.add(posStem);
  const posScreen = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.4, 0.05), std('#1d2422', { rough: 0.4 })); posScreen.position.set(0, 0.52, 0.02); posScreen.rotation.x = -0.25; pos.add(posScreen);
  const posGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.32), new THREE.MeshBasicMaterial({ color: '#7fe3ff' })); posGlass.position.set(0, 0.52, 0.052); posGlass.rotation.x = -0.25; pos.add(posGlass);
  const cardReader = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.26), std('#333b38', { rough: 0.5 })); cardReader.position.set(0.55, 0.045, 0.18); pos.add(cardReader);
  const scanner = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.1), std('#222', { rough: 0.4 })); scanner.position.set(-0.56, 0.2, 0.12); pos.add(scanner);

  // 전자레인지 (world x 0.9 → local x 2.5)
  const mw = new THREE.Group(); mw.position.set(2.5, 1.09, 0.02); cg.add(mw);
  mw.add(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.46, 0.44), std('#d9dde0', { rough: 0.4, metal: 0.3 })).translateY(0.23));
  const mwDoor = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.34), new THREE.MeshStandardMaterial({ color: '#1d2a2a', roughness: 0.2, metalness: 0.4 }));
  mwDoor.position.set(-0.1, 0.24, 0.225); mw.add(mwDoor);
  const mwPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.34), std('#2c3436', { rough: 0.4 })); mwPanel.position.set(0.27, 0.24, 0.225); mw.add(mwPanel);
  const mwLed = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.05), new THREE.MeshBasicMaterial({ color: '#58ff9a' })); mwLed.position.set(0.27, 0.36, 0.228); mw.add(mwLed);
  const mwLight = new THREE.PointLight('#ffe9b0', 3, 2.2, 2); mwLight.position.set(0, 0.3, 0.35); mw.add(mwLight);
  updaters((dt, t) => { mwLight.intensity = 2.4 + Math.sin(t * 2.2) * 0.6; });

  // 봉투대 (world x -4.5 → local x -2.9) : 접힌 봉투 더미 + 라벨
  const bagArea = new THREE.Group(); bagArea.position.set(-2.9, 1.09, 0.02); cg.add(bagArea);
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.3), std('#f7f9f7', { rough: 0.7 }));
    b.position.set(0, 0.02 + i * 0.032, 0); b.rotation.y = i * 0.07; bagArea.add(b);
  }
  const bagRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 12), std('#dfeee5', { rough: 0.7 }));
  bagRoll.rotation.z = Math.PI / 2; bagRoll.position.set(0.38, 0.1, 0.05); bagArea.add(bagRoll);

  // 카운터 앞면 장식 (편의점 분위기 사진 + 1+1 배너)
  const frontPanelTex = signTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0c7c45'; ctx.fillRect(0, 0, w, 44);
    ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.arc(88, 140, 60, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c91d1d'; ctx.font = '900 58px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1+1', 88, 144);
    ctx.fillStyle = '#1b3a2a'; ctx.font = '900 42px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.textAlign = 'left'; ctx.fillText('행사 상품', 170, 112); ctx.font = '700 30px sans-serif';
    ctx.fillText('삼각김밥 · 라면 · 음료', 170, 168);
  });
  const frontPanel = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.86), new THREE.MeshBasicMaterial({ map: frontPanelTex }));
  frontPanel.position.set(-0.6, 0.42, 0.535); cg.add(frontPanel);

  // 계산대 뒤 진열장 (담배·과자 작은 칸들) — 뒤벽
  const backShelfTex = signTexture(1024, 300, (ctx, w, h) => {
    ctx.fillStyle = '#2c3a33'; ctx.fillRect(0, 0, w, h);
    const cols = ['#ff8a5c', '#ffd75e', '#7dd3fc', '#f9a8d4', '#86efac', '#c4b5fd', '#fca5a5', '#fde68a'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 14; c++) {
      ctx.fillStyle = cols[(r * 5 + c * 3) % cols.length];
      ctx.fillRect(16 + c * 72, 18 + r * 94, 56, 74);
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(16 + c * 72, 68 + r * 94, 56, 24);
    }
  });
  const backShelf = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.5), new THREE.MeshBasicMaterial({ map: backShelfTex }));
  backShelf.position.set(-1.6, 2.42, -D / 2 + 0.13); g.add(backShelf);
  const backShelfFrame = new THREE.Mesh(new THREE.BoxGeometry(5.78, 1.66, 0.06), std('#1f2a25', { rough: 0.6 }));
  backShelfFrame.position.set(-1.6, 2.42, -D / 2 + 0.08); g.add(backShelfFrame);

  // ---------- 진열대 (삼각김밥·라면·과자) — 뒤벽 오른쪽 (x 2.2..4.3, z≈-5.85) ----------
  const shelfG = new THREE.Group(); shelfG.position.set(3.2, 0, -5.82); g.add(shelfG);
  shelfG.add(new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.42, 0.62), std('#e8efe9', { rough: 0.6 })).translateY(0.21));
  const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.75, 0.08), std('#dfe8e0', { rough: 0.7 })); shelfBack.position.set(0, 0.88, -0.28); shelfG.add(shelfBack);
  [0.46, 0.98, 1.5].forEach((y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.05, 0.52), std('#c9d5cb', { rough: 0.55 })); b.position.set(0, y, 0.02); shelfG.add(b); });
  // 삼각김밥 (삼각기둥) — 가운데 선반
  for (let i = 0; i < 5; i++) {
    const kb = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.075, 3), std('#f6f2e6', { rough: 0.75 }));
    kb.rotation.x = Math.PI / 2; kb.rotation.z = i % 2 ? 0.2 : -0.2;
    kb.position.set(-0.82 + i * 0.22, 1.08, 0.12); shelfG.add(kb);
    const nori = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.08), std('#233a2c', { rough: 0.8 }));
    nori.position.set(-0.82 + i * 0.22, 1.03, 0.13); shelfG.add(nori);
  }
  // 라면 (빨간 봉지 박스) — 아래 선반
  for (let i = 0; i < 6; i++) {
    const ram = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.14), std(i % 2 ? '#e14b3b' : '#f0a52a', { rough: 0.8 }));
    ram.position.set(-0.86 + i * 0.25, 0.58, 0.1); ram.rotation.y = (i % 3 - 1) * 0.12; shelfG.add(ram);
  }
  // 과자 · 과자봉지 — 위 선반
  const snackCols = ['#ffd75e', '#7dd3fc', '#f9a8d4', '#86efac', '#c4b5fd', '#fca5a5'];
  for (let i = 0; i < 6; i++) {
    const sn = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.12), std(snackCols[i % snackCols.length], { rough: 0.8 }));
    sn.position.set(-0.86 + i * 0.25, 1.62, 0.08); shelfG.add(sn);
  }
  const shelfLabel = labelSprite('🍙 삼각김밥 · 라면 · 과자', { bg: 'rgba(12,124,69,.94)', color: '#fff', size: 30, border: '#7dffb7' });
  shelfLabel.scale.multiplyScalar(0.62); shelfLabel.position.set(0, 2.16, 0.1); shelfG.add(shelfLabel);

  // ---------- 냉장고 (음료) — 왼쪽 벽 (x ≈ -7.3) ----------
  const fridgeG = new THREE.Group(); g.add(fridgeG);
  const fridgeZ = [-1.55, 0.75, 3.05];
  fridgeZ.forEach((z, fi) => {
    const u = new THREE.Group(); u.position.set(-7.32, 0, z); fridgeG.add(u);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.78, 2.25, 2.1), std('#e9f1f4', { rough: 0.45, metal: 0.15 }));
    body.position.y = 1.125; u.add(body);
    // 유리문 (살짝 앞쪽)
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#cdefff', transparent: true, opacity: 0.3, roughness: 0.08, metalness: 0, transmission: 0.55 });
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.95, 1.86), glassMat);
    glass.position.set(0.42, 1.12, 0); u.add(glass);
    // 문 손잡이
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 8), std('#8a9aa2', { rough: 0.3, metal: 0.8 }));
    handle.position.set(0.47, 1.15, 0.78); u.add(handle);
    // 안쪽 음료 병들 (3단)
    const bottleCols = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#eab308', '#14b8a6'];
    [0.5, 1.05, 1.6].forEach((y, ri) => {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 1.9), std('#d4e2e8', { rough: 0.5 }));
      board.position.set(0, y - 0.16, 0); u.add(board);
      for (let bi = 0; bi < 9; bi++) {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.28, 8), std(bottleCols[(bi + ri * 3 + fi) % bottleCols.length], { rough: 0.5 }));
        b.position.set(0.06, y, -0.8 + bi * 0.2); u.add(b);
      }
    });
    const led = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.05), new THREE.MeshBasicMaterial({ color: '#c8f7ff' }));
    led.rotation.y = Math.PI / 2; led.position.set(0.4, 2.08, 0); u.add(led);
    const glow = new THREE.PointLight('#cdefff', 6, 3.6, 2); glow.position.set(0.9, 1.4, 0); u.add(glow);
  });
  const fridgeLabelTex = signTexture(1024, 120, (ctx, w, h) => {
    ctx.fillStyle = '#0a86c9'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 66px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.fillText('🥤 시원한 음료 · 생수 · 커피', w / 2, h / 2 + 2);
  });
  const fridgeLabel = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 0.62), new THREE.MeshBasicMaterial({ map: fridgeLabelTex }));
  fridgeLabel.rotation.y = Math.PI / 2; fridgeLabel.position.set(-7.66, 2.82, 0.75); g.add(fridgeLabel);

  // ---------- ATM (뒤벽 왼쪽 모서리) ----------
  const atm = new THREE.Group(); atm.position.set(-6.5, 0, -5.75); g.add(atm);
  atm.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.1, 0.82), std('#2b4a7a', { rough: 0.5, metal: 0.25 })).translateY(1.05));
  const atmScreenTex = signTexture(256, 200, (ctx, w, h) => {
    ctx.fillStyle = '#0d2c4d'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#67e8f9'; ctx.font = '900 40px "Noto Sans KR",sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ATM', w / 2, 62); ctx.fillStyle = '#e0f2fe'; ctx.font = '700 30px "Noto Sans KR",sans-serif';
    ctx.fillText('출금 · 입금', w / 2, 122); ctx.fillText('조회', w / 2, 164);
  });
  const atmScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.44), new THREE.MeshBasicMaterial({ map: atmScreenTex }));
  atmScreen.position.set(0, 1.48, 0.415); atm.add(atmScreen);
  const atmKeypad = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.05), std('#9fb3c8', { rough: 0.5 })); atmKeypad.position.set(0, 1.05, 0.42); atm.add(atmKeypad);
  const atmSlot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.05), std('#0a1626', { rough: 0.5 })); atmSlot.position.set(0, 0.86, 0.42); atm.add(atmSlot);
  const atmSign = labelSprite('🏧 ATM', { bg: 'rgba(15,40,76,.95)', color: '#fff', size: 34, border: '#67e8f9' });
  atmSign.scale.multiplyScalar(0.68); atmSign.position.set(0, 2.28, 0.3); atm.add(atmSign);

  // ---------- 아이스크림 냉동고 (가운데) ----------
  const freezer = new THREE.Group(); freezer.position.set(3.0, 0, 1.7); g.add(freezer);
  freezer.add(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.82, 1.05), std('#f4f8f6', { rough: 0.45, metal: 0.12 })).translateY(0.41));
  const fGlass = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.06, 0.9), new THREE.MeshPhysicalMaterial({ color: '#bfefff', transparent: true, opacity: 0.35, roughness: 0.1, transmission: 0.6 }));
  fGlass.position.y = 0.85; freezer.add(fGlass);
  const iceCols = ['#ffd1e8', '#fff3b0', '#c7f9cc', '#c5e0ff', '#e6ccff'];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 10), std(iceCols[(i + j) % 5], { rough: 0.7 }));
    c.position.set(-0.72 + i * 0.36, 0.92, -0.2 + j * 0.4); freezer.add(c);
  }
  const iceLabel = labelSprite('🍦 아이스크림', { bg: 'rgba(255,255,255,.95)', color: '#0c7c45', size: 30, border: '#7dffb7' });
  iceLabel.scale.multiplyScalar(0.6); iceLabel.position.set(0, 1.24, 0); freezer.add(iceLabel);

  // ---------- 앞벽 진열대 (과자 · 생활용품) ----------
  const frontShelf = new THREE.Group(); frontShelf.position.set(-1.0, 0, 5.92); g.add(frontShelf);
  frontShelf.add(new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.75, 0.42), std('#e6ede7', { rough: 0.65 })).translateY(0.875));
  const fCols = ['#ff8a5c', '#ffd75e', '#7dd3fc', '#f9a8d4', '#86efac', '#c4b5fd'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.1), std(fCols[(r * 2 + i) % fCols.length], { rough: 0.8 }));
    p.position.set(-1.65 + i * 0.41, 0.42 + r * 0.5, 0.22); frontShelf.add(p);
  }

  // ---------- 천장 회전 판촉 사인 & 배너 ----------
  const spin = new THREE.Group(); spin.position.set(-3.6, 3.3, 0.6); g.add(spin);
  const spinTex = signTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const grd = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2);
    grd.addColorStop(0, '#fff6d6'); grd.addColorStop(1, '#ffb703');
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c91d1d'; ctx.lineWidth = 14; ctx.stroke();
    ctx.fillStyle = '#c91d1d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 150px system-ui,sans-serif'; ctx.fillText('1+1', w / 2, h / 2 - 40);
    ctx.fillStyle = '#1b3a2a'; ctx.font = '900 70px "Noto Sans KR","Malgun Gothic",sans-serif'; ctx.fillText('행사 중', w / 2, h / 2 + 90);
  });
  const spinFace = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35), new THREE.MeshBasicMaterial({ map: spinTex, transparent: true, side: THREE.DoubleSide }));
  spin.add(spinFace);
  spin.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 6), std('#4a4038', { rough: 0.4, metal: 0.6 })).translateY(1.0));
  updaters((dt, t) => { spin.rotation.y += dt * 0.9; spin.position.y = 3.3 + Math.sin(t * 1.1) * 0.04; });

  // 매장 입구 쪽 장바구니 스택 (시작 위치 옆 장식)
  const basketG = new THREE.Group(); basketG.position.set(-0.9, 0, 3.1); g.add(basketG);
  for (let i = 0; i < 4; i++) {
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.2, 0.36), std(i % 2 ? '#ef4444' : '#f97316', { rough: 0.7 }));
    bk.position.y = 0.14 + i * 0.13; basketG.add(bk);
  }

  // ---------- 스테이션 좌표 · 장애물 ----------
  const st = stations;
  const spots = [
    { id: 'counter', kind: 'stand', x: st.counter?.x ?? -1.6, z: st.counter?.z ?? -2.95, y: 0, faceYaw: Math.PI, label: '계산대', emoji: '🧾' },
    { id: 'bag', kind: 'stand', x: st.bag?.x ?? -4.5, z: st.bag?.z ?? -2.95, y: 0, faceYaw: Math.PI, label: '봉투대', emoji: '🛍️' },
    { id: 'microwave', kind: 'stand', x: st.microwave?.x ?? 0.9, z: st.microwave?.z ?? -2.95, y: 0, faceYaw: Math.PI, label: '전자레인지', emoji: '🔥' },
    { id: 'shelf', kind: 'stand', x: st.shelf?.x ?? 3.2, z: st.shelf?.z ?? -4.25, y: 0, faceYaw: Math.PI, label: '진열대', emoji: '🍙' },
    { id: 'fridge', kind: 'stand', x: st.fridge?.x ?? -6.0, z: st.fridge?.z ?? 0.75, y: 0, faceYaw: -Math.PI / 2, label: '냉장고', emoji: '🥤' },
    { id: 'atm', kind: 'stand', x: st.atm?.x ?? -6.3, z: st.atm?.z ?? -4.5, y: 0, faceYaw: Math.PI, label: 'ATM', emoji: '🏧' },
    { id: 'exit', kind: 'stand', x: st.exit?.x ?? 5.25, z: st.exit?.z ?? -4.55, y: 0, faceYaw: st.exit?.faceYaw ?? 3.044, label: '출구', emoji: '🚪' },
  ];
  const obstacles = [
    // 계산대 (x -4.6..1.4, z -4.9..-3.8)
    { x: -4.2, z: -4.3, r: 0.95 }, { x: -2.0, z: -4.3, r: 0.95 }, { x: 0.2, z: -4.3, r: 0.95 }, { x: 1.2, z: -4.3, r: 0.55 },
    // 뒤벽 진열대
    { x: 2.6, z: -5.6, r: 0.72 }, { x: 3.8, z: -5.6, r: 0.72 },
    // 냉장고 (왼쪽 벽)
    { x: -7.2, z: -1.55, r: 0.82 }, { x: -7.2, z: 0.75, r: 0.82 }, { x: -7.2, z: 3.05, r: 0.82 },
    // ATM
    { x: -6.45, z: -5.7, r: 0.68 },
    // 아이스크림 냉동고 (가운데)
    { x: 2.3, z: 1.7, r: 0.62 }, { x: 3.0, z: 1.7, r: 0.62 }, { x: 3.7, z: 1.7, r: 0.62 },
    // 앞벽 진열대
    { x: -2.6, z: 5.8, r: 0.68 }, { x: -1.0, z: 5.8, r: 0.68 }, { x: 0.6, z: 5.8, r: 0.68 },
    // 장바구니
    { x: -0.9, z: 3.1, r: 0.42 },
  ];
  const walkBounds = { minX: -7.0, maxX: 7.0, minZ: -5.5, maxZ: 5.5 };
  return finalizeRoom({ shell, spots, obstacles, walkBounds });
}
