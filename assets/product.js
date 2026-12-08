(function () {
  TP.boot();
  var $ = TP.$, $$ = TP.$$;
  var p = TP.byId(new URLSearchParams(location.search).get('id')), root = $('#pd-root');
  if (!p) {
    root.innerHTML = '<div class="page-h"><h1 class="display">Not on the shelf.</h1></div><div class="empty"><p>This gadget does not exist (anymore).</p><a class="btn sm" href="shop.html">Back to the shop<span class="knob">' + TP.ic('arrow') + '</span></a></div>';
    return;
  }
  document.title = p.name + ' — Ferret';
  var related = TP.products.filter(function (q) { return q.id !== p.id && q.jobs.some(function (j) { return p.jobs.indexOf(j) >= 0; }); })
    .sort(function (a, b) { return (b.cat === p.cat) - (a.cat === p.cat); }).slice(0, 4);
  var mode = { trx: 'TX + RX', rx: 'receive', rw: 'read / emulate' };
  var bandsHTML = p.bands.map(function (b) {
    return '<span class="' + TP.world(p) + '">' + TP.fmtHz(b[0]) + (b[0] !== b[1] ? ' – ' + TP.fmtHz(b[1]) : '') + '<em>' + mode[b[2]] + '</em></span>';
  }).join('');

  root.innerHTML =
    '<div class="crumb" style="padding-top:26px"><a href="index.html">Home</a> / <a href="shop.html?cat=' + p.cat + '">' + TP.catName(p.cat) + '</a> / ' + p.name + '</div>' +
    '<div class="pd">' +
    '<div class="pd-stage ' + TP.world(p) + '"><div class="canvas" id="pd-canvas"></div>' +
    (p.isNew ? '<span class="badge-new" style="position:absolute;left:22px;top:22px">NEW</span>' : '') +
    '<div class="drag-hint"><i>' + TP.ic('rotate') + '</i>Drag to turn</div></div>' +
    '<div class="pd-info"><div class="maker">' + p.maker + '</div><h1 class="display">' + p.name + '</h1><p class="tagline">' + p.tagline + '</p>' +
    '<div class="buybox"><div class="top"><span class="price">' + TP.chf(p.price) + '</span><span class="vat">incl. VAT</span></div>' +
    '<div class="ship">' + TP.stockHTML(p) + '<span>' + TP.dispatch().text + '</span></div>' +
    '<div class="acts"><span class="qty" id="qty"><button data-q="-1" aria-label="Less">−</button><input value="1" inputmode="numeric" aria-label="Quantity"><button data-q="1" aria-label="More">+</button></span>' +
    '<button class="btn" id="buy" data-add="' + p.id + '">Add to cart<span class="knob">' + TP.ic('plus') + '</span></button></div>' +
    '<div class="pd-sub"><button data-wish="' + p.id + '">' + TP.ic('heart') + 'Save</button><button data-cmp="' + p.id + '">' + TP.ic('compare') + 'Compare</button></div></div>' +
    '<div class="inbox"><h5>In the box</h5><ul>' + p.box.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul></div>' +
    '</div></div>' +
    '<div class="pd-more"><div><h2 class="display">What it does.</h2><p class="about">' + p.about + '</p>' +
    (p.bands.length ? '<div class="freq">' + bandsHTML + '</div>' : '') +
    (p.bands.length || p.cat === 'rfid' ? '<div class="note">' + TP.ic('info') + '<span>Only transmit, read or emulate on devices, cards and frequencies you own or may test. In Switzerland, transmitting is limited to licence-free bands (BAKOM).</span></div>' : '') +
    '</div><div><h2 class="display">Specs.</h2><dl class="specs">' + Object.keys(p.specs).map(function (k) { return '<div><dt>' + k + '</dt><dd>' + p.specs[k] + '</dd></div>'; }).join('') + '<div><dt>Size</dt><dd>' + p.size[0] + ' × ' + p.size[1] + ' mm</dd></div></dl></div></div>' +
    '<section class="sec"><div class="sec-h"><h2 class="display">Goes well with.</h2></div><div class="grid">' + related.map(TP.card).join('') + '</div></section>';

  function when3(fn) { if (window.TP3) fn(); else document.addEventListener('tp3ready', fn, { once: true }); }
  when3(function () { TP.pdStage = TP3.stage($('#pd-canvas'), p, { zoom: 1.32, elev: 34, yaw: -0.45 }); });
  var qi = $('#qty input');
  function setQ(n) { n = Math.max(1, Math.min(p.stock, n || 1)); qi.value = n; $('#buy').dataset.q = n; }
  $('#qty').addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) setQ(+qi.value + +b.dataset.q); });
  qi.addEventListener('change', function () { setQ(parseInt(qi.value, 10)); });
  setQ(1);
  TP.syncMarks(); TP.refresh();
})();
