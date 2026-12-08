/* Shared shell: header, footer, store (cart / wishlist / compare), cart drawer, search palette */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  TP.$ = $; TP.$$ = $$;

  var IC = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    heart: '<path class="heart" d="M12 19.5s-7-4.3-7-9.2A3.8 3.8 0 0112 8a3.8 3.8 0 017 2.3c0 4.9-7 9.2-7 9.2z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    ne: '<path d="M7 17L17 7M9 7h8v8"/>',
    compare: '<path d="M8 4v16M16 4v16M4 8h8M12 16h8"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
    back: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
    rotate: '<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>'
  };
  TP.ic = function (n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; };
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  TP.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  TP.shot = function (p) { return '<img class="shot" data-shot="' + p.id + '" src="' + BLANK + '" alt="' + TP.esc(p.name) + '">'; };
  TP.refresh = function (root) { if (window.TP3) window.TP3.fill(root); };
  TP.world = function (p) { return 'w-' + p.cat; };
  TP.catColor = { handheld: '#b9ea4c', rfid: '#74d8b6', radio: '#b39cff', bench: '#ffcc33' };

  TP.chf = function (n) {
    var whole = Math.floor(n + 1e-9), cents = Math.round((n - whole) * 100);
    var s = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, '’');
    return 'CHF ' + s + '.' + (cents ? (cents < 10 ? '0' + cents : cents) : '–');
  };
  TP.stockHTML = function (p) {
    if (p.stock <= 0) return '<span class="stock out">Sold out</span>';
    if (p.stock <= 5) return '<span class="stock low">Only ' + p.stock + ' left</span>';
    return '<span class="stock">In stock</span>';
  };
  TP.fmtHz = function (hz) {
    if (hz >= 1e9) return +(hz / 1e9).toFixed(2) + ' GHz';
    if (hz >= 1e6) return +(hz / 1e6).toFixed(2) + ' MHz';
    if (hz >= 1e3) return +(hz / 1e3).toFixed(0) + ' kHz';
    return hz + ' Hz';
  };
  TP.catName = function (id) { var c = TP.categories.find(function (c) { return c.id === id; }); return c ? c.name : id; };
  TP.jobName = function (id) { var j = TP.jobs.find(function (j) { return j.id === id; }); return j ? j.name : id; };
  TP.covers = function (p, hz) {
    return p.bands.some(function (b) { var lo = b[0], hi = b[1]; if (lo === hi) { lo *= 0.985; hi *= 1.015; } return hz >= lo && hz <= hi; });
  };

  /* ---------- store ---------- */
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  TP.store = {
    cart: function () { return load('tp_cart', {}); },
    setQty: function (id, q) {
      var c = load('tp_cart', {}), p = TP.byId(id);
      q = Math.max(0, Math.min(q, p ? p.stock : 99));
      if (q) c[id] = q; else delete c[id];
      save('tp_cart', c); TP.emit();
    },
    add: function (id, q) { var c = load('tp_cart', {}); TP.store.setQty(id, (c[id] || 0) + (q || 1)); },
    count: function () { var c = load('tp_cart', {}); return Object.keys(c).reduce(function (a, k) { return a + c[k]; }, 0); },
    lines: function () { var c = load('tp_cart', {}); return Object.keys(c).map(function (k) { return { p: TP.byId(k), q: c[k] }; }).filter(function (l) { return l.p; }); },
    subtotal: function () { return TP.store.lines().reduce(function (a, l) { return a + l.p.price * l.q; }, 0); },
    clear: function () { save('tp_cart', {}); TP.emit(); },
    wish: function () { return load('tp_wish', []); },
    toggleWish: function (id) { var w = load('tp_wish', []), i = w.indexOf(id); if (i < 0) w.push(id); else w.splice(i, 1); save('tp_wish', w); TP.emit(); return i < 0; },
    cmp: function () { return load('tp_cmp', []); },
    toggleCmp: function (id) {
      var w = load('tp_cmp', []), i = w.indexOf(id);
      if (i < 0) { if (w.length >= 3) { TP.toast('Compare holds 3 gadgets. Remove one first.'); return false; } w.push(id); } else w.splice(i, 1);
      save('tp_cmp', w); TP.emit(); return i < 0;
    },
    setCmp: function (arr) { save('tp_cmp', arr.filter(TP.byId).slice(0, 3)); TP.emit(); }
  };
  TP.SHIP = 7.9; TP.FREE = 100;
  var subs = [];
  TP.on = function (fn) { subs.push(fn); };
  TP.emit = function () { subs.forEach(function (f) { f(); }); };
  addEventListener('storage', function () { TP.emit(); });

  TP.dispatch = function (now) {
    now = now || new Date();
    var d = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
    if (d >= 1 && d <= 5 && h < 16) {
      var mins = Math.round((16 - h) * 60);
      return { open: true, text: 'Order in the next ' + (mins >= 60 ? Math.floor(mins / 60) + ' h ' : '') + (mins % 60) + ' min, it ships today' };
    }
    var next = new Date(now); next.setDate(now.getDate() + 1);
    while (next.getDay() === 0 || next.getDay() === 6) next.setDate(next.getDate() + 1);
    var day = (d >= 1 && d <= 4 && h >= 16) ? 'tomorrow morning' : next.toLocaleDateString('en-GB', { weekday: 'long' });
    return { open: false, text: 'Ships ' + day + ' from Brugg' };
  };

  /* ---------- logo: a chip (IC with pins) whose die is the stencil F; pin-1 corner cut at 45 degrees like the letters ---------- */
  function chipMark(body, letter) {
    var pins = '';
    for (var i = 0; i < 4; i++) {
      var p = 10.2 + i * 6.5;
      pins += '<rect x="' + (p - 1.4) + '" y="0" width="2.8" height="5" rx=".7"/><rect x="' + (p - 1.4) + '" y="35" width="2.8" height="5" rx=".7"/>' +
        '<rect x="0" y="' + (p - 1.4) + '" width="5" height="2.8" rx=".7"/><rect x="35" y="' + (p - 1.4) + '" width="5" height="2.8" rx=".7"/>';
    }
    return '<svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true"><g fill="' + body + '">' + pins + '</g>' +
      '<path d="M10 4H31Q36 4 36 9V31Q36 36 31 36H9Q4 36 4 31V10Z" fill="' + body + '"/>' +
      '<g transform="translate(13.6 10.6) scale(.94)" fill="' + letter + '" fill-rule="evenodd"><path d="M0 0H12L15 3V5H5V20H2.6L0 17.4ZM6.4 8.6H13V12.6H6.4Z"/></g>' +
      '<circle cx="29.6" cy="29.4" r="2.2" fill="#ff4a1f"/></svg>';
  }
  var DARK = document.documentElement.classList.contains('tech');
  var MARK = DARK ? chipMark('#f4f4f5', '#09090b') : chipMark('#14151a', '#ffffff');
  var GL = {
    F: [15, 'M0 0H12L15 3V5H5V20H2.6L0 17.4ZM6.4 8.6H13V12.6H6.4Z'],
    E: [16, 'M0 0H13L16 3V5H5V15H16V20H2.6L0 17.4ZM6.4 7.7H14V12.3H6.4Z'],
    R: [17.4, 'M0 0H5V20H2.6L0 17.4ZM6.4 0H13L17 4V9.4L14.3 12.1L17.4 20H11.8L9 13.6H6.4V8.6H11.2L12 7.8V5.8L11.2 5H6.4Z'],
    T: [17, 'M0 0H14L17 3V5H0ZM6 6.4H11V20H8.6L6 17.4Z']
  };
  function wordmark(color) {
    var x = 0, d = '';
    'FERRET'.split('').forEach(function (ch) { d += '<path transform="translate(' + x + ' 0)" d="' + GL[ch][1] + '"/>'; x += GL[ch][0] + 2.4; });
    return '<svg class="logo-word" viewBox="0 0 ' + (x - 2.4) + ' 20" aria-label="Ferret" role="img"><g fill="' + color + '" fill-rule="evenodd">' + d + '</g></svg>';
  }
  TP.MARK = MARK; TP.wordmark = wordmark;

  function header(page) {
    var nav = [['shop.html', 'Shop', 'shop'], ['shop.html?cat=handheld', 'Handhelds', 'handheld'], ['shop.html?cat=rfid', 'RFID & NFC', 'rfid'], ['shop.html?cat=radio', 'Radio', 'radio'], ['compare.html', 'Compare', 'compare']];
    var cat = new URLSearchParams(location.search).get('cat');
    var on = page === 'shop' && cat ? cat : page;
    return '<header class="hdr" id="hdr-el"><div class="wrap">' +
      '<a class="logo" href="index.html" aria-label="Ferret home">' + MARK + wordmark(DARK ? '#f4f4f5' : '#14151a') + '</a>' +
      '<nav class="nav">' + nav.map(function (n) { return '<a href="' + n[0] + '"' + (n[2] === on ? ' class="on"' : '') + '>' + n[1] + '</a>'; }).join('') + '</nav>' +
      '<button class="search" id="open-search" aria-label="Search">' + TP.ic('search', 'ic-s') + '<span class="ph" id="ph">Search gadgets</span><span class="go">' + TP.ic('search') + '</span></button>' +
      '<div class="hdr-r">' +
      '<a class="icon-btn hide-s" href="shop.html?wish=1" aria-label="Wishlist" title="Wishlist">' + TP.ic('heart') + '<span class="count" id="wish-count"></span></a>' +
      '<a class="icon-btn hide-s" href="compare.html" aria-label="Compare" title="Compare">' + TP.ic('compare') + '<span class="count" id="cmp-count"></span></a>' +
      '<button class="cartchip" id="open-cart" aria-label="Cart"><i class="pins t"></i><i class="pins b"></i><i class="p1"></i><svg class="ic" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg><span class="lbl">Cart</span><span class="led" id="cart-count">00</span></button>' +
      '</div></div></header>';
  }
  function footer() {
    return '<footer class="ftr"><div class="in"><div class="ftr-top">' +
      '<div><a class="logo" href="index.html" aria-label="Ferret home">' + chipMark('#ffffff', '#14151a') + wordmark('#ffffff') + '</a><p>Gadgets for people who open things. Ferret out what is inside. Picked, tested and packed by two people in Brugg, Switzerland.</p></div>' +
      '<div><h5>Shop</h5><ul>' + TP.categories.map(function (c) { return '<li><a href="shop.html?cat=' + c.id + '">' + c.name + '</a></li>'; }).join('') + '</ul></div>' +
      '<div><h5>Help</h5><ul><li><a href="cart.html">Cart &amp; checkout</a></li><li><a href="compare.html">Compare gadgets</a></li><li>Shipping with Swiss Post</li><li>30-day returns</li></ul></div>' +
      '<div><h5>Ferret</h5><ul><li>Brugg AG, Switzerland</li><li>Mon–Fri, 08:00–16:00</li><li>TWINT or invoice</li></ul></div>' +
      '</div><div class="ftr-base"><span>© 2026 Ferret · Demo shop, no real orders · Prices incl. 8.1 % VAT</span><span>Use radio and RFID tools only on what you own or may test.</span></div></div></footer>';
  }

  /* ---------- drawer + palette shell ---------- */
  function shell() {
    var d = document.createElement('div');
    d.innerHTML = '<div class="scrim" id="scrim"></div><aside class="drawer" id="drawer" aria-label="Cart"><div class="drawer-h"><h3 class="display" style="font-size:28px">Your cart<span class="hc"></span></h3><button class="x" id="dr-close" aria-label="Close">' + TP.ic('x') + '</button></div><div class="drawer-b" id="dr-b"></div><div class="drawer-f" id="dr-f"></div></aside>' +
      '<div class="pal" id="pal"><div class="pal-box" role="dialog" aria-label="Search"><div class="pal-in">' + TP.ic('search') + '<input id="pal-q" placeholder="Search gadgets, chips or frequencies" autocomplete="off"><kbd>esc</kbd></div><div class="pal-res" id="pal-res"></div></div></div>' +
      '<div class="toast" id="toast"></div>';
    document.body.appendChild(d);
  }
  var justAdded = null;
  /* cart item card: same look as the shop cards, with a stepper instead of the add button */
  TP.cartCard = function (p, q, just, small) {
    return '<article class="ccard' + (just ? ' just' : '') + '"><a class="card-img ' + TP.world(p) + '" href="product.html?id=' + p.id + '" aria-label="' + TP.esc(p.name) + '">' + TP.shot(p) + '</a>' +
      '<button class="rmx" data-rm="' + p.id + '" aria-label="Remove ' + TP.esc(p.name) + '">' + TP.ic('x') + '</button>' +
      '<div class="cb">' + (small ? '' : '<span class="maker">' + p.maker + '</span>') + '<a class="name" href="product.html?id=' + p.id + '">' + p.name + '</a>' +
      '<div class="crow"><div><span class="price">' + TP.chf(p.price * q) + '</span>' + (q > 1 && !small ? '<span class="each">' + TP.chf(p.price) + ' each</span>' : '') + '</div>' +
      '<span class="step' + (small ? ' sm' : '') + '" data-id="' + p.id + '"><button data-d="-1" aria-label="Less">−</button><input value="' + q + '" inputmode="numeric" aria-label="Quantity"><button data-d="1" aria-label="More">+</button></span></div></div></article>';
  };
  function renderDrawer() {
    var lines = TP.store.lines(), sub = TP.store.subtotal();
    if (!lines.length) {
      $('#dr-b').innerHTML = '<div class="d-empty"><p>Nothing in here yet.</p><a class="btn sm" href="shop.html">Browse gadgets<span class="knob">' + TP.ic('arrow') + '</span></a></div>';
      $('#dr-f').innerHTML = ''; $('#drawer .hc').textContent = ''; return;
    }
    $('#dr-b').innerHTML = '<div class="dgrid">' + lines.map(function (l) { return TP.cartCard(l.p, l.q, l.p.id === justAdded, true); }).join('') + '</div>';
    $('#drawer .hc').textContent = TP.store.count() + (TP.store.count() === 1 ? ' item' : ' items');
    var left = TP.FREE - sub;
    $('#dr-f').innerHTML = '<div class="sum" style="font-size:17px"><b>Subtotal</b><b class="price">' + TP.chf(sub) + '</b></div>' +
      '<div class="freebar">' + (left > 0 ? TP.chf(left) + ' more and shipping is free' : 'Shipping is free') + '<div class="track"><i style="width:' + Math.min(100, sub / TP.FREE * 100) + '%"></i></div></div>' +
      '<a class="btn" href="cart.html">Checkout<span class="knob">' + TP.ic('arrow') + '</span></a>';
    justAdded = null;
    TP.refresh($('#dr-b'));
  }
  TP.openCart = function (addedId) { justAdded = addedId || null; renderDrawer(); $('#drawer').classList.add('on'); $('#scrim').classList.add('on'); };
  function closeCart() { $('#drawer').classList.remove('on'); $('#scrim').classList.remove('on'); }
  TP.qtyHandler = function (root, after) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-d]');
      if (b) { var id = b.closest('.qty, .step').dataset.id; TP.store.setQty(id, (TP.store.cart()[id] || 0) + +b.dataset.d); after && after(); return; }
      var rm = e.target.closest('[data-rm]');
      if (rm) { TP.store.setQty(rm.dataset.rm, 0); after && after(); }
    });
    root.addEventListener('change', function (e) {
      var w = e.target.closest('.qty, .step'); if (!w || !w.dataset.id) return;
      TP.store.setQty(w.dataset.id, parseInt(e.target.value, 10) || 0); after && after();
    });
  };
  var tt;
  TP.toast = function (msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2200); };

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-add]');
    if (a) {
      e.preventDefault();
      var id = a.dataset.add, q = +(a.dataset.q || 1), p = TP.byId(id);
      if ((TP.store.cart()[id] || 0) + q > p.stock) TP.toast('Only ' + p.stock + ' in stock.');
      TP.store.add(id, q);
      if (a.classList.contains('add')) { a.classList.add('done'); a.innerHTML = TP.ic('check'); setTimeout(function () { a.classList.remove('done'); a.innerHTML = TP.ic('plus'); }, 1400); }
      var pill = $('#open-cart');
      TP.cartHit = function () { pill.classList.add('bump'); setTimeout(function () { pill.classList.remove('bump'); }, 700); };
      // with the circuit visible, a signal runs from the button into the cart chip first, then the drawer opens
      var delay = TP.circuit ? TP.circuit.send(a) : 0;
      if (!delay) TP.cartHit();
      setTimeout(function () { TP.openCart(id); }, delay ? delay + 230 : 0);
    }
    var w = e.target.closest('[data-wish]');
    if (w) { e.preventDefault(); TP.toast(TP.store.toggleWish(w.dataset.wish) ? 'Saved to your wishlist' : 'Removed from your wishlist'); }
    var c = e.target.closest('[data-cmp]');
    if (c) { e.preventDefault(); var was = TP.store.cmp().indexOf(c.dataset.cmp) >= 0, on = TP.store.toggleCmp(c.dataset.cmp); if (on || was) TP.toast(on ? 'Added to compare (' + TP.store.cmp().length + '/3)' : 'Removed from compare'); }
  });
  TP.syncMarks = function () {
    var w = TP.store.wish(), c = TP.store.cmp();
    $$('[data-wish]').forEach(function (b) { b.classList.toggle('on', w.indexOf(b.dataset.wish) >= 0); });
    $$('[data-cmp]').forEach(function (b) { b.classList.toggle('on', c.indexOf(b.dataset.cmp) >= 0); });
  };

  /* ---------- search ---------- */
  function hay(p) { return [p.name, p.maker, p.chip, TP.catName(p.cat), p.tagline].concat(Object.keys(p.specs).map(function (k) { return k + ' ' + p.specs[k]; }), p.jobs.map(TP.jobName)).join(' | '); }
  function bandHit(p, q) {
    var m = q.match(/^(\d+(?:\.\d+)?)\s*(k|m|g)?(?:hz)?$/i);
    if (!m) return null;
    var v = parseFloat(m[1]), u = (m[2] || '').toLowerCase();
    var hz = u === 'k' ? v * 1e3 : u === 'g' ? v * 1e9 : u === 'm' ? v * 1e6 : (v === 125 || v === 134) ? v * 1e3 : v < 10 ? v * 1e9 : v * 1e6;
    return TP.covers(p, hz) ? 'Works at ' + TP.fmtHz(hz) : null;
  }
  TP.search = function (q) {
    q = q.trim().toLowerCase(); if (!q) return [];
    var words = q.split(/\s+/);
    return TP.products.map(function (p) {
      var h = hay(p), hl = h.toLowerCase(), score = 0, why = '';
      var bh = bandHit(p, q); if (bh) { score += 5; why = bh; }
      if (words.every(function (w) { return hl.indexOf(w) >= 0; })) {
        score += 3 + (p.name.toLowerCase().indexOf(words[0]) >= 0 ? 4 : 0);
        if (!why) {
          var part = h.split(' | ').find(function (s) { return s.toLowerCase().indexOf(words[0]) >= 0; }) || '';
          var i = part.toLowerCase().indexOf(words[0]);
          why = TP.esc(part.slice(0, i)) + '<mark>' + TP.esc(part.slice(i, i + words[0].length)) + '</mark>' + TP.esc(part.slice(i + words[0].length));
        }
      }
      return { p: p, score: score, why: why };
    }).filter(function (r) { return r.score > 0; }).sort(function (a, b) { return b.score - a.score; });
  };
  var sel = 0;
  function palRender() {
    var q = $('#pal-q').value, res = TP.search(q); sel = 0;
    if (!q.trim()) {
      $('#pal-res').innerHTML = '<div class="pal-sug"><p>Popular searches</p>' + ['433 MHz', 'MIFARE', 'ESP32', 'Meshtastic', 'UART', '125 kHz'].map(function (s) { return '<a href="#" data-q="' + s + '">' + s + '</a>'; }).join('') +
        '<p>Shop by what you want to do</p>' + TP.jobs.map(function (j) { return '<a href="shop.html?job=' + j.id + '">' + j.short + '</a>'; }).join('') + '</div>';
      return;
    }
    if (!res.length) { $('#pal-res').innerHTML = '<div class="pal-sug"><p>Nothing matches “' + TP.esc(q) + '”. Try a chip, a frequency or a job.</p></div>'; return; }
    $('#pal-res').innerHTML = res.slice(0, 6).map(function (r, i) {
      return '<a href="product.html?id=' + r.p.id + '"' + (i === 0 ? ' class="on"' : '') + '><span class="pimg ' + TP.world(r.p) + '">' + TP.shot(r.p) + '</span><span><b>' + r.p.name + '</b><div class="why">' + r.why + '</div></span><span class="price">' + TP.chf(r.p.price) + '</span></a>';
    }).join('') + '<a class="all" href="shop.html?q=' + encodeURIComponent(q) + '">See all ' + res.length + ' results →</a>';
    TP.refresh($('#pal-res'));
  }
  TP.openSearch = function (q) { $('#pal').classList.add('on'); $('#pal-q').value = q || ''; palRender(); setTimeout(function () { $('#pal-q').focus(); }, 10); };
  function closeSearch() { $('#pal').classList.remove('on'); }
  function rotatePh() {
    var hints = ['433 MHz', 'MIFARE cards', 'ESP32 boards', 'Meshtastic', 'a soldering iron', 'UART debugging'], i = 0, el = $('#ph');
    function show() { el.innerHTML = 'Search <b>' + hints[i % hints.length] + '</b>'; i++; }
    show(); setInterval(show, 2600);
  }

  TP.boot = function () {
    var page = document.body.dataset.page;
    var h = $('#hdr'); if (h) h.outerHTML = header(page);
    var f = $('#ftr'); if (f) f.outerHTML = footer();
    shell();
    $('#open-cart').addEventListener('click', function () { TP.openCart(); });
    $('#dr-close').addEventListener('click', closeCart);
    $('#scrim').addEventListener('click', closeCart);
    TP.qtyHandler($('#dr-b'), renderDrawer);
    $('#open-search').addEventListener('click', function () { TP.openSearch(); });
    $('#pal').addEventListener('click', function (e) {
      if (e.target.id === 'pal') closeSearch();
      var s = e.target.closest('[data-q]'); if (s) { e.preventDefault(); $('#pal-q').value = s.dataset.q; palRender(); $('#pal-q').focus(); }
    });
    $('#pal-q').addEventListener('input', palRender);
    $('#pal-q').addEventListener('keydown', function (e) {
      var items = $$('#pal-res a[href^="product"]');
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && items.length) {
        e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items.forEach(function (a, i) { a.classList.toggle('on', i === sel); });
      } else if (e.key === 'Enter') { var a = items[sel]; if (a) location.href = a.getAttribute('href'); else if (this.value.trim()) location.href = 'shop.html?q=' + encodeURIComponent(this.value.trim()); }
    });
    document.addEventListener('keydown', function (e) {
      var typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if ((e.key === '/' && !typing) || (e.key === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); TP.openSearch(); }
      if (e.key === 'Escape') { closeSearch(); closeCart(); }
    });
    addEventListener('scroll', function () { $('#hdr-el').classList.toggle('scrolled', scrollY > 8); }, { passive: true });
    function counts() {
      var cn = TP.store.count(), led = $('#cart-count');
      led.textContent = cn < 10 ? '0' + cn : cn > 99 ? '99' : cn;
      led.classList.toggle('lit', cn > 0);
      $('#wish-count').textContent = TP.store.wish().length || ''; $('#cmp-count').textContent = TP.store.cmp().length || '';
      if ($('#drawer').classList.contains('on')) renderDrawer();
      TP.syncMarks();
    }
    TP.on(counts); counts(); rotatePh();
  };

  /* shared product card */
  TP.tech = document.documentElement.classList.contains('tech');
  /* index row (dark showroom design): one product per row with a mini frequency bar on a log scale */
  TP.freqBar = function (p) {
    var LO = 5, HI = Math.log10(7e9), x = function (hz) { return (Math.log10(hz) - LO) / (HI - LO) * 100; };
    if (!p.bands.length) return '<span class="fq none">no radio</span>';
    return '<span class="fq">' + p.bands.map(function (b) {
      var l = x(b[0]), r = x(b[1]), w = Math.max(r - l, 1.6);
      return '<i class="' + b[2] + '" style="left:' + Math.min(l, 98.4) + '%;width:' + w + '%"></i>';
    }).join('') + '</span>';
  };
  TP.indexRow = function (p, i) {
    return '<a class="irow" href="product.html?id=' + p.id + '" data-id="' + p.id + '" style="--cc:' + TP.catColor[p.cat] + '">' +
      '<span class="in">' + String(i + 1).padStart(2, '0') + '</span>' +
      '<span class="nm"><b>' + p.name + '</b><em>' + p.maker + '</em></span>' +
      '<span class="ct"><i></i>' + TP.catName(p.cat) + '</span>' +
      '<span class="cp">' + p.chip + '</span>' +
      TP.freqBar(p) +
      '<span class="st' + (p.stock <= 5 ? ' low' : '') + '">' + (p.stock <= 5 ? p.stock + ' left' : p.stock + ' pcs') + '</span>' +
      '<span class="pr">' + TP.chf(p.price) + '</span>' +
      '<button class="add" data-add="' + p.id + '" aria-label="Add ' + TP.esc(p.name) + ' to cart">' + TP.ic('plus') + '</button></a>';
  };
  /* tech variant only: a data strip on every card (part no, chip, main frequency, status LED) */
  TP.metaStrip = function (p) {
    if (!TP.tech) return '';
    var f = p.bands.length ? TP.fmtHz(p.bands[0][0] === p.bands[0][1] ? p.bands[0][0] : p.bands[0][0]) : 'NO RF';
    return '<span class="meta"><b>' + p.sku.replace('TP-', 'FR-') + '</b><span>' + p.chip + '</span><span>' + f + '</span><i class="led' + (p.stock <= 5 ? ' low' : '') + '"></i></span>';
  };
  TP.card = function (p) {
    return '<article class="card"><a class="card-img ' + TP.world(p) + '" href="product.html?id=' + p.id + '" aria-label="' + TP.esc(p.name) + '">' + TP.shot(p) + TP.metaStrip(p) + '</a>' +
      '<div class="card-top">' + (p.isNew ? '<span class="badge-new">NEW</span>' : '') + '<button class="wish" data-wish="' + p.id + '" aria-label="Save ' + TP.esc(p.name) + '">' + TP.ic('heart') + '</button></div>' +
      '<div class="card-body"><span class="maker">' + p.maker + '</span><a class="name" href="product.html?id=' + p.id + '">' + p.name + '</a>' +
      '<div class="row"><span class="price">' + TP.chf(p.price) + '</span>' + TP.stockHTML(p) + '</div>' +
      '<button class="add" data-add="' + p.id + '" aria-label="Add ' + TP.esc(p.name) + ' to cart">' + TP.ic('plus') + '</button></div>' +
      '<button class="cmp-tog" data-cmp="' + p.id + '"><span class="box"></span>Compare</button></article>';
  };
})();
