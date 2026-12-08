/* The whole website is one big chip: a solid black package edge runs down both sides of the content, with bold
   black pins numbered like a real IC (left counts down, right counts up). Pins at the height of the product you
   hover light up orange, single pins flicker like data, and adding to cart sends the light climbing pin by pin
   up into the cart chip. Only shown when the side areas are wide enough. Debug: ?nocircuit */
(function () {
  var TP = window.TP;
  if (/nocircuit/.test(location.search)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INK = document.documentElement.classList.contains('tech') ? [228, 228, 232] : [20, 21, 26], SIG = [255, 74, 31];
  var PITCH = 32, TH = 8, GAP = 18, RAIL = 4;
  var cv = {}, ctx = {}, geo = null, active = false, raf = 0, lastY = -1, dirty = true;
  var lit = { left: {}, right: {} }, hoverRange = null, climbs = [], flickT = 0;
  var dpr = Math.min(devicePixelRatio || 1, 2);

  function measure() {
    var wrap = document.querySelector('main.wrap') || document.querySelector('.wrap');
    var r = wrap.getBoundingClientRect(), pad = parseFloat(getComputedStyle(wrap).paddingLeft) || 0;
    var ftr = document.querySelector('.ftr'), hdr = document.querySelector('.hdr');
    var gw = Math.floor(r.left + pad);
    return {
      gw: gw, right: r.right - pad, W: innerWidth, H: innerHeight,
      top: hdr ? hdr.offsetHeight + 14 : 90,
      docH: ftr ? ftr.getBoundingClientRect().top + scrollY - 30 : document.documentElement.scrollHeight,
      L: Math.round(Math.max(28, Math.min(52, (gw - GAP) * 0.3)))
    };
  }
  function setup() {
    geo = measure();
    active = geo.gw >= 70;
    TP.circuitActive = active;
    ['left', 'right'].forEach(function (s) {
      if (!cv[s]) { var c = document.createElement('canvas'); c.className = 'circuit ' + s; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); cv[s] = c; ctx[s] = c.getContext('2d'); }
      var c2 = cv[s];
      if (!active) { c2.style.display = 'none'; return; }
      var w = s === 'left' ? geo.gw : Math.ceil(geo.W - geo.right);
      c2.style.display = 'block'; c2.style.width = w + 'px'; c2.style.height = geo.H + 'px';
      c2.style.left = s === 'left' ? '0px' : Math.floor(geo.right) + 'px';
      c2.width = Math.round(w * dpr); c2.height = Math.round(geo.H * dpr); c2._w = w;
    });
    geo.count = Math.max(0, Math.floor((geo.docH - geo.top) / PITCH));
    dirty = true; kick();
  }

  function X(side, u) { return side === 'left' ? cv.left._w - u : u; }
  function mix(t) { return 'rgb(' + Math.round(INK[0] + (SIG[0] - INK[0]) * t) + ',' + Math.round(INK[1] + (SIG[1] - INK[1]) * t) + ',' + Math.round(INK[2] + (SIG[2] - INK[2]) * t) + ')'; }
  function pinY(i) { return geo.top + i * PITCH + PITCH / 2; }
  function pinAt(worldY) { return Math.round((worldY - geo.top - PITCH / 2) / PITCH); }

  function drawSide(side, sy) {
    var c = ctx[side], w = cv[side]._w, H = geo.H;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, H);
    var u0 = GAP, u1 = GAP + geo.L;
    // package edge: one solid black rail per side
    var railTop = Math.max(-10, geo.top - 14 - sy), railBot = Math.min(H + 10, geo.docH + 10 - sy);
    if (railBot > railTop) {
      c.fillStyle = mix(0);
      c.fillRect(side === 'left' ? X(side, u0) : X(side, u0) - RAIL, railTop, RAIL, railBot - railTop);
    }
    var first = Math.max(0, pinAt(sy - 20)), last = Math.min(geo.count - 1, pinAt(sy + H + 20));
    c.font = '500 9.5px "IBM Plex Mono", Consolas, monospace'; c.textBaseline = 'middle'; c.textAlign = side === 'left' ? 'right' : 'left';
    var L = lit[side], legW = geo.L * 0.7, footW = geo.L - legW;
    for (var i = first; i <= last; i++) {
      var y = pinY(i) - sy, v = L[i] || 0, col = mix(v);
      if (v > 0.05) { c.save(); c.globalAlpha = v * 0.28; c.fillStyle = 'rgb(255,110,60)'; c.fillRect(Math.min(X(side, u0), X(side, u1)) - 3, y - TH / 2 - 4, geo.L + 6, TH + 8); c.restore(); }
      c.fillStyle = col;
      // gull-wing pin seen from above: leg, then a slightly narrower foot
      if (side === 'left') {
        c.fillRect(X(side, u0 + legW), y - TH / 2, legW, TH);
        c.fillRect(X(side, u1), y - TH / 2 + 1.5, footW + 1, TH - 3);
      } else {
        c.fillRect(X(side, u0), y - TH / 2, legW, TH);
        c.fillRect(X(side, u0 + legW) - 1, y - TH / 2 + 1.5, footW + 1, TH - 3);
      }
      var num = side === 'left' ? i + 1 : geo.count * 2 - i;
      c.fillStyle = v > 0.05 ? col : '#9a9fa8';
      c.fillText(num, X(side, u1 + 8), y + 0.5);
    }
    // pin 1 marker: the orange dot, like the logo
    if (side === 'left') {
      var p1 = pinY(0) - sy - 24;
      if (p1 > -10 && p1 < H) { c.beginPath(); c.arc(X(side, u0 + 12), p1, 4.5, 0, 7); c.fillStyle = 'rgb(255,74,31)'; c.fill(); }
    }
  }

  var lastT = performance.now();
  function frame(now) {
    raf = 0; if (!active) return;
    var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    var sy = scrollY, changed = false;
    ['left', 'right'].forEach(function (s) {
      var L = lit[s];
      for (var k in L) { L[k] -= dt * 1.8; if (L[k] <= 0) delete L[k]; changed = true; }
    });
    if (hoverRange) {
      for (var i = pinAt(hoverRange[0]); i <= pinAt(hoverRange[1]); i++) {
        if (i < 0 || i >= geo.count) continue;
        lit.left[i] = Math.max(lit.left[i] || 0, .95); lit.right[i] = Math.max(lit.right[i] || 0, .95);
      }
      changed = true;
    }
    if (!reduce && !document.hidden) {
      flickT -= dt;
      if (flickT <= 0) {
        flickT = 0.35 + Math.random() * 0.9;
        var side = Math.random() < .5 ? 'left' : 'right', pi = pinAt(sy + Math.random() * geo.H);
        if (pi >= 0 && pi < geo.count) { lit[side][pi] = 1; changed = true; }
      }
    }
    climbs = climbs.filter(function (cl) {
      var t = Math.min(1, (now - cl.t0) / cl.ms), e = t * t * (3 - 2 * t);
      var pf = pinAt(cl.from + (cl.to - cl.from) * e);
      for (var j = pf; j <= pf + 2; j++) if (j >= 0 && j < geo.count) lit.right[j] = 1;
      changed = true;
      if (t >= 1) { if (cl.done) cl.done(); return false; }
      return true;
    });
    if (dirty || changed || sy !== lastY) { drawSide('left', sy); drawSide('right', sy); lastY = sy; dirty = false; }
    kick();
  }
  function kick() { if (!raf && active) raf = requestAnimationFrame(frame); }

  function send(el) {
    if (!active || reduce) return 0;
    var r = el.getBoundingClientRect(), sy = scrollY;
    var from = sy + r.top + r.height / 2, to = Math.max(geo.top, sy + 40);
    var ms = Math.max(380, Math.min(680, (from - to) * 0.9));
    climbs.push({ from: from, to: to, t0: performance.now(), ms: ms });
    setTimeout(function () { if (TP.cartHit) TP.cartHit(); }, ms);
    kick();
    return ms;
  }

  document.addEventListener('pointerover', function (e) {
    var card = e.target.closest && e.target.closest('.card, .ccard, .cat, .pd-stage');
    if (!card) { hoverRange = null; return; }
    var r = card.getBoundingClientRect();
    hoverRange = [r.top + scrollY + 8, r.bottom + scrollY - 8];
    kick();
  });
  document.documentElement.addEventListener('pointerleave', function () { hoverRange = null; });

  TP.circuit = { send: send, rebuild: setup };
  var rt; function later() { clearTimeout(rt); rt = setTimeout(setup, 200); }
  addEventListener('resize', later);
  addEventListener('scroll', kick, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(later).observe(document.body);
  addEventListener('load', later);
  setTimeout(setup, 60);
})();
