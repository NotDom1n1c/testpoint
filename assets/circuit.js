/* The page is a circuit board: the empty side areas carry thin PCB traces (45 degree routing, vias, small parts)
   that branch into every section and wire the logo chip and the cart chip. Small signals travel along them;
   adding to cart sends a signal from the button up into the cart chip. Only shown when the side areas are wide enough. */
(function () {
  var TP = window.TP;
  if (/nocircuit/.test(location.search)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var C = { trace: '#d8dce2', via: '#c8cdd5', part: '#eceef1', partLine: '#cfd4db', pad: '#c9ced6', sig: '#ff4a1f' };
  var cv = {}, ctx = {}, sides = {}, geo = null, pulses = [], lastScroll = -1, dirty = true, active = false, raf = 0, idleT = 0;
  var dpr = Math.min(devicePixelRatio || 1, 2);

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function makeCanvas(side) {
    var c = document.createElement('canvas');
    c.className = 'circuit ' + side; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c); cv[side] = c; ctx[side] = c.getContext('2d');
  }

  function measure() {
    var wrap = document.querySelector('main.wrap') || document.querySelector('.wrap');
    var r = wrap.getBoundingClientRect(), pad = parseFloat(getComputedStyle(wrap).paddingLeft) || 0;
    var left = r.left + pad, right = r.right - pad;
    var ftr = document.querySelector('.ftr');
    var docH = ftr ? ftr.getBoundingClientRect().top + scrollY - 40 : document.documentElement.scrollHeight;
    var hdr = document.querySelector('.hdr');
    return { gw: Math.floor(left), left: left, right: right, W: innerWidth, H: innerHeight, docH: docH, hy: hdr ? hdr.offsetHeight / 2 : 40 };
  }

  /* bus of parallel traces that jogs at 45 degrees; u = distance from the content edge, outward */
  function build(side, g) {
    var r = rng(side === 'left' ? 1337 : 4242);
    var n = Math.max(2, Math.min(6, Math.floor((g.gw - 34) / 14)));
    var sp = 9, span = (n - 1) * sp;
    var minB = 22, maxB = Math.max(minB, Math.min(g.gw - 44 - span, 22 + g.gw * 0.42));
    var jogs = [], y = -200, b = Math.round(minB + r() * (maxB - minB) / 9) * 9 / 1;
    b = Math.min(maxB, Math.max(minB, b));
    jogs.push({ y: y, b: b });
    while (y < g.docH + 400) {
      y += 150 + r() * 330;
      var steps = [-3, -2, -1, 1, 2, 3][Math.floor(r() * 6)];
      var nb = Math.min(maxB, Math.max(minB, b + steps * 9));
      if (nb === b) continue;
      jogs.push({ y: y, b: b, nb: nb }); y += Math.abs(nb - b); b = nb;
      jogs.push({ y: y, b: b });
    }
    function busAt(yy) {
      for (var i = jogs.length - 1; i >= 0; i--) {
        var j = jogs[i];
        if (yy >= j.y) {
          if (j.nb != null) { var t = Math.min(1, (yy - j.y) / Math.abs(j.nb - j.b)); return j.b + (j.nb - j.b) * t; }
          return j.b;
        }
      }
      return jogs[0].b;
    }
    // trace polylines (u, y) per lane
    var lanes = [];
    for (var i = 0; i < n; i++) {
      var pts = [[jogs[0].b + i * sp, -200]];
      jogs.forEach(function (j) { if (j.nb != null) { pts.push([j.b + i * sp, j.y]); pts.push([j.nb + i * sp, j.y + Math.abs(j.nb - j.b)]); } });
      pts.push([b + i * sp, g.docH + 400]);
      var len = [0];
      for (var k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      lanes.push({ pts: pts, len: len });
    }
    var traces = new Path2D(), vias = [], parts = [], stubs = [], pads = [];
    lanes.forEach(function (l) { l.pts.forEach(function (p, k) { if (k) traces.lineTo(p[0], p[1]); else traces.moveTo(p[0], p[1]); }); });
    jogs.forEach(function (j) { if (j.nb != null && r() < .55) { var lane = Math.floor(r() * n); vias.push([j.b + lane * sp, j.y - 6 - r() * 30]); } });
    // small parts outside the bus, each on a short stub
    for (var py = 160 + r() * 200; py < g.docH; py += 260 + r() * 360) {
      var bo = busAt(py) + span, room = g.gw - bo - 10;
      if (room < 54) continue;
      var kind = Math.floor(r() * 4), u0 = bo + 12;
      stubs.push([bo, py, u0, py]); vias.push([bo, py]);
      parts.push({ kind: kind, u: u0, y: py, label: ['R', 'C', 'U', 'TP'][kind] + (1 + Math.floor(r() * 39)) });
    }
    // branches into the page: one per section
    var secs = document.querySelectorAll('.hero-tile, .sec-h, .page-h, .bar, .cats, .trust, .pd-stage, .buybox, .pd-more, .cart-sec-h, .summary, .form-box, .cmp-wrap');
    Array.prototype.forEach.call(secs, function (el, k) {
      var rr = el.getBoundingClientRect(); if (!rr.height) return;
      var yy = Math.round(rr.top + scrollY + Math.min(rr.height / 2, 46) + (side === 'left' ? 0 : 18));
      if (yy > g.docH) return;
      var bi = busAt(yy);
      stubs.push([bi, yy, 7, yy]); vias.push([bi, yy]); pads.push([3, yy]);
    });
    return { n: n, sp: sp, lanes: lanes, busAt: busAt, traces: traces, vias: vias, parts: parts, stubs: stubs, pads: pads };
  }

  function setup() {
    geo = measure();
    active = geo.gw >= 70;
    document.body.classList.toggle('has-circuit', active);
    TP.circuitActive = active;
    if (!active) { ['left', 'right'].forEach(function (s) { if (cv[s]) cv[s].style.display = 'none'; }); return; }
    ['left', 'right'].forEach(function (s) {
      if (!cv[s]) makeCanvas(s);
      var c = cv[s]; c.style.display = 'block';
      var w = s === 'left' ? geo.gw : Math.ceil(geo.W - geo.right);
      c.style.width = w + 'px'; c.style.height = geo.H + 'px';
      c.style.left = s === 'left' ? '0px' : Math.floor(geo.right) + 'px';
      c.width = Math.round(w * dpr); c.height = Math.round(geo.H * dpr);
      sides[s] = build(s, geo); sides[s].w = w;
    });
    dirty = true; kick();
  }

  /* side-local (u, y) -> canvas x */
  function X(side, u) { return side === 'left' ? sides.left.w - u : u; }

  function drawPart(c, side, p) {
    var x = X(side, p.u), y = p.y, dir = side === 'left' ? -1 : 1;
    c.fillStyle = C.part; c.strokeStyle = C.partLine; c.lineWidth = 1;
    if (p.kind === 0) { // resistor 0603
      var x0 = dir > 0 ? x : x - 14;
      c.fillRect(x0, y - 3.5, 14, 7); c.strokeRect(x0 + .5, y - 3, 13, 6);
      c.fillStyle = C.pad; c.fillRect(x0, y - 3.5, 3, 7); c.fillRect(x0 + 11, y - 3.5, 3, 7);
    } else if (p.kind === 1) { // capacitor
      var x1 = dir > 0 ? x : x - 10;
      c.fillStyle = C.pad; c.fillRect(x1, y - 4, 3, 8); c.fillRect(x1 + 7, y - 4, 3, 8);
      c.fillStyle = C.part; c.fillRect(x1 + 3, y - 3, 4, 6);
    } else if (p.kind === 2) { // tiny chip with pins
      var cx = dir > 0 ? x + 9 : x - 9;
      c.fillStyle = C.pad;
      for (var i = -1; i <= 1; i++) { c.fillRect(cx - 10, y + i * 4 - .8, 3, 1.6); c.fillRect(cx + 7, y + i * 4 - .8, 3, 1.6); c.fillRect(cx + i * 4 - .8, y - 10, 1.6, 3); c.fillRect(cx + i * 4 - .8, y + 7, 1.6, 3); }
      c.fillStyle = C.part; c.fillRect(cx - 7, y - 7, 14, 14); c.strokeRect(cx - 6.5, y - 6.5, 13, 13);
      c.fillStyle = C.pad; c.beginPath(); c.arc(cx - 4, y - 4, 1.2, 0, 7); c.fill();
    } else { // test point: ring pad
      var tx = dir > 0 ? x + 5 : x - 5;
      c.beginPath(); c.arc(tx, y, 4.5, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = C.pad; c.stroke();
    }
  }

  function drawSide(side, sy, now) {
    var s = sides[side], c = ctx[side], w = s.w;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, geo.H);
    c.save();
    c.translate(0, -sy);
    if (side === 'left') { c.translate(w, 0); c.scale(-1, 1); }
    c.lineWidth = 1.4; c.strokeStyle = C.trace; c.lineJoin = 'round'; c.lineCap = 'round';
    c.stroke(s.traces);
    c.beginPath(); s.stubs.forEach(function (st) { c.moveTo(st[0], st[1]); c.lineTo(st[2], st[3]); }); c.stroke();
    c.restore();
    c.save(); c.translate(0, -sy);
    var top = sy - 20, bot = sy + geo.H + 20;
    s.vias.forEach(function (v) { if (v[1] < top || v[1] > bot) return; c.beginPath(); c.arc(X(side, v[0]), v[1], 2.6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.3; c.strokeStyle = C.via; c.stroke(); });
    s.pads.forEach(function (p) { if (p[1] < top || p[1] > bot) return; c.fillStyle = C.pad; c.fillRect(X(side, p[0]) - 3, p[1] - 3, 6, 6); });
    c.font = '500 9px "IBM Plex Mono", Consolas, monospace'; c.textBaseline = 'middle';
    s.parts.forEach(function (p) {
      if (p.y < top - 20 || p.y > bot + 20) return;
      drawPart(c, side, p);
      // silkscreen label, like the printed names on a real board
      var lx = X(side, p.u + (p.kind === 2 ? 26 : 20));
      c.fillStyle = '#b4b9c1'; c.textAlign = side === 'left' ? 'right' : 'left';
      c.fillText(p.label, lx, p.y);
    });
    c.restore();
    // header wire: the logo chip (left) and the cart chip (right) are on the board too (screen space, header is sticky)
    var hy = geo.hy, hb = s.busAt(sy + hy);
    c.lineWidth = 1.4; c.strokeStyle = C.trace;
    c.beginPath(); c.moveTo(X(side, hb), hy); c.lineTo(X(side, 2), hy); c.stroke();
    c.beginPath(); c.arc(X(side, hb), hy, 2.6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.via; c.stroke();
    // signals
    pulses.forEach(function (p) { if (p.side === side) drawPulse(c, side, p, sy, now); });
  }

  function pointAt(path, d) {
    var pts = path.pts, len = path.len;
    if (d <= 0) return pts[0];
    for (var i = 1; i < pts.length; i++) {
      if (len[i] >= d) { var t = (d - len[i - 1]) / ((len[i] - len[i - 1]) || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; }
    }
    return pts[pts.length - 1];
  }
  function drawPulse(c, side, p, sy, now) {
    var tail = p.big ? 90 : 46, segs = 10;
    var screen = p.screen; // big pulses live in screen space for their last part (header)
    for (var k = segs; k >= 0; k--) {
      var d = p.d - tail * k / segs;
      if (d < 0) continue;
      var pt = pointAt(p.path, d);
      var x = X(side, pt[0]), y = screen ? pt[1] : pt[1] - sy;
      var a = (1 - k / segs);
      c.beginPath(); c.arc(x, y, (p.big ? 2.6 : 1.8) * (0.4 + a * 0.6), 0, 7);
      c.fillStyle = 'rgba(255,74,31,' + (a * (p.big ? 1 : .85)).toFixed(3) + ')'; c.fill();
    }
    var hd = pointAt(p.path, p.d);
    var hx = X(side, hd[0]), hyy = screen ? hd[1] : hd[1] - sy;
    var gr = c.createRadialGradient(hx, hyy, 0, hx, hyy, p.big ? 12 : 7);
    gr.addColorStop(0, 'rgba(255,90,40,.55)'); gr.addColorStop(1, 'rgba(255,90,40,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(hx, hyy, p.big ? 12 : 7, 0, 7); c.fill();
  }

  function spawnIdle() {
    if (reduce) return;
    var side = Math.random() < .5 ? 'left' : 'right', s = sides[side], lane = s.lanes[Math.floor(Math.random() * s.n)];
    var sy = scrollY, down = Math.random() < .6;
    // start just outside the viewport so it travels through it
    var startY = down ? sy - 60 : sy + geo.H + 60, d0 = 0;
    for (var i = 1; i < lane.pts.length; i++) if (lane.pts[i][1] >= startY) { d0 = lane.len[i - 1] + (startY - lane.pts[i - 1][1]); break; }
    pulses.push({ side: side, path: lane, d: d0, v: (down ? 1 : -1) * (170 + Math.random() * 120), end: down ? d0 + geo.H + 200 : d0 - geo.H - 200, big: false });
  }

  /* add-to-cart: from the button, out to the right bus, up the innermost trace, into the cart chip */
  function send(el) {
    if (!active || reduce) return 0;
    var s = sides.right, r = el.getBoundingClientRect(), sy = scrollY;
    var y0 = Math.min(geo.H - 10, Math.max(geo.hy + 30, r.top + r.height / 2));
    var hy = geo.hy, pts = [[-(geo.right - (r.right + 6)), y0]];
    // walk the innermost lane upward in screen space
    var b0 = s.busAt(sy + y0);
    pts.push([0, y0]); pts.push([b0, y0]);
    var lane = s.lanes[0].pts.filter(function (p) { return p[1] - sy < y0 && p[1] - sy > hy; }).map(function (p) { return [p[0], p[1] - sy]; }).reverse();
    lane.forEach(function (p) { pts.push(p); });
    var bh = s.busAt(sy + hy);
    pts.push([bh, hy]); pts.push([2, hy]);
    var len = [0];
    for (var k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    // the first part runs inside the page (behind content) — start the visible pulse at the content edge
    var start = len[1];
    var total = len[len.length - 1] - start, ms = Math.max(360, Math.min(650, total * 0.8));
    pulses.push({ side: 'right', path: { pts: pts, len: len }, d: start, v: total / (ms / 1000), end: len[len.length - 1], big: true, screen: true, onEnd: function () { TP.cartHit && TP.cartHit(); } });
    kick();
    return ms;
  }

  var lastT = performance.now();
  function frame(now) {
    raf = 0;
    if (!active) return;
    var dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
    var sy = scrollY;
    if (!reduce && !document.hidden) {
      idleT -= dt;
      if (idleT <= 0) { spawnIdle(); idleT = 1.3 + Math.random() * 1.9; }
    }
    pulses = pulses.filter(function (p) {
      p.d += p.v * dt;
      var done = p.v > 0 ? p.d >= p.end : p.d <= p.end;
      if (done && p.onEnd) p.onEnd();
      return !done;
    });
    if (dirty || sy !== lastScroll || pulses.length) {
      drawSide('left', sy, now); drawSide('right', sy, now);
      lastScroll = sy; dirty = false;
    }
    kick();
  }
  function kick() { if (!raf && active) raf = requestAnimationFrame(frame); }

  TP.circuit = { send: send, rebuild: function () { setup(); } };
  var rt;
  function later() { clearTimeout(rt); rt = setTimeout(setup, 200); }
  addEventListener('resize', later);
  addEventListener('scroll', kick, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(later).observe(document.body);
  addEventListener('load', later);
  setTimeout(setup, 60);
})();
