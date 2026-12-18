/* An old expedition map drawn behind the page: parchment, coastlines, mountains,
   and a web of red trails that branch, cross and run off every edge.
   There is no X and no end point on purpose: every trail leads somewhere else.
   Options on the script tag: data-seed (a number, changes the map) and
   data-variant="stars" (adds star charts for the Sci-Fi page).
   data-base="file.jpg" shows a ready-made picture of the still part. Its noise
   filters are too slow to repaint while a phone scrolls. If you change the seed
   or the still drawing, make the picture again: load the page without data-base,
   hide everything but svg.trailmap:not(.trails), and capture it at 1600 x 1000. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var me = document.currentScript;
  var seed = +(me && me.dataset.seed) || 7;
  var variant = (me && me.dataset.variant) || '';
  var W = 1600, H = 1000;
  var INK = '#5b3a1a', RED = '#a3201b';

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var R = rng(seed);
  function rr(a, b) { return a + R() * (b - a); }
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function f(n) { return n.toFixed(1); }
  /* smooth curve through points (Catmull-Rom as cubic Beziers) */
  function smooth(pts, closed) {
    var n = pts.length, d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    function P(i) { return closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; }
    var last = closed ? n : n - 1;
    for (var i = 0; i < last; i++) {
      var p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d + (closed ? 'Z' : '');
  }
  function svgRoot(cls) {
    return el('svg', { 'class': cls, viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true', focusable: 'false' });
  }

  /* ---------- the still part: paper, land, mountains, labels ---------- */
  var base = svgRoot('trailmap');
  var defs = el('defs', {}, base);
  var stain = el('filter', { id: 'tm-stain', x: 0, y: 0, width: 1, height: 1 }, defs);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: '.0032', numOctaves: 4, seed: seed }, stain);
  el('feColorMatrix', { values: '0 0 0 0 .42  0 0 0 0 .26  0 0 0 0 .09  1.5 0 0 0 -.58' }, stain);
  var grain = el('filter', { id: 'tm-grain', x: 0, y: 0, width: 1, height: 1 }, defs);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: '.75', numOctaves: 2, seed: seed + 3 }, grain);
  el('feColorMatrix', { values: '0 0 0 0 .3  0 0 0 0 .18  0 0 0 0 .06  .9 0 0 0 -.3' }, grain);
  var rough = el('filter', { id: 'tm-rough' }, defs);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: '.035', numOctaves: 2, seed: seed + 5, result: 'n' }, rough);
  el('feDisplacementMap', { 'in': 'SourceGraphic', in2: 'n', scale: 3.5 }, rough);

  el('rect', { width: W, height: H, fill: '#e8d3a4' }, base);
  el('rect', { width: W, height: H, filter: 'url(#tm-stain)', opacity: '.55' }, base);

  // faded latitude and longitude lines
  var grid = el('g', { stroke: INK, 'stroke-opacity': '.16', 'stroke-width': '.8' }, base);
  for (var gx = 100; gx < W; gx += 140) el('line', { x1: gx, y1: 0, x2: gx + 30, y2: H }, grid);
  for (var gy = 80; gy < H; gy += 140) el('line', { x1: 0, y1: gy, x2: W, y2: gy - 18 }, grid);

  var ink = el('g', { filter: 'url(#tm-rough)' }, base);

  // land: blobby continents, several of them running off the page
  var blobs = [];
  var blobPlan = [[rr(180, 420), rr(220, 420), rr(230, 300)], [rr(760, 900), rr(380, 560), rr(220, 280)],
    [rr(1250, 1450), rr(180, 360), rr(200, 280)], [rr(1180, 1420), rr(780, 960), rr(190, 260)],
    [rr(300, 520), rr(820, 1000), rr(170, 240)], [rr(560, 720), rr(60, 160), rr(90, 140)]];
  blobPlan.forEach(function (b) {
    var a1 = rr(0, 6.3), a2 = rr(0, 6.3), a3 = rr(0, 6.3), k1 = rr(.12, .26), k2 = rr(.08, .16), k3 = rr(.03, .07);
    var rAt = function (t) { return b[2] * (1 + k1 * Math.sin(2 * t + a1) + k2 * Math.sin(3 * t + a2) + k3 * Math.sin(7 * t + a3)); };
    var pts = [];
    for (var i = 0; i < 64; i++) { var t = i / 64 * Math.PI * 2, r = rAt(t) * (1 + rr(-.03, .03)); pts.push([b[0] + r * Math.cos(t), b[1] + r * Math.sin(t)]); }
    blobs.push({ cx: b[0], cy: b[1], rAt: rAt, d: smooth(pts, true) });
  });
  function inLand(x, y, m) {
    for (var i = 0; i < blobs.length; i++) { var B = blobs[i], t = Math.atan2(y - B.cy, x - B.cx); if (Math.hypot(x - B.cx, y - B.cy) < B.rAt(t) * (m || .82)) return true; }
    return false;
  }
  blobs.forEach(function (B) {
    // ripples offshore, the old engraver's way of drawing the coast
    [[1.09, .14], [1.05, .26]].forEach(function (s) {
      el('path', { d: B.d, fill: 'none', stroke: INK, 'stroke-opacity': s[1], 'stroke-width': 1.2,
        transform: 'translate(' + f(B.cx) + ' ' + f(B.cy) + ') scale(' + s[0] + ') translate(' + f(-B.cx) + ' ' + f(-B.cy) + ')' }, ink);
    });
  });
  blobs.forEach(function (B) { el('path', { d: B.d, fill: '#d8bd86', 'fill-opacity': '.75', stroke: INK, 'stroke-width': 1.8, 'stroke-opacity': '.85' }, ink); });

  // rivers
  blobs.forEach(function (B) {
    for (var r = 0; r < 2; r++) {
      var t = rr(0, 6.3), pts = [], len = B.rAt(t);
      for (var i = 0; i <= 6; i++) { var u = .15 + i / 6 * .85, w = Math.sin(u * 9 + r) * 10; pts.push([B.cx + Math.cos(t) * len * u - Math.sin(t) * w, B.cy + Math.sin(t) * len * u + Math.cos(t) * w]); }
      el('path', { d: smooth(pts), fill: 'none', stroke: '#4d6b70', 'stroke-opacity': '.55', 'stroke-width': 1.4 }, ink);
    }
  });

  // mountain ranges and woods
  var relief = el('g', { fill: 'none', stroke: INK, 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-opacity': '.75' }, ink);
  blobs.forEach(function (B) {
    for (var k = 0; k < 2; k++) {
      var x = B.cx + rr(-.5, .5) * B.rAt(0), y = B.cy + rr(-.5, .5) * B.rAt(1.6), dir = rr(0, 6.3);
      for (var i = 0; i < 9; i++) {
        x += Math.cos(dir) * 24; y += Math.sin(dir) * 24 + rr(-6, 6); dir += rr(-.35, .35);
        if (!inLand(x, y)) continue;
        var s = rr(.8, 1.35);
        var g = el('g', { transform: 'translate(' + f(x) + ' ' + f(y) + ') scale(' + s.toFixed(2) + ')' }, relief);
        el('path', { d: 'M-12 0 Q-5 -8 0 -18 Q5 -8 12 0', fill: '#e3cc98' }, g);
        el('path', { d: 'M1 -14 l4 12 M4 -9 l3 8', 'stroke-width': 1 }, g);
      }
    }
    for (var w = 0; w < 14; w++) {
      var tx = B.cx + rr(-.7, .7) * B.rAt(0), ty = B.cy + rr(-.7, .7) * B.rAt(1.6);
      if (!inLand(tx, ty, .75)) continue;
      var tg = el('g', { transform: 'translate(' + f(tx) + ' ' + f(ty) + ')' }, relief);
      el('circle', { r: 4, cy: -6, fill: '#cbb07a' }, tg); el('line', { x1: 0, y1: -2, x2: 0, y2: 3 }, tg);
    }
  });

  // little waves on open water
  var waves = el('g', { fill: 'none', stroke: INK, 'stroke-opacity': '.3', 'stroke-width': 1.1 }, ink);
  for (var wv = 0, tries = 0; wv < 46 && tries < 600; tries++) {
    var wx = rr(20, W - 40), wy = rr(20, H - 20);
    if (inLand(wx, wy, 1.12)) continue;
    wv++; el('path', { d: 'M' + f(wx) + ' ' + f(wy) + ' q5 -5 10 0 t10 0', transform: '' }, waves);
  }

  // star charts for the Sci-Fi page: constellations and ringed worlds in the margins
  if (variant === 'stars') {
    var sky = el('g', { stroke: INK, fill: INK }, ink);
    for (var c = 0; c < 6; c++) {
      var sx = rr(80, W - 80), sy = rr(80, H - 80), pts2 = [], dd = '';
      for (var j = 0; j < 5 + (R() * 3 | 0); j++) { sx += rr(-70, 70); sy += rr(-50, 50); pts2.push([sx, sy]); }
      pts2.forEach(function (p, i) { dd += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); el('circle', { cx: f(p[0]), cy: f(p[1]), r: rr(1.6, 3.2).toFixed(1), 'fill-opacity': '.6', stroke: 'none' }, sky); });
      el('path', { d: dd, fill: 'none', 'stroke-opacity': '.32', 'stroke-dasharray': '2 5', 'stroke-width': 1 }, sky);
    }
    for (var p = 0; p < 3; p++) {
      var px = rr(120, W - 120), py = rr(120, H - 120), pr = rr(12, 22);
      var pg = el('g', { transform: 'translate(' + f(px) + ' ' + f(py) + ') rotate(' + rr(-30, 30).toFixed(0) + ')', fill: 'none', 'stroke-opacity': '.55', 'stroke-width': 1.3 }, sky);
      el('circle', { r: pr, fill: '#dcc18c' }, pg);
      el('ellipse', { rx: pr * 1.9, ry: pr * .45 }, pg);
    }
  }

  // compass rose
  var cr = el('g', { transform: 'translate(1430 800)', stroke: INK, 'stroke-width': 1.2 }, ink);
  el('circle', { r: 66, fill: 'none', 'stroke-opacity': '.6' }, cr);
  el('circle', { r: 58, fill: 'none', 'stroke-opacity': '.4', 'stroke-dasharray': '2 4' }, cr);
  for (var q = 0; q < 8; q++) {
    var long = q % 2 === 0, L = long ? 74 : 42, wdt = long ? 11 : 8;
    var rg = el('g', { transform: 'rotate(' + q * 45 + ')' }, cr);
    el('path', { d: 'M0 ' + -L + ' L' + wdt + ' 0 L0 0Z', fill: INK, 'fill-opacity': long ? '.8' : '.55' }, rg);
    el('path', { d: 'M0 ' + -L + ' L' + -wdt + ' 0 L0 0Z', fill: '#e8d3a4' }, rg);
  }
  var nl = el('text', { y: -84, 'text-anchor': 'middle', fill: INK, stroke: 'none', 'font-size': 22, 'font-family': '"IM Fell English", Georgia, serif' }, cr);
  nl.textContent = 'N';

  // faded names in the old style
  var names = variant === 'stars' ? ['Ultra Astra', 'Mare Stellarum', 'Terra Incognita', 'Regio Ignota'] : ['Terra Incognita', 'Mare Ignotum', 'Regio Deserta', 'Montes Antiqui'];
  var spots = [[260, 300], [900, 270], [820, 610], [1300, 520]];
  names.forEach(function (n, i) {
    var t = el('text', { x: spots[i][0] + rr(-40, 40), y: spots[i][1] + rr(-30, 30), 'text-anchor': 'middle', fill: INK, 'fill-opacity': '.42',
      'font-size': i % 2 ? 24 : 30, 'font-style': 'italic', 'letter-spacing': 7, 'font-family': '"IM Fell English", Georgia, serif',
      transform: 'rotate(' + rr(-12, 12).toFixed(0) + ' ' + spots[i][0] + ' ' + spots[i][1] + ')' }, base);
    t.textContent = n;
  });

  el('rect', { width: W, height: H, filter: 'url(#tm-grain)', opacity: '.35' }, base);

  /* ---------- the moving part: red trails ---------- */
  var top = svgRoot('trailmap trails');
  var tdefs = el('defs', {}, top);
  var mask = el('mask', { id: 'tm-reveal', maskUnits: 'userSpaceOnUse', x: -300, y: -300, width: W + 600, height: H + 600 }, tdefs);
  var routes = el('g', { fill: 'none', stroke: RED, 'stroke-width': 3.2, 'stroke-dasharray': '11 8', 'stroke-linecap': 'round', 'stroke-opacity': '.85', mask: 'url(#tm-reveal)' }, top);
  var stops = el('g', {}, top);

  // waypoints spread over the page, plus trailheads past every edge
  var nodes = [];
  for (var tr = 0; tr < 800 && nodes.length < 15; tr++) {
    var cand = [rr(110, W - 110), rr(110, H - 90)];
    if (nodes.every(function (o) { return Math.hypot(o[0] - cand[0], o[1] - cand[1]) > 190; })) nodes.push(cand);
  }
  var N = nodes.length, all = nodes.slice();
  for (var e = 0; e < 14; e++) {
    var side = e % 4, u = rr(.06, .94);
    all.push(side === 0 ? [u * W, -90] : side === 1 ? [W + 90, u * H] : side === 2 ? [u * W, H + 90] : [-90, u * H]);
  }
  var edges = {}, adj = all.map(function () { return []; });
  function link(a, b) { if (a === b) return; var k = a < b ? a + '-' + b : b + '-' + a; if (edges[k]) return; edges[k] = [a, b]; adj[a].push(b); adj[b].push(a); }
  function nearest(p, skip) { return nodes.map(function (q, j) { return [Math.hypot(q[0] - p[0], q[1] - p[1]), j]; }).filter(function (x) { return x[1] !== skip; }).sort(function (a, b) { return a[0] - b[0]; }); }
  nodes.forEach(function (p, i) { var nr = nearest(p, i); link(i, nr[0][1]); link(i, nr[1][1]); if (R() < .4) link(i, nr[2][1]); });
  for (var en = N; en < all.length; en++) { var nr2 = nearest(all[en], -1); link(en, nr2[0][1]); if (R() < .35) link(en, nr2[1][1]); }

  // the trails spread out from one trailhead, like a journey being plotted
  var depth = all.map(function () { return -1; }), queue = [N]; depth[N] = 0;
  while (queue.length) { var cur = queue.shift(); adj[cur].forEach(function (nx) { if (depth[nx] < 0) { depth[nx] = depth[cur] + 1; queue.push(nx); } }); }
  depth = depth.map(function (d) { return d < 0 ? 3 : d; });
  var STEP = 1.05;

  function wander(a, b) {
    var L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(3, Math.round(L / 55));
    var nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
    var A1 = rr(-.17, .17) * L, A2 = rr(-.05, .05) * L, fr = rr(1.5, 3), ph = rr(0, 6.3), pts = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, o = A1 * Math.sin(Math.PI * t) + A2 * Math.sin(Math.PI * 2 * fr * t + ph) * Math.sin(Math.PI * t) + (i && i < n ? rr(-5, 5) : 0);
      pts.push([a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o]);
    }
    return { d: smooth(pts), L: L };
  }
  function draw(d, L, delay) {
    var dur = Math.max(1, Math.min(3.4, L / 260));
    el('path', { d: d }, routes);
    el('path', { d: d, 'class': 'tm-draw', pathLength: 1, fill: 'none', stroke: '#fff', 'stroke-width': 14, style: '--tm-delay:' + delay.toFixed(2) + 's;--tm-dur:' + dur.toFixed(2) + 's' }, mask);
    return dur;
  }
  Object.keys(edges).forEach(function (k) {
    var a = edges[k][0], b = edges[k][1];
    if (depth[a] > depth[b]) { var t = a; a = b; b = t; }
    var w = wander(all[a], all[b]);
    draw(w.d, w.L, depth[a] * STEP + rr(0, .5));
  });
  // short side trails that wander off and simply stop
  for (var s = 0; s < 7; s++) {
    var from = R() * N | 0, pos = nodes[from].slice(), hd = rr(0, 6.3), pts3 = [pos.slice()];
    for (var st = 0; st < 3; st++) { hd += rr(-.8, .8); pos = [pos[0] + Math.cos(hd) * rr(50, 90), pos[1] + Math.sin(hd) * rr(50, 90)]; pts3.push(pos.slice()); }
    draw(smooth(pts3), 220, depth[from] * STEP + rr(.6, 1.4));
  }
  // waypoints appear as the trails reach them
  nodes.forEach(function (p, i) {
    var g = el('g', { 'class': 'tm-stop', style: '--tm-delay:' + (depth[i] * STEP + .2).toFixed(2) + 's', transform: 'translate(' + f(p[0]) + ' ' + f(p[1]) + ')' }, stops);
    el('circle', { r: 6, fill: '#f1e3bc', stroke: RED, 'stroke-width': 2.4 }, g);
    el('circle', { r: 2, fill: RED }, g);
  });

  var vig = document.createElement('div'); vig.className = 'trailmap-vig'; vig.setAttribute('aria-hidden', 'true');
  document.body.prepend(vig); document.body.prepend(top);
  var picture = me && me.dataset.base;
  if (picture) {
    var img = new Image();
    img.className = 'trailmap'; img.alt = ''; img.setAttribute('aria-hidden', 'true');
    img.onerror = function () { img.replaceWith(base); };
    img.src = picture;
    document.body.prepend(img);
  } else document.body.prepend(base);

  // the mask is only needed while the trails draw in; it is costly to keep while scrolling
  function settle() { routes.removeAttribute('mask'); mask.remove(); }
  if (top.getAnimations) Promise.all(top.getAnimations({ subtree: true }).map(function (a) { return a.finished; })).then(settle, function () {});
})();
