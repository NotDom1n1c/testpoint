/* Ferret Showroom home: a dark 3D room with all devices on a carousel, the index list with hover preview,
   shelf bands and the frequency map. ES module (needs three.js), runs after three3d.js. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const TP = window.TP, TP3 = window.TP3;
const $ = TP.$, $$ = TP.$$;
TP.boot();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL = { handheld: '#c3f04a', rfid: '#5ee0b5', radio: '#a78bfa', bench: '#ffd34d' };

/* =========================== 1. SHOWROOM =========================== */
const order = ['t-embed-cc1101', 'flipper-zero', 'hackrf-one', 'chameleon-ultra', 'cardputer', 'pm3-rdv4', 't-deck', 'rtl-sdr-v4', 'bus-pirate-5', 'heltec-v3', 'pm3-easy', 'acr122u', 'logic-8', 'pico-2w', 'pinecil-v2'].map(TP.byId);
const N = order.length;
let cur = 0, pos = 0, auto = true, timer = 0;

const host = $('#sr-canvas'), sr = $('#sr');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.outputColorSpace = THREE.SRGBColorSpace;
host.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x09090b, 300, 760);
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.95;
scene.add(new THREE.HemisphereLight('#ffffff', '#202028', 0.9));
const key = new THREE.DirectionalLight('#ffffff', 2.4); key.position.set(-120, 220, 160); scene.add(key);
const rim = new THREE.DirectionalLight(COL.handheld, 2.2); rim.position.set(60, 90, -220); scene.add(rim);
const rim2 = new THREE.DirectionalLight(COL.handheld, 1.6); rim2.position.set(-200, 40, -80); scene.add(rim2);

// floor: fine grid that fades into the dark + a lit pool under the active device
const grid = new THREE.GridHelper(1600, 64, 0x2a2a33, 0x1a1a20); grid.position.y = 0; scene.add(grid);
function radial(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const pool = new THREE.Mesh(new THREE.CircleGeometry(170, 64), new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.16)', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
pool.rotation.x = -Math.PI / 2; pool.position.y = 0.3; scene.add(pool);
const shadow = new THREE.Mesh(new THREE.CircleGeometry(90, 48), new THREE.MeshBasicMaterial({ map: radial('rgba(0,0,0,0.75)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.6; scene.add(shadow);

const camera = new THREE.PerspectiveCamera(30, 1, 1, 3000);
const holders = order.map(p => {
  const m = TP3.buildModel(p), h = new THREE.Group();
  const s = 118 / Math.max(p.size[0], p.size[1]);
  m.scale.setScalar(s);
  const spin = new THREE.Group(); spin.add(m); h.add(spin);
  h.userData = { spin, p };
  scene.add(h);
  return h;
});

let offX = 0;
function size() {
  const w = host.clientWidth, h = host.clientHeight;
  renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
  camera.aspect = w / h;
  const desk = innerWidth > 980;
  // shift the picture right so the active device sits in the middle of the right half, next to the text
  if (desk) camera.setViewOffset(w, h, -w * 0.17, 0, w, h); else camera.clearViewOffset();
  camera.position.set(0, desk ? 92 : 80, desk ? 390 : 330);
  camera.lookAt(0, desk ? 24 : 30, 0);
  camera.updateProjectionMatrix();
}
size(); addEventListener('resize', size);

/* info card + ticks */
$('#sr-count').textContent = N + ' devices on the floor';
$('#sr-ticks').innerHTML = order.map((p, i) => '<button data-i="' + i + '" style="--cc:' + COL[p.cat] + '" aria-label="' + TP.esc(p.name) + '"></button>').join('');
function keySpecs(p) {
  const ks = Object.keys(p.specs).slice(0, 3);
  return ks.map(k => '<dt>' + k + '</dt><dd>' + p.specs[k] + '</dd>').join('');
}
function card(i) {
  const p = order[i], c = $('#sr-card');
  sr.style.setProperty('--cc', COL[p.cat]);
  c.style.setProperty('--cc', COL[p.cat]);
  c.classList.remove('swap'); void c.offsetWidth; c.classList.add('swap');
  c.innerHTML = '<div class="top"><span>' + String(i + 1).padStart(2, '0') + ' / ' + N + '</span><span class="scat"><i></i>' + TP.catName(p.cat) + '</span>' + (p.isNew ? '<span style="color:var(--signal)">new</span>' : '') + '</div>' +
    '<h2>' + p.name + '</h2><p>' + p.tagline + '</p><dl>' + keySpecs(p) + '</dl>' +
    '<div class="buy"><span class="price">' + TP.chf(p.price) + '</span><button class="btn sm" data-add="' + p.id + '">Add to cart<span class="knob">' + TP.ic('plus') + '</span></button><a class="link" href="product.html?id=' + p.id + '">Details' + TP.ic('arrow') + '</a></div>';
  $$('#sr-ticks button').forEach((b, k) => b.classList.toggle('on', k === i));
  const col = new THREE.Color(COL[p.cat]); rim.color.copy(col); rim2.color.copy(col);
}
function go(i) { cur = (i + N) % N; card(cur); schedule(); }
function schedule() { clearTimeout(timer); if (auto && !reduce) timer = setTimeout(() => { if (!document.hidden) go(cur + 1); else schedule(); }, 6500); }
const stop = () => { auto = false; clearTimeout(timer); };
$('#sr-prev').addEventListener('click', () => { stop(); go(cur - 1); });
$('#sr-next').addEventListener('click', () => { stop(); go(cur + 1); });
$('#sr-ticks').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stop(); go(+b.dataset.i); } });
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  const r = sr.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  if (e.key === 'ArrowRight') { stop(); go(cur + 1); } if (e.key === 'ArrowLeft') { stop(); go(cur - 1); }
});

/* drag to turn the active device, fast swipe switches */
let drag = null, yaw = -0.5, vy = 0, tilt = 0;
host.addEventListener('pointerdown', e => { stop(); drag = { x: e.clientX, y: e.clientY, yaw, tilt, t: performance.now() }; host.setPointerCapture(e.pointerId); host.classList.add('grab'); });
host.addEventListener('pointermove', e => { if (!drag) return; const ny = drag.yaw + (e.clientX - drag.x) * 0.01; vy = ny - yaw; yaw = ny; tilt = Math.max(-.2, Math.min(.3, drag.tilt + (e.clientY - drag.y) * 0.003)); });
const up = e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dt = performance.now() - drag.t;
  if (Math.abs(dx) > 140 && dt < 350) go(cur + (dx < 0 ? 1 : -1));
  drag = null; host.classList.remove('grab');
};
host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);

/* loop */
let visible = true;
new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(host);
let last = performance.now();
function wrapK(k) { while (k > N / 2) k -= N; while (k < -N / 2) k += N; return k; }
function frame(now) {
  requestAnimationFrame(frame);
  if (!visible || document.hidden) { last = now; return; }
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  // carousel position eases toward the active index along the shortest way round
  const target = cur, d = wrapK(target - pos);
  pos += d * Math.min(1, dt * 5);
  if (!drag) { yaw += vy; vy *= 0.92; if (Math.abs(vy) < 0.0004 && !reduce) yaw += dt * 0.28; tilt *= 0.95; }
  holders.forEach((h, i) => {
    const k = wrapK(i - pos), ak = Math.abs(k);
    h.visible = ak < 3.6 && k > -0.85;
    if (!h.visible) return;
    h.position.set(offX + k * 150, 0, -ak * 150);
    h.rotation.y = -k * 0.42;
    const s = 1 - Math.min(ak, 3) * 0.08; h.scale.setScalar(s);
    const spin = h.userData.spin;
    if (ak < 0.5) { spin.rotation.y = yaw; spin.rotation.x = tilt * 0.6; }
    else spin.rotation.y += (-0.5 - spin.rotation.y) * Math.min(1, dt * 3);
  });
  pool.position.x = offX; shadow.position.x = offX;
  renderer.render(scene, camera);
}
card(0); schedule();
requestAnimationFrame(frame);

/* =========================== 2. INDEX LIST =========================== */
let filter = '';
function renderIndex() {
  $('#ifilters').innerHTML = '<button data-f="" class="' + (filter ? '' : 'on') + '">All <span>' + N + '</span></button>' +
    TP.categories.map(c => '<button data-f="' + c.id + '" class="' + (filter === c.id ? 'on' : '') + '"><i style="background:' + COL[c.id] + '"></i>' + c.name + '</button>').join('');
  const list = TP.products.filter(p => !filter || p.cat === filter);
  $('#ilist').innerHTML = list.map((p, i) => TP.indexRow(p, TP.products.indexOf(p))).join('');
}
renderIndex();
$('#ifilters').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { filter = b.dataset.f; renderIndex(); } });


/* =========================== 3. SHELF BANDS =========================== */
const REP = { handheld: 'flipper-zero', rfid: 'pm3-rdv4', radio: 'hackrf-one', bench: 'bus-pirate-5' };
$('#bands').innerHTML = TP.categories.map((c, i) => {
  const list = TP.products.filter(p => p.cat === c.id), from = Math.min(...list.map(p => p.price));
  return '<a class="band" href="shop.html?cat=' + c.id + '" style="--cc:' + COL[c.id] + '"><span class="bn">' + String(i + 1).padStart(2, '0') + '</span><h3>' + c.name + '</h3>' +
    '<span class="bimg">' + TP.shot(TP.byId(REP[c.id])) + '</span>' +
    '<span class="bm"><b>' + list.length + ' devices</b>from ' + TP.chf(from) + '</span><span class="ba">' + TP.ic('arrow') + '</span></a>';
}).join('');

/* =========================== 4. FREQUENCY MAP =========================== */
(function fmap() {
  const LO = 5, HI = Math.log10(7e9), x = hz => (Math.log10(hz) - LO) / (HI - LO) * 100;
  const list = TP.products.filter(p => p.bands.length).sort((a, b) => Math.min(...a.bands.map(q => q[0])) - Math.min(...b.bands.map(q => q[0])));
  let s = '<div class="fm-body">' + list.map(p => '<div class="fm-row" data-id="' + p.id + '"><a href="product.html?id=' + p.id + '">' + p.name + '</a><div class="fm-tr">' +
    p.bands.map(b => { const l = x(b[0]), w = Math.max(x(b[1]) - l, .45); return '<i class="' + b[2] + '" style="left:' + (w < .5 ? l - .2 : l) + '%;width:' + w + '%"></i>'; }).join('') + '</div></div>').join('');
  s += '<div class="fm-marks">' + TP.bands.map(b => '<div style="left:' + x(b.mark) + '%"><span>' + b.name + '</span></div>').join('') + '</div>';
  s += '<div class="fm-ov"><div class="fm-probe"><span></span></div></div></div><div class="fm-axis">';
  for (let d = 5; d <= 9; d++) for (let m = 1; m < 10; m++) { const hz = m * Math.pow(10, d); if (hz > 7e9) break; s += '<i class="' + (m === 1 ? 'd' : '') + '" style="left:' + x(hz) + '%"></i>' + (m === 1 ? '<span style="left:' + x(hz) + '%">' + TP.fmtHz(hz) + '</span>' : ''); }
  s += '</div>';
  const root = $('#fmap'); root.innerHTML = s;
  const ov = root.querySelector('.fm-ov'), probe = root.querySelector('.fm-probe'), lbl = probe.querySelector('span'), rows = [...root.querySelectorAll('.fm-row')];
  ov.addEventListener('mousemove', e => {
    const r = ov.getBoundingClientRect(), pct = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100));
    let hz = Math.pow(10, LO + pct / 100 * (HI - LO));
    TP.bands.forEach(b => { if (Math.abs(Math.log10(b.mark) - Math.log10(hz)) < .012) hz = b.mark; });
    probe.style.left = x(hz) + '%';
    let n = 0; rows.forEach(row => { const on = TP.covers(TP.byId(row.dataset.id), hz); row.classList.toggle('hit', on); if (on) n++; });
    lbl.textContent = TP.fmtHz(hz) + ' · ' + n + (n === 1 ? ' device' : ' devices');
    lbl.style.left = pct > 78 ? 'auto' : '6px'; lbl.style.right = pct > 78 ? '6px' : 'auto';
    root.classList.add('probing');
  });
  ov.addEventListener('mouseleave', () => root.classList.remove('probing'));
  ov.addEventListener('click', () => { location.href = 'shop.html'; });
})();

/* =========================== 5. NUMBERS =========================== */
$('#ss-dev').textContent = N;
$('#ss-units').textContent = TP.products.reduce((a, p) => a + p.stock, 0);
TP.syncMarks(); TP.refresh();
