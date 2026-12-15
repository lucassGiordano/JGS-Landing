(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var page = document.body.dataset.page || 'home';

  /* shared chrome for inner pages. index keeps its own static markup.
     logo slot uses the same box as index, suggested 160 by 40 px on desktop and 120 by 32 px on mobile. */
  var MENUS = [
    ['solutions', 'Solutions', [['index.html#services', 'fa-box-open', 'Simplified Regime', 'Courier up to 50 kg'], ['index.html#services', 'fa-ship', 'General Regime', 'Formal import, no limits'], ['index.html#services', 'fa-boxes-packing', 'Import Pool', 'Shared LCL and FCL cargo'], ['index.html#services', 'fa-industry', 'Supplier Sourcing', 'Find and vet factories']]],
    ['how', 'How It Works', [['five-step-process.html', 'fa-route', 'Five step process', 'From account to delivery'], ['index.html#demo', 'fa-satellite-dish', 'Live shipment demo', 'No sign up needed'], ['fragmented-vs-centralized.html', 'fa-code-compare', 'Fragmented vs centralized', 'See the difference']]],
    ['company', 'Company', [['jgs-trade-limited.html', 'fa-building', 'JGS Trade Limited', 'Registered in Hong Kong'], ['scenarios.html', 'fa-chart-simple', 'Scenarios', 'Results by shipment type'], ['support.html', 'fa-headset', 'Support and contact', '+54 11 2785 5921']]]
  ];
  function fld(id, l, n, ty, ac) {
    return '<div class="field"><label for="' + id + '">' + l + '</label><input id="' + id + '" name="' + n + '" type="' + ty + '" autocomplete="' + ac + '"><span class="err"></span></div>';
  }
  function col(h, l) { return '<div><h4>' + h + '</h4>' + l.join('') + '</div>'; }
  function chrome() {
    if ($('#nav')) return;
    var nav = '<header class="nav" id="nav"><div class="nav__in"><a class="logo-slot" href="index.html" aria-label="Logistics by JGS home"><img class="logo-slot__mark" src="images/logo-mark.svg" width="40" height="40" alt=""><span class="logo-slot__txt">Logistics <em>by JGS</em></span></a><nav class="nav__menu" aria-label="Main">';
    MENUS.forEach(function (m) {
      nav += '<div class="nav__item"><button class="nav__btn" data-menu="' + m[0] + '" aria-expanded="false">' + m[1] + ' <i class="fa-solid fa-chevron-down"></i></button><div class="mega glass" id="menu-' + m[0] + '">';
      m[2].forEach(function (a) { nav += '<a href="' + a[0] + '"><span class="thumb"><i class="fa-solid ' + a[1] + '"></i></span><b>' + a[2] + '</b><small>' + a[3] + '</small></a>'; });
      nav += '</div></div>';
    });
    nav += '</nav><div class="nav__cta"><a class="btn btn--solid" href="https://wa.me/5491154819087" target="_blank" rel="noopener">Let’s talk</a><button class="nav__burger" id="burger" aria-label="Open menu"><i class="fa-solid fa-bars"></i></button></div></div></header>';
    var s = 'index.html#services';
    var ft = '<footer class="footer" id="footer"><div class="wrap fgrid"><div class="fbrand"><a class="fbrand__logo" href="index.html"><img src="images/logo-mark-light.svg" width="36" height="36" alt=""><span>Logistics <em>by JGS</em></span></a><p>Logistics by JGS is a trade name operated by JGS Trade Limited.</p><a class="btn btn--light" href="support.html">Contact us</a></div><div><h4>Services</h4><a href="index.html#services">Simplified Regime</a><a href="index.html#services">General Regime</a><a href="index.html#services">Import Pool</a><a href="index.html#services">Supplier Sourcing</a></div><div><h4>Company</h4><a href="five-step-process.html">How it works</a><a href="scenarios.html">Scenarios</a><a href="fragmented-vs-centralized.html">Comparison</a><a href="jgs-trade-limited.html">JGS Trade Limited</a><a href="support.html">Support</a></div><div><h4>Legal</h4><a href="terms.html">Terms &amp; Conditions</a><a href="shipping-refund.html">Shipping &amp; Refund Policy</a><a href="privacy.html">Privacy Policy</a></div><div><h4>Contact</h4><a href="mailto:jgsourcingylogistics@gmail.com">jgsourcingylogistics@gmail.com</a><a href="tel:+541127855921">+54 11 2785 5921</a><address class="faddr">Unit D18, 3/F, Wong King Industrial Building, No. 2-4 Tai Yau Street, San Po Kong, Hong Kong</address></div></div><div class="fbar"><p>JGS Trade Limited &middot; Company Registration No. 80640804 &middot; Hong Kong<br>Unit D18, 3/F, Wong King Industrial Building, No. 2-4 Tai Yau Street, San Po Kong, Hong Kong</p><a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a></div></footer>';
    var modal = '<div class="modal" id="modal" hidden><div class="modal__box glass-light" role="dialog" aria-modal="true" aria-labelledby="m-title"><button class="modal__x" id="close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button><h3 id="m-title">Send us a message</h3>' +
      '<form id="form-quick" novalidate><div class="row2">' + fld('q-name', 'Full name', 'name', 'text', 'name') + fld('q-co', 'Company (optional)', 'company', 'text', 'organization') + '</div>' +
      '<div class="field"><label for="q-msg">Message</label><textarea id="q-msg" name="message" placeholder="What do you want to import, from where, and by when"></textarea><span class="err"></span></div>' +
      '<button class="btn btn--solid btn--full" type="submit"><i class="fa-brands fa-whatsapp"></i> Send message</button><p class="form-msg" role="status"></p></form></div></div>';
    document.body.insertAdjacentHTML('afterbegin', nav);
    document.body.insertAdjacentHTML('beforeend', ft + modal);
  }
  chrome();

  /* data, all visible copy in english */
  var SERVICES = [
    { n: 'Simplified Regime', i: 'fa-box-open', t: 'Fast courier for small purchases', d: 'Packages up to 50 kg for new importers, samples and small lots. Simple customs handling, in some cases without an importer registration.', tag: 'Up to 50 kg', l: ['Pickup in China', 'Simplified customs clearance', 'Real time tracking', 'Door to door delivery in Argentina'] },
    { n: 'General Regime', i: 'fa-ship', t: 'Formal import at any scale', d: 'Traditional logistics with no weight or volume limits, for established importers moving large volumes.', tag: 'No weight limit', l: ['Sea or air freight', 'Cargo insurance', 'Formal documentation', 'Customs broker coordination'] },
    { n: 'Import Pool', i: 'fa-boxes-packing', t: 'Shared cargo, lower unit cost', d: 'Your goods travel with other clients in a shared or full container, so you cut the cost per unit without filling a container alone.', tag: 'LCL and FCL', l: ['Consolidated cargo', 'Unified customs clearance', 'Local distribution', 'Lower cost per unit'] },
    { n: 'Supplier Sourcing', i: 'fa-industry', t: 'Your buying agent in China', d: 'Start before shipping. We find and verify real factories, negotiate price and MOQ, and follow production.', tag: 'Before shipping', l: ['Factory search and validation', 'Price and MOQ negotiation', 'Sample coordination', 'Pre shipment quality control'] }
  ];
  var STEPS = [
    { n: 'Account registration', i: 'fa-user-plus', d: 'Create a free account with your personal details and your company or business.', w: 'You' },
    { n: 'Cargo entry or quote request', i: 'fa-clipboard-list', d: 'Enter what you want to import, with weight, volume and product type, or ask us to find a supplier.', w: 'You' },
    { n: 'Custom quotation', i: 'fa-file-invoice-dollar', d: 'Every product has different duties, taxes and space needs, so there are no fixed rates. Our team reviews your order and sends a quote built for it.', w: 'JGS team' },
    { n: 'Logistics execution', i: 'fa-truck-fast', d: 'After you accept, we handle factory pickup in China, export, international freight by air or sea, and customs clearance in Argentina.', w: 'JGS team' },
    { n: 'Final delivery', i: 'fa-house-circle-check', d: 'Follow your cargo in real time on the platform until it arrives at the address you chose in Argentina.', w: 'You and JGS' }
  ];
  var STAGES = [
    { n: 'Quote Requested', i: 'fa-file-signature', m: 'Quote requested. Our team is reviewing your cargo.' },
    { n: 'Factory Pickup in China', i: 'fa-warehouse', m: 'Cargo collected at the factory in China.' },
    { n: 'Transit', i: 'fa-plane', m: 'Cargo is in international transit.' },
    { n: 'Argentina Customs and Delivery', i: 'fa-truck-ramp-box', m: 'Customs cleared. Out for delivery.' }
  ];

  /* nav menus */
  var menus = $$('[data-menu]');
  function closeMenus() { menus.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); $('#menu-' + b.dataset.menu).classList.remove('is-open'); }); }
  menus.forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = b.getAttribute('aria-expanded') === 'true';
      closeMenus();
      if (!open) { b.setAttribute('aria-expanded', 'true'); $('#menu-' + b.dataset.menu).classList.add('is-open'); }
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.nav__item')) closeMenus(); });
  $('#burger').addEventListener('click', function () { $('.nav__menu').classList.toggle('is-open'); });
  $$('.mega a').forEach(function (a) { a.addEventListener('click', function () { closeMenus(); $('.nav__menu').classList.remove('is-open'); }); });

  if (page === 'home') {
  /* services tabs */
  var tabs = $('#svc-tabs'), panel = $('#svc-panel');
  function showService(k) {
    var s = SERVICES[k];
    $$('button', tabs).forEach(function (b, j) { b.classList.toggle('is-on', j === k); b.setAttribute('aria-selected', j === k); });
    panel.innerHTML = '<div><i class="fa-solid ' + s.i + ' svc__ico"></i><h3>' + s.t + '</h3><p>' + s.d + '</p><span class="tag">' + s.tag + '</span></div><ul>' +
      s.l.map(function (x) { return '<li><i class="fa-solid fa-circle-check"></i>' + x + '</li>'; }).join('') + '</ul>';
  }
  SERVICES.forEach(function (s, k) {
    var b = document.createElement('button');
    b.setAttribute('role', 'tab');
    b.innerHTML = '<i class="fa-solid ' + s.i + '"></i>' + s.n;
    b.addEventListener('click', function () { showService(k); });
    tabs.appendChild(b);
  });
  $$('[data-service]').forEach(function (a) { a.addEventListener('click', function () { showService(+a.dataset.service); }); });
  showService(0);

  /* process stepper */
  var stepsEl = $('#steps'), detail = $('#step-detail');
  function showStep(k) {
    var s = STEPS[k];
    $$('button', stepsEl).forEach(function (b, j) { b.classList.toggle('is-on', j === k); });
    detail.innerHTML = '<i class="fa-solid ' + s.i + '"></i><h3>' + s.n + '</h3><p>' + s.d + '</p><span class="who">Handled by: ' + s.w + '</span>';
  }
  STEPS.forEach(function (s, k) {
    var li = document.createElement('li');
    li.innerHTML = '<button><span>0' + (k + 1) + '</span>' + s.n + '</button>';
    li.firstChild.addEventListener('click', function () { showStep(k); });
    stepsEl.appendChild(li);
  });
  showStep(0);

  /* shipment simulator */
  var mode = 'air', stage = -1, timer = null;
  var stagesEl = $('#stages'), feed = $('#feed');
  function renderSim() {
    stagesEl.innerHTML = STAGES.map(function (s, k) {
      var label = k === 2 ? (mode === 'air' ? 'Air Transit' : 'Sea Transit') : s.n;
      var icon = k === 2 ? (mode === 'air' ? 'fa-plane' : 'fa-ship') : s.i;
      var cls = k < stage ? 'is-done' : (k === stage ? 'is-now' : '');
      var st = k < stage ? 'Done' : (k === stage ? 'In progress' : 'Pending');
      return '<li class="' + cls + '"><i class="fa-solid ' + (k < stage ? 'fa-check' : icon) + '"></i><div>' + label + '<small>' + st + '</small></div></li>';
    }).join('');
    var pct = stage < 0 ? 0 : Math.round((stage / (STAGES.length - 1)) * 100);
    $('#route-fill').style.width = pct + '%';
    $('#route-icon').style.left = pct + '%';
    $('#route-icon').className = 'fa-solid ' + (mode === 'air' ? 'fa-plane' : 'fa-ship');
    $('#eta').textContent = 'Estimated transit: ' + (mode === 'air' ? 'faster, higher cost' : 'slower, lower cost');
  }
  function push(msg) {
    var empty = $('.feed__empty', feed); if (empty) empty.remove();
    var li = document.createElement('li');
    li.innerHTML = '<b><i class="fa-solid fa-bell"></i> Logistics by JGS</b>' + msg + '<br><small>just now</small>';
    feed.insertBefore(li, feed.firstChild);
  }
  function advance() {
    if (stage >= STAGES.length - 1) { stopAuto(); return; }
    stage++;
    var m = STAGES[stage].m;
    if (stage === 2) m = mode === 'air' ? 'Cargo is in international air transit.' : 'Cargo is in international sea transit.';
    push(m); renderSim();
    if (stage === STAGES.length - 1) stopAuto();
  }
  function stopAuto() { clearInterval(timer); timer = null; $('#auto').innerHTML = '<i class="fa-solid fa-play"></i> Auto play'; }
  function resetSim() {
    stopAuto(); stage = -1;
    feed.innerHTML = '<li class="feed__empty">Advance a stage to see the first alert.</li>';
    renderSim();
  }
  $('#adv').addEventListener('click', advance);
  $('#reset').addEventListener('click', resetSim);
  $('#auto').addEventListener('click', function () {
    if (timer) { stopAuto(); return; }
    if (stage >= STAGES.length - 1) resetSim();
    this.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
    advance(); timer = setInterval(advance, 1600);
  });
  $$('[data-mode]').forEach(function (b) {
    b.addEventListener('click', function () {
      mode = b.dataset.mode;
      $$('[data-mode]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      renderSim();
    });
  });
  renderSim();

  }

  /* dither engine. each page picks one scene through the body data scene attribute.
     scenes draw gray levels on a low resolution canvas, then a bayer pass turns them into pure black and white. */
  (function () {
    var hero = $('#hero'), cv = $('#dither');
    if (!hero || !cv) return;
    /* the home hero is rendered by hero3d.js (three.js island) */
    if (!document.body.dataset.page) return;
    /* inner pages use the 3D scenes in scenes3d.js when WebGL is available, this 2D engine is the fallback */
    if (window.JGS3D) return;
    var ctx = cv.getContext && cv.getContext('2d', { willReadFrequently: true });
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!ctx || calm) { hero.classList.add('no-canvas'); return; }
    var S = 4, W = 0, H = 0, t = 0, mx = -999, my = -999, live = true, scene = null, R = Math.random, TAU = 6.283;
    var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

    function box(x, y, w, h, c) { ctx.fillStyle = c || '#fff'; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
    function wash(a, b) { var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    function disc(x, y, r, c) { ctx.fillStyle = c || '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    function ring(x, y, r, c) { ctx.strokeStyle = c || '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }
    function tri(a, b, c, d, e, f) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.fill(); }

    /* sprites. trucks, parcels, pallets, containers and ships use y as the baseline, planes use y as the center */
    var SP = {
      truck: function (x, y) { box(x - 26, y - 19, 30, 14); box(x + 6, y - 15, 12, 10); box(x + 12, y - 13, 5, 4, '#000'); box(x - 20, y - 6, 5, 5, '#000'); box(x + 8, y - 6, 5, 5, '#000'); box(x - 19, y - 5, 3, 3); box(x + 9, y - 5, 3, 3); },
      plane: function (x, y) {
        box(x - 24, y - 3, 48, 6); tri(x + 24, y - 3, x + 32, y, x + 24, y + 3);
        tri(x - 4, y, x - 14, y + 16, x + 6, y); tri(x - 20, y - 3, x - 26, y - 13, x - 14, y - 3);
        for (var i = 0; i < 6; i++) box(x + 2 + i * 3, y - 2, 2, 2, '#000');
      },
      ship: function (x, y) {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 46, y - 12); ctx.lineTo(x + 52, y - 12); ctx.lineTo(x + 40, y); ctx.lineTo(x - 38, y); ctx.fill();
        var c = ['#fff', '#aaa', '#ddd', '#888'];
        for (var r = 0; r < 2; r++) for (var k = 0; k < 7; k++) box(x - 40 + k * 10, y - 20 - r * 8, 9, 7, c[(k + r) % 4]);
        box(x + 32, y - 34, 12, 22); box(x + 35, y - 30, 6, 3, '#000');
      },
      parcel: function (x, y) { box(x - 5, y - 10, 10, 10); box(x - 1, y - 10, 2, 10, '#000'); },
      pallet: function (x, y) { box(x - 14, y - 3, 28, 3, '#aaa'); for (var k = 0; k < 3; k++) { box(x - 13 + k * 9, y - 12, 8, 9); box(x - 9 + k * 9, y - 21, 8, 9, '#ddd'); } },
      container: function (x, y) { box(x - 24, y - 20, 48, 20, '#ddd'); for (var k = 0; k < 9; k++) box(x - 21 + k * 5, y - 18, 1, 16, '#000'); }
    };
    function sprite(type, x, y) { SP[type](x, y); }

    var SC = {};

    /* home. sea, road and sky with cargo moving across */
    SC.home = function () {
      var items = [], seq = 0, T = ['truck', 'plane', 'ship'];
      function hz() { return Math.floor(H * 0.58); }
      function add(type, y, boost) {
        if (items.length > 9) items.shift();
        var b = type === 'plane' ? 0.9 : type === 'truck' ? 0.55 : 0.3;
        items.push({ type: type, x: boost ? -40 : R() * W * 0.8, y: type === 'truck' ? H * 0.92 : type === 'ship' ? hz() + 12 : Math.min(Math.max(y || 30, 14), hz() - 20), b: b, v: b * (boost ? 4 : 1) });
      }
      return {
        init: function () { items = []; add('ship'); add('plane', H * 0.25); add('truck'); },
        draw: function () {
          var z = hz(), g = ctx.createLinearGradient(0, 0, 0, z);
          g.addColorStop(0, '#000'); g.addColorStop(1, '#6e6e6e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, z);
          disc(W * 0.78, z - 6, Math.min(W, H) * 0.12, '#d8d8d8');
          var sg = ctx.createLinearGradient(0, z, 0, H);
          sg.addColorStop(0, '#3a3a3a'); sg.addColorStop(0.55, '#0e0e0e'); sg.addColorStop(1, '#2a2a2a'); ctx.fillStyle = sg; ctx.fillRect(0, z, W, H - z);
          for (var row = 0; row < 6; row++) for (var x = 0; x < W; x += 9) box(x + Math.sin(t + row + x * 0.07) * 4, z + 3 + row * 4, 4, 1, '#888');
          box(0, H * 0.92 + 1, W, 2, '#555');
          for (var i = items.length - 1; i >= 0; i--) {
            var it = items[i];
            it.v = it.b + (it.v - it.b) * 0.97; it.x += it.v;
            if (it.type === 'plane') it.y += Math.sin(t * 2 + i) * 0.1;
            if (it.x > W + 70) { if (items.length > 3) { items.splice(i, 1); continue; } it.x = -70; }
            sprite(it.type, it.x, it.y);
          }
        },
        click: function (x, y) { items.forEach(function (it) { it.v = it.b * 4; }); add(T[seq++ % 3], y, true); },
        spawn: function (type) { add(type, H * 0.3, true); }
      };
    };

    /* process. five nodes on a route, pulses carry a vehicle through every phase */
    SC.process = function () {
      var P = [], lit = [0, 0, 0, 0, 0], n = 0, last = 0, X = [0.1, 0.3, 0.5, 0.7, 0.9];
      function add() { if (P.length < 6) { P.push({ p: 0, s: 0, k: n++ % 2 }); lit[0] = 1; } }
      return {
        init: function () { P = []; add(); },
        draw: function () {
          wash('#000', '#3c3c3c');
          var y = Math.floor(H * 0.6), i;
          for (var x = 0; x < W; x += 4) box(x, y, 2, 1, '#888');
          for (i = 0; i < 5; i++) {
            lit[i] *= 0.97; var nx = W * X[i];
            disc(nx, y, 5 + lit[i] * 5, lit[i] > 0.1 ? '#fff' : '#777'); ring(nx, y, 10 + lit[i] * 4);
          }
          if (!P.length && t - last > 1.2) { add(); last = t; }
          for (var j = P.length - 1; j >= 0; j--) {
            var q = P[j]; q.p += 0.012;
            if (q.p >= 4) { lit[4] = 1; P.splice(j, 1); last = t; continue; }
            var sg = Math.floor(q.p), fr = q.p - sg;
            if (sg !== q.s) { q.s = sg; lit[sg] = 1; }
            var px = W * (X[sg] + (X[sg + 1] - X[sg]) * fr);
            if (sg === 1) { if (q.k) sprite('plane', px, y - 28); else sprite('ship', px, y + 6); } else sprite('truck', px, y - 8);
          }
        },
        click: function () { add(); }
      };
    };

    /* fragmented. scattered routes on the left, one clean lane on the right */
    SC.frag = function () {
      var I = [], last = 0, T = ['truck', 'plane', 'ship'];
      function lane() { return H * 0.8; }
      function add(v, y) { if (I.length < 16) I.push({ type: T[(R() * 3) | 0], x: -40, y: y || H * (0.3 + R() * 0.5), cy: null, s: R() * 6, v: v || 0.4 + R() * 0.5 }); }
      return {
        init: function () { I = []; for (var i = 0; i < 5; i++) { add(); I[i].x = R() * W * 0.6; } },
        draw: function () {
          wash('#000', '#3a3a3a');
          ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 1;
          for (var k = 0; k < 7; k++) {
            ctx.beginPath(); ctx.moveTo(0, H * (0.15 + k * 0.1));
            ctx.bezierCurveTo(W * 0.2, H * (0.95 - k * 0.1) + Math.sin(t + k) * 8, W * 0.35, H * (0.05 + k * 0.12), W * 0.5, lane()); ctx.stroke();
          }
          box(W * 0.5, lane() + 1, W * 0.5, 2); for (var y = 0; y < H; y += 6) box(W * 0.5, y, 1, 3, '#999');
          if (t - last > 0.7) { add(); last = t; }
          for (var i = I.length - 1; i >= 0; i--) {
            var it = I[i]; it.x += it.v;
            var ty = it.x < W * 0.5 ? it.y + Math.sin(t * 3 + it.s) * 10 : lane() - (it.type === 'plane' ? 14 : 0);
            if (it.cy === null) it.cy = it.y; it.cy += (ty - it.cy) * 0.06;
            if (it.x > W + 60) { I.splice(i, 1); continue; }
            sprite(it.type, it.x, it.cy);
          }
        },
        click: function (x, y) { add(1.6, y); }
      };
    };

    /* jgs. hong kong and buenos aires nodes with air and sea arcs */
    SC.jgs = function () {
      var V = [], last = 0;
      function P(type) { return { a: { x: W * 0.2, y: H * 0.64 }, b: { x: W * 0.82, y: H * 0.38 }, c: { x: W * 0.5, y: type === 'plane' ? H * 0.02 : H * 0.98 } }; }
      function at(u, p) { var m = 1 - u; return { x: m * m * p.a.x + 2 * m * u * p.c.x + u * u * p.b.x, y: m * m * p.a.y + 2 * m * u * p.c.y + u * u * p.b.y }; }
      function add(type) { if (V.length < 8) V.push({ type: type || (R() < 0.5 ? 'plane' : 'ship'), u: 0, d: R() < 0.5 ? 1 : -1, v: 0.003 }); }
      return {
        init: function () { V = []; add('plane'); add('ship'); V[1].u = 0.5; },
        draw: function () {
          wash('#000', '#202020');
          for (var gx = 0; gx < W; gx += 6) for (var gy = 0; gy < H; gy += 6) {
            var l = 0.1 + 0.16 * (Math.sin(gx * 0.13) + Math.sin(gy * 0.17 + gx * 0.05) + 2) / 4;
            box(gx, gy, 1, 1, 'rgba(255,255,255,' + l + ')');
          }
          ['plane', 'ship'].forEach(function (ty) {
            var p = P(ty); ctx.strokeStyle = '#777'; ctx.beginPath();
            for (var u = 0; u <= 1; u += 0.02) { var q = at(u, p); if (((u * 50) | 0) % 2) { ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + 1, q.y); } }
            ctx.stroke();
          });
          [P('plane').a, P('plane').b].forEach(function (n) { disc(n.x, n.y, 5); ring(n.x, n.y, 8 + (t * 6) % 10, 'rgba(255,255,255,.6)'); });
          if (t - last > 1.6) { add(); last = t; }
          for (var i = V.length - 1; i >= 0; i--) {
            var v = V[i]; v.u += v.d * v.v * (v.type === 'plane' ? 1.6 : 1);
            if (v.u > 1.02 || v.u < -0.02) { V.splice(i, 1); continue; }
            var pt = at(Math.max(0, Math.min(1, v.u)), P(v.type));
            sprite(v.type, pt.x, v.type === 'ship' ? pt.y + 10 : pt.y);
          }
        },
        click: function () { add('plane'); add('ship'); V.forEach(function (v) { v.v = 0.006; }); }
      };
    };

    /* scales. parcels, pallets, containers and trucks on one conveyor */
    SC.scale = function () {
      var I = [], seq = 0, T = ['parcel', 'pallet', 'container', 'truck'], SPD = { parcel: 0.8, pallet: 0.6, container: 0.45, truck: 0.7 };
      function add(type, x, hop) { if (I.length < 14) I.push({ type: type, x: x, h: 0, vy: hop ? -3.4 : 0, v: SPD[type] }); }
      return {
        init: function () { I = []; for (var i = 0; i < 6; i++) add(T[i % 4], W * (i / 6)); },
        draw: function () {
          wash('#000', '#2e2e2e');
          var g = Math.floor(H * 0.84);
          box(0, g, W, 3); for (var x = -((t * 40) % 8); x < W; x += 8) box(x, g + 6, 2, 2, '#888');
          for (var i = I.length - 1; i >= 0; i--) {
            var it = I[i]; it.x += it.v;
            if (it.h < 0 || it.vy < 0) { it.vy += 0.3; it.h += it.vy; if (it.h >= 0) { it.h = 0; it.vy = 0; } }
            if (it.x > W + 60) { I.splice(i, 1); add(T[seq++ % 4], -40); continue; }
            sprite(it.type, it.x, g + it.h);
          }
        },
        click: function () { I.forEach(function (it) { if (it.h === 0) it.vy = -3.4; }); add(T[seq++ % 4], -40, true); }
      };
    };

    /* radar. sweep, rings and moving blips for the control center look */
    SC.radar = function () {
      var B = [], pings = [];
      function c() { return { x: W * 0.72, y: H * 0.46, r: Math.min(W, H) * 0.4 }; }
      return {
        init: function () { B = []; pings = []; for (var i = 0; i < 7; i++) B.push({ a: R() * TAU, r: 0.2 + R() * 0.75, w: (R() - 0.5) * 0.01, seen: 0 }); },
        draw: function () {
          wash('#000', '#1c1c1c');
          var o = c(), k, sw = (t * 1.2) % TAU;
          for (k = 1; k <= 4; k++) ring(o.x, o.y, o.r * k / 4, '#666');
          box(o.x - o.r, o.y, o.r * 2, 1, '#555'); box(o.x, o.y - o.r, 1, o.r * 2, '#555');
          for (k = 0; k < 26; k++) {
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 - k * 0.03) + ')'; ctx.beginPath(); ctx.moveTo(o.x, o.y);
            ctx.lineTo(o.x + Math.cos(sw - k * 0.03) * o.r, o.y + Math.sin(sw - k * 0.03) * o.r); ctx.stroke();
          }
          B.forEach(function (b) {
            b.a += b.w; var d = (sw - b.a + TAU * 2) % TAU; if (d < 0.1) b.seen = 1; b.seen *= 0.985;
            var bx = o.x + Math.cos(b.a) * b.r * o.r, by = o.y + Math.sin(b.a) * b.r * o.r;
            box(bx - 1, by - 1, 3, 3, b.seen > 0.15 ? '#fff' : '#777'); if (b.seen > 0.4) ring(bx, by, 5, '#fff');
          });
          for (var i = pings.length - 1; i >= 0; i--) { var p = pings[i]; p.r += 0.8; if (p.r > 40) { pings.splice(i, 1); continue; } ring(p.x, p.y, p.r, 'rgba(255,255,255,' + (1 - p.r / 40) + ')'); }
        },
        click: function (x, y) {
          var o = c(), dx = x - o.x, dy = y - o.y, d = Math.sqrt(dx * dx + dy * dy);
          pings.push({ x: x, y: y, r: 2 });
          if (d < o.r && B.length < 16) B.push({ a: Math.atan2(dy, dx), r: d / o.r, w: (R() - 0.5) * 0.01, seen: 1 });
        }
      };
    };

    function size() {
      W = Math.max(60, Math.ceil(hero.clientWidth / S)); H = Math.max(40, Math.ceil(hero.clientHeight / S));
      cv.width = W; cv.height = H;
    }
    function at(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / S, (e.clientY - r.top) / S]; }
    function frame() {
      if (live) {
        t += 0.02; scene.draw();
        if (mx > -900) { var pg = ctx.createRadialGradient(mx, my, 0, mx, my, 40); pg.addColorStop(0, 'rgba(255,255,255,.55)'); pg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = pg; ctx.fillRect(mx - 40, my - 40, 80, 80); }
        var img = ctx.getImageData(0, 0, W, H), d = img.data;
        for (var y = 0, p = 0; y < H; y++) for (var x = 0; x < W; x++, p += 4) {
          var v = d[p] / 255 > (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 255 : 0;
          d[p] = d[p + 1] = d[p + 2] = v;
        }
        ctx.putImageData(img, 0, 0);
      }
      requestAnimationFrame(frame);
    }
    function boot() { size(); scene = (SC[document.body.dataset.scene] || SC.home)(); scene.init(); }

    cv.addEventListener('pointermove', function (e) { var p = at(e); mx = p[0]; my = p[1]; });
    cv.addEventListener('pointerleave', function () { mx = my = -999; });
    cv.addEventListener('click', function (e) { var p = at(e), h = $('#hint'); scene.click(p[0], p[1]); if (h) h.classList.add('is-off'); });
    [['truck', '#dispatch-truck'], ['plane', '#dispatch-plane'], ['ship', '#dispatch-ship']].forEach(function (a) {
      var b = $(a[1]); if (b) b.addEventListener('click', function () { if (scene.spawn) scene.spawn(a[0]); var h = $('#hint'); if (h) h.classList.add('is-off'); });
    });
    /* pause rendering when the hero is off screen */
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { live = en[0].isIntersecting; }).observe(hero);
    window.addEventListener('resize', boot);
    boot(); requestAnimationFrame(frame);
  })();

  /* contact modal. the message is sent straight to WhatsApp */
  var WA = '5491154819087';
  function sendWA(lines) {
    var text = lines.filter(Boolean).join('\n');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }
  var modal = $('#modal'), fq = $('#form-quick'), lastFocus = null;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function openModal() {
    lastFocus = document.activeElement; modal.hidden = false; $('.form-msg', fq).textContent = '';
    setTimeout(function () { $('input', fq).focus(); }, 30);
  }
  function closeModal() { modal.hidden = true; if (lastFocus) lastFocus.focus(); }
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { closeMenus(); openModal(); }); });
  $('#close').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!modal.hidden) closeModal(); closeMenus(); }
    /* simple focus trap inside the modal */
    if (e.key === 'Tab' && !modal.hidden) {
      var f = $$('button,input,textarea,a[href]', $('.modal__box')).filter(function (x) { return x.offsetParent !== null; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  function setErr(input, msg) {
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    input.parentNode.querySelector('.err').textContent = msg || '';
    return !msg;
  }
  function required(input, label) { return setErr(input, input.value.trim() ? '' : label + ' is required.'); }
  function email(input) {
    var v = input.value.trim();
    return setErr(input, !v ? 'Email is required.' : (EMAIL.test(v) ? '' : 'Enter a valid email, like name@company.com.'));
  }

  fq.addEventListener('submit', function (e) {
    e.preventDefault();
    var m = $('.form-msg', fq), msg = $('#q-msg');
    var ok = [required($('#q-name'), 'Full name'), setErr(msg, msg.value.trim() ? '' : 'Write your message.')].every(Boolean);
    if (!ok) { var bad = $('[aria-invalid="true"]', fq); if (bad) bad.focus(); return; }
    var co = $('#q-co').value.trim();
    sendWA(['Hi, I am ' + $('#q-name').value.trim() + (co ? ' from ' + co : '') + '.', '', msg.value.trim()]);
    m.textContent = 'Opening WhatsApp with your message. Just tap send.';
    fq.reset();
  });
  /* clear field errors as the user types */
  $$('.field input, .field textarea').forEach(function (i) { i.addEventListener('input', function () { if (i.getAttribute('aria-invalid') === 'true') setErr(i, ''); }); });

  /* page modules. reveal, counters, tabs and accordions work on any page */
  function tween(el, to, suf) {
    var from = parseFloat(el.textContent) || 0, t0 = performance.now();
    (function step(n) {
      var p = Math.min(1, (n - t0) / 700);
      el.textContent = Math.round(from + (to - from) * p) + (suf || '');
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.dataset.to) tween(e.target, +e.target.dataset.to, e.target.dataset.suf);
      io.unobserve(e.target);
    });
  }, { threshold: 0.3 }) : null;
  $$('.draw,.count').forEach(function (el) {
    if (io) io.observe(el); else { el.classList.add('is-in'); if (el.dataset.to) el.textContent = el.dataset.to + (el.dataset.suf || ''); }
  });

  $$('.tabgroup').forEach(function (g) {
    var bs = $$('[data-t]', g), ps = $$('.ppanel', g);
    function pick(k) {
      bs.forEach(function (b) { b.classList.toggle('is-on', b.dataset.t === k); });
      ps.forEach(function (p) { p.classList.toggle('is-on', p.dataset.p === k); });
    }
    bs.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.t); }); });
    if (bs[0]) pick(bs[0].dataset.t);
  });

  $$('.acc__b').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.parentNode, p = $('.acc__p', a), open = a.classList.toggle('is-open');
      p.style.maxHeight = open ? p.scrollHeight + 'px' : '0';
      b.setAttribute('aria-expanded', open);
    });
  });

  /* process page. highlight the rail link of the step in view */
  var rail = $$('.rail a');
  if (rail.length && 'IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (e.isIntersecting) rail.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    $$('.step').forEach(function (s) { ro.observe(s); });
  }

  /* fragmented page. model toggle drives the meters, values are illustrative */
  var MODELS = {
    frag: { mid: [6, '', 8], fail: [9, '', 10], idle: [14, ' days', 20], vis: [20, '%', 100] },
    cent: { mid: [1, '', 8], fail: [3, '', 10], idle: [4, ' days', 20], vis: [95, '%', 100] }
  };
  function setModel(k) {
    var wrap = $('#meters'); if (!wrap) return;
    wrap.classList.toggle('is-cent', k === 'cent');
    $$('[data-model]').forEach(function (b) { b.classList.toggle('is-on', b.dataset.model === k); });
    $$('.meter', wrap).forEach(function (m) {
      var d = MODELS[k][m.dataset.k];
      $('.bar i', m).style.width = (d[0] / d[2] * 100) + '%';
      tween($('.val', m), d[0], d[1]);
    });
    $('#model-note').textContent = k === 'cent' ? 'One bridge from factory to door. One quote, one tracking view.' : 'Several agents, several quotes and several places to look for your cargo.';
  }
  $$('[data-model]').forEach(function (b) { b.addEventListener('click', function () { setModel(b.dataset.model); }); });
  setModel('frag');

  /* scenarios page. filter cards by importer type */
  $$('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.filter;
      $$('[data-filter]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      $$('.scn').forEach(function (c) { c.hidden = !(f === 'all' || c.dataset.kind === f); });
    });
  });

  /* support page. contact form, sends the message to WhatsApp */
  var cf = $('#form-contact');
  if (cf) {
    var cf$ = function (id) { return $(id, cf); };
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var ph = cf$('#c-phone'), pv = ph.value.trim(), msg = cf$('#c-msg');
      var ok = [
        required(cf$('#c-name'), 'Full name'), required(cf$('#c-co'), 'Company or business'), email(cf$('#c-email')),
        setErr(ph, pv && !/^[+\d][\d\s()-]{6,}$/.test(pv) ? 'Enter a valid phone number, like +54 11 2785 5921.' : ''),
        setErr(cf$('#c-svc'), cf$('#c-svc').value ? '' : 'Choose a service.'),
        setErr(msg, msg.value.trim().length >= 20 ? '' : 'Tell us a bit more. Use at least 20 characters.')
      ].every(Boolean);
      if (!ok) { var bad = $('[aria-invalid="true"]', cf); if (bad) bad.focus(); return; }
      var co = cf$('#c-co').value.trim(), wv = cf$('#c-wv').value.trim();
      sendWA(['Hi, I am ' + cf$('#c-name').value.trim() + ' from ' + co + '.', 'Email: ' + cf$('#c-email').value.trim(),
        pv ? 'Phone: ' + pv : '', 'Service: ' + cf$('#c-svc').value, wv ? 'Weight or volume: ' + wv : '', '', msg.value.trim()]);
      cf.hidden = true; $('#sent').hidden = false;
    });
    $$('input,select,textarea', cf).forEach(function (i) { i.addEventListener('input', function () { if (i.getAttribute('aria-invalid') === 'true') setErr(i, ''); }); });
    $('#again').addEventListener('click', function () { cf.reset(); cf.hidden = false; $('#sent').hidden = true; });
  }
})();
