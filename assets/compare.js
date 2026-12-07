(function () {
  TP.boot();
  var $ = TP.$;
  var P = new URLSearchParams(location.search);
  if (P.get('ids')) TP.store.setCmp(P.get('ids').split(','));
  function picker(ids) {
    return '<select class="sel" data-pick><option value="">+ Add a gadget</option>' + TP.categories.map(function (c) {
      return '<optgroup label="' + c.name + '">' + TP.products.filter(function (p) { return p.cat === c.id && ids.indexOf(p.id) < 0; }).map(function (p) { return '<option value="' + p.id + '">' + p.name + '</option>'; }).join('') + '</optgroup>';
    }).join('') + '</select>';
  }
  function render() {
    var ids = TP.store.cmp().filter(TP.byId), ps = ids.map(TP.byId);
    $('#cmp-n').textContent = ps.length + ' of 3';
    if (!ps.length) {
      $('#cmp-root').innerHTML = '<div class="empty"><h3 class="display">Pick two or three gadgets.</h3><p>Or start with a classic:</p>' +
        '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="pill" href="compare.html?ids=flipper-zero,t-embed-cc1101">Flipper Zero vs T-Embed</a><a class="pill" href="compare.html?ids=pm3-easy,pm3-rdv4,chameleon-ultra">Proxmark Easy vs RDV4 vs Chameleon</a><a class="pill" href="compare.html?ids=hackrf-one,rtl-sdr-v4">HackRF vs RTL-SDR</a></div>' +
        '<div style="max-width:320px;margin:22px auto 0">' + picker([]) + '</div></div>';
      return;
    }
    var keys = [];
    ps.forEach(function (p) { Object.keys(p.specs).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); }); });
    var only = $('#only-diff').checked, pad = ps.length < 3 ? '<td></td>' : '';
    function row(label, vals) {
      var diff = ps.length > 1 && vals.some(function (v) { return v !== vals[0]; });
      if (only && !diff && ps.length > 1) return '';
      return '<tr' + (diff ? ' class="diff"' : '') + '><th>' + label + '</th>' + vals.map(function (v) { return '<td>' + (v || '—') + '</td>'; }).join('') + pad + '</tr>';
    }
    var head = '<tr class="head"><th></th>' + ps.map(function (p) {
      return '<td><a class="cimg ' + TP.world(p) + '" href="product.html?id=' + p.id + '">' + TP.shot(p) + '</a><a class="cname" href="product.html?id=' + p.id + '">' + p.name + '</a><button class="cx" data-x="' + p.id + '">Remove</button></td>';
    }).join('') + (ps.length < 3 ? '<td><div class="cmp-add">' + picker(ids) + '</div></td>' : '') + '</tr>';
    var hz = function (p) { return p.bands.map(function (b) { return TP.fmtHz(b[0]) + (b[0] !== b[1] ? '–' + TP.fmtHz(b[1]) : ''); }).join('<br>'); };
    var body = row('Price', ps.map(function (p) { return TP.chf(p.price); })) +
      row('Size', ps.map(function (p) { return p.size[0] + ' × ' + p.size[1] + ' mm'; })) +
      row('Main chip', ps.map(function (p) { return p.chip; })) +
      row('Frequencies', ps.map(hz)) +
      keys.map(function (k) { return row(k, ps.map(function (p) { return p.specs[k] || ''; })); }).join('') +
      '<tr><th></th>' + ps.map(function (p) { return '<td style="border:0;padding-top:22px"><button class="btn sm" data-add="' + p.id + '">Add to cart<span class="knob">' + TP.ic('plus') + '</span></button></td>'; }).join('') + (ps.length < 3 ? '<td style="border:0"></td>' : '') + '</tr>';
    $('#cmp-root').innerHTML = '<div class="cmp-wrap"><table class="cmp">' + head + body + '</table></div>';
    TP.refresh($('#cmp-root'));
  }
  document.addEventListener('change', function (e) { if (e.target.matches('[data-pick]') && e.target.value) TP.store.toggleCmp(e.target.value); if (e.target.id === 'only-diff') render(); });
  document.addEventListener('click', function (e) { var x = e.target.closest('[data-x]'); if (x) TP.store.toggleCmp(x.dataset.x); });
  TP.on(render); render();
})();
