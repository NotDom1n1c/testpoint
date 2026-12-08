/* Testpoint 3D: builds a real 3D model of every product from its mm data, renders studio shots
   (one shared offscreen renderer -> cached images) and one live, draggable stage per page. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const TP = window.TP;
const VER = 'v9';

/* thickness (mm) and colourway per product */
const LOOK = {
  't-embed-cc1101': { d: 21, body: '#25272c' },
  'flipper-zero': { d: 24, body: '#f2f1ec' },
  'cardputer': { d: 18, body: '#d9d7d2', keys: '#f6f5f1' },
  't-deck': { d: 17, body: '#2a2c31' },
  'pm3-easy': { d: 1.6, body: '#1d1f24' },
  'pm3-rdv4': { d: 12, body: '#24262a' },
  'chameleon-ultra': { d: 10, body: '#202226' },
  'acr122u': { d: 13, body: '#2b2d31' },
  'hackrf-one': { d: 20, body: '#1f2125' },
  'rtl-sdr-v4': { d: 12, body: '#b9bcc2', metal: true },
  'heltec-v3': { d: 1.6, body: '#17181b' },
  'bus-pirate-5': { d: 16, body: '#ecebe6' },
  'logic-8': { d: 11, body: '#b4b8be', metal: true },
  'pico-2w': { d: 1.2, body: '#1c6a45' },
  'pinecil-v2': { d: 16, body: '#2a2b30' }
};

/* ---------- materials ---------- */
const M = {};
function mat(key, make) { return M[key] || (M[key] = make()); }
const std = (c, r = 0.5, m = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...extra });
const gold = () => mat('gold', () => std('#d6b25c', 0.28, 1));
const steel = () => mat('steel', () => std('#c7cacf', 0.3, 1));
const dark = () => mat('darkpart', () => std('#18191c', 0.45, 0.1));
const copper = () => mat('copper', () => std('#c9834a', 0.35, 1));

function screenTex(kind, w, h) {
  const c = document.createElement('canvas'); const s = 12;
  c.width = Math.max(64, Math.round(w * s)); c.height = Math.max(32, Math.round(h * s));
  const g = c.getContext('2d');
  if (kind === 'amber') {
    g.fillStyle = '#f39a3c'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#3b1d06';
    g.fillRect(c.width * .08, c.height * .16, c.width * .4, c.height * .1);
    for (let i = 0; i < 3; i++) g.fillRect(c.width * .08, c.height * (.38 + i * .17), c.width * (.6 - i * .12), c.height * .07);
  } else {
    const gr = g.createLinearGradient(0, 0, c.width, c.height);
    gr.addColorStop(0, kind === 'oled' ? '#050506' : '#0f1418'); gr.addColorStop(1, '#050607');
    g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    const acc = kind === 'oled' ? '#e9eef0' : '#ff8a4c';
    g.fillStyle = acc; g.fillRect(c.width * .07, c.height * .14, c.width * .3, c.height * .08);
    g.globalAlpha = .55; g.fillStyle = '#e8eef2';
    for (let i = 0; i < 3; i++) g.fillRect(c.width * .07, c.height * (.34 + i * .14), c.width * (.62 - i * .14), Math.max(2, c.height * .045));
    g.globalAlpha = .9; g.fillStyle = acc;
    if (c.height > 120) { g.fillRect(c.width * .07, c.height * .8, c.width * .86 * .64, c.height * .05); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function labelTex(text, light) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 64;
  const g = c.getContext('2d'); g.font = '600 40px "IBM Plex Mono", Consolas, monospace';
  g.fillStyle = light ? 'rgba(40,42,46,.55)' : 'rgba(235,238,240,.55)'; g.textBaseline = 'middle';
  g.fillText(text, 4, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return { t, w: g.measureText(text).width / 512 };
}

function rrShape(x, y, w, h, r) {
  r = Math.max(0.01, Math.min(r, w / 2, h / 2));
  const s = new THREE.Shape();
  s.moveTo(x + r, -y);
  s.lineTo(x + w - r, -y); s.quadraticCurveTo(x + w, -y, x + w, -(y + r));
  s.lineTo(x + w, -(y + h - r)); s.quadraticCurveTo(x + w, -(y + h), x + w - r, -(y + h));
  s.lineTo(x + r, -(y + h)); s.quadraticCurveTo(x, -(y + h), x, -(y + h - r));
  s.lineTo(x, -(y + r)); s.quadraticCurveTo(x, -y, x + r, -y);
  return s;
}
function slab(x, y, w, h, r, depth, material, bevel) {
  const b = Math.min(bevel == null ? 1.4 : bevel, depth / 2.2, w / 4, h / 4);
  const shape = rrShape(x + b, y + b, w - 2 * b, h - 2 * b, Math.max(0.3, r - b));
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.01, depth - 2 * b), bevelEnabled: b > 0.05, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 10 });
  g.rotateX(-Math.PI / 2); g.translate(0, b, 0);
  const m = new THREE.Mesh(g, material); m.castShadow = true; m.receiveShadow = true;
  return m;
}
function box(w, h, d, material) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material); m.castShadow = true; return m; }
function cyl(rt, rb, h, material, seg = 32) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material); m.castShadow = true; return m; }

/* ---------- model from the product's plan-view spec ---------- */
function buildModel(p) {
  const L = LOOK[p.id] || { d: 12, body: '#2a2c30' };
  const grp = new THREE.Group();
  let top = L.d, tone = 'light', bodyMat = null;
  const isPcb = L.d < 2.5;
  const at = (obj, x, y, z) => { obj.position.set(x, z, y); grp.add(obj); return obj; };

  for (const e of p.draw) {
    const k = e[0];
    if (k === 'body') {
      tone = e[6] || 'light';
      bodyMat = mat('body-' + p.id, () => std(L.body, L.metal ? 0.32 : isPcb ? 0.55 : 0.48, L.metal ? 0.85 : 0));
      const b = slab(e[1], e[2], e[3], e[4], e[5], L.d, bodyMat, isPcb ? 0 : Math.min(2.4, L.d * 0.18));
      grp.add(b);
    } else if (k === 'screen') {
      const [, x, y, w, h, r, kind] = e;
      const bez = slab(x - 1, y - 1, w + 2, h + 2, r + 0.8, 0.5, mat('bezel', () => std('#0c0d0f', 0.25, 0.2)), 0.15);
      bez.position.y = top - 0.05; grp.add(bez);
      const sm = new THREE.MeshStandardMaterial({ map: screenTex(kind, w, h), emissive: '#ffffff', emissiveMap: null, roughness: 0.12, metalness: 0.1 });
      sm.emissiveMap = sm.map; sm.emissiveIntensity = 0.55;
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sm); pl.rotation.x = -Math.PI / 2;
      at(pl, x + w / 2, y + h / 2, top + 0.5);
    } else if (k === 'knob') {
      const [, cx, cy, r] = e;
      const kn = cyl(r, r * 1.02, 7, mat('knob', () => std('#2e3035', 0.38, 0.55)), 48); at(kn, cx, cy, top + 3.5);
      const cap = cyl(r * 0.72, r * 0.72, 0.6, mat('knobcap', () => std('#3a3d43', 0.25, 0.7)), 48); at(cap, cx, cy, top + 7.2);
      const mk = box(0.9, 0.4, r * 0.35, mat('lime', () => std('#ff6a2c', 0.4, 0, { emissive: '#ff4a1f', emissiveIntensity: 0.4 }))); at(mk, cx, cy - r * 0.5, top + 7.5);
    } else if (k === 'dpad') {
      const [, cx, cy, r] = e;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.68, r * 0.3, 16, 48), mat('dpad-' + p.id, () => std('#ec8a2e', 0.45))); ring.rotation.x = -Math.PI / 2; ring.castShadow = true;
      ring.scale.z = 0.35; at(ring, cx, cy, top + 0.6);
      at(cyl(r * 0.3, r * 0.3, 2.2, mat('dpad-' + p.id, () => std('#ec8a2e', 0.45))), cx, cy, top + 1.1);
    } else if (k === 'btn') {
      const [, cx, cy, r] = e;
      const m = tone === 'light' ? mat('btn-l', () => std('#d9d8d3', 0.5)) : mat('btn-d', () => std('#3a3c42', 0.45));
      at(cyl(r, r, 1.6, m, 32), cx, cy, top + 0.8);
    } else if (k === 'rbtn') {
      const [, x, y, w, h, r] = e;
      const s = slab(x, y, w, h, r, 1.4, tone === 'light' ? mat('btn-l', () => std('#d9d8d3', 0.5)) : mat('btn-d', () => std('#3a3c42', 0.45)), 0.4);
      s.position.y = top; grp.add(s);
    } else if (k === 'keys') {
      const [, x0, y0, cols, rows, kw, kh, gap] = e;
      const km = mat('keys-' + p.id, () => std(L.keys || (tone === 'light' ? '#f4f3ef' : '#3a3c42'), 0.5));
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (r === rows - 1 && c === Math.floor(cols / 2)) continue;
        const wide = r === rows - 1 && c === Math.floor(cols / 2) - 1;
        const w = wide ? kw * 2 + gap : kw;
        const s = slab(x0 + c * (kw + gap), y0 + r * (kh + gap), w, kh, Math.min(1, kw * .2), 1.4, km, 0.35); s.position.y = top; grp.add(s);
      }
    } else if (k === 'coil') {
      const [, x, y, w, h, n, gap] = e;
      const cm = isPcb ? copper() : mat('coil-d', () => std('#3b3e44', 0.5));
      for (let i = 0; i < n; i++) {
        const o = rrShape(x + i * gap, y + i * gap, w - 2 * i * gap, h - 2 * i * gap, Math.max(.5, 3 - i * .4));
        const inner = rrShape(x + i * gap + .45, y + i * gap + .45, w - 2 * i * gap - .9, h - 2 * i * gap - .9, Math.max(.3, 2.6 - i * .4));
        o.holes.push(new THREE.Path(inner.getPoints(24).reverse()));
        const g = new THREE.ExtrudeGeometry(o, { depth: 0.12, bevelEnabled: false, curveSegments: 8 }); g.rotateX(-Math.PI / 2);
        const m = new THREE.Mesh(g, cm); m.position.y = top + 0.01; grp.add(m);
      }
    } else if (k === 'chip') {
      const [, x, y, w, h] = e;
      if (w < 1) continue;
      at(box(w, 1.2, h, dark()), x + w / 2, y + h / 2, top + 0.6);
      const legs = Math.max(3, Math.round(w / 1.6));
      for (let i = 0; i < legs; i++) {
        const px = x + (i + .5) * w / legs, pz = y + (i + .5) * h / legs;
        at(box(0.35, 0.3, 1.2, steel()), px, y - 0.4, top + 0.2); at(box(0.35, 0.3, 1.2, steel()), px, y + h + 0.4, top + 0.2);
        at(box(1.2, 0.3, 0.35, steel()), x - 0.4, pz, top + 0.2); at(box(1.2, 0.3, 0.35, steel()), x + w + 0.4, pz, top + 0.2);
      }
    } else if (k === 'pins') {
      const [, x0, y0, n, pitch, dir] = e;
      for (let i = 0; i < n; i++) {
        const x = x0 + (dir === 'v' ? 0 : i * pitch), y = y0 + (dir === 'v' ? i * pitch : 0);
        if (isPcb) { at(box(1.5, 0.1, 1.5, gold()), x, y, top + 0.05); at(cyl(.45, .45, .14, dark(), 12), x, y, top + 0.08); }
        else at(box(1.3, 0.3, 1.3, dark()), x, y, top + 0.02);
      }
    } else if (k === 'port' || k === 'usb') {
      const [, x, y, w, h] = e;
      const hgt = k === 'usb' ? 4.5 : Math.min(3.2, L.d * 0.5 + 0.4);
      at(box(w, hgt, h, steel()), x + w / 2, y + h / 2, isPcb ? top + hgt / 2 : L.d / 2);
      if (k === 'port') { const ins = box(Math.max(.3, w - .6), hgt * .5, Math.max(.3, h - 1.4), dark()); at(ins, x + w / 2 + (x < 5 ? -0.2 : 0.2), y + h / 2, isPcb ? top + hgt / 2 : L.d / 2); }
    } else if (k === 'sma') {
      const [, x, y, d, len] = e;
      const sx = d === 'l' ? -1 : 1, zc = isPcb ? top + 3 : L.d / 2;
      const c = cyl(3, 3, len, gold(), 32); c.rotation.z = Math.PI / 2; at(c, x + sx * len / 2, y, zc);
      const nut = cyl(4.2, 4.2, 2.2, gold(), 6); nut.rotation.z = Math.PI / 2; at(nut, x + sx * len * 0.22, y, zc);
    } else if (k === 'ribs') {
      const [, x, y, w, h, n] = e;
      for (let i = 0; i < n; i++) at(box(0.9, 0.5, h, mat('rib-' + p.id, () => std(L.body, .3, L.metal ? .9 : 0))), x + i * w / (n - 1), y + h / 2, top + 0.25);
    } else if (k === 'leds') {
      const [, x, y, n, pitch] = e;
      for (let i = 0; i < n; i++) {
        const on = i === 0;
        const m = on ? mat('led-on', () => std('#ff6a2c', .3, 0, { emissive: '#ff4a1f', emissiveIntensity: 1.4 })) : mat('led-off', () => std('#4a4d52', .3));
        at(new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), m), x + i * pitch, y, top);
      }
    } else if (k === 'nfc') {
      const [, cx, cy, r] = e;
      for (const f of [.45, .75, 1]) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(r * f, 0.35, 8, 32, Math.PI * 0.55), mat('nfc', () => std('#8b8f96', .4, .3)));
        t.rotation.x = -Math.PI / 2; t.rotation.z = -Math.PI * 0.275; at(t, cx - r * 0.5, cy, top + 0.1);
      }
    } else if (k === 'label') {
      const [, x, y, text, size] = e;
      const { t, w } = labelTex(text, tone === 'light');
      const pw = size * 8, ph = size;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
      m.rotation.x = -Math.PI / 2; at(m, x + pw / 2, y - size * 0.35, top + 0.03);
    } else if (k === 'plate') {
      const [, x, y, w, h, r] = e;
      const s = slab(x, y, w, h, r, 0.5, mat('plate-' + p.id, () => std(isPcb ? '#c9ccd1' : '#3a3c41', .3, isPcb ? 1 : .1)), 0.1); s.position.y = top; grp.add(s);
    } else if (k === 'hole') {
      const [, cx, cy, r] = e; at(cyl(r * 1.4, r * 1.4, 0.12, gold(), 20), cx, cy, top + 0.05);
    } else if (k === 'grip') {
      const [, x, y, w, h, n] = e;
      for (let i = 0; i < n; i++) at(box(1.1, 0.8, h, mat('grip', () => std('#3d3f45', .7))), x + i * w / (n - 1), y + h / 2, L.d - 0.2);
    } else if (k === 'tip') {
      const [, x, y, len] = e;
      const c = cyl(3.6, 0.5, len, steel(), 24); c.rotation.z = Math.PI / 2; at(c, x + len / 2, y, L.d / 2);
    } else if (k === 'ball') {
      const [, cx, cy, r] = e;
      at(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), mat('ball', () => std('#9aa0a6', .2, .6))), cx, cy, top + r * 0.4);
    }
  }
  // centre on the footprint
  const W = p.size[0], H = p.size[1];
  grp.children.forEach(c => { c.position.x -= W / 2; c.position.z -= H / 2; });
  grp.userData.w = W; grp.userData.h = H; grp.userData.d = L.d;
  return grp;
}

/* ---------- studio scene ---------- */
function studio(renderer) {
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.85;
  const key = new THREE.DirectionalLight('#ffffff', 1.6);
  key.position.set(-60, 160, 90); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, near: 10, far: 500 });
  scene.add(key);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShadowMaterial({ opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // soft contact shadow under the object
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.05; scene.add(blob);
  return { scene, key, blob };
}
function frame(cam, obj, aspect, opts = {}) {
  const b = new THREE.Box3().setFromObject(obj), s = b.getBoundingSphere(new THREE.Sphere());
  const elev = (opts.elev ?? 42) * Math.PI / 180, az = (opts.az ?? -24) * Math.PI / 180;
  const fov = cam.fov * Math.PI / 180;
  let dist = s.radius / Math.sin(fov / 2) * (opts.zoom ?? 0.92);
  if (aspect < 1) dist /= aspect * 0.95;
  cam.aspect = aspect;
  cam.position.set(s.center.x + Math.sin(az) * Math.cos(elev) * dist, s.center.y + Math.sin(elev) * dist, s.center.z + Math.cos(az) * Math.cos(elev) * dist);
  cam.lookAt(s.center.x, s.center.y * 0.6, s.center.z);
  cam.near = dist / 20; cam.far = dist * 6; cam.updateProjectionMatrix();
}
function place(st, obj) {
  st.blob.scale.set(obj.userData.w * 1.25, obj.userData.h * 1.6, 1);
}

/* ---------- offscreen product shots ---------- */
let shotR = null, shotS = null;
const shotCam = new THREE.PerspectiveCamera(26, 4 / 3, 1, 3000);
function shot(p) {
  const key = 'tp3:' + VER + ':' + p.id;
  const cached = sessionStorage.getItem(key);
  if (cached) return cached;
  if (!shotR) {
    shotR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    shotR.setPixelRatio(1); shotR.setSize(880, 660);
    shotR.shadowMap.enabled = true; shotR.shadowMap.type = THREE.PCFSoftShadowMap;
    shotR.toneMapping = THREE.ACESFilmicToneMapping; shotR.toneMappingExposure = 1.05;
    shotR.outputColorSpace = THREE.SRGBColorSpace;
    shotS = studio(shotR);
  }
  const m = buildModel(p); shotS.scene.add(m); place(shotS, m);
  m.rotation.y = -0.38;
  frame(shotCam, m, 4 / 3, { elev: 40, az: 0, zoom: 0.78 });
  shotR.render(shotS.scene, shotCam);
  const url = shotR.domElement.toDataURL('image/webp', 0.9);
  shotS.scene.remove(m);
  try { sessionStorage.setItem(key, url); } catch (e) { }
  return url;
}
function fill(root) {
  const imgs = [...(root || document).querySelectorAll('img[data-shot]:not([data-done])')];
  // render in small chunks so the page stays responsive
  let i = 0;
  (function step() {
    const t0 = performance.now();
    while (i < imgs.length && performance.now() - t0 < 24) {
      const im = imgs[i++], p = TP.byId(im.dataset.shot);
      if (p) { im.src = shot(p); im.dataset.done = 1; im.classList.add('ready'); }
    }
    if (i < imgs.length) setTimeout(step, 0);
  })();
}

/* ---------- live stage: drag to turn, idle sway ---------- */
function stage(el, p, opts = {}) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
  el.appendChild(r.domElement);
  const st = studio(r), cam = new THREE.PerspectiveCamera(24, 1, 1, 3000);
  const pivot = new THREE.Group(); st.scene.add(pivot);
  let model = null, yaw = opts.yaw ?? -0.42, tilt = 0, vy = 0, drag = null, alive = true, visible = true, t0 = performance.now(), intro = 1;
  function set(prod) {
    if (model) pivot.remove(model);
    model = buildModel(prod); pivot.add(model); place(st, model);
    const ang = pivot.rotation.y; pivot.rotation.y = 0;
    frame(cam, model, el.clientWidth / el.clientHeight, { elev: opts.elev ?? 36, az: 0, zoom: opts.zoom ?? 0.82 });
    pivot.rotation.y = ang; intro = 0;
  }
  function size() { const w = el.clientWidth, h = el.clientHeight; r.setSize(w, h, false); r.domElement.style.width = w + 'px'; r.domElement.style.height = h + 'px'; if (model) frame(cam, model, w / h, { elev: opts.elev ?? 36, az: 0, zoom: opts.zoom ?? 0.82 }); }
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw, tilt }; el.setPointerCapture(e.pointerId); el.classList.add('grab'); });
  el.addEventListener('pointermove', e => { if (!drag) return; const nyaw = drag.yaw + (e.clientX - drag.x) * 0.01; vy = nyaw - yaw; yaw = nyaw; tilt = Math.max(-0.25, Math.min(0.35, drag.tilt + (e.clientY - drag.y) * 0.004)); });
  const up = () => { drag = null; el.classList.remove('grab'); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(el);
  addEventListener('resize', size);
  let last = performance.now();
  (function loop(now) {
    if (!alive) return;
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!drag) { yaw += vy; vy *= 0.92; if (Math.abs(vy) < 0.0005) { vy = 0; yaw += Math.sin((now - t0) / 2600) * 0.0012; } tilt *= 0.95; }
    intro = Math.min(1, intro + dt * 1.6);
    const e = 1 - Math.pow(1 - intro, 3);
    pivot.rotation.y = yaw; pivot.rotation.x = tilt * 0.5;
    pivot.position.y = (1 - e) * 30; pivot.scale.setScalar(0.92 + 0.08 * e);
    r.render(st.scene, cam);
  })(last);
  set(p); size();
  return { set, size, el, get yaw() { return yaw; }, get tilt() { return tilt; }, destroy() { alive = false; r.dispose(); } };
}

window.TP3 = { shot, fill, stage, buildModel };
TP.fillShots = fill;
fill();
document.dispatchEvent(new Event('tp3ready'));
