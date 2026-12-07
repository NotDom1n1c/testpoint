(function () {
  TP.boot();
  var $ = TP.$, placed = false;
  function totals() {
    var sub = TP.store.subtotal(), ship = sub >= TP.FREE || sub === 0 ? 0 : TP.SHIP;
    return { sub: sub, ship: ship, total: sub + ship, vat: (sub + ship) - (sub + ship) / 1.081 };
  }
  function render() {
    if (placed) return;
    var lines = TP.store.lines(), t = totals(), n = TP.store.count();
    $('#c-n').textContent = n ? n + (n === 1 ? ' item' : ' items') : '';
    if (!lines.length) {
      $('#c-root').innerHTML = '<div class="empty"><h3 class="display">Your cart is empty.</h3><p>Plenty of gadgets waiting on the shelf.</p><a class="btn sm" href="shop.html">Browse gadgets<span class="knob">' + TP.ic('arrow') + '</span></a></div>';
      return;
    }
    var world = TP.world(lines[0].p);
    $('#c-root').innerHTML = '<div class="cart"><div><div id="lines">' + lines.map(function (l) {
      return '<div class="line"><a class="limg ' + TP.world(l.p) + '" href="product.html?id=' + l.p.id + '">' + TP.shot(l.p) + '</a>' +
        '<div><a class="lname" href="product.html?id=' + l.p.id + '">' + l.p.name + '</a><div class="lmeta">' + TP.chf(l.p.price) + ' each</div></div>' +
        '<span class="qty sm" data-id="' + l.p.id + '"><button data-d="-1" aria-label="Less">−</button><input value="' + l.q + '" inputmode="numeric" aria-label="Quantity"><button data-d="1" aria-label="More">+</button></span>' +
        '<span class="price">' + TP.chf(l.p.price * l.q) + '</span><button class="x" data-rm="' + l.p.id + '" aria-label="Remove">' + TP.ic('x') + '</button></div>';
    }).join('') + '</div>' +
      '<div class="form-box"><h2 class="display">Delivery</h2><p class="muted" style="margin:0">Swiss addresses only. This is a demo shop, nothing is sent or charged.</p>' +
      '<form class="form" id="form" autocomplete="on">' +
      '<label>First name<input name="fn" required autocomplete="given-name"></label>' +
      '<label>Last name<input name="ln" required autocomplete="family-name"></label>' +
      '<label class="full">Email<input name="em" type="email" required autocomplete="email"></label>' +
      '<label class="full">Street and number<input name="st" required autocomplete="street-address"></label>' +
      '<label>Postcode<input name="zip" required pattern="[1-9][0-9]{3}" maxlength="4" inputmode="numeric" autocomplete="postal-code"></label>' +
      '<label>Town<input name="town" required autocomplete="address-level2"></label>' +
      '<div class="pay"><label><input type="radio" name="pay" value="twint" checked> TWINT</label><label><input type="radio" name="pay" value="invoice"> Invoice, 30 days</label></div>' +
      '</form></div></div>' +
      '<aside class="summary ' + world + '"><h3 class="display">Summary</h3>' +
      '<div class="sum"><span>Subtotal</span><span class="price">' + TP.chf(t.sub) + '</span></div>' +
      '<div class="sum"><span>Shipping (A-Post)</span><span class="price">' + (t.ship ? TP.chf(t.ship) : 'Free') + '</span></div>' +
      '<div class="free">' + (t.sub >= TP.FREE ? 'Free shipping unlocked' : TP.chf(TP.FREE - t.sub) + ' more for free shipping') + '<div class="track"><i style="width:' + Math.min(100, t.sub / TP.FREE * 100) + '%"></i></div></div>' +
      '<div class="sum total"><span>Total</span><span>' + TP.chf(t.total) + '</span></div>' +
      '<div class="sum" style="font-size:13px;color:var(--ink-2)"><span>incl. 8.1 % VAT</span><span>' + TP.chf(Math.round(t.vat * 100) / 100) + '</span></div>' +
      '<button class="btn" form="form" type="submit">Place order<span class="knob">' + TP.ic('arrow') + '</span></button>' +
      '<p style="margin:14px 0 0;font-size:13.5px;color:var(--ink-2)">' + TP.dispatch().text + '</p></aside></div>';
    TP.qtyHandler($('#lines'));
    TP.refresh($('#c-root'));
    $('#form').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, t2 = totals(), cnt = TP.store.count(), first = f.fn.value.trim(), pay = f.pay.value, w = world;
      var id = 'FR-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);
      placed = true; TP.store.clear();
      $('#c-n').textContent = ''; $('#c-title').firstChild.nodeValue = 'Thank you';
      $('#c-root').innerHTML = '<div class="done ' + w + '"><span class="chip">Order ' + id + '</span><h2 class="display">Thanks, ' + TP.esc(first) + '.</h2><p style="font-size:18px">' + cnt + (cnt === 1 ? ' gadget' : ' gadgets') + ' for ' + TP.chf(t2.total) + ', paid by ' + (pay === 'twint' ? 'TWINT' : 'invoice') + '. ' + TP.dispatch().text + '.</p><p style="color:var(--ink-2)">Demo shop: no order was sent and nothing was charged.</p><a class="btn sm" href="shop.html" style="margin-top:10px">Keep browsing<span class="knob">' + TP.ic('arrow') + '</span></a></div>';
      scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  TP.on(render); render();
})();
