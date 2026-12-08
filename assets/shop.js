(function () {
  TP.boot();
  var $ = TP.$, $$ = TP.$$;
  var P = new URLSearchParams(location.search);
  var S = {
    q: P.get('q') || '', cat: P.get('cat') || '',
    job: (P.get('job') || '').split(',').filter(Boolean),
    band: (P.get('band') || '').split(',').filter(Boolean),
    min: P.get('min') || '', max: P.get('max') || '',
    stock: P.get('stock') === '1', wish: P.get('wish') === '1',
    sort: P.get('sort') || 'featured', open: false
  };
  function match(p, skip) {
    if (S.q && TP.search(S.q).every(function (r) { return r.p.id !== p.id; })) return false;
    if (skip !== 'cat' && S.cat && p.cat !== S.cat) return false;
    if (skip !== 'job' && S.job.length && !S.job.some(function (j) { return p.jobs.indexOf(j) >= 0; })) return false;
    if (skip !== 'band' && S.band.length && !S.band.some(function (id) { var b = TP.bands.find(function (x) { return x.id === id; }); return b && TP.covers(p, b.mark); })) return false;
    if (S.min !== '' && p.price < +S.min) return false;
    if (S.max !== '' && p.price > +S.max) return false;
    if (S.stock && p.stock <= 5) return false;
    if (S.wish && TP.store.wish().indexOf(p.id) < 0) return false;
    return true;
  }
  function nFilters() { return S.job.length + S.band.length + (S.min !== '' || S.max !== '' ? 1 : 0) + (S.stock ? 1 : 0) + (S.wish ? 1 : 0); }
  var REP = { handheld: 't-embed-cc1101', rfid: 'chameleon-ultra', radio: 'hackrf-one', bench: 'pico-2w' };
  function pills() {
    var all = TP.products.filter(function (p) { return match(p, 'cat'); }).length;
    var mini = TP.categories.map(function (c) { return '<i class="w-' + c.id + '"></i>'; }).join('');
    $('#cat-pills').innerHTML = '<button class="tab' + (S.cat ? '' : ' on') + '" data-cat=""><span class="tthumb all">' + mini + '</span><span class="tl"><b>All</b><span>' + all + ' gadgets</span></span></button>' + TP.categories.map(function (c) {
      var n = TP.products.filter(function (p) { return p.cat === c.id && match(p, 'cat'); }).length;
      return '<button class="tab' + (S.cat === c.id ? ' on' : '') + '" data-cat="' + c.id + '"><span class="tthumb w-' + c.id + '">' + TP.shot(TP.byId(REP[c.id])) + '</span><span class="tl"><b>' + c.name + '</b><span>' + n + (n === 1 ? ' gadget' : ' gadgets') + '</span></span></button>';
    }).join('');
  }
  function panel() {
    function opt(type, id, label, n, on) { return '<button class="opt' + (on ? ' on' : '') + (n ? '' : ' zero') + '" data-t="' + type + '" data-v="' + id + '">' + label + '<sup>' + n + '</sup></button>'; }
    $('#fpanel').innerHTML =
      '<div><h5>What do you want to do?</h5><div class="opts">' + TP.jobs.map(function (j) { return opt('job', j.id, j.short, TP.products.filter(function (p) { return p.jobs.indexOf(j.id) >= 0 && match(p, 'job'); }).length, S.job.indexOf(j.id) >= 0); }).join('') + '</div></div>' +
      '<div><h5>Frequency</h5><div class="opts">' + TP.bands.map(function (b) { return opt('band', b.id, b.name, TP.products.filter(function (p) { return TP.covers(p, b.mark) && match(p, 'band'); }).length, S.band.indexOf(b.id) >= 0); }).join('') + '</div></div>' +
      '<div><h5>Price in CHF</h5><div class="range"><input id="f-min" inputmode="numeric" placeholder="Min" value="' + S.min + '"><span class="muted">–</span><input id="f-max" inputmode="numeric" placeholder="Max" value="' + S.max + '"></div></div>' +
      '<div class="foot"><div style="display:flex;gap:22px;flex-wrap:wrap"><label class="toggle"><input type="checkbox" id="f-stock"' + (S.stock ? ' checked' : '') + '> Ships today</label><label class="toggle"><input type="checkbox" id="f-wish"' + (S.wish ? ' checked' : '') + '> Only my wishlist</label></div><button class="clear" id="f-clear">Clear filters</button></div>';
    $('#fpanel').classList.toggle('open', S.open);
    $('#fbtn').classList.toggle('on', S.open);
    $('#fcount').textContent = nFilters() || '';
  }
  function active() {
    var c = [];
    if (S.q) c.push(['q', '', '“' + TP.esc(S.q) + '”']);
    S.job.forEach(function (id) { c.push(['job', id, TP.jobs.find(function (j) { return j.id === id; }).short]); });
    S.band.forEach(function (id) { c.push(['band', id, TP.bands.find(function (b) { return b.id === id; }).name]); });
    if (S.min !== '' || S.max !== '') c.push(['price', '', 'CHF ' + (S.min || 0) + '–' + (S.max || '∞')]);
    if (S.stock) c.push(['stock', '', 'Ships today']);
    if (S.wish) c.push(['wish', '', 'Wishlist']);
    $('#active-f').innerHTML = c.map(function (x) { return '<button data-k="' + x[0] + '" data-v="' + x[1] + '">' + x[2] + TP.ic('x') + '</button>'; }).join('');
  }
  function render() {
    var list = TP.products.filter(function (p) { return match(p); });
    var srt = {
      featured: function (a, b) { return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || TP.products.indexOf(a) - TP.products.indexOf(b); },
      'price-asc': function (a, b) { return a.price - b.price; }, 'price-desc': function (a, b) { return b.price - a.price; },
      name: function (a, b) { return a.name.localeCompare(b.name); }
    }[S.sort];
    list.sort(srt);
    var title = S.wish ? 'Wishlist' : S.cat ? TP.catName(S.cat) : S.q ? 'Search' : 'All gadgets';
    $('#title').firstChild.nodeValue = title; $('#crumb').textContent = title; document.title = title + ' — Ferret';
    $('#count').textContent = list.length + (list.length === 1 ? ' gadget' : ' gadgets');
    $('#sort').value = S.sort;
    pills(); panel(); active();
    $$('.nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === (S.cat ? 'shop.html?cat=' + S.cat : 'shop.html')); });
    var listing = TP.tech
      ? '<div class="ihead"><span>No.</span><span>Device</span><span>Category</span><span>Chip</span><span>Frequency, 100 kHz – 7 GHz</span><span>Stock</span><span>Price</span><span></span></div><div class="ilist shop">' + list.map(function (p) { return TP.indexRow(p, TP.products.indexOf(p)); }).join('') + '</div>'
      : '<div class="grid">' + list.map(TP.card).join('') + '</div>';
    $('#results').innerHTML = list.length ? listing :
      '<div class="empty"><h3 class="display">Nothing matches.</h3><p>' + (S.wish ? 'Your wishlist is empty. Tap the heart on any gadget to save it.' : 'Try removing a filter.') + '</p><button class="btn sm" id="empty-clear">Show all gadgets<span class="knob">' + TP.ic('arrow') + '</span></button></div>';
    var ec = $('#empty-clear'); if (ec) ec.onclick = clearAll;
    TP.syncMarks(); TP.refresh();
  }
  function push() {
    var u = new URLSearchParams();
    if (S.q) u.set('q', S.q); if (S.cat) u.set('cat', S.cat);
    if (S.job.length) u.set('job', S.job.join(',')); if (S.band.length) u.set('band', S.band.join(','));
    if (S.min !== '') u.set('min', S.min); if (S.max !== '') u.set('max', S.max);
    if (S.stock) u.set('stock', 1); if (S.wish) u.set('wish', 1); if (S.sort !== 'featured') u.set('sort', S.sort);
    history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
    render();
  }
  function clearAll() { S.q = ''; S.cat = ''; S.job = []; S.band = []; S.min = ''; S.max = ''; S.stock = false; S.wish = false; push(); }
  $('#cat-pills').addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (b) { S.cat = b.dataset.cat; push(); } });
  $('#fbtn').addEventListener('click', function () { S.open = !S.open; panel(); });
  $('#fpanel').addEventListener('click', function (e) {
    var o = e.target.closest('.opt');
    if (o) { var a = S[o.dataset.t], i = a.indexOf(o.dataset.v); if (i < 0) a.push(o.dataset.v); else a.splice(i, 1); push(); }
    if (e.target.id === 'f-clear') clearAll();
  });
  $('#fpanel').addEventListener('change', function (e) {
    if (e.target.id === 'f-stock') { S.stock = e.target.checked; push(); }
    if (e.target.id === 'f-wish') { S.wish = e.target.checked; push(); }
  });
  var t;
  $('#fpanel').addEventListener('input', function (e) {
    if (e.target.id !== 'f-min' && e.target.id !== 'f-max') return;
    var id = e.target.id, v = e.target.value.replace(/\D/g, ''); e.target.value = v;
    clearTimeout(t); t = setTimeout(function () { S[id === 'f-min' ? 'min' : 'max'] = v; push(); var el = $('#' + id); el.focus(); el.setSelectionRange(v.length, v.length); }, 400);
  });
  $('#active-f').addEventListener('click', function (e) {
    var c = e.target.closest('button'); if (!c) return;
    var k = c.dataset.k, v = c.dataset.v;
    if (k === 'q') S.q = ''; else if (k === 'price') { S.min = ''; S.max = ''; } else if (k === 'stock') S.stock = false; else if (k === 'wish') S.wish = false;
    else S[k].splice(S[k].indexOf(v), 1);
    push();
  });
  $('#sort').addEventListener('change', function (e) { S.sort = e.target.value; push(); });
  TP.on(function () { if (S.wish) render(); });
  if (nFilters()) S.open = false;
  render();
})();
