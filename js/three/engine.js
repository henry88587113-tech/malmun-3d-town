// 말문클릭 3D 한국어 타운 — Three.js 렌더러 엔진 (로컬 번들 r160, 외부 CDN 없음)
import * as THREE from '../vendor/three.module.min.js';
export { THREE };

export function createEngine(container) {
  // WebGL 화면 만들기: 안티앨리어싱·고성능 옵션이 막힌 기기·브라우저는 antialias:false로 딱 1번만 다시 시도
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (firstErr) {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
      console.warn('[webgl] antialias:false 재시도로 3D 화면을 열었어요', firstErr && firstErr.message);
    } catch (secondErr) {
      const webglErr = new Error((secondErr && secondErr.message) || (firstErr && firstErr.message) || 'Error creating WebGL context.');
      webglErr.isWebGLError = true;
      webglErr.cause = secondErr || firstErr;
      throw webglErr;
    }
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f3e6d6');
  scene.fog = new THREE.Fog('#f0e2d0', 18, 42);

  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 200);
  camera.position.set(0, 3.2, 8.4);

  // 조명: 따뜻한 실내 주광 + 창밖 햇살
  const hemi = new THREE.HemisphereLight('#fff6e8', '#6b4a32', 0.85);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe6bd', 2.0);
  sun.position.set(-8, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 40;
  sun.shadow.camera.left = -14; sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -10;
  sun.shadow.bias = -0.0012;
  scene.add(sun);
  const fill = new THREE.PointLight('#ffd9a8', 26, 18, 2);
  fill.position.set(2.5, 3.4, 1.5);
  scene.add(fill);
  const windowGlow = new THREE.RectAreaLight ? null : null; // (RectAreaLight 는 그림자 미지원 → 사용 안 함)
  const warm2 = new THREE.PointLight('#ffb86b', 16, 14, 2);
  warm2.position.set(-4.5, 3.0, -2.5);
  scene.add(warm2);

  const clock = new THREE.Clock();
  const updaters = new Set();
  let raf = 0;
  let running = true;
  let frames = 0, fpsAcc = 0, fps = 60;
  let lowQuality = false;

  function resize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  window.addEventListener('resize', resize);
  resize();

  function loop() {
    raf = requestAnimationFrame(loop);
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    frames++; fpsAcc += dt;
    if (fpsAcc >= 1) { fps = frames / fpsAcc; frames = 0; fpsAcc = 0; }
    updaters.forEach((fn) => { try { fn(dt, t); } catch (e) { console.warn('[updater]', e); } });
    renderer.render(scene, camera);
  }
  loop();

  return {
    renderer, scene, camera, updaters,
    onUpdate(fn) { updaters.add(fn); return () => updaters.delete(fn); },
    pause() { running = false; },
    resume() { running = true; clock.getDelta(); },
    get fps() { return fps; },
    get lowQuality() { return lowQuality; },
    setLowQuality(on = true) {
      if (lowQuality === on) return;
      lowQuality = on;
      if (on) {
        renderer.shadowMap.enabled = false;
        renderer.setPixelRatio(1);
        sun.castShadow = false;
        hemi.intensity = 1.0;
        sun.intensity = 1.75;
        scene.fog.near = 22;
        scene.traverse((o) => { if (o.isMesh) o.castShadow = false; });
      } else {
        renderer.shadowMap.enabled = true;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        sun.castShadow = true;
        scene.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      }
      resize();
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', resize);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose?.();
        const m = o.material;
        if (Array.isArray(m)) m.forEach((x) => { x.map?.dispose?.(); x.dispose?.(); });
        else if (m) { m.map?.dispose?.(); m.dispose?.(); }
      });
      try { renderer.forceContextLoss?.(); } catch (_) {}
      renderer.dispose();
      container.innerHTML = '';
    },
  };
}

// ---------- 텍스처 로더 ----------
export function makeTextureLoader() {
  const loader = new THREE.TextureLoader();
  const cache = new Map();
  return {
    load(url, { repeat = null, srgb = true, aniso = 4 } = {}) {
      const key = url + '|' + (repeat ? repeat.join(',') : '');
      if (cache.has(key)) return cache.get(key);
      const tex = loader.load(url, (tx) => {
        tx.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace;
      }, undefined, () => {});
      if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = aniso;
      if (repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeat[0], repeat[1]); }
      cache.set(key, tex);
      return tex;
    },
    disposeAll() { cache.forEach((t) => t.dispose()); cache.clear(); },
  };
}

// ---------- 캔버스 텍스처 ----------
export function canvasTex(w, h, draw, { repeat = null } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeat[0], repeat[1]); }
  return tex;
}

// 한글 라벨 스프라이트 (2배 해상도 · 또렷하게)
export function labelSprite(text, { color = '#ffffff', bg = 'rgba(30,17,9,.86)', font = 800, size = 44, pad = 22, border = null } = {}) {
  const c = document.createElement('canvas');
  const fontStr = `${font} ${size}px "Pretendard","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif`;
  const ctx0 = c.getContext('2d');
  ctx0.font = fontStr;
  const tw = Math.ceil(ctx0.measureText(text).width);
  c.width = tw + pad * 2;
  c.height = size + pad * 2;
  const ctx = c.getContext('2d');
  ctx.font = fontStr;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const r = Math.min(28, c.height / 2);
  ctx.fillStyle = bg;
  roundRect(ctx, 1, 1, c.width - 2, c.height - 2, r);
  ctx.fill();
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = 5; roundRect(ctx, 3, 3, c.width - 6, c.height - 6, r - 2); ctx.stroke(); }
  ctx.fillStyle = color;
  ctx.fillText(text, c.width / 2, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  const scale = 0.0072 * (size / 44);
  sp.scale.set(c.width * scale, c.height * scale, 1);
  return sp;
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// ---------- 카메라 컨트롤 (드래그 회전 + 휠 줌 · 터치 지원) ----------
export function attachOrbit(camera, dom, { target = new THREE.Vector3(0, 1.2, 0), minDist = 3.4, maxDist = 13, minPolar = 0.35, maxPolar = 1.42, startTheta = 0, startPolar = 1.08, startDist = 7.6 } = {}) {
  const state = { theta: startTheta, phi: startPolar, dist: startDist, target: target.clone() };
  let dragging = false, lastX = 0, lastY = 0;

  function apply() {
    const r = state.dist;
    const p = state.phi;
    camera.position.set(
      state.target.x + r * Math.sin(p) * Math.sin(state.theta),
      state.target.y + r * Math.cos(p),
      state.target.z + r * Math.sin(p) * Math.cos(state.theta),
    );
    camera.lookAt(state.target);
  }
  apply();

  function down(e) {
    const p = e.touches ? e.touches[0] : e;
    dragging = true; lastX = p.clientX; lastY = p.clientY;
  }
  function move(e) {
    if (!dragging) return;
    const p = e.touches ? e.touches[0] : e;
    const dx = p.clientX - lastX, dy = p.clientY - lastY;
    lastX = p.clientX; lastY = p.clientY;
    state.theta -= dx * 0.0055;
    state.phi = Math.max(minPolar, Math.min(maxPolar, state.phi - dy * 0.0045));
    apply();
    if (e.cancelable) e.preventDefault();
  }
  function up() { dragging = false; }
  function wheel(e) {
    state.dist = Math.max(minDist, Math.min(maxDist, state.dist + Math.sign(e.deltaY) * 0.6));
    apply();
    e.preventDefault();
  }
  dom.addEventListener('mousedown', down);
  window.addEventListener('mousemove', move);
  window.addEventListener('mouseup', up);
  dom.addEventListener('touchstart', down, { passive: true });
  dom.addEventListener('touchmove', move, { passive: false });
  dom.addEventListener('touchend', up);
  dom.addEventListener('wheel', wheel, { passive: false });

  return {
    state, apply,
    setTarget(v) { state.target.copy(v); apply(); },
    smoothTo(target, { dist = null, phi = null, theta = null, speed = 3.2 } = {}) {
      const from = { t: state.target.clone(), d: state.dist, p: state.phi, th: state.theta };
      const to = { t: target.clone(), d: dist ?? state.dist, p: phi ?? state.phi, th: theta ?? state.theta };
      let k = 0;
      return (dt) => {
        k = Math.min(1, k + dt * speed);
        const e = 1 - Math.pow(1 - k, 3);
        state.target.lerpVectors(from.t, to.t, e);
        state.dist = from.d + (to.d - from.d) * e;
        state.phi = from.p + (to.p - from.p) * e;
        state.theta = from.th + (to.th - from.th) * e;
        apply();
        return k < 1;
      };
    },
    dispose() {
      dom.removeEventListener('mousedown', down);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      dom.removeEventListener('touchstart', down);
      dom.removeEventListener('touchmove', move);
      dom.removeEventListener('touchend', up);
      dom.removeEventListener('wheel', wheel);
    },
  };
}
