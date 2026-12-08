/* Ferret Showroom (dark redesign): boot screen once per visit + live footer status line. */
(function () {
  if (!document.documentElement.classList.contains('tech')) return;
  var TP = window.TP;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var units = TP.products.reduce(function (a, p) { return a + p.stock; }, 0);

  if (!sessionStorage.getItem('fr_boot2') && !reduce) {
    sessionStorage.setItem('fr_boot2', '1');
    var boot = document.createElement('div');
    boot.className = 'boot';
    boot.innerHTML = '<pre></pre><span class="skip">click to skip</span>';
    document.documentElement.appendChild(boot);
    var lines = [
      'FERRET/OS 3.0  <span class="sig">●</span> showroom',
      '> lights ..................... <span class="ok">on</span>',
      '> devices on the floor ....... <span class="ok">' + TP.products.length + '</span>',
      '> units in stock ............. <span class="ok">' + units + '</span>',
      'READY <span class="cur"></span>'
    ];
    var pre = boot.querySelector('pre'), k = 0;
    var tick = setInterval(function () { pre.innerHTML = lines.slice(0, ++k).join('\n'); if (k >= lines.length) { clearInterval(tick); setTimeout(done, 380); } }, 120);
    var done = function () { clearInterval(tick); boot.classList.add('out'); setTimeout(function () { boot.remove(); }, 500); };
    boot.addEventListener('click', done);
    addEventListener('keydown', done, { once: true });
  }

  /* hover preview on index rows: a 3D shot of the device follows the cursor */
  var tip = null, tipId = null;
  document.addEventListener('pointermove', function (e) {
    var row = e.target.closest && e.target.closest('.irow');
    if (!tip) { tip = document.getElementById('ptip'); if (!tip) { tip = document.createElement('div'); tip.id = 'ptip'; tip.className = 'ptip'; document.body.appendChild(tip); } }
    if (!row || innerWidth < 980) { tip.classList.remove('on'); tipId = null; return; }
    if (row.dataset.id !== tipId) {
      tipId = row.dataset.id; var p = TP.byId(tipId);
      tip.className = 'ptip w-' + p.cat; tip.innerHTML = TP.shot(p); TP.refresh(tip);
      requestAnimationFrame(function () { tip.classList.add('on'); });
    }
    tip.style.left = Math.min(innerWidth - 280, e.clientX + 28) + 'px';
    tip.style.top = Math.max(90, Math.min(innerHeight - 216, e.clientY - 98)) + 'px';
  });

  document.addEventListener('DOMContentLoaded', function () {
    var f = document.querySelector('.ftr .in'); if (!f) return;
    var s = document.createElement('div'); s.className = 'status'; f.appendChild(s);
    function render() {
      s.innerHTML = '<span class="on">● system online</span><span><b>' + TP.products.length + '</b> devices</span><span><b>' + units + '</b> units</span><span>dispatch <b>' + (TP.dispatch().open ? 'open' : 'closed') + '</b></span><span>local <b>' + new Date().toTimeString().slice(0, 8) + '</b></span>';
    }
    render(); setInterval(render, 1000);
  });
})();
