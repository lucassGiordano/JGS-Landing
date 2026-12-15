/* Interactive isometric logistics scene for the home hero (three.js).
   Port of the "V2" coastline layout: warehouses, piers with cranes, a runway
   and the open sea. Renders at low resolution and converts to Bayer dithering
   in a shader, so it matches the black and white prototype aesthetic. */
(function () {
  var T = window.THREE;
  var hero = document.getElementById('hero');
  var cv = document.getElementById('dither');
  if (!hero || !cv) return;
  if (!T) { hero.classList.add('no-canvas'); return; }

  var S = 2, PI = Math.PI;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ren;
  try { ren = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: false }); }
  catch (e) { hero.classList.add('no-canvas'); return; }

  ren.setPixelRatio(1);
  ren.setClearColor(0xffffff, 1);
  cv.style.filter = 'invert(1)';

  var sc = new T.Scene();
  var cam = new T.OrthographicCamera(-1, 1, 1, -1, -100, 300);
  var rt = new T.WebGLRenderTarget(2, 2, { minFilter: T.NearestFilter, magFilter: T.NearestFilter });
  var qs = new T.Scene();
  var qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  var qm = new T.ShaderMaterial({
    uniforms: { t: { value: rt.texture }, r: { value: new T.Vector2(1, 1) } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: [
      'varying vec2 u;uniform sampler2D t;uniform vec2 r;',
      'float L(vec2 o){return dot(texture2D(t,u+o*r).rgb,vec3(.299,.587,.114));}',
      'float b2(vec2 p){p=mod(floor(p),2.);return mod(p.x*2.+p.y*3.,4.);}',
      'void main(){float l=L(vec2(0.));vec2 p=gl_FragCoord.xy;',
      'float th=(16.*b2(p)+4.*b2(p/2.)+b2(p/4.)+.5)/64.;',
      'float e=max(max(L(vec2(1.,0.)),L(vec2(-1.,0.))),max(L(vec2(0.,1.)),L(vec2(0.,-1.))))-l;',
      'gl_FragColor=(l<th||e>.15)?vec4(0.,0.,0.,1.):vec4(0.);}'
    ].join('\n')
  });
  var qq = new T.Mesh(new T.PlaneGeometry(2, 2), qm);
  qq.frustumCulled = false;
  qs.add(qq);

  cam.position.set(13, 17, 17);
  cam.lookAt(0, 0, -2);
  sc.add(new T.AmbientLight(0xffffff, .5));
  var dl = new T.DirectionalLight(0xffffff, .6);
  dl.position.set(-6, 14, 8);
  sc.add(dl);

  function M(c) { return new T.MeshLambertMaterial({ color: c }); }
  function bx(g, w, h, d, c, x, y, z) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); g.add(m); return m; }
  function cy(g, r1, r2, l, c, x, y, z, ax) { var q = new T.CylinderGeometry(r1, r2, l, 12); if (ax == 'x') q.rotateZ(PI / 2); if (ax == 'z') q.rotateX(PI / 2); var m = new T.Mesh(q, M(c)); m.position.set(x, y, z); g.add(m); return m; }
  function V3(a) { return new T.Vector3(a[0], a[1], a[2]); }
  var CC = [0xf2f2f2, 0x9a9a9a, 0x4a4a4a, 0xc8c8c8];

  /* models. front = +x */
  function plane() {
    var g = new T.Group(), f = new T.Group();
    var n = new T.Mesh(new T.SphereGeometry(.17, 12, 8), M(0xf0f0f0));
    cy(f, .17, .17, 1.7, 0xf0f0f0, 0, 0, 0, 'x');
    n.scale.set(1.8, 1, 1); n.position.x = .85; f.add(n);
    cy(f, .06, .17, .7, 0xe6e6e6, -1.2, .03, 0, 'x');
    bx(f, .3, .07, .3, 0x222222, .7, .12, 0);
    bx(f, 1, .05, .33, 0x555555, .05, .07, 0);
    var w1 = bx(f, .55, .05, 1.2, 0xd8d8d8, -.05, -.05, .6), w2 = bx(f, .55, .05, 1.2, 0xd8d8d8, -.05, -.05, -.6);
    w1.rotation.y = -.4; w2.rotation.y = .4;
    cy(f, .1, .1, .45, 0x444444, .1, -.17, .55, 'x');
    cy(f, .1, .1, .45, 0x444444, .1, -.17, -.55, 'x');
    bx(f, .4, .5, .05, 0x333333, -1.3, .33, 0);
    bx(f, .3, .04, .9, 0xd8d8d8, -1.35, .1, 0);
    g.add(f); g.scale.setScalar(1.8); g.rotation.order = 'YZX';
    return g;
  }
  function ship() {
    var g = new T.Group(), s = new T.Shape(), i, k, l;
    s.moveTo(-2, -.55); s.lineTo(1.4, -.55); s.lineTo(2.2, 0); s.lineTo(1.4, .55); s.lineTo(-2, .55); s.closePath();
    var h = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .4, bevelEnabled: false }), M(0x2a2a2a));
    h.rotation.x = -PI / 2; h.position.y = -.1; g.add(h);
    bx(g, .55, .7, .95, 0xe6e6e6, -1.4, .75, 0);
    bx(g, .3, .25, 1.02, 0x444444, -1.45, 1.2, 0);
    cy(g, .12, .14, .4, 0x333333, -1.75, 1.3, 0);
    for (i = 0; i < 4; i++) for (k = 0; k < 2; k++) for (l = 0; l < 2; l++) bx(g, .62, .24, .4, CC[(i + k + l) % 4], -.8 + i * .68, .5 + l * .25, k ? .24 : -.24);
    g.scale.setScalar(1.6); g.rotation.order = 'YZX';
    return g;
  }
  function truck() {
    var g = new T.Group(); g.w = [];
    bx(g, 1.5, .08, .42, 0x2a2a2a, 0, .2, 0);
    bx(g, .42, .42, .46, 0x3a3a3a, .55, .45, 0);
    bx(g, .14, .18, .4, 0xdddddd, .7, .56, 0);
    bx(g, 1, .5, .5, 0xf0f0f0, -.28, .5, 0);
    bx(g, 1.02, .08, .52, 0x777777, -.28, .5, 0);
    [.55, -.1, -.55].forEach(function (x) { [-.24, .24].forEach(function (z) { g.w.push(cy(g, .12, .12, .08, 0x111111, x, .14, z, 'z')); }); });
    g.scale.setScalar(1.7); g.rotation.order = 'YZX';
    return g;
  }

  /* ---- stage: coastline on the left, open sea on the right ---- */
  /* a large flat backdrop under the wavy sea so no horizon edge ever shows */
  var back = new T.Mesh(new T.PlaneGeometry(600, 600), M(0xe6e6e6));
  back.rotation.x = -PI / 2; back.position.set(0, -.5, -2); sc.add(back);

  var sg = new T.PlaneGeometry(130, 160, 104, 120), sa = sg.attributes.position;
  var sea = new T.Mesh(sg, M(0xe6e6e6));
  sea.rotation.x = -PI / 2; sea.position.z = -2; sc.add(sea);

  /* shore line: x of the coast for a given z */
  function xc(z) { var d = z > 9 ? z - 9 : z < -12 ? -12 - z : 0; return -5 - .12 * d * d + (d > 0 ? 1.4 * Math.sin(z * .7) * Math.min(1, d / 3) : 0); }
  function land(o, d, c, y) {
    var s = new T.Shape(), z, x;
    for (z = -36; z <= 28; z++) {
      x = Math.max(-80, xc(z) + o);
      if (z == -36) s.moveTo(x, -z); else s.lineTo(x, -z);
    }
    s.lineTo(-84, -28); s.lineTo(-84, 36); s.closePath();
    var m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), M(c));
    m.rotation.x = -PI / 2; m.position.y = y; sc.add(m);
  }
  land(1.1, .35, 0x7a7a7a, -.2);
  land(0, .5, 0x666666, -.2);

  /* piers reaching out from the coast */
  bx(sc, 12, .5, 2.2, 0xa0a0a0, .5, .05, -6); bx(sc, 12, .5, 2.2, 0xa0a0a0, .5, .05, 3.4);

  /* runway and apron */
  bx(sc, 22, .03, 1.1, 0x5a5a5a, -20, .315, 11);
  for (var ix = -29; ix <= -11; ix += 3) bx(sc, 1.2, .02, .12, 0xdddddd, ix, .33, 11);
  cy(sc, .3, .4, 3, 0x555555, -12, 1.8, 8.5); bx(sc, 1.1, .5, 1.1, 0xe6e6e6, -12, 3.4, 8.5);

  /* warehouses and container yard next to the pier */
  function wh(x, z, c) { bx(sc, 5, 1.4, 3, c, x, 1, z); bx(sc, 5.1, .1, 3.1, 0x2c2c2c, x, 1.75, z); }
  wh(-18, -7, 0x4c4c4c); wh(-18, -1, 0x565656); wh(-19, 7.6, 0x424242);
  for (var ia = 0; ia < 3; ia++) for (var ib = 0; ib < 7; ib++) for (var il = 0; il < 1 + (ia * 5 + ib * 2) % 3; il++) bx(sc, .55, .3, 1.1, CC[(ia + ib + il) % 4], -8.3 + ia, .45 + il * .3, -9 + ib * 1.5);

  /* rooftop clutter on the main warehouses, so the roofs do not read as flat slabs */
  [[-18, -7], [-18, -1], [-19, 7.6]].forEach(function (p, i) {
    bx(sc, 1.0, .3, .7, 0x6a6a6a, p[0] - 1.1, 1.94, p[1] - .55);
    bx(sc, .8, .24, .6, 0x606060, p[0] + 1.2, 1.9, p[1] + .55);
    bx(sc, 3.6, .07, .45, 0xdedede, p[0], 1.83, p[1] + (i % 2 ? .85 : -.85));
  });

  /* secondary district: sheds, offices, silos and a water tower behind the port */
  function bld(x, z, w, d, h, c) {
    bx(sc, w, h, d, c, x, .3 + h / 2, z);
    bx(sc, w + .18, .1, d + .18, 0x282828, x, .3 + h + .05, z);
  }
  function gable(x, z, w, d, h, c) {
    bx(sc, w, h, d, c, x, .3 + h / 2, z);
    var r = bx(sc, w + .12, d * .72, d * .72, 0x262626, x, .3 + h, z);
    r.rotation.x = PI / 4;
    bx(sc, .09, .55, .09, 0x303030, x + w * .32, .3 + h + .2, z);
  }
  function silo(x, z) {
    cy(sc, .55, .55, 2.2, 0x565656, x, .3 + 1.1, z);
    var d = new T.Mesh(new T.SphereGeometry(.56, 10, 6, 0, PI * 2, 0, PI / 2), M(0x3a3a3a));
    d.position.set(x, .3 + 2.2, z); sc.add(d);
    cy(sc, .08, .08, .35, 0x303030, x, .3 + 2.8, z);
  }
  function waterTower(x, z, h) {
    [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]].forEach(function (o) {
      bx(sc, .14, h, .14, 0x303030, x + o[0], .3 + h / 2, z + o[1]);
    });
    bx(sc, 1.8, .12, 1.8, 0x303030, x, .3 + h, z);
    cy(sc, .82, .92, 1.2, 0x515151, x, .3 + h + .72, z);
    cy(sc, .04, .92, .5, 0x3a3a3a, x, .3 + h + 1.55, z);
    bx(sc, .06, 2.1, .06, 0x262626, x + .95, .3 + 1.05, z + .95);
  }
  function lamp(x, z) {
    bx(sc, .07, 1.9, .07, 0x2a2a2a, x, .3 + .95, z);
    bx(sc, .34, .09, .16, 0x1c1c1c, x, .3 + 1.9, z);
  }
  function tree(x, z, s) {
    cy(sc, .06, .09, .8, 0x2e2e2e, x, .3 + .4, z);
    var c = new T.Mesh(new T.SphereGeometry(.55, 10, 7), M(0x474747));
    c.position.set(x, .3 + 1.05, z); c.scale.setScalar(s || 1); sc.add(c);
  }
  function car(x, z, c, rot) {
    var g = new T.Group();
    bx(g, .62, .14, .3, c, 0, .11, 0);
    bx(g, .3, .12, .27, 0x2e2e2e, -.04, .24, 0);
    g.position.set(x, .3, z); g.rotation.y = rot || 0; sc.add(g);
  }

  /* west of the loop: warehouse row, silos and parking */
  bld(-27.6, -8.4, 4.6, 2.8, 1.5, 0x4a4a4a);
  bld(-27.6, -4.2, 4.6, 2.6, 1.1, 0x575757);
  bld(-27.4, -0.4, 3.8, 2.4, .95, 0x404040);
  silo(-30.9, -10.6); silo(-30.9, -8.9);
  bx(sc, 4.4, .03, 4.6, 0x9a9a9a, -23.1, .315, -4.2);
  for (var pk = 0; pk < 5; pk++) bx(sc, .04, .02, 4.0, 0xdedede, -25.0 + pk * .9, .33, -4.2);
  car(-24.2, -5.2, 0xf0f0f0, .04); car(-23.1, -5.2, 0x5a5a5a, -.03);
  car(-22.0, -5.2, 0xcccccc, .02); car(-24.2, -3.1, 0x767676, .05);

  /* back row of small houses along the highway */
  gable(-25.0, -15.1, 2.2, 1.9, 1.05, 0x505050);
  gable(-21.8, -15.1, 2.4, 1.9, 1.25, 0x464646);
  gable(-18.4, -15.1, 2.2, 1.9, .95, 0x5a5a5a);
  gable(-15.2, -15.1, 2.0, 1.8, 1.15, 0x484848);

  /* water tower next to the highway */
  waterTower(-24.7, -12.0, 2.4);

  /* inside the loop: one more shed, an office and a gatehouse */
  bld(-17.8, 3.0, 4.8, 2.2, 1.15, 0x4e4e4e);
  bx(sc, 1.0, .3, .8, 0x6a6a6a, -18.6, 1.6, 3.0);
  bld(-13.9, -3.3, 2.0, 2.2, 2.1, 0x585858);
  bx(sc, 1.0, .3, .8, 0x6a6a6a, -13.9, 2.55, -3.3);
  bx(sc, .05, .7, .05, 0x282828, -13.9, 3.05, -3.3);
  bx(sc, 1.9, .09, 1.1, 0x2c2c2c, -13.9, .7, -2.23);
  bld(-14.3, -9.6, 1.6, 1.6, .95, 0x525252);
  bld(-10.8, -11.6, 1.8, 1.6, 1.25, 0x4a4a4a);

  /* lamps along the loop road and trees around the sheds */
  [[-12.4, -11.2], [-11.8, -6.4], [-11.5, -.8], [-12.0, 4.0], [-24.0, 6.3], [-28.5, 6.3]].forEach(function (p) { lamp(p[0], p[1]); });
  tree(-21.2, -11.2, 1); tree(-18.2, -11.2, .9); tree(-25.6, -9.8, .82);
  tree(-28.8, -2.6, .9); tree(-19.8, 5.2, .75);

  /* lighthouse and small jetty on the north shore */
  function lighthouse(x, z) {
    cy(sc, .5, .72, 2.4, 0x585858, x, .3 + 1.2, z);
    cy(sc, .6, .6, .28, 0x2a2a2a, x, .3 + .95, z);
    cy(sc, .58, .58, .28, 0x2a2a2a, x, .3 + 1.85, z);
    cy(sc, .46, .46, .5, 0x262626, x, .3 + 2.62, z);
    var cap = new T.Mesh(new T.ConeGeometry(.56, .5, 10), M(0x262626));
    cap.position.set(x, .3 + 3.02, z); sc.add(cap);
  }
  lighthouse(-11.6, -18.4);
  gable(-13.9, -18.8, 1.9, 1.7, .85, 0x4c4c4c);
  bx(sc, 5.2, .12, .8, 0x6a6a6a, -4.4, .42, -16);
  for (var jp = 0; jp < 4; jp++) bx(sc, .12, .5, .12, 0x303030, -6.6 + jp * 1.5, .42, -16);
  function boat(x, z, rot) {
    var g = new T.Group();
    bx(g, 1.5, .22, .55, 0x505050, 0, .28, 0);
    bx(g, .5, .28, .42, 0x3a3a3a, -.2, .5, 0);
    bx(g, .16, .16, .4, 0x222222, .45, .42, 0);
    g.position.set(x, 0, z); g.rotation.y = rot || 0; sc.add(g); return g;
  }
  boat(-2.0, -16.8, .25); boat(-9.0, -21.0, -.35);

  /* cranes on each pier, boom pointing at the ship */
  function crane(px, pz, dz) {
    var o = { px: px, pz: pz, dz: dz };
    [-.8, .8].forEach(function (d) { bx(sc, .2, 2.6, .2, 0x555555, px + d, 1.6, pz); });
    bx(sc, 1.8, .2, .2, 0x666666, px, 2.9, pz); bx(sc, .22, .22, 5.2, 0x666666, px, 2.9, pz + dz * 2.2);
    o.tr = bx(sc, .35, .2, .35, 0x222222, px, 2.75, pz);
    o.cb = bx(sc, .03, 1, .03, 0x222222, px, 2.2, pz);
    o.ct = bx(sc, .4, .25, .85, 0xcfcfcf, px, 1.5, pz);
    return o;
  }
  var CR = [crane(2, -6, 1), crane(2, 3.4, -1)];

  /* road: highway in, loop by the warehouses, highway out */
  var rd = new T.CatmullRomCurve3([[-52, 0, -13], [-24, 0, -13], [-13, 0, -11.5], [-11, 0, -8], [-11, 0, -3], [-10.6, 0, 1], [-11, 0, 4.6], [-15, 0, 5.6], [-26, 0, 5.6], [-52, 0, 5.6]].map(V3)), um = 0, md = 1e9;
  var road = new T.Mesh(new T.TubeGeometry(rd, 140, .4, 4, false), M(0xbdbdbd));
  road.scale.y = .08; road.position.y = .31; sc.add(road);
  (function () {
    for (var i = 0; i <= 200; i++) {
      var p = rd.getPointAt(i / 200), d = (p.x + 10.6) * (p.x + 10.6) + (p.z - 1) * (p.z - 1);
      if (d < md) { md = d; um = i / 200; }
    }
  })();

  function sm(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function yw(q) { return Math.atan2(-q.z, q.x); }
  /* waves fade out over land and around the piers, so water never covers them */
  function shoreMask(px, pz) {
    var m = sm((px - xc(pz) - 1.2) / 4), i, zp, dx, dz;
    for (i = 0; i < 2; i++) {
      zp = i ? 3.4 : -6;
      dx = Math.max(-5.5 - px, 0, px - 6.5);
      dz = Math.max(Math.abs(pz - zp) - 1.1, 0);
      m = Math.min(m, sm((Math.sqrt(dx * dx + dz * dz) - .8) / 2.5));
    }
    return m;
  }

  /* routes by time -> [x,y,z,heading] */
  /* plane 1: comes in from the sea, lands westward, brakes, turns, waits, takes off */
  function f1(t) {
    var c = t % 46, x = 200, y = .52, w = PI, s, d;
    if (c < 12) { s = c / 12; x = 50 - 60 * s; y = .52 + 6.5 * Math.pow(1 - s, 1.7); }
    else if (c < 16) { s = (c - 12) / 4; x = -10 - 11 * (1 - (1 - s) * (1 - s)); }
    else if (c < 17.5) x = -21;
    else if (c < 20.5) { x = -21; w = PI - PI * sm((c - 17.5) / 3); }
    else if (c < 25) { x = -21; w = 0; }
    else if (c < 31) { s = (c - 25) / 6; x = -21 + 11 * s * s; w = 0; }
    else if (c < 42) { d = c - 31; x = -10 + 3.6 * d + .18 * d * d; y = .52 + .9 * d + .12 * d * d; w = 0; }
    return [x, y, 11, w];
  }
  /* plane 2: crosses the sky over the sea without landing */
  function f2(t) { var c = (t + 20) % 46, s = c / 30; return c < 30 ? [44 - 88 * s, 8 + 1.2 * Math.sin(s * PI), -6, PI] : [200, 10, -6, PI]; }
  /* dock ships: arrive, moor and load; back out, turn and leave */
  function fS(z, off) {
    return function (t) {
      var c = (t + off) % 60, x = 200, w = PI, d;
      if (c < 16) x = 2 + 38 * Math.pow(1 - c / 16, 2.2);
      else if (c < 28) x = 2;
      else if (c < 35) x = 2 + 9 * sm((c - 28) / 7);
      else if (c < 40) { x = 11 + .4 * (c - 35); w = PI + PI * sm((c - 35) / 5); }
      else if (c < 54) { d = c - 40; x = 13 + .6 * d + .22 * d * d; w = 2 * PI; }
      return [x, 0, z, w];
    };
  }
  /* freighter crossing the sea from side to side */
  function fB(t) { var c = (t + 10) % 80, s = c / 64; return c < 64 ? [28 - 6 * s, 0, -30 + 60 * s, Math.atan2(-60, -6)] : [200, 0, 0, 0]; }
  /* trucks: in from the highway, load by the pier, out the other way */
  function fT(off) {
    return function (t) {
      var c = (t + off) % 40, u = 1;
      if (c < 13) u = um * (1 - Math.pow(1 - c / 13, 1.6));
      else if (c < 21) u = um;
      else if (c < 36) u = um + (1 - um) * Math.pow((c - 21) / 15, 1.5);
      var p = rd.getPointAt(u), q = rd.getTangentAt(u);
      return [p.x, .31, p.z, yw(q)];
    };
  }

  var RP = [], cur = 0;
  function rip(x, z, t, a) { RP.push([x, z, t, a]); if (RP.length > 40) RP.shift(); }
  function mk(g, f, k) {
    sc.add(g);
    var s = f(0);
    var o = { g: g, f: f, k: k, x: s[0], y: s[1], z: s[2], w: s[3], pt: 0, b: 0, r: 0, bl: 0, dr: null, nw: 0, pulse: 0, s0: g.scale.x };
    g.userData.a = o;
    return o;
  }
  var AG = [
    mk(plane(), f1, 'p'), mk(plane(), f2, 'p'),
    mk(ship(), fS(-3.8, 0), 's'), mk(ship(), fS(1.2, 30), 's'), mk(ship(), fB, 's'),
    mk(truck(), fT(0), 't'), mk(truck(), fT(20), 't')
  ];

  function step(t, dt) {
    cur = t;
    var i, j, r, a = sa.array, n = sa.count, px, pz, h, dx, dz, q, e, w;
    AG.forEach(function (o) {
      var s = o.f(t), tx = s[0], ty = s[1], tz = s[2], k = 1, ox = o.x, oy = o.y, oz = o.z, sp, tw, d, kk, yr, af, dy, tele;
      if (o.dr) { tx = o.dr[0]; ty = o.dr[1]; tz = o.dr[2]; k = Math.min(1, dt * 12); }
      else if (o.bl > 0) { k = Math.min(1, dt * 2.2); o.bl -= dt; }
      o.x += (tx - o.x) * k; o.y += (ty - o.y) * k; o.z += (tz - o.z) * k;
      dx = o.x - ox; dz = o.z - oz; dy = o.y - oy;
      tele = Math.sqrt(dx * dx + dy * dy + dz * dz) > 6;
      sp = dt > 0 ? Math.sqrt(dx * dx + dz * dz) / dt : 0;
      tw = o.dr ? (sp > 1.2 ? Math.atan2(-dz, dx) : o.w) : s[3];
      d = tw - o.w; d = Math.atan2(Math.sin(d), Math.cos(d));
      kk = o.dr ? Math.min(1, dt * 6) : o.bl > 0 ? Math.min(1, dt * 3) : 1;
      o.w += d * kk;
      o.g.position.set(o.x, o.y + (o.k == 's' ? .04 * Math.sin(t * 1.3 + o.x * .2) : 0), o.z);

      if (o.k == 'p') {
        o.pt += (((!tele && sp > .5) ? Math.atan2(dy / dt, sp) : 0) - o.pt) * .15;
        yr = dt > 0 ? d * kk / dt : 0;
        af = Math.min(1, Math.max(0, (o.y - 1) / 1.5));
        o.r += (yr - o.r) * .08;
        o.b += (Math.max(-.6, Math.min(.6, o.r * 1.4)) * af - o.b) * .1;
        o.g.rotation.set(o.b, o.w, o.pt);
      } else if (o.k == 's') {
        o.g.rotation.set(.025 * Math.sin(t * 1.1), o.w, .012 * Math.sin(t * .9));
        if (!tele && sp > .35 && Math.abs(o.x) < 44 && t > o.nw) {
          o.nw = t + .45;
          var wa = Math.min(.45, .1 + sp * .14);
          var wbx = o.x - Math.cos(o.w) * 2.9, wbz = o.z + Math.sin(o.w) * 2.9;
          var wsx = Math.sin(o.w) * 1.15, wsz = Math.cos(o.w) * 1.15;
          rip(wbx + wsx, wbz + wsz, t, wa);
          rip(wbx - wsx, wbz - wsz, t + .02, wa);
        }
      } else {
        o.g.rotation.y = o.w;
        o.g.w.forEach(function (wv) { wv.rotation.z -= (tele ? 0 : sp) * 4.9 * dt; });
      }

      o.pulse = Math.max(0, o.pulse - (dt || 0) * 1.6);
      o.g.scale.setScalar(o.s0 * (1 + .14 * Math.sin(o.pulse * PI)));
    });

    /* sea: soft swell plus the boats' wakes. The height fades over land and
       around the piers so the water never rises over them. */
    for (i = RP.length - 1; i >= 0; i--) if (t - RP[i][2] > 5.2) RP.splice(i, 1);
    for (i = 0; i < n; i++) {
      px = a[i * 3]; pz = -a[i * 3 + 1] - 2;
      var smk = shoreMask(px, pz);
      h = smk * ((.13 + .1 * Math.max(0, px - 12) / 33) * Math.sin(px * .45 + t * .9) + .09 * Math.sin(pz * .6 - t * .7));
      for (j = 0; j < RP.length; j++) {
        r = RP[j];
        dx = px - r[0]; dz = pz - r[1]; q = t - r[2];
        e = Math.sqrt(dx * dx + dz * dz) - 2.6 * q;
        w = 1 - Math.abs(e) / 3;
        if (w > 0) h += smk * r[3] * w * Math.sin(e * 1.6) * Math.exp(-q * .5);
      }
      if (h > .42) h = .42; else if (h < -.42) h = -.42;
      a[i * 3 + 2] = h;
    }
    sa.needsUpdate = true; sg.computeVertexNormals();

    /* cranes only work while their ship is moored */
    CR.forEach(function (o, i) {
      var c = (t + i * 30) % 60, k = sm((c - 16) / 1.5) * sm((28 - c) / 1.5), ph = .5 + .5 * Math.sin(t * .9 + i), zz = o.pz + o.dz * (.6 + 1.7 * k * ph), yy = 1.9 - .4 * k * ph;
      o.tr.position.z = zz;
      o.ct.position.set(o.px, yy, zz);
      o.cb.position.set(o.px, (2.75 + yy + .12) / 2, zz);
      o.cb.scale.y = 2.75 - yy - .12;
    });
  }

  /* interaction: drag vehicles, tap the water */
  var rc2 = new T.Raycaster(), nd = new T.Vector2(), hv = new T.Vector3(), gr = null;
  function ray(e) {
    var r = cv.getBoundingClientRect();
    nd.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    rc2.setFromCamera(nd, cam);
  }
  function hit() {
    var h = rc2.intersectObjects(AG.map(function (o) { return o.g; }), true)[0], q = h && h.object;
    while (q && !q.userData.a) q = q.parent;
    return q && q.userData.a;
  }
  function gnd(h) { return rc2.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -h), hv); }
  function hh(o) { return o.k == 'p' ? 4 : o.k == 's' ? 0 : .31; }
  function hideHint() { var h = document.getElementById('hint'); if (h) h.classList.add('is-off'); }

  cv.addEventListener('pointerdown', function (e) {
    ray(e);
    var a = hit();
    hideHint();
    if (a) {
      gr = a;
      a.dr = [a.x, a.y, a.z];
      cv.setPointerCapture(e.pointerId);
      cv.className = 'drag';
      if (gnd(hh(a))) a.dr = [hv.x, hh(a), hv.z];
    } else if (gnd(0)) {
      rip(hv.x, hv.z, cur, .9);
    }
  });
  cv.addEventListener('pointermove', function (e) {
    ray(e);
    if (gr) { if (gnd(hh(gr))) gr.dr = [hv.x, hh(gr), hv.z]; }
    else cv.className = hit() ? 'grab' : '';
  });
  function up() { if (gr) { gr.dr = null; gr.bl = 3; gr = null; cv.className = ''; } }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);

  /* hero tool buttons: pulse the matching vehicle and make a ripple */
  function poke(kind) {
    var map = { truck: 5, plane: 0, ship: 2 };
    var o = AG[map[kind]];
    if (!o) return;
    o.pulse = 1;
    rip(o.x, o.z, cur, 1.1);
    hideHint();
  }
  [['truck', '#dispatch-truck'], ['plane', '#dispatch-plane'], ['ship', '#dispatch-ship']].forEach(function (a) {
    var b = document.querySelector(a[1]);
    if (b) b.addEventListener('click', function () { poke(a[0]); });
  });

  function draw() {
    ren.setRenderTarget(rt); ren.render(sc, cam);
    ren.setRenderTarget(null); ren.render(qs, qc);
  }

  /* framing. wd/wm: frustum width in world units, larger = zoomed out.
     ox: horizontal shift so the scene sits beside the text panel.
     oy: vertical shift on narrow screens, so the scene rises above the panel.
     dy: small vertical shift on desktop, to balance the composition. */
  var VIEW = { wd: 66, wm: 38, ox: .15, oy: -.2, dy: .03 };

  function rs() {
    var cw = cv.clientWidth || hero.clientWidth, ch = cv.clientHeight || hero.clientHeight;
    var w = Math.ceil(cw / S), h = Math.ceil(ch / S), m = cw < 860;
    var W = m ? VIEW.wm : VIEW.wd, Vh = W * h / w;
    ren.setSize(w, h, false); rt.setSize(w, h);
    qm.uniforms.r.value.set(1 / w, 1 / h);
    cam.left = -W / 2; cam.right = W / 2; cam.top = Vh / 2; cam.bottom = -Vh / 2;
    cam.setViewOffset(w, h, m ? 0 : w * VIEW.ox, m ? -h * VIEW.oy : -h * VIEW.dy, w, h);
  }

  var t0 = performance.now(), last = t0;
  function loop(n) {
    var dt = Math.min(.05, Math.max(0, (n - last) / 1000));
    last = n;
    step(Math.max(0, (n - t0) / 1000), dt);
    draw();
    requestAnimationFrame(loop);
  }

  rs();
  step(20, 0);
  draw();
  if (!still) requestAnimationFrame(loop);
  window.addEventListener('resize', function () { rs(); draw(); });
})();
