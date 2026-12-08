/* Ferret TECH variant: boot screen, decoding headlines, oscilloscope screens with a live signal + readouts,
   footer status line. Loaded only by /tech/ pages. */
(function () {
  if (!document.documentElement.classList.contains('tech')) return;
  var TP = window.TP;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. boot screen: once per visit ---------- */
  if (!sessionStorage.getItem('fr_boot') && !reduce) {
    sessionStorage.setItem('fr_boot', '1');
    var boot = document.createElement('div');
    boot.className = 'boot';
    boot.innerHTML = '<pre></pre><span class="skip">click to skip</span>';
    document.documentElement.appendChild(boot);
    var stock = TP.products.reduce(function (a, p) { return a + p.stock; }, 0);
    var lines = [
      'FERRET/OS 2.6  <span class="sig">●</span> boot',
      '> mount catalogue ............ <span class="ok">' + TP.products.length + ' devices</span>',
      '> count stock ................ <span class="ok">' + stock + ' units</span>',
      '> build 3d models ............ <span class="ok">ok</span>',
      '> dispatch window ............ <span class="ok">16:00 CET</span>',
      'READY <span class="cur"></span>'
    ];
    var pre = boot.querySelector('pre'), k = 0;
    var tick = setInterval(function () {
      pre.innerHTML = lines.slice(0, ++k).join('\n');
      if (k >= lines.length) { clearInterval(tick); setTimeout(done, 420); }
    }, 130);
    var done = function () { clearInterval(tick); boot.classList.add('out'); setTimeout(function () { boot.remove(); }, 500); };
    boot.addEventListener('click', done);
    addEventListener('keydown', done, { once: true });
  }

  /* ---------- 2. decoding headlines ---------- */
  var GLYPHS = '01#%&<>/\\=+*';
  function decode(el) {
    if (el.dataset.dec || reduce) return;
    var node = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild : null;
    if (!node) return;
    el.dataset.dec = 1;
    var final = node.nodeValue, t0 = performance.now(), dur = 520 + final.length * 14;
    var span = document.createElement('span'); el.replaceChild(span, node);
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur), out = '';
      for (var i = 0; i < final.length; i++) {
        var c = final[i];
        if (c === ' ' || i / final.length < p * 1.15 - 0.15) out += TP.esc(c);
        else out += '<span class="gl">' + GLYPHS[(Math.random() * GLYPHS.length) | 0] + '</span>';
      }
      span.innerHTML = out;
      if (p < 1) requestAnimationFrame(step); else el.replaceChild(document.createTextNode(final), span);
    })(t0);
  }
  function watchHeadlines() {
    var els = document.querySelectorAll('.hero-text h1, .sec-h h2, #title, .pd-info h1, .page-h h1 > span:first-child');
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); decode(e.target); } }); }, { threshold: .4 });
    Array.prototype.forEach.call(els, function (el) { io.observe(el); });
  }

  /* ---------- 3. scope screen: graticule + live signal trace + readouts ---------- */
  function scope(host, opts) {
    var c = document.createElement('canvas'); c.className = 'scope'; c.setAttribute('aria-hidden', 'true');
    host.insertBefore(c, host.firstChild);
    var g = c.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), w = 0, h = 0, visible = true;
    function size() { var r = c.getBoundingClientRect(); w = r.width; h = r.height; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    size(); addEventListener('resize', size);
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(c);
    var bits = [];
    function setBits(p) { // the signal pattern is derived from the product, so each device "sends" its own code
      bits = []; var s = 0; for (var i = 0; i < p.id.length; i++) s = (s * 31 + p.id.charCodeAt(i)) >>> 0;
      for (var j = 0; j < 24; j++) { bits.push((s >> (j % 30)) & 1); s = (s * 1103515245 + 12345) >>> 0; }
    }
    setBits(opts.product());
    document.addEventListener('tp:hero', function () { setBits(opts.product()); });
    function draw(now) {
      requestAnimationFrame(draw);
      if (!visible || document.hidden) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      // graticule: 10 x 8 divisions, finer ticks on the centre axes, like a real scope screen
      var cols = 10, rows = 8, dx = w / cols, dy = h / rows;
      g.strokeStyle = 'rgba(20,21,26,.09)'; g.lineWidth = 1; g.beginPath();
      for (var i = 1; i < cols; i++) { g.moveTo(Math.round(i * dx) + .5, 0); g.lineTo(Math.round(i * dx) + .5, h); }
      for (var j = 1; j < rows; j++) { g.moveTo(0, Math.round(j * dy) + .5); g.lineTo(w, Math.round(j * dy) + .5); }
      g.stroke();
      g.strokeStyle = 'rgba(20,21,26,.2)'; g.beginPath();
      for (var t = 0; t <= cols * 5; t++) { var x = Math.round(t * dx / 5) + .5; g.moveTo(x, h / 2 - 3); g.lineTo(x, h / 2 + 3); }
      for (var u = 0; u <= rows * 5; u++) { var y = Math.round(u * dy / 5) + .5; g.moveTo(w / 2 - 3, y); g.lineTo(w / 2 + 3, y); }
      g.stroke();
      // signal: an OOK packet (like a 433 MHz remote) scrolling across, with a faint carrier ripple
      var base = h * (opts.base || .7), amp = h * .065, bw = w / 11, off = (now / 1000 * 60) % (bits.length * bw);
      function yAt(px) {
        var pos = (px + off) % (bits.length * bw), bit = bits[Math.floor(pos / bw)];
        var frac = (pos % bw) / bw, on = bit ? frac < .62 : frac < .22;
        return base - (on ? amp : 0) + Math.sin(px * .9 + now / 40) * (on ? 1.6 : .5);
      }
      for (var pass = 0; pass < 2; pass++) {
        g.beginPath();
        for (var px = 0; px <= w; px += 2) { var yy = yAt(px); if (px) g.lineTo(px, yy); else g.moveTo(px, yy); }
        g.strokeStyle = pass ? 'rgba(255,74,31,.95)' : 'rgba(255,74,31,.18)';
        g.lineWidth = pass ? 1.5 : 5; g.lineJoin = 'round'; g.stroke();
      }
      { // fade the trace in from the left so it never collides with the headline
        g.save(); g.globalCompositeOperation = 'destination-out';
        var fg = g.createLinearGradient(0, 0, w * .32, 0); fg.addColorStop(0, 'rgba(0,0,0,1)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = fg; g.fillRect(0, base - amp - 12, w * .32, amp + 24); g.restore();
      }
      // trigger marker

    }
    if (!reduce) requestAnimationFrame(draw); else { visible = true; draw(performance.now()); }
  }
  function hud(host, getP, getStage) {
    var d = document.createElement('div'); d.className = 'hud';
    host.appendChild(d);
    var sig = -42;
    function band(p) { return p.bands.length ? TP.fmtHz(p.bands[0][0]) : 'NO RF'; }
    function render() {
      var p = getP(), st = getStage && getStage();
      var rot = st ? ((st.yaw * 180 / Math.PI) % 360 + 360) % 360 : 0;
      sig += (Math.random() - .5) * 2.4; sig = Math.max(-58, Math.min(-31, sig));
      var now = new Date();
      d.innerHTML = '<div><i class="dot"></i><b>CH1</b><b>' + band(p) + '</b></div>' +
        '<div><span>ROT</span><b>' + ('00' + rot.toFixed(1)).slice(-5) + '°</b></div>' +
        '<div><span>SIG</span><b>' + sig.toFixed(0) + ' dBm</b></div>' +
        '<div><span>T</span><b>' + now.toTimeString().slice(0, 8) + '</b></div>';
    }
    render(); setInterval(render, 140);
  }

  /* ---------- 4. footer status line ---------- */
  function status() {
    var f = document.querySelector('.ftr .in'); if (!f) return;
    var s = document.createElement('div'); s.className = 'status'; f.appendChild(s);
    var stock = TP.products.reduce(function (a, p) { return a + p.stock; }, 0);
    function render() {
      var d = TP.dispatch();
      s.innerHTML = '<span class="on">● system online</span><span><b>' + TP.products.length + '</b> devices</span><span><b>' + stock + '</b> units in stock</span><span>dispatch <b>' + (d.open ? 'open' : 'closed') + '</b></span><span>local <b>' + new Date().toTimeString().slice(0, 8) + '</b></span><span>build <b>v2.6.' + (TP.products.length * 7) + '</b></span>';
    }
    render(); setInterval(render, 1000);
  }

  document.addEventListener('DOMContentLoaded', function () {
    watchHeadlines();
    status();
    var hs = document.querySelector('.hero-stage');
    if (hs) { scope(hs, { product: function () { return TP.heroProduct || TP.products[0]; } }); hud(hs, function () { return TP.heroProduct || TP.products[0]; }, function () { return TP.heroStage; }); }
    var pd = document.querySelector('.pd-stage');
    if (pd) {
      var pid = new URLSearchParams(location.search).get('id'), p = TP.byId(pid) || TP.products[0];
      scope(pd, { product: function () { return p; }, base: .8 });
      hud(pd, function () { return p; }, function () { return TP.pdStage; });
    }
  });
})();
