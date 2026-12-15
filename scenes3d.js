/* 3D hero scenes for the inner pages (three.js).
   Same pipeline as hero3d.js: low resolution render, then a shader turns it into Bayer dithering plus edge ink.
   body[data-scene] picks the scene: process, scale, frag, radar, jgs. If WebGL or three.js is missing,
   window.JGS3D stays unset and the old 2D scenes in script.js run instead. */
(function () {
  var T = window.THREE, hero = document.getElementById('hero'), cv = document.getElementById('dither'), name = document.body.dataset.scene;
  if (!T || !hero || !cv || !name) return;
  var PI = Math.PI, S = 2, ren, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { ren = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: false }); } catch (e) { return; }
  ren.setPixelRatio(1); ren.setClearColor(0xffffff, 1); cv.style.filter = 'invert(1)'; cv.style.touchAction = 'pan-y';

  var sc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, -100, 300),
    rt = new T.WebGLRenderTarget(2, 2, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }),
    qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    qm = new T.ShaderMaterial({
      uniforms: { t: { value: rt.texture }, r: { value: new T.Vector2(1, 1) } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: ['varying vec2 u;uniform sampler2D t;uniform vec2 r;',
        'float L(vec2 o){return dot(texture2D(t,u+o*r).rgb,vec3(.299,.587,.114));}',
        'float b2(vec2 p){p=mod(floor(p),2.);return mod(p.x*2.+p.y*3.,4.);}',
        'void main(){float l=L(vec2(0.));vec2 p=gl_FragCoord.xy;',
        'float th=(16.*b2(p)+4.*b2(p/2.)+b2(p/4.)+.5)/64.;',
        'float e=max(max(L(vec2(1.,0.)),L(vec2(-1.,0.))),max(L(vec2(0.,1.)),L(vec2(0.,-1.))))-l;',
        'gl_FragColor=(l<th||e>.15)?vec4(0.,0.,0.,1.):vec4(0.);}'].join('\n')
    }),
    qq = new T.Mesh(new T.PlaneGeometry(2, 2), qm);
  qq.frustumCulled = false; qs.add(qq);
  cam.position.set(13, 17, 17); cam.lookAt(0, 0, 0);
  sc.add(new T.AmbientLight(0xffffff, .5));
  var dl = new T.DirectionalLight(0xffffff, .6); dl.position.set(-6, 14, 8); sc.add(dl);

  /* helpers. light materials read as black, dark materials read as bright dots (the canvas is inverted) */
  function M(c) { return new T.MeshLambertMaterial({ color: c }); }
  function bx(g, w, h, d, c, x, y, z) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); g.add(m); return m; }
  function cy(g, r1, r2, l, c, x, y, z, ax, n) { var q = new T.CylinderGeometry(r1, r2, l, n || 12); if (ax == 'x') q.rotateZ(PI / 2); if (ax == 'z') q.rotateX(PI / 2); var m = new T.Mesh(q, M(c)); m.position.set(x, y, z); g.add(m); return m; }
  function V3(a) { return new T.Vector3(a[0], a[1], a[2]); }
  function sm(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function rnd(s) { s = Math.sin(s * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function wrap(d) { return Math.atan2(Math.sin(d), Math.cos(d)); }
  function yaw(q) { return Math.atan2(-q.z, q.x); }
  var CC = [0xf2f2f2, 0x9a9a9a, 0x4a4a4a, 0xc8c8c8];

  var back = new T.Mesh(new T.PlaneGeometry(600, 600), M(0xe6e6e6)); back.rotation.x = -PI / 2; back.position.y = -.5; sc.add(back);

  /* flat road strip that follows a curve, so roads can climb and bend */
  function ribbon(c, w, col, n) {
    var P = [], I = [], i, p, q, s, up = new T.Vector3(0, 1, 0), g = new T.BufferGeometry();
    for (i = 0; i <= n; i++) {
      p = c.getPointAt(i / n); q = c.getTangentAt(i / n); s = new T.Vector3().crossVectors(q, up).normalize().multiplyScalar(w / 2);
      P.push(p.x - s.x, p.y, p.z - s.z, p.x + s.x, p.y, p.z + s.z);
      if (i) I.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
    }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    var m = new T.Mesh(g, new T.MeshLambertMaterial({ color: col, side: T.DoubleSide })); sc.add(m); return m;
  }

  /* ---- models. front = +x ---- */
  function plane() {
    var g = new T.Group(), f = new T.Group(), n = new T.Mesh(new T.SphereGeometry(.17, 12, 8), M(0xf0f0f0));
    cy(f, .17, .17, 1.7, 0xf0f0f0, 0, 0, 0, 'x'); n.scale.set(1.8, 1, 1); n.position.x = .85; f.add(n);
    cy(f, .06, .17, .7, 0xe6e6e6, -1.2, .03, 0, 'x'); bx(f, .3, .07, .3, 0x222222, .7, .12, 0); bx(f, 1, .05, .33, 0x555555, .05, .07, 0);
    var w1 = bx(f, .55, .05, 1.2, 0xd8d8d8, -.05, -.05, .6), w2 = bx(f, .55, .05, 1.2, 0xd8d8d8, -.05, -.05, -.6); w1.rotation.y = -.4; w2.rotation.y = .4;
    cy(f, .1, .1, .45, 0x444444, .1, -.17, .55, 'x'); cy(f, .1, .1, .45, 0x444444, .1, -.17, -.55, 'x');
    bx(f, .4, .5, .05, 0x333333, -1.3, .33, 0); bx(f, .3, .04, .9, 0xd8d8d8, -1.35, .1, 0);
    g.add(f); g.scale.setScalar(1.8); g.rotation.order = 'YZX'; return g;
  }
  function ship() {
    var g = new T.Group(), s = new T.Shape(), i, k, l;
    s.moveTo(-2, -.55); s.lineTo(1.4, -.55); s.lineTo(2.2, 0); s.lineTo(1.4, .55); s.lineTo(-2, .55); s.closePath();
    var h = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .4, bevelEnabled: false }), M(0x2a2a2a)); h.rotation.x = -PI / 2; h.position.y = -.1; g.add(h);
    bx(g, .55, .7, .95, 0xe6e6e6, -1.4, .75, 0); bx(g, .3, .25, 1.02, 0x444444, -1.45, 1.2, 0); cy(g, .12, .14, .4, 0x333333, -1.75, 1.3, 0);
    for (i = 0; i < 4; i++) for (k = 0; k < 2; k++) for (l = 0; l < 2; l++) bx(g, .62, .24, .4, CC[(i + k + l) % 4], -.8 + i * .68, .5 + l * .25, k ? .24 : -.24);
    g.scale.setScalar(1.6); g.rotation.order = 'YZX'; return g;
  }
  function truck() {
    var g = new T.Group(); g.w = [];
    bx(g, 1.5, .08, .42, 0x2a2a2a, 0, .2, 0); bx(g, .42, .42, .46, 0x3a3a3a, .55, .45, 0); bx(g, .14, .18, .4, 0xdddddd, .7, .56, 0);
    bx(g, 1, .5, .5, 0xf0f0f0, -.28, .5, 0); bx(g, 1.02, .08, .52, 0x777777, -.28, .5, 0);
    [.55, -.1, -.55].forEach(function (x) { [-.24, .24].forEach(function (z) { g.w.push(cy(g, .12, .12, .08, 0x111111, x, .14, z, 'z')); }); });
    g.scale.setScalar(1.7); g.rotation.order = 'YZX'; return g;
  }
  function parcel() {
    var g = new T.Group(); bx(g, .9, .9, .9, 0x9a9a9a, 0, .45, 0); bx(g, .2, .92, .92, 0x333333, 0, .45, 0); bx(g, .3, .03, .3, 0xeeeeee, .22, .91, .22); return g;
  }
  function pallet() {
    var g = new T.Group(), i, k, l; bx(g, 2, .18, 1.6, 0x6a6a6a, 0, .09, 0);
    for (i = 0; i < 3; i++) for (k = 0; k < 2; k++) for (l = 0; l < 2; l++) bx(g, .62, .5, .72, CC[(i + k + l) % 4], -.66 + i * .66, .43 + l * .5, -.38 + k * .76);
    return g;
  }
  function container() {
    var g = new T.Group(), i; bx(g, 5, 1.7, 2, 0x707070, 0, .85, 0);
    for (i = 0; i < 11; i++) bx(g, .08, 1.72, 2.04, 0x4a4a4a, -2.4 + i * .48, .85, 0);
    bx(g, .05, 1.4, 1.7, 0x333333, 2.52, .85, 0); return g;
  }
  /* four pointed star, the shape of the JGS logo */
  function star() {
    var g = new T.Group(), i, q, m;
    for (i = 0; i < 4; i++) { q = new T.ConeGeometry(.5, 3, 4); q.translate(0, 1.5, 0); m = new T.Mesh(q, M(0x2a2a2a)); m.rotation.z = i * PI / 2; g.add(m); }
    return g;
  }
  function crane(g, x, z, dz) {
    var o = { x: x, z: z, dz: dz };
    [-.8, .8].forEach(function (d) { bx(g, .2, 2.6, .2, 0x555555, x + d, 1.3, z); });
    bx(g, 1.8, .2, .2, 0x666666, x, 2.7, z); bx(g, .22, .22, 5.2, 0x666666, x, 2.7, z + dz * 2.2);
    o.tr = bx(g, .35, .2, .35, 0x222222, x, 2.55, z); o.cb = bx(g, .03, 1, .03, 0x222222, x, 2, z); o.ct = bx(g, .4, .25, .85, 0xcfcfcf, x, 1.3, z);
    o.set = function (k) { var zz = z + dz * (.6 + 1.7 * k), yy = 1.7 - .4 * k; o.tr.position.z = zz; o.ct.position.set(x, yy, zz); o.cb.position.set(x, (2.55 + yy + .12) / 2, zz); o.cb.scale.y = 2.55 - yy - .12; };
    return o;
  }

  var SCN = {};

  /* ---- 01 five step process: five stations, cargo travels through every phase ---- */
  SCN.process = function () {
    var P = [[-24, 5], [-12, -4], [0, 4], [12, -4], [24, 5]], D = P.map(function (p) { return [p[0], p[1] + 3]; }),
      L = [0, 0, 0, 0, 0], BEC = [], CG = [], nk = 0, got = 0, nxT = 0, i, x, z, spin = new T.Group(), pile = new T.Group(), cr, sh, rf;
    P.forEach(function (p) {
      bx(sc, 9.4, .3, 7.9, 0x7e7e7e, p[0], -.4, p[1]); bx(sc, 9, .5, 7.5, 0x6a6a6a, p[0], -.25, p[1]);
      BEC.push(cy(sc, .14, .14, 3.8, 0x888888, p[0] + 3.5, 1.9, p[1] - 2.9));
    });
    for (i = 0; i < 4; i++) {          /* road links, dashed lane over the water link */
      var a = D[i], b = D[i + 1], n = 9, j;
      for (j = 1; j < n; j++) bx(sc, i == 1 ? .5 : 1, .08, i == 1 ? .16 : .3, i == 1 ? 0x999999 : 0x555555, a[0] + (b[0] - a[0]) * j / n, i == 1 ? -.4 : .06, a[1] + (b[1] - a[1]) * j / n).rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    }
    x = P[0][0]; z = P[0][1];                                  /* 01 office */
    bx(sc, 3.6, 2.4, 2.8, 0x5e5e5e, x - 1.2, 1.2, z - .6); bx(sc, 3.9, .25, 3.1, 0x333333, x - 1.2, 2.5, z - .6);
    bx(sc, .9, 1.3, .1, 0x222222, x - 1.2, .65, z + .82); for (i = 0; i < 3; i++) bx(sc, .5, .5, .06, 0x222222, x - 2.2 + i, 1.7, z + .82);
    cy(sc, .05, .05, 2.2, 0x888888, x - 2.6, 3.6, z - 1.2);
    x = P[1][0]; z = P[1][1];                                  /* 02 warehouse with parcels */
    bx(sc, 5, 2, 3.2, 0x666666, x, 1, z - .8); bx(sc, 5.2, .2, 3.4, 0x333333, x, 2.1, z - .8); bx(sc, 1.4, 1.4, .1, 0x222222, x - 1, .7, z + .82);
    for (i = 0; i < 4; i++) bx(sc, .8, .8, .8, CC[i], x - 1.8 + i * 1.2, .4, z + 2.1);
    x = P[2][0]; z = P[2][1];                                  /* 03 quote tower */
    cy(sc, .8, 1, 4, 0x606060, x, 2, z - .6); cy(sc, 2, 2, .4, 0x888888, x, 4.2, z - .6); bx(sc, 3, 1, 2, 0x6a6a6a, x - 2.6, .5, z + .6);
    bx(spin, 3.4, .12, .3, 0x222222, 0, 0, 0); bx(spin, .3, .12, 3.4, 0x222222, 0, 0, 0); spin.position.set(x, 4.6, z - .6); sc.add(spin);
    x = P[3][0]; z = P[3][1]; cr = crane(sc, x + 1, z + .6, 1);   /* 04 port, crane and ship */
    for (i = 0; i < 3; i++) for (var l = 0; l < 2; l++) bx(sc, 1.1, .45, .6, CC[(i + l) % 4], x - 3 + i * 1.2, .25 + l * .45, z - 2);
    sh = ship(); sh.position.set(x + 1.5, -.05, z + 6.3); sc.add(sh);
    x = P[4][0]; z = P[4][1];                                  /* 05 depot, parcels pile up on delivery */
    bx(sc, 3.6, 1.8, 3, 0x666666, x - .4, .9, z - .6); rf = new T.Mesh(new T.ConeGeometry(2.8, 1.5, 4), M(0x333333)); rf.rotation.y = PI / 4; rf.position.set(x - .4, 2.55, z - .6); sc.add(rf);
    for (i = 0; i < 6; i++) bx(pile, .8, .8, .8, CC[i % 4], x + 1.9 + (i % 3) * .9, .4 + (i > 2 ? .8 : 0), z + 1.4); sc.add(pile);

    function spawn() {
      if (CG.length >= 4) return;
      var c = { p: 0, hold: .6, yw: Math.atan2(-(D[1][1] - D[0][1]), D[1][0] - D[0][0]), k: nk++ % 2, tr: truck() };
      c.tr.scale.multiplyScalar(1.2); c.al = c.k ? ship() : plane(); sc.add(c.tr); sc.add(c.al); CG.push(c); L[0] = 1;
    }
    spawn();
    return {
      W: 66, off: [-.1, .12],
      step: function (t, dt) {
        var ci, c, sg, fr, a, b, tw, y, pit, tg;
        if (!CG.length && t > nxT) { spawn(); nxT = t + 1.5; }
        for (ci = CG.length - 1; ci >= 0; ci--) {
          c = CG[ci];
          if (c.hold > 0) c.hold -= dt;
          else {
            sg = Math.min(3, c.p | 0); fr = c.p - sg; c.p += dt * (.14 + .5 * Math.sin(PI * Math.min(1, fr)));
            if ((c.p | 0) > sg) { c.p = Math.min(4, c.p | 0); L[c.p] = 1; c.hold = .9; if (c.p == 4) { got++; pile.children.forEach(function (m, k) { m.visible = k < got % 7; }); nxT = t + 1.2; sc.remove(c.tr); sc.remove(c.al); CG.splice(ci, 1); continue; } }
          }
          sg = Math.min(3, c.p | 0); fr = c.p - sg; a = D[sg]; b = D[sg + 1];
          tw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); c.yw += wrap(tw - c.yw) * Math.min(1, dt * 5);
          c.tr.visible = sg != 1; c.al.visible = sg == 1; tg = sg == 1 ? c.al : c.tr;
          y = sg == 1 ? (c.k ? -.05 + .05 * Math.sin(t * 2) : .5 + 3.4 * Math.sin(PI * fr)) : .1;
          pit = sg == 1 && !c.k ? Math.atan2(3.4 * PI * Math.cos(PI * fr), 12.4) : 0;
          tg.position.set(a[0] + (b[0] - a[0]) * fr, y, a[1] + (b[1] - a[1]) * fr); tg.rotation.set(0, c.yw, pit);
          if (sg != 1 && c.tr.w) c.tr.w.forEach(function (w) { w.rotation.z -= dt * 6; });
        }
        for (i = 0; i < 5; i++) { L[i] = Math.max(0, L[i] - dt * .5); BEC[i].material.color.setScalar(.88 - .75 * L[i]); }
        spin.rotation.y += dt * 1.6; sh.position.y = -.05 + .05 * Math.sin(t * 1.3); cr.set(L[3] > .05 ? .5 + .5 * Math.sin(t * 1.4) : 0);
      },
      click: function (p) { spawn(); P.forEach(function (q, k) { if (Math.abs(q[0] - p.x) < 5) L[k] = 1; }); }
    };
  };

  /* ---- scenarios: one conveyor, from a single parcel up to a full truck ---- */
  SCN.scale = function () {
    var IT = [], seq = 0, ORD = ['parcel', 'pallet', 'container', 'truck'], LEN = { parcel: 1.4, pallet: 2.6, container: 5.4, truck: 4.6 }, V = 3.2, gap = 0, RL = [], i, cur, scanning, lastT = 0;
    bx(sc, 76, .5, 3.6, 0x555555, 0, .45, 0); [-1.9, 1.9].forEach(function (z) { bx(sc, 76, .3, .3, 0x999999, 0, .85, z); });
    for (i = -36; i <= 36; i += 6) [-1.5, 1.5].forEach(function (z) { bx(sc, .5, .7, .5, 0x444444, i, -.15, z); });
    for (i = 0; i < 50; i++) RL.push(bx(sc, .2, .04, 3.4, 0x2a2a2a, 0, .72, 0));
    [-2.3, 2.3].forEach(function (z) { bx(sc, .4, 4.2, .4, 0x777777, 0, 2.8, z); }); bx(sc, .5, .5, 5, 0x888888, 0, 5, 0); bx(sc, 1, .5, 1, 0x333333, 0, 4.6, 0);
    var curtain = bx(sc, .14, 3.6, 3.4, 0x161616, 0, 2.6, 0); curtain.visible = false;
    function make(type) {
      var g = type == 'parcel' ? parcel() : type == 'pallet' ? pallet() : type == 'container' ? container() : truck();
      if (type == 'truck') g.scale.setScalar(2.6); sc.add(g); return { g: g, type: type, x: -40, y: .7, vy: 0, len: LEN[type] };
    }
    function add(type, x, drop) { if (IT.length > 16) return; var it = make(type); it.x = x; if (drop) { it.y = 13; it.vy = 0; } IT.push(it); return it; }
    for (i = 0; i < 7; i++) add(ORD[seq++ % 4], -30 + i * 9);
    return {
      W: 70, off: [-.06, .14],
      step: function (t, dt) {
        var k, it;
        for (i = 0; i < RL.length; i++) RL[i].position.x = ((i * 1.5 + t * V) % 75) - 37.5;
        gap -= V * dt; if (gap <= 0) { cur = add(ORD[seq++ % 4], -40); gap = cur.len + 2.5 + rnd(seq) * 2.5; }
        scanning = false;
        for (k = IT.length - 1; k >= 0; k--) {
          it = IT[k]; it.x += V * dt;
          if (it.y > .7 || it.vy) { it.vy -= 32 * dt; it.y += it.vy * dt; if (it.y <= .7) { it.y = .7; it.vy = -it.vy * .35; if (Math.abs(it.vy) < 1.2) it.vy = 0; } }
          if (it.x > 44) { sc.remove(it.g); IT.splice(k, 1); continue; }
          if (Math.abs(it.x) < it.len / 2) scanning = true;
          it.g.position.set(it.x, it.y, 0); if (it.g.w) it.g.w.forEach(function (w) { w.rotation.z -= dt * 6; });
        }
        curtain.visible = scanning && Math.floor(t * 12) % 2 == 0;
      },
      click: function (p) { add(ORD[seq++ % 4], Math.max(-30, Math.min(30, p.x)), true); }
    };
  };

  /* ---- fragmented vs centralized: tangled roads on the left, one gated lane on the right ---- */
  SCN.frag = function () {
    var K = 6, CV = [], VH = [], i, j, gateT = 0, emb = new T.Group(), lane = new T.CatmullRomCurve3([V3([-3, .3, 0]), V3([20, .3, 0]), V3([44, .3, 0])]);
    function path(k) {
      var z0 = -16 + k * 6.4, pts = [[-44, .3, z0]], u;
      for (var j = 1; j < 4; j++) pts.push([-44 + j * 11 + (rnd(k * 9 + j) - .5) * 9, k % 2 ? .6 + 1.8 * Math.abs(Math.sin(j * 1.7 + k)) : .3, z0 * (1 - j / 4) + (rnd(k * 5 + j + 3) - .5) * 20]);
      pts.push([-3, .3, 0]); return new T.CatmullRomCurve3(pts.map(V3), false, 'catmullrom', .4);
    }
    for (i = 0; i < K; i++) {
      CV.push(path(i)); ribbon(CV[i], 1.3, i % 2 ? 0x777777 : 0x555555, 60);
      if (i % 2) for (j = 2; j < 40; j += 3) { var p = CV[i].getPointAt(j / 40); if (p.y > 1) cy(sc, .22, .22, p.y + .5, 0x666666, p.x, (p.y - .5) / 2, p.z); }
    }
    ribbon(lane, 2.4, 0x444444, 20); for (j = 0; j < 20; j++) bx(sc, 1.2, .05, .16, 0xaaaaaa, 1 + j * 2.2, .36, 0);
    bx(sc, 7, .3, 9, 0x6a6a6a, -3, -.15, 0); [-2.6, 2.6].forEach(function (z) { bx(sc, .8, 5.2, .8, 0x666666, -3, 2.6, z); }); bx(sc, 1, .8, 6.4, 0x888888, -3, 5.2, 0);
    emb = star(); emb.scale.setScalar(1.1); emb.position.set(-3, 6, 0); sc.add(emb);
    function add(k, boost) {
      if (VH.length >= 18) { var o = VH.shift(); sc.remove(o.g); }
      var air = rnd(VH.length + k * 3 + 1) > .55, g = air ? plane() : truck(); if (air) g.scale.setScalar(1.3); else g.scale.setScalar(1.4); sc.add(g);
      VH.push({ g: g, air: air, k: k, u: 0, ph: 0, sp: (3 + rnd(k + VH.length) * 3) * (boost || 1), s: rnd(k * 7 + VH.length) * 6, x: 0, yw: 0, b: 0, len: CV[k].getLength() });
    }
    for (i = 0; i < 9; i++) { add(i % K); VH[i].u = rnd(i) * .8; }
    return {
      W: 72, off: [-.1, .12],
      step: function (t, dt) {
        var k, v, p, q, tw, pt, rel;
        for (k = VH.length - 1; k >= 0; k--) {
          v = VH[k];
          if (v.ph == 0) {                                   /* tangled part: stop and go, detours */
            v.u += dt * v.sp * (.3 + .7 * Math.abs(Math.sin(t * 1.7 + v.s))) / v.len;
            if (v.u >= 1) { v.u = 1; v.ph = 1; }
          } else if (v.ph == 1 && t > gateT) { v.ph = 2; v.x = -3; gateT = t + 1.4; }   /* the hub releases one at a time */
          else if (v.ph == 2) { v.x += dt * 8; if (v.x > 46) { v.ph = 0; v.u = 0; v.k = (v.k + 1) % K; v.len = CV[v.k].getLength(); } }
          if (v.ph < 2) { p = CV[v.k].getPointAt(v.u); q = CV[v.k].getTangentAt(Math.min(.999, v.u)); } else { p = lane.getPointAt(Math.min(1, (v.x + 3) / 47)); q = new T.Vector3(1, 0, 0); }
          tw = yaw(q); rel = wrap(tw - v.yw); v.yw += rel * Math.min(1, dt * 8); v.b += (Math.max(-.6, Math.min(.6, rel / (dt || 1) * .08)) - v.b) * .1;
          pt = v.air ? Math.asin(Math.max(-1, Math.min(1, q.y))) : 0;
          v.g.position.set(p.x, p.y + (v.air ? (v.ph == 2 ? 1.4 : 2.2 + Math.sin(t * 2 + v.s)) : -.2), p.z);
          v.g.rotation.set(v.air ? v.b : 0, v.yw, pt); if (v.g.w) v.g.w.forEach(function (w) { w.rotation.z -= dt * 6; });
        }
        emb.rotation.y += dt * 1.2;
      },
      click: function (p) { add(Math.max(0, Math.min(K - 1, Math.round((p.z + 16) / 6.4))), 2.2); }
    };
  };

  /* ---- support: radar scope, dish tower and moving units ---- */
  SCN.radar = function () {
    var R = 14, U = [], PG = [], sw = 0, i, k, wg = new T.Group(), head = new T.Group(), dish;
    cy(sc, R + 1.2, R + 1.2, .6, 0x4a4a4a, 0, -.3, 0, 0, 48); cy(sc, R, R, .3, 0x9a9a9a, 0, .02, 0, 0, 48);
    for (k = 1; k <= 4; k++) { var rg = new T.Mesh(new T.TorusGeometry(R * k / 4, .1, 6, 72), M(0x222222)); rg.rotation.x = PI / 2; rg.position.y = .2; sc.add(rg); }
    bx(sc, 2 * R, .06, .14, 0x222222, 0, .2, 0); bx(sc, .14, .06, 2 * R, 0x222222, 0, .2, 0);
    [[1.2, 0x8a8a8a, .22], [.6, 0x555555, .26], [.25, 0x111111, .3]].forEach(function (w) {
      var g = new T.CircleGeometry(R, 24, 0, w[0]); g.rotateX(-PI / 2); var m = new T.Mesh(g, M(w[1])); m.position.y = w[2]; wg.add(m);
    }); sc.add(wg);
    cy(sc, .6, 1, 7, 0x666666, R + 7, 3.5, -4); head.position.set(R + 7, 7.2, -4); sc.add(head);
    dish = new T.Mesh(new T.SphereGeometry(2.6, 20, 10, 0, 2 * PI, 0, PI * .32), new T.MeshLambertMaterial({ color: 0x555555, side: T.DoubleSide })); dish.rotation.set(PI, 0, .5); dish.position.set(0, .4, 0); head.add(dish);
    cy(head, .06, .06, 2.4, 0x888888, -.5, 1.2, 0); bx(head, .4, .3, .4, 0x333333, -.7, 2.2, 0);
    bx(sc, 5, 2.2, 3.4, 0x666666, -R - 9, 1.1, 6); bx(sc, 5.2, .2, 3.6, 0x333333, -R - 9, 2.3, 6); cy(sc, .05, .05, 3, 0x888888, -R - 10.5, 3.7, 6);
    function add(a, r, boost) {
      if (U.length >= 14) { var o = U.shift(); sc.remove(o.g); if (o.p) sc.remove(o.p); }
      var air = rnd(U.length * 3 + a) > .35, g = air ? plane() : ship(), y = air ? 2 + rnd(a * 3) * 3.5 : 0, p = null;
      g.scale.multiplyScalar(air ? .55 : .5); sc.add(g);
      if (air) { p = cy(sc, .05, .05, 1, 0x444444, 0, y / 2, 0); p.scale.y = y; sc.add(p); }
      U.push({ g: g, p: p, a: a, r: r, w: (rnd(a * 9 + r) > .5 ? 1 : -1) * (.05 + rnd(a + 4) * .12), y: y, seen: boost ? 1 : 0, bs: g.scale.x });
    }
    for (i = 0; i < 7; i++) add(rnd(i) * 2 * PI, .25 + rnd(i + 8) * .65);
    return {
      W: 62, off: [-.2, .12],
      step: function (t, dt) {
        var j, u, x, z, d, s, ring;
        sw += dt * 1.1; wg.rotation.y = -sw; head.rotation.y = sw * 1.3;
        for (j = 0; j < U.length; j++) {
          u = U[j]; u.a += u.w * dt; x = Math.cos(u.a) * u.r * R; z = Math.sin(u.a) * u.r * R; s = u.w > 0 ? 1 : -1;
          d = ((sw - u.a) % (2 * PI) + 4 * PI) % (2 * PI); if (d < .14) u.seen = 1; u.seen = Math.max(0, u.seen - dt * .5);
          u.g.position.set(x, u.y + (u.y ? Math.sin(t * 2 + j) * .15 : -.05 + Math.sin(t * 1.2 + j) * .04), z);
          u.g.rotation.set(0, Math.atan2(-Math.cos(u.a) * s, -Math.sin(u.a) * s), 0); u.g.scale.setScalar(u.bs * (1 + .5 * u.seen));
          if (u.p) { u.p.position.set(x, u.y / 2, z); u.p.material.color.setScalar(.85 - .75 * u.seen); }
        }
        for (j = PG.length - 1; j >= 0; j--) { ring = PG[j]; ring.r += dt * 12; ring.m.scale.setScalar(ring.r); if (ring.r > 18) { sc.remove(ring.m); PG.splice(j, 1); } }
      },
      click: function (p) {
        var m = new T.Mesh(new T.TorusGeometry(1, .03, 6, 48), M(0x111111)); m.rotation.x = PI / 2; m.position.set(p.x, .3, p.z); m.scale.setScalar(.5); sc.add(m); PG.push({ m: m, r: .5 });
        var d = Math.sqrt(p.x * p.x + p.z * p.z); if (d < R) add(Math.atan2(p.z, p.x), d / R, true);
      }
    };
  };

  /* ---- company: Hong Kong and Buenos Aires, planes on an arc, ships on the sea lane ---- */
  SCN.jgs = function () {
    var A = [-25, -7], B = [25, 9], V = [], RG = [], i, j, hkEnd = [A[0] + 9, A[1] + 3], baEnd = [B[0] - 9, B[1] - 3],
      air = new T.QuadraticBezierCurve3(V3([hkEnd[0], .6, hkEnd[1]]), V3([0, 24, (hkEnd[1] + baEnd[1]) / 2]), V3([baEnd[0], .6, baEnd[1]])),
      sea = new T.CatmullRomCurve3([[A[0] + 12, 0, A[1] + 5], [-8, 0, 5], [4, 0, -2], [B[0] - 12, 0, B[1] - 1]].map(V3));
    function isl(c, s) {
      [[1.12, .3, 0x7a7a7a], [1, .5, 0x666666]].forEach(function (o, n) {
        var sh = new T.Shape(), a, r, x, z;
        for (j = 0; j < 48; j++) { a = j / 48 * 2 * PI; r = o[0] * (1 + .1 * Math.sin(3 * a + s) + .07 * Math.sin(5 * a + 2 * s)); x = c[0] + 12 * r * Math.cos(a); z = c[1] + 9.5 * r * Math.sin(a); if (j) sh.lineTo(x, -z); else sh.moveTo(x, -z); }
        sh.closePath(); var m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: o[1], bevelEnabled: false }), M(o[2])); m.rotation.x = -PI / 2; m.position.y = -.2; sc.add(m);
      });
    }
    isl(A, 1); isl(B, 3);
    for (i = 0; i < 16; i++) { var h = 2 + rnd(i) * 7, a = i * 2.4, rd = 1 + (i % 5) * 1.3; bx(sc, 1.1 + rnd(i + 3) * .8, h, 1.1 + rnd(i + 5) * .8, [0x5a5a5a, 0x7a7a7a, 0x9a9a9a][i % 3], A[0] - 3 + Math.cos(a) * rd * 1.5, h / 2, A[1] - 1 + Math.sin(a) * rd); }
    cy(sc, .6, 1, 13, 0x555555, A[0] - 2, 6.5, A[1] - 1, 0, 8);
    for (i = 0; i < 14; i++) { var h2 = 1.2 + rnd(i + 20) * 3.6; bx(sc, 1.2 + rnd(i + 2) * .8, h2, 1.2 + rnd(i + 6) * .8, [0x6a6a6a, 0x8a8a8a][i % 2], B[0] + 2 + Math.cos(i * 2.1) * (1 + i % 4) * 1.8, h2 / 2, B[1] + 1 + Math.sin(i * 2.1) * (1 + i % 4) * 1.3); }
    var ob = cy(sc, .15, .75, 12, 0x888888, B[0] + 1, 6, B[1], 0, 4); ob.rotation.y = PI / 4;
    var cA = crane(sc, A[0] + 8, A[1] + 6, 1), cB = crane(sc, B[0] - 8, B[1] - 7, -1);
    [hkEnd, baEnd].forEach(function (e, n) { var rw = bx(sc, 9, .05, 1, 0x2a2a2a, e[0], .32, e[1]); rw.rotation.y = Math.atan2(-(baEnd[1] - hkEnd[1]), baEnd[0] - hkEnd[0]); });
    for (j = 1; j < 36; j++) { var q = air.getPointAt(j / 36); bx(sc, .35, .1, .35, 0x888888, q.x, q.y, q.z); }
    for (j = 1; j < 30; j++) { var s2 = sea.getPointAt(j / 30); bx(sc, .4, .06, .4, 0x888888, s2.x, -.4, s2.z); }
    [A, B].forEach(function (c) { var rg = new T.Mesh(new T.TorusGeometry(1, .05, 6, 40), M(0x222222)); rg.rotation.x = PI / 2; rg.position.set(c[0], .4, c[1]); sc.add(rg); RG.push(rg); });
    function add(k, dir, boost) {
      if (V.length >= 8) { var o = V.shift(); sc.remove(o.g); }
      var g = k == 'p' ? plane() : ship(); sc.add(g);
      V.push({ g: g, k: k, u: dir > 0 ? 0 : 1, dir: dir, hold: 0, sp: (k == 'p' ? 1 : .55) * (boost || 1), b: 0, yw: 0, c: k == 'p' ? air : sea, len: (k == 'p' ? air : sea).getLength() });
    }
    add('p', 1); add('p', -1); V[1].u = .5; add('s', 1); add('s', -1); V[3].u = .5;
    return {
      W: 80, off: [-.08, .14],
      step: function (t, dt) {
        var k, v, p, q, pit, rel;
        for (k = 0; k < V.length; k++) {
          v = V[k];
          if (v.hold > 0) v.hold -= dt; else {
            v.u += dt * v.dir * v.sp * (v.k == 'p' ? 5 : 2.2) / v.len * (1 - .6 * Math.pow(1 - Math.abs(v.u - .5) * 2, 6));
            if (v.u >= 1 || v.u <= 0) { v.u = v.u >= 1 ? 1 : 0; v.dir = -v.dir; v.hold = 1.8; }
          }
          p = v.c.getPointAt(v.u); q = v.c.getTangentAt(v.u); if (v.dir < 0) q.negate();
          rel = wrap(yaw(q) - v.yw); v.yw += rel * Math.min(1, dt * 6); v.b += (Math.max(-.5, Math.min(.5, rel / (dt || 1) * .08)) - v.b) * .1;
          pit = v.k == 'p' ? Math.asin(Math.max(-1, Math.min(1, q.y))) : 0;
          v.g.position.set(p.x, p.y + (v.k == 's' ? -.05 + .05 * Math.sin(t * 1.3 + k) : 0), p.z); v.g.rotation.set(v.k == 'p' ? v.b : 0, v.yw, pit);
        }
        RG.forEach(function (r, n) { var s = 1 + ((t * .5 + n * .5) % 1) * 6; r.scale.setScalar(s); r.visible = s < 6.5; });
        cA.set(.5 + .5 * Math.sin(t * 1.1)); cB.set(.5 + .5 * Math.sin(t * 1.1 + 2));
      },
      click: function (p) { var d = p.x < 0 ? 1 : -1; add('p', d, 1.8); add('s', d, 1.8); }
    };
  };

  /* ---- render loop, resize and pointer ---- */
  var scn = (SCN[name] || SCN.process)();
  var ray = new T.Raycaster(), nd = new T.Vector2(), hv = new T.Vector3(), pl = new T.Plane(new T.Vector3(0, 1, 0), 0), live = true;
  function draw() { ren.setRenderTarget(rt); ren.render(sc, cam); ren.setRenderTarget(null); ren.render(qs, qc); }
  function rs() {
    var cw = cv.clientWidth, ch = cv.clientHeight, w = Math.max(40, Math.ceil(cw / S)), h = Math.max(30, Math.ceil(ch / S)), m = cw < 860, W = scn.W * (m ? .75 : 1), Vh = W * h / w;
    ren.setSize(w, h, false); rt.setSize(w, h); qm.uniforms.r.value.set(1 / w, 1 / h);
    cam.left = -W / 2; cam.right = W / 2; cam.top = Vh / 2; cam.bottom = -Vh / 2;
    cam.setViewOffset(w, h, m ? 0 : scn.off[0] * w, scn.off[1] * h * (m ? 1.6 : 1), w, h);
  }
  var t0 = performance.now(), last = t0;
  function loop(n) { var dt = Math.min(.05, (n - last) / 1000); last = n; if (live) { scn.step((n - t0) / 1000, dt); draw(); } requestAnimationFrame(loop); }
  cv.addEventListener('click', function (e) {
    var r = cv.getBoundingClientRect(), h = document.getElementById('hint');
    nd.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(nd, cam);
    if (ray.ray.intersectPlane(pl, hv) && scn.click) scn.click(hv.clone());
    if (h) h.classList.add('is-off');
  });
  rs(); scn.step(6, 0); draw(); window.JGS3D = true;
  if (!still) requestAnimationFrame(loop);
  window.addEventListener('resize', function () { rs(); draw(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { live = en[0].isIntersecting; }).observe(hero);
})();
