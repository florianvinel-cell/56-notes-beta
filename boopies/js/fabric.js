/* Cached fabric backgrounds, running stitches and embroidered motifs. */
(function () {
  'use strict';
  var B = window.B = window.B || {};
  var TAU = Math.PI * 2, F = B.fabric = {};
  function rng(seed) { seed = (seed % 2147483646) + 1; return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  var FLEECE = {
    red: ['#C4141B', '#9A0C14', '#DA2A2C'], green: ['#1F6B3D', '#124A29', '#2F8650'],
    mustard: ['#BD8716', '#8F620A', '#D6A12D'], night: ['#22316A', '#141F4A', '#33458A']
  };
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  /* seamless tile: draw everything that crosses an edge twice */
  function tile(size, paint) {
    var c = canvas(size, size), x = c.getContext('2d');
    paint(x, function (px, py, draw) {
      for (var i = -1; i <= 0; i++) for (var j = -1; j <= 0; j++) draw(px + i * size + size * (px < 20 ? 1 : 0), py + j * size + size * (py < 20 ? 1 : 0));
      draw(px, py);
    });
    return c;
  }
  function strokes(x, wrap, rand, n, size, color, alpha, len, width, angle, jitter) {
    x.strokeStyle = color; x.globalAlpha = alpha; x.lineWidth = width; x.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var a = angle + (rand() - .5) * jitter, l = len * (.5 + rand());
      wrap(rand() * size, rand() * size, function (px, py) { x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); });
    }
    x.globalAlpha = 1;
  }
  function soft(x, cx, cy, rx, ry, rot, color, alpha) {
    x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(rx, ry);
    var g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color); g.addColorStop(1, color + '00');
    x.globalAlpha = alpha; x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore();
  }
  function paintFleece(x, w, h, c) {
    var rand = rng(7), big = Math.max(w, h);
    x.fillStyle = c[0]; x.fillRect(0, 0, w, h);
    x.fillStyle = x.createPattern(tile(256, function (t, wrap) {
      /* horizontal ribbed pile */
      for (var y = 0; y < 256; y += 8) { t.fillStyle = 'rgba(0,0,0,.055)'; t.fillRect(0, y, 256, 3); t.fillStyle = 'rgba(255,255,255,.025)'; t.fillRect(0, y + 4, 256, 2); }
      strokes(t, wrap, rand, 1400, 256, c[1], .5, 7, 1.3, .25, .9);
      strokes(t, wrap, rand, 1300, 256, c[2], .6, 6, 1.1, .1, 1);
      strokes(t, wrap, rand, 200, 256, '#FFE2C8', .12, 3, 1, .4, 2);
    }), 'repeat');
    x.fillRect(0, 0, w, h);
    /* broad soft folds */
    [[.12, .2, .8, .1, -.5], [.95, .48, .75, .09, -.9], [.25, .86, .9, .12, .25], [.7, .04, .6, .08, .3]].forEach(function (f) {
      soft(x, f[0] * w, f[1] * h, f[2] * big * .7, f[3] * big, f[4], c[1], .85);
      soft(x, f[0] * w + 10, f[1] * h - f[3] * big * .75, f[2] * big * .6, f[3] * big * .7, f[4], c[2], .75);
    });
    soft(x, w * .4, h * .42, big * .5, big * .5, 0, c[2], .35);
  }
  function paintFelt(x, w, h) {
    var rand = rng(13);
    x.fillStyle = '#17505A'; x.fillRect(0, 0, w, h);
    x.fillStyle = x.createPattern(tile(256, function (t, wrap) {
      strokes(t, wrap, rand, 1500, 256, '#0C343D', .5, 6, 1, 0, TAU);
      strokes(t, wrap, rand, 1300, 256, '#2E7580', .45, 5, 1, 0, TAU);
      strokes(t, wrap, rand, 160, 256, '#A9D8D4', .18, 4, .8, 0, TAU);
    }), 'repeat');
    x.fillRect(0, 0, w, h);
    soft(x, w * .25, h * .2, w, h * .5, 0, '#2A6F79', .5);
    soft(x, w, h, w, h * .6, 0, '#082A33', .7);
  }
  function paintGingham(x, w, h) {
    var rand = rng(17), s = 34;
    x.fillStyle = '#F5E6D2'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(204,70,50,.2)';
    for (var i = 0; i < w; i += s * 2) x.fillRect(i, 0, s, h);
    for (var j = 0; j < h; j += s * 2) x.fillRect(0, j, w, s);
    x.fillStyle = x.createPattern(tile(128, function (t, wrap) {
      strokes(t, wrap, rand, 260, 128, '#FFFDF6', .55, 7, 1, 0, .1);
      strokes(t, wrap, rand, 260, 128, '#FFFDF6', .45, 7, 1, Math.PI / 2, .1);
      strokes(t, wrap, rand, 220, 128, '#9A4A35', .13, 6, 1, 0, .1);
      strokes(t, wrap, rand, 220, 128, '#9A4A35', .1, 6, 1, Math.PI / 2, .1);
    }), 'repeat');
    x.fillRect(0, 0, w, h);
    soft(x, w * .2, h * .15, w, h * .4, -.4, '#FFFAF0', .5);
    soft(x, w, h * .8, w * .8, h * .5, .3, '#B8765A', .3);
  }
  var bgs = {};
  F.background = function (kind, variant) {
    var key = kind + (variant || ''), w = B.w, h = B.h, d = B.dpr, e = bgs[key];
    if (e && e.w === w && e.h === h && e.d === d) return e.c;
    var c = canvas(Math.round(w * d), Math.round(h * d)), x = c.getContext('2d');
    x.scale(d, d);
    if (kind === 'felt') paintFelt(x, w, h); else if (kind === 'gingham') paintGingham(x, w, h);
    else paintFleece(x, w, h, FLEECE[variant] || FLEECE.red);
    bgs = {}; /* only one full-screen canvas kept in memory */
    bgs[key] = { c: c, w: w, h: h, d: d };
    return c;
  };
  F.draw = function (ctx, kind, variant) { ctx.drawImage(F.background(kind, variant), 0, 0, B.w, B.h); };

  /* ---- running stitch ---- */
  F.stitch = function (ctx, pts, o) {
    o = o || {};
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.setLineDash([o.dash || 9, o.gap || 8]); ctx.lineDashOffset = o.offset || 0;
    function path(dy) {
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y + dy);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + dy);
      if (o.close) ctx.closePath();
    }
    path(1.5); ctx.strokeStyle = 'rgba(30,0,0,.3)'; ctx.lineWidth = o.width || 3; ctx.stroke();
    path(0); ctx.strokeStyle = o.color || '#F6EADB'; ctx.stroke();
    ctx.restore();
  };
  F.ring = function (ctx, x, y, r, o) {
    var pts = []; for (var i = 0; i < 48; i++) pts.push({ x: x + Math.cos(i / 48 * TAU) * r, y: y + Math.sin(i / 48 * TAU) * r });
    o = o || {}; o.close = true; F.stitch(ctx, pts, o);
  };
  F.tickMark = function (ctx, x, y, s, p) {
    var a = Math.min(1, p * 2.5), b = Math.max(0, Math.min(1, (p - .4) / .6));
    var pts = [{ x: x - s, y: y }, { x: x - s + s * .65 * a, y: y + s * .65 * a }];
    if (b) pts.push({ x: x - s * .35 + s * 1.35 * b, y: y + s * .65 - s * 1.35 * b });
    F.stitch(ctx, pts, { color: '#9BE08A', width: s * .28, dash: s * .45, gap: s * .25 });
  };

  /* ---- embroidery: satin stitch fill of polygons in unit coords (-1..1) ---- */
  function circle(cx, cy, r) { var p = []; for (var i = 0; i < 16; i++) p.push([cx + Math.cos(i / 16 * TAU) * r, cy + Math.sin(i / 16 * TAU) * r]); return p; }
  function shapes(type) {
    var i, p = [], a;
    if (type === 'heart') {
      for (i = 0; i < 32; i++) { a = i / 32 * TAU; p.push([Math.pow(Math.sin(a), 3), -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 - .1]); }
      return [{ p: p, a: -.8 }];
    }
    if (type === 'star') {
      for (i = 0; i < 10; i++) { a = i / 10 * TAU - Math.PI / 2; var r = i % 2 ? .48 : 1.08; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
      return [{ p: p, a: .9 }];
    }
    if (type === 'flower') {
      var out = [];
      for (i = 0; i < 5; i++) { a = i / 5 * TAU - Math.PI / 2; out.push({ p: circle(Math.cos(a) * .62, Math.sin(a) * .62, .41), a: a }); }
      out.push({ p: circle(0, 0, .33), a: .4, alt: true });
      return out;
    }
    if (type === 'leaf') {
      var one = [], two = [];
      for (i = 0; i <= 12; i++) {
        a = i / 12; var w = Math.sin(a * Math.PI) * .55, bx = -.85 + 1.75 * a, by = .85 - 1.75 * a;
        one.push([bx - w, by - w]); two.push([bx + w, by + w]);
      }
      return [{ p: one.concat([[-.1, .1]]), a: 0 }, { p: two.concat([[-.1, .1]]), a: -1.55 }, { p: [[-1.08, .98], [-.98, 1.08], [.45, -.35], [.35, -.45]], a: -.78, alt: true }];
    }
    return [{ p: circle(0, .34, .5), a: 0 }, { p: circle(-.7, -.24, .25), a: 1 }, { p: circle(-.26, -.66, .26), a: 1.4 }, { p: circle(.26, -.66, .26), a: 1.7 }, { p: circle(.7, -.24, .25), a: 2.1 }];
  }
  function satin(shape, rand) {
    var c = Math.cos(-shape.a), s = Math.sin(-shape.a), rot = shape.p.map(function (q) { return [q[0] * c - q[1] * s, q[0] * s + q[1] * c]; });
    var ys = rot.map(function (q) { return q[1]; }), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), out = [];
    function back(x, y) { return [x * c + y * s, -x * s + y * c]; }
    for (var y = y0 + .06; y < y1; y += .13) {
      var xs = [];
      for (var i = 0; i < rot.length; i++) {
        var a = rot[i], b = rot[(i + 1) % rot.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort(function (m, n) { return m - n; });
      for (var k = 0; k + 1 < xs.length; k += 2) out.push([back(xs[k] + (rand() - .5) * .08, y), back(xs[k + 1] + (rand() - .5) * .08, y + (rand() - .5) * .05), shape.alt ? 1 : 0, rand()]);
    }
    return out;
  }
  var made = {};
  function segments(type, seed) {
    var k = type + seed; if (made[k]) return made[k];
    var rand = rng(seed * 97 + 3), list = [], outline = [];
    shapes(type).forEach(function (sh) {
      list = list.concat(satin(sh, rand));
      for (var i = 0; i < sh.p.length; i++) if (i % 2 === 0 || sh.p.length < 12) outline.push([sh.p[i], sh.p[(i + 1) % sh.p.length], 2, .5]);
    });
    return (made[k] = list.concat(outline));
  }
  F.motif = function (ctx, type, x, y, size, color, progress, seed, alpha) {
    if (size <= .5) return;
    var segs = segments(type, (seed || 1) % 12), n = (progress === undefined ? 1 : progress) * segs.length;
    ctx.save(); ctx.translate(x, y); ctx.scale(size, size); ctx.lineCap = 'round';
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    var base = ctx.globalAlpha;
    function line(s, t, dy) {
      ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1] + dy);
      ctx.lineTo(s[0][0] + (s[1][0] - s[0][0]) * t, s[0][1] + (s[1][1] - s[0][1]) * t + dy); ctx.stroke();
    }
    for (var i = 0; i < n && i < segs.length; i++) {
      var s = segs[i], t = Math.min(1, n - i), col = s[2] === 1 ? (color === '#F2B431' ? '#FFF1D8' : '#F2B431') : color;
      ctx.strokeStyle = 'rgba(30,0,0,.28)'; ctx.lineWidth = s[2] === 2 ? .11 : .16; line(s, t, .07);
      ctx.strokeStyle = col; ctx.lineWidth = s[2] === 2 ? .09 : .145; line(s, t, 0);
      if (s[2] !== 2 && s[3] < .5) { ctx.strokeStyle = '#FFFFFF'; ctx.globalAlpha = base * .35; ctx.lineWidth = .045; line(s, t * .7, -.02); ctx.globalAlpha = base; }
      if (s[2] === 2) { ctx.strokeStyle = 'rgba(60,0,0,.22)'; ctx.lineWidth = .09; line(s, t, 0); }
    }
    ctx.restore();
  };
})();
