(function () {
  TP.boot();
  var $ = TP.$, $$ = TP.$$;
  function when3(fn) { if (window.TP3) fn(); else document.addEventListener('tp3ready', fn, { once: true }); }

  /* ---------- hero: one live 3D gadget, three to pick from ---------- */
  var HERO = ['t-embed-cc1101', 'chameleon-ultra', 'hackrf-one'].map(TP.byId);
  var cur = 0, stage = null, layerA = true, timer = null, auto = true;
  $('#disp').textContent = TP.dispatch().text;
  $('#picker').innerHTML = HERO.map(function (p, i) {
    return '<button class="pick' + (i === 0 ? ' on' : '') + '" data-i="' + i + '"><span class="pi ' + TP.world(p) + '">' + TP.shot(p) + '</span><div><b>' + p.name + '</b><span>' + TP.chf(p.price) + '</span></div></button>';
  }).join('');
  function paint(i) {
    var p = HERO[i], a = $('#hero .bgA'), b = $('#hero .bgB');
    var next = layerA ? b : a, prev = layerA ? a : b;
    next.className = (layerA ? 'bgB ' : 'bgA ') + TP.world(p);
    next.style.opacity = 1; prev.style.opacity = 0; layerA = !layerA;
    $('#hero-link').href = 'product.html?id=' + p.id;
    $('#hero-link').firstChild.nodeValue = p.name + ' · ' + TP.chf(p.price) + ' ';
    $$('#picker .pick').forEach(function (b, k) { b.classList.toggle('on', k === i); });
  }
  $('#hero .bgA').className = 'bgA ' + TP.world(HERO[0]);
  $('#hero .bgA').style.opacity = 1;
  $('#hero-link').href = 'product.html?id=' + HERO[0].id;
  $('#hero-link').firstChild.nodeValue = HERO[0].name + ' · ' + TP.chf(HERO[0].price) + ' ';
  function go(i) { cur = i; TP.heroProduct = HERO[i]; paint(i); if (stage) stage.set(HERO[i]); schedule(); document.dispatchEvent(new Event('tp:hero')); }
  TP.heroProduct = HERO[0];
  function schedule() { clearTimeout(timer); if (auto) timer = setTimeout(function () { if (!document.hidden) go((cur + 1) % HERO.length); else schedule(); }, 7000); }
  $('#picker').addEventListener('click', function (e) { var b = e.target.closest('.pick'); if (b) { auto = false; go(+b.dataset.i); } });
  $('#hero-canvas').addEventListener('pointerdown', function () { auto = false; clearTimeout(timer); });
  when3(function () { stage = TP3.stage($('#hero-canvas'), HERO[cur], { zoom: 1.02, elev: 30, yaw: -0.5 }); TP.heroStage = stage; });
  schedule();

  /* ---------- category tiles ---------- */
  var REP = { handheld: 'flipper-zero', rfid: 'pm3-easy', radio: 'rtl-sdr-v4', bench: 'bus-pirate-5' };
  $('#cats').innerHTML = TP.categories.map(function (c) {
    var list = TP.products.filter(function (p) { return p.cat === c.id; });
    var from = Math.min.apply(null, list.map(function (p) { return p.price; }));
    return '<a class="cat w-' + c.id + '" href="shop.html?cat=' + c.id + '"><span class="cimg">' + TP.shot(TP.byId(REP[c.id])) + '</span>' +
      '<h3 class="display">' + c.name + '</h3><div class="cmeta"><span>' + list.length + ' gadgets · from ' + TP.chf(from) + '</span><span class="arrow">' + TP.ic('arrow') + '</span></div></a>';
  }).join('');

  /* ---------- popular ---------- */
  var pop = ['flipper-zero', 't-embed-cc1101', 'pm3-easy', 'cardputer', 'rtl-sdr-v4', 'heltec-v3', 'chameleon-ultra', 'pinecil-v2'].map(TP.byId);
  $('#popular').innerHTML = pop.map(TP.card).join('');
  TP.syncMarks();
  TP.refresh();
})();
