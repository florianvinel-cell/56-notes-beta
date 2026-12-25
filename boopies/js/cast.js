/* The fifteen other Boopies: data, species drawing and their foods.
   Same pattern as the hamsters (js/boopie.js): egg body, two arms, two feet, bead eyes, cord loop, seams, pile, pink patches.
   Units: half height 1, egg half width .8. Tails go to the right, so that in a joined pair they never cover a face. */
(function () {
  'use strict';
  var B = window.B, H = B.plush, TAU = Math.PI * 2;
  var ell = H.ell, fill = H.fill, blob = H.blob, rng = H.rng, MY = H.MY;

  /* ---- felt: one shape = soft shadow, cloth, pile, light, running stitch ---- */
  /* paths as arrays: the first point, then [x,y] line, [cx,cy,x,y] curve or [c1x,c1y,c2x,c2y,x,y] curve */
  function shape(d, mirror) {
    var m = mirror || 1;
    return function (c) {
      c.beginPath(); c.moveTo(d[0][0] * m, d[0][1]);
      for (var i = 1; i < d.length; i++) {
        var q = d[i];
        if (q.length === 2) c.lineTo(q[0] * m, q[1]);
        else if (q.length === 4) c.quadraticCurveTo(q[0] * m, q[1], q[2] * m, q[3]);
        else c.bezierCurveTo(q[0] * m, q[1], q[2] * m, q[3], q[4] * m, q[5]);
      }
      c.closePath();
    };
  }
  function oval(x, y, rx, ry, rot) { return function (c) { ell(c, x, y, rx, ry, rot); }; }
  function felt(c, path, col, o) {
    o = o || {};
    if (o.shadow !== false) { c.save(); c.translate(.014, .026); path(c); fill(c, 'rgba(60,20,5,.28)'); c.restore(); }
    path(c); fill(c, col);
    c.save(); path(c); c.clip();
    var rand = rng(o.seed || 19), x = o.x || 0, y = o.y || 0, r = o.r || .35;
    H.pile(c, rand, o.n || 220, x - r, y - r, r * 2, r * 2, ['#FFFFFF', '#3A1A0A'], .032, o.alpha || .2);
    blob(c, x - r * .45, y - r * .5, r * 1.1, '255,252,240', .32); blob(c, x + r * .6, y + r * .65, r * 1.2, '50,15,5', .25);
    c.restore();
    path(c); c.setLineDash([.03, .032]); c.strokeStyle = o.stitch || 'rgba(70,30,20,.45)'; c.lineWidth = o.w || .014; c.stroke(); c.setLineDash([]);
  }
  function thread(c, path, col, w, dash) {
    c.lineCap = 'round'; c.lineJoin = 'round'; if (dash) c.setLineDash(dash);
    path(c); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.setLineDash([]);
  }
  /* open path, same notation */
  function line(d) {
    return function (c) {
      c.beginPath(); c.moveTo(d[0][0], d[0][1]);
      for (var i = 1; i < d.length; i++) {
        var q = d[i];
        if (q.length === 2) c.lineTo(q[0], q[1]);
        else if (q.length === 4) c.quadraticCurveTo(q[0], q[1], q[2], q[3]);
        else c.bezierCurveTo(q[0], q[1], q[2], q[3], q[4], q[5]);
      }
    };
  }
  function hairs(c, rand, x, y, rx, ry, n, col, len) {
    H.fuzz(c, rand, function (f) { var a = f * TAU; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry, a]; }, n, col, len || .035);
  }
  /* a fat plush sausage along a curve (tails) */
  function tube(c, d, width, col, shade) {
    var p = line(d);
    c.lineCap = 'round';
    p(c); c.strokeStyle = shade; c.lineWidth = width + .045; c.stroke();
    p(c); c.strokeStyle = col; c.lineWidth = width; c.stroke();
    p(c); c.strokeStyle = 'rgba(255,250,235,.16)'; c.lineWidth = width * .4; c.stroke();
  }
  function fur(c, rand, d, width, cols, n) { /* pile scattered along a cubic tail */
    var s = d[0], q = d[1];
    for (var i = 0; i < n; i++) {
      var t = rand(), u = 1 - t, x = u * u * u * s[0] + 3 * u * u * t * q[0] + 3 * u * t * t * q[2] + t * t * t * q[4];
      var y = u * u * u * s[1] + 3 * u * u * t * q[1] + 3 * u * t * t * q[3] + t * t * t * q[5];
      var a = rand() * TAU, r = Math.sqrt(rand()) * width * .55;
      c.strokeStyle = cols[i % 2]; c.globalAlpha = .5; c.lineWidth = .011;
      c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + .04), y + Math.sin(a) * (r + .04)); c.stroke();
    }
    c.globalAlpha = 1;
  }

  /* ---- ears ---- */
  function roundEars(c, L, rand, x, y, r, inner) {
    [-1, 1].forEach(function (s) {
      ell(c, s * x, y, r, r); fill(c, L.ear || L.base);
      blob(c, s * x, y + r * .6, r * 1.1, '40,10,0', .25);
      hairs(c, rand, s * x, y, r, r, 120, L.ear || L.base);
      if (L.rimEar) thread(c, oval(s * x, y, r, r), L.rimEar, .022);
      if (inner) felt(c, oval(s * x * .99, y - .01, r * .64, r * .64), inner, { shadow: false, x: s * x, y: y, r: r, n: 60 });
    });
  }
  /* pointed ear standing on the head at angle a (0 = straight up) */
  function pointed(c, L, s, w, h, col, inner, tip) {
    c.save(); c.translate(s * .47, -.76); c.rotate(s * .5);
    var out = shape([[-w, .08], [-w * .85, -h * .55, -.02, -h], [w * .85, -h * .55, w, .08]]);
    felt(c, out, col, { shadow: false, x: 0, y: -h / 2, r: h, n: 140, stitch: L.rimEar || 'rgba(70,30,20,.4)', w: L.rimEar ? .022 : .014 });
    if (tip) { c.save(); out(c); c.clip(); c.fillStyle = tip; c.fillRect(-w, -h - .05, w * 2, h * .46); c.restore(); }
    if (inner) felt(c, shape([[-w * .55, .05], [-w * .45, -h * .42, 0, -h * .66], [w * .45, -h * .42, w * .55, .05]]), inner, { shadow: false, r: h / 2, y: -h / 3, n: 50 });
    c.restore();
  }

  /* ---- body: what is behind, the egg with its markings, what is on top, the feet ---- */
  function body(L) {
    return function (c) {
      var rand = rng(L.seed);
      if (L.behind) L.behind(c, rand, L);
      c.save(); if (L.loopX) c.translate(L.loopX, L.loopY || 0); H.cordLoop(c); c.restore();
      if (L.ears) L.ears(c, rand, L);
      c.save(); H.egg(c); fill(c, L.base); c.clip();
      if (L.mark) L.mark(c, rand, L);
      H.pile(c, rand, 3000, -.82, -1.02, 1.64, 2.04, L.fur, .023, .24);
      var g = c.createRadialGradient(-.3, -.42, .05, -.08, -.02, 1.22);
      g.addColorStop(0, 'rgba(255,253,245,' + (L.gloss || .3) + ')'); g.addColorStop(.42, 'rgba(255,250,240,0)');
      g.addColorStop(.74, 'rgba(' + L.shade + ',.08)'); g.addColorStop(1, 'rgba(' + L.shade + ',.42)');
      c.fillStyle = g; c.fillRect(-1, -1.1, 2, 2.2);
      if (L.seam !== false) H.seam(c, line([[.02, -1], [-.04, -.4, .08, .4, .01, 1]]).bind(null, c), L.shade);
      [[-.64, .34, .07, .16, .12], [.25, .66, .2, .085, -.55], [.66, .5, .055, .12, -.2]].forEach(function (p) {
        ell(c, p[0], p[1], p[2], p[3], p[4]); c.globalAlpha = .34; fill(c, '#E8857F');
        c.setLineDash([.022, .03]); c.strokeStyle = '#B9605C'; c.lineWidth = .012; c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
      });
      c.restore();
      H.fuzz(c, rand, H.eggPoint, 380, L.hair || L.base, .038);
      if (L.rim) { c.globalAlpha = .8; H.egg(c); c.strokeStyle = L.rim; c.lineWidth = .022; c.stroke(); c.globalAlpha = 1; H.fuzz(c, rand, H.eggPoint, 260, L.rim, .045); }
      if (L.top) L.top(c, rand, L);
      H.feet(c, L.feet || '#EEA9A6', L.toes || '#C9706F');
    };
  }
  /* little wing: from the flank, its tip on the food */
  function wing(c, s, L) {
    var w = shape([[.6, -.14], [.86, -.04, .82, .3, .6, .34], [.44, .38, .26, .34, .15, .23], [.2, .19, .22, .14, .19, .1], [.3, .08, .42, -.14, .6, -.14]], s);
    felt(c, w, L.arm, { x: s * .46, y: .1, r: .34, seed: 31, stitch: L.wingStitch || 'rgba(60,30,20,.45)' });
    [[.66, .14], [.55, .23], [.42, .21]].forEach(function (p) {
      thread(c, line([[s * (p[0] + .07), p[1] - .05], [s * (p[0] + .02), p[1] + .07, s * (p[0] - .09), p[1] + .04]]), L.wingStitch || 'rgba(60,30,20,.4)', .014);
    });
  }
  function front(L) {
    return function (c, food) {
      var rand = rng(L.seed + 7);
      if (food) {
        var k = L.foodSize || 1.14;
        c.save(); c.translate(0, .07); c.scale(k, k); c.translate(0, -.07); L.food(c, rng(L.seed + 3)); c.restore();
      }
      [-1, 1].forEach(function (s) {
        if (L.wings) wing(c, s, L);
        else { H.arm(c, s, L.armFur ? { arm: L.arm, fur: L.armFur, shade: L.shade } : L, rand); H.paw(c, s); }
      });
    };
  }

  /* ---- muzzles ---- */
  function muzzle(o) {
    o = o || {};
    var rx = o.rx || .265, ry = o.ry || .172, y = o.y || MY, col = o.col || '#FAF5F0';
    return function (c) {
      var rand = rng(5);
      blob(c, .03, y + .11, rx * 1.4, '90,40,25', .34);
      var g = c.createRadialGradient(-.07, y - .08, .02, 0, y, .32);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(.6, col); g.addColorStop(1, o.edge || '#E6D8CE');
      ell(c, 0, y, rx, ry); c.fillStyle = g; c.fill();
      hairs(c, rand, 0, y, rx, ry, 170, col, .038);
      c.save(); ell(c, 0, y, rx, ry); c.clip(); H.pile(c, rand, 160, -rx, y - ry, rx * 2, ry * 2, ['#FFFFFF', '#CDBBB0'], .03, .4); c.restore();
      var nx = o.nose ? o.nose[0] : .092, ny = o.nose ? o.nose[1] : .056;
      felt(c, oval(0, MY - .06, nx, ny), o.noseCol || '#EE9C9F', { shadow: false, x: 0, y: MY - .06, r: nx, n: 30, stitch: 'rgba(90,30,30,.35)' });
      blob(c, -.03, MY - .085, .045, '255,240,240', .75);
      if (o.whiskers) [-1, 1].forEach(function (s) {
        [[.02, -.01], [.06, .08], [.1, .17]].forEach(function (w) {
          thread(c, line([[s * .17, MY + w[0]], [s * .36, MY + w[0], s * .57, MY + w[1]]]), o.whiskers, .013);
        });
      });
    };
  }
  var WIDE = { x: -.62, y: -.78, w: 1.24, h: .66 };
  function cheeks(c, o, time) {
    if (o.mood !== 'happy' && o.mood !== 'yum') return;
    var p = o.mood === 'yum' ? 1 + Math.sin(time * 14) * .18 : 1;
    c.fillStyle = 'rgba(240,95,110,.38)';
    [-1, 1].forEach(function (s) { ell(c, s * .5, -.33, .11 * p, .07 * p); c.fill(); });
  }
  function teeth(c, o) {
    if (o.mood === 'beurk') return;
    [-1, 1].forEach(function (s) {
      c.fillStyle = '#FFFDF7'; c.strokeStyle = '#8C4A48'; c.lineWidth = .01;
      c.beginPath(); c.rect(s * .026 - .026, MY + .07, .052, .068); c.fill(); c.stroke();
    });
  }
  function tongue(c, o) {
    if (o.mood === 'sleep' || o.mood === 'beurk') return;
    felt(c, shape([[-.055, MY + .085], [-.075, MY + .2, 0, MY + .2], [.075, MY + .2, .055, MY + .085]]), '#F0788A', { shadow: false, r: .07, y: MY + .14, n: 15 });
    thread(c, line([[0, MY + .09], [0, MY + .16]]), '#C34B62', .01);
  }
  /* a felt beak that opens: shut (calm, sleep), a bit (happy), chewing (yum), wide (surprise), askew (beurk) */
  function beak(o) {
    var w = o.w || .13, y = o.y || -.43, col = o.col || '#F7A52C', low = o.low || '#E0801A';
    return function (c, s, time) {
      var m = s.mood, open = m === 'happy' ? .05 : m === 'surprise' ? .11 : m === 'yum' ? Math.max(0, Math.sin(time * 14)) * .1 : 0;
      cheeks(c, s, time);
      c.save(); c.translate(0, y); if (m === 'beurk') c.rotate(.22);
      if (open > .01) { c.beginPath(); c.moveTo(-w * .7, 0); c.quadraticCurveTo(0, open * 2.2 + .05, w * .7, 0); c.closePath(); fill(c, '#7A2E22'); }
      felt(c, shape([[-w * .7, .02 + open], [0, .05 + open, w * .7, .02 + open], [0, .17 + open, -w * .7, .02 + open]]), low, { shadow: false, r: w, n: 20 });
      felt(c, shape([[-w, 0], [-w * .5, -.09, 0, -.09], [w * .5, -.09, w, 0], [w * .35, .05, 0, .11], [-w * .35, .05, -w, 0]]), col, { r: w, n: 30 });
      c.restore();
      if (m === 'beurk') thread(c, line([[-.11, y + .24], [-.05, y + .18, 0, y + .23], [.05, y + .28, .11, y + .22]]), o.wave || '#7A2E22', .02);
    };
  }

  /* ---- foods, felt, centred on the chest (about .5 wide) ---- */
  var F = {
    cheese: function (c) {
      var side = shape([[-.26, .08], [.27, -.01], [.26, .25], [-.26, .31]]);
      felt(c, side, '#F4B62C', { r: .32, y: .15 });
      felt(c, shape([[-.26, .08], [.12, -.21], [.2, -.17, .27, -.01]]), '#FFDA62', { r: .3, y: -.06 });
      [[-.11, .19, .05], [.08, .13, .038], [.17, .21, .024], [.04, -.07, .034]].forEach(function (h) {
        felt(c, oval(h[0], h[1], h[2], h[2] * .86), '#DA9318', { shadow: false, r: .05, x: h[0], y: h[1], n: 8 });
      });
    },
    fish: function (c) {
      c.translate(.01, .11); c.rotate(-1.05); c.scale(1.02, 1.08);
      felt(c, shape([[.13, 0], [.22, -.06, .33, -.16], [.27, 0, .33, .16], [.22, .06, .13, 0]]), '#4F9FCB', { r: .2, x: .24 });
      felt(c, shape([[-.3, 0], [-.2, -.2, .06, -.2, .18, 0], [.06, .2, -.2, .2, -.3, 0]]), '#86CBE6', { r: .3 });
      [-.02, .07].forEach(function (x) { thread(c, line([[x, -.09], [x + .07, 0, x, .09]]), '#3E82AC', .016, [.03, .025]); });
      thread(c, line([[-.14, -.12], [-.08, 0, -.14, .12]]), '#3E82AC', .014);
      ell(c, -.21, -.035, .026, .026); fill(c, '#17242E'); ell(c, -.218, -.044, .009, .009); fill(c, '#FFF');
    },
    carrot: function (c) {
      c.translate(0, .05); c.rotate(.5);
      [[-.09, -.4, -.5], [.01, -.45, 0], [.1, -.39, .5]].forEach(function (l) {
        felt(c, oval(l[0], l[1] + .08, .055, .14, l[2]), '#3C9D48', { r: .14, x: l[0], y: l[1], n: 30 });
      });
      felt(c, shape([[-.15, -.21], [-.1, -.3, .1, -.3, .15, -.21], [.15, -.06, .07, .3, 0, .38], [-.07, .3, -.15, -.06, -.15, -.21]]), '#F5821F', { r: .36 });
      [[-.14, -.08, .02], [.13, .03, -.03], [-.09, .15, .01]].forEach(function (p) { thread(c, line([[p[0], p[1]], [p[0] * .1 + p[2], p[1] + .025]]), '#B9530C', .018); });
    },
    bone: function (c) {
      c.translate(0, .13); c.rotate(-.66);
      var p = function (c) {
        c.beginPath(); c.moveTo(-.16, -.065);
        c.bezierCurveTo(-.16, -.19, -.34, -.19, -.31, -.05); c.bezierCurveTo(-.36, -.02, -.36, .02, -.31, .05);
        c.bezierCurveTo(-.34, .19, -.16, .19, -.16, .065); c.lineTo(.16, .065);
        c.bezierCurveTo(.16, .19, .34, .19, .31, .05); c.bezierCurveTo(.36, .02, .36, -.02, .31, -.05);
        c.bezierCurveTo(.34, -.19, .16, -.19, .16, -.065); c.closePath();
      };
      felt(c, p, '#F6DCA4', { r: .34, stitch: '#9A6B2E', w: .018 });
      for (var i = -2; i <= 2; i++) { ell(c, i * .068, 0, .013, .013); fill(c, '#B9853F'); }
    },
    starBiscuit: function (c) {
      var pts = [], i;
      for (i = 0; i < 10; i++) { var a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? .17 : .33; pts.push([Math.cos(a) * r, .07 + Math.sin(a) * r]); }
      felt(c, shape(pts), '#EDB45E', { r: .33, y: .07, stitch: '#8A5416', w: .018 });
      felt(c, shape(pts.map(function (p) { return [p[0] * .6, .07 + (p[1] - .07) * .6]; })), '#F59BB6', { shadow: false, r: .2, y: .07, n: 40, stitch: '#FFF' });
      [[0, -.02, '#8FD6B0'], [-.06, .1, '#FFF3C0'], [.07, .09, '#C9A7EB']].forEach(function (d) { ell(c, d[0], d[1], .022, .022); fill(c, d[2]); });
    },
    hazelnut: function (c) {
      felt(c, shape([[-.23, -.02], [-.27, .22, -.07, .32, 0, .37], [.07, .32, .27, .22, .23, -.02]]), '#C98A45', { r: .3, y: .1 });
      [-.1, .02, .13].forEach(function (x) { thread(c, line([[x, .03], [x * 1.1, .18, x * .5, .29]]), 'rgba(120,70,25,.55)', .014); });
      var cup = shape([[-.26, .02], [-.27, -.22, .27, -.22, .26, .02], [.13, -.03, .07, .05], [0, -.02], [-.07, .05, -.13, -.03, -.26, .02]]);
      tube(c, [[0, -.17], [.01, -.22, .03, -.24, .07, -.25]], .045, '#7B5A2C', '#4E3617');
      felt(c, cup, '#8A6331', { r: .28, y: -.06 });
      c.save(); cup(c); c.clip(); c.beginPath();
      for (var i = -8; i <= 8; i++) { c.moveTo(i * .07 - .15, -.22); c.lineTo(i * .07 + .15, .08); c.moveTo(i * .07 + .15, -.22); c.lineTo(i * .07 - .15, .08); }
      c.strokeStyle = 'rgba(240,205,140,.45)'; c.lineWidth = .012; c.stroke(); c.restore();
    },
    grapes: function (c) {
      tube(c, [[0, -.13], [-.01, -.2, .02, -.24, .05, -.25]], .04, '#7B5A2C', '#4E3617');
      felt(c, shape([[.02, -.18], [.08, -.33, .24, -.26], [.2, -.14, .02, -.18]]), '#58A83E', { r: .14, x: .12, y: -.22, n: 30 });
      [[-.15, -.07], [0, -.09], [.15, -.07], [-.08, .06], [.09, .06], [-.15, .09], [.16, .09], [0, .14], [-.07, .21], [.07, .22], [0, .31]].forEach(function (g) {
        felt(c, oval(g[0], g[1], .09, .09), '#7B3FA8', { r: .09, x: g[0], y: g[1], n: 12, stitch: 'rgba(40,0,60,.5)' });
      });
    },
    apple: function (c) {
      tube(c, [[0, -.1], [-.01, -.18, .01, -.22, .05, -.26]], .042, '#7B4A22', '#4E2C12');
      felt(c, shape([[.02, -.18], [.09, -.32, .25, -.24], [.18, -.12, .02, -.18]]), '#58A83E', { r: .14, x: .12, y: -.22, n: 30 });
      felt(c, shape([[0, -.08], [.08, -.19, .3, -.13, .27, .09], [.26, .27, .12, .37, 0, .31], [-.12, .37, -.26, .27, -.27, .09], [-.3, -.13, -.08, -.19, 0, -.08]]), '#DA2B2B', { r: .3, y: .08, stitch: '#FFB7A0' });
      blob(c, -.13, -.01, .09, '255,240,230', .7);
    },
    croissant: function (c) {
      c.translate(0, .07); c.rotate(-.1);
      var p = shape([[-.33, .13], [-.3, -.09, -.13, -.17, 0, -.17], [.13, -.17, .3, -.09, .33, .13], [.22, .16, .17, .07], [.11, .2, -.11, .2, -.17, .07], [-.22, .16, -.33, .13]]);
      felt(c, p, '#E8A03E', { r: .34 });
      [[-.2, -.1, -.14, .09], [-.08, -.165, -.09, .15], [.08, -.165, .09, .15], [.2, -.1, .14, .09]].forEach(function (s) {
        thread(c, line([[s[0], s[1]], [(s[0] + s[2]) / 2 * 1.25, 0, s[2], s[3]]]), '#A9631A', .022);
        thread(c, line([[s[0] + .025, s[1] + .01], [(s[0] + s[2]) / 2 * 1.25 + .025, 0, s[2] + .02, s[3] - .01]]), 'rgba(255,225,160,.7)', .012);
      });
    },
    bamboo: function (c) {
      c.translate(-.02, .05); c.rotate(.34);
      felt(c, shape([[-.09, -.36], [.09, -.36], [.09, .34], [-.09, .34]]), '#7FB83C', { r: .36, stitch: '#3F6A14' });
      [-.17, .11].forEach(function (y) { felt(c, shape([[-.105, y], [0, y + .03, .105, y], [.105, y + .06], [0, y + .09, -.105, y + .06]]), '#A8D45E', { r: .12, y: y, n: 14 }); });
      [[.08, -.22, .22, -.33, .7], [.07, .14, .23, .08, 1.1]].forEach(function (l) {
        thread(c, line([[l[0], l[1]], [l[2], l[3]]]), '#4E8A22', .022);
        felt(c, oval(l[2] + .06, l[3] - .03, .12, .045, -.6), '#4FA033', { r: .12, x: l[2], y: l[3], n: 24 });
      });
    },
    corn: function (c) {
      c.translate(0, .04); c.rotate(.28);
      var cob = shape([[0, -.34], [.2, -.3, .19, .1, .14, .3], [0, .36], [-.14, .3], [-.19, .1, -.2, -.3, 0, -.34]]);
      felt(c, cob, '#F9C21E', { r: .34 });
      c.save(); cob(c); c.clip();
      for (var j = -6; j <= 6; j++) for (var i = -3; i <= 3; i++) {
        var x = i * .074 + (j % 2) * .012, y = j * .06;
        ell(c, x, y, .036, .03); fill(c, '#FFDD55'); ell(c, x - .01, y - .008, .012, .01); fill(c, '#FFF6B8');
        ell(c, x, y, .036, .03); c.strokeStyle = 'rgba(175,110,0,.6)'; c.lineWidth = .009; c.stroke();
      }
      c.restore();
      [-1, 1].forEach(function (s) { felt(c, shape([[0, .39], [.25, .36, .24, .02, .21, -.1], [.14, .12, .02, .2, 0, .39]], s), '#79A93A', { r: .24, x: s * .12, y: .18, n: 60 }); });
    },
    mushroom: function (c) {
      felt(c, shape([[-.12, .03], [.12, .03], [.11, .17, .18, .32, .09, .35], [0, .37, -.09, .35], [-.18, .32, -.11, .17, -.12, .03]]), '#F6E6C6', { r: .2, y: .2 });
      felt(c, shape([[-.3, .06], [-.31, -.32, .31, -.32, .3, .06], [.14, .12, 0, .1], [-.14, .12, -.3, .06]]), '#C4512E', { r: .3, y: -.06 });
      [[-.16, -.07, .048], [.03, -.16, .058], [.17, -.03, .04], [-.03, .02, .03]].forEach(function (d) { felt(c, oval(d[0], d[1], d[2], d[2] * .85), '#FFF2DA', { shadow: false, r: .05, x: d[0], y: d[1], n: 6 }); });
    },
    strawberry: function (c) {
      felt(c, shape([[0, -.13], [.14, -.22, .34, -.08, .24, .12], [.17, .27, .06, .35, 0, .37], [-.06, .35, -.17, .27, -.24, .12], [-.34, -.08, -.14, -.22, 0, -.13]]), '#E6323E', { r: .3, y: .07, stitch: '#FF9A9A' });
      [[-.14, -.01], [0, .02], [.14, -.01], [-.09, .12], [.08, .13], [0, .24], [-.18, .08], [.18, .08]].forEach(function (p) { ell(c, p[0], p[1], .015, .024, p[0]); fill(c, '#FFE27A'); });
      var pts = [[-.2, -.18]];
      [[-.11, -.09], [-.05, -.15], [0, -.05], [.05, -.15], [.11, -.09], [.2, -.18], [.07, -.2], [0, -.27], [-.07, -.2]].forEach(function (p) { pts.push(p); });
      felt(c, shape(pts), '#3E9A3A', { r: .2, y: -.15, n: 40 });
    },
    honey: function (c) {
      c.translate(0, .05);
      var pot = shape([[-.17, -.1], [.17, -.1], [.3, -.02, .3, .24, .17, .33], [0, .37, -.17, .33], [-.3, .24, -.3, -.02, -.17, -.1]]);
      felt(c, pot, '#EE9A3C', { r: .32, y: .12, stitch: '#FFF0C8' });
      felt(c, shape([[-.2, -.21], [.2, -.21], [.2, -.11], [-.2, -.11]]), '#B96A2A', { r: .2, y: -.16, n: 30 });
      felt(c, shape([[-.18, -.21], [-.2, -.29, .2, -.29, .18, -.21], [.16, -.16], [.11, -.07, .07, -.14], [.02, -.19, -.01, -.13], [-.05, -.01, -.1, -.08], [-.11, -.17, -.18, -.16]]), '#FFC42E', { r: .2, y: -.18, n: 30, stitch: 'rgba(150,90,0,.5)' });
      felt(c, oval(0, .14, .14, .095), '#FBEBCB', { shadow: false, r: .14, y: .14, n: 20, stitch: '#A3672B' });
      thread(c, line([[-.07, .14], [-.035, .1, 0, .14], [.035, .18, .07, .14]]), '#C27D1C', .026);
    },
    cone: function (c) {
      var cone = shape([[-.18, .02], [.18, .02], [0, .41]]);
      felt(c, cone, '#E2A755', { r: .26, y: .16 });
      c.save(); cone(c); c.clip(); c.beginPath();
      for (var i = -6; i <= 6; i++) { c.moveTo(i * .075 - .2, 0); c.lineTo(i * .075 + .2, .42); c.moveTo(i * .075 + .2, 0); c.lineTo(i * .075 - .2, .42); }
      c.strokeStyle = 'rgba(130,75,20,.55)'; c.lineWidth = .012; c.stroke(); c.restore();
      felt(c, shape([[-.21, .05], [-.29, -.1, -.14, -.16], [-.17, -.33, .17, -.33, .14, -.16], [.29, -.1, .21, .05], [.15, .11, .08, .04], [.01, .11, -.06, .04], [-.13, .11, -.21, .05]]), '#F89DBB', { r: .24, y: -.1, stitch: '#C9577A' });
      [[-.08, -.14, '#FFF'], [.05, -.2, '#8FD6B0'], [.11, -.04, '#FFE27A'], [-.02, -.03, '#7FB2F0']].forEach(function (d) { thread(c, line([[d[0], d[1]], [d[0] + .035, d[1] + .02]]), d[2], .024); });
    }
  };

  /* ---- the cast ---- */
  var LIST = [
    /* mouse */
    { id: 'praline', name: 'Praline', animal: 'souris', seed: 71, base: '#B7B1BC', fur: ['#DEDAE2', '#8A8491'], shade: '70,55,90', arm: '#C2BCC7', food: F.cheese,
      behind: function (c) {
        thread(c, line([[.55, .72], [1.05, .86, 1.12, .4, .9, .28], [.72, .18, .82, -.04, 1.0, .04]]), '#8D7E8C', .075);
        thread(c, line([[.55, .72], [1.05, .86, 1.12, .4, .9, .28], [.72, .18, .82, -.04, 1.0, .04]]), '#EFC6CB', .045);
        thread(c, line([[.55, .72], [1.05, .86, 1.12, .4, .9, .28], [.72, .18, .82, -.04, 1.0, .04]]), '#B9767F', .014, [.035, .045]);
      },
      ears: function (c, rand, L) { roundEars(c, L, rand, .62, -.83, .35, '#F1AEB4'); },
      mark: function (c) { ell(c, 0, .5, .5, .55); fill(c, '#E9E5EC'); },
      face: muzzle({ whiskers: '#6E6774' }), faceBox: WIDE },
    /* cat */
    { id: 'reglisse', name: 'Réglisse', animal: 'chat', seed: 83, base: '#38333E', fur: ['#5E5868', '#1E1B22'], shade: '10,5,20', arm: '#423C49', gloss: .2, rim: '#A79DB5', rimEar: '#B9AFC6', hair: '#4A4452', food: F.fish, box: { x: -1.1, y: -1.3, w: 2.45, h: 2.45 },
      behind: function (c) {
        var d = [[.5, .75], [1.12, .9, 1.16, .2, .92, -.1]];
        tube(c, d, .19, '#38333E', '#A79DB5');
      },
      ears: function (c, rand, L) { [-1, 1].forEach(function (s) { pointed(c, L, s, .25, .5, L.base, '#E89BA6'); }); },
      mark: function (c) { shape([[0, -.56], [.14, -.34, .42, -.1, .42, .36], [.42, .8, .2, .92, 0, .92], [-.2, .92, -.42, .8, -.42, .36], [-.42, -.1, -.14, -.34, 0, -.56]])(c); fill(c, '#F3EFF2'); },
      eyes: { x: .39, y: -.535, sock: -.532, r: .072, big: .09, line: '#E5E062', iris: '#C6D13F' },
      face: muzzle({ whiskers: '#F4F0F8' }), faceBox: WIDE },
    /* rabbit */
    { id: 'guimauve', name: 'Guimauve', animal: 'lapin', seed: 97, base: '#F9E3E6', fur: ['#FFFFFF', '#E3BCC3'], shade: '160,80,100', arm: '#FBE8EB', hair: '#FBEAEC', food: F.carrot, feet: '#F09DAA', toes: '#C4687A', box: { x: -1.1, y: -1.75, w: 2.2, h: 2.9 },
      ears: function (c, rand, L) {
        function ear(path, inner) {
          felt(c, path, L.base, { shadow: false, x: 0, y: -1.2, r: .6, n: 200, stitch: 'rgba(160,80,100,.5)' });
          felt(c, inner, '#F4A9B8', { shadow: false, y: -1.2, r: .5, n: 80 });
        }
        ear(shape([[-.52, -.66], [-.74, -1.15, -.66, -1.68, -.42, -1.69], [-.18, -1.7, -.12, -1.2, -.14, -.82]]), shape([[-.42, -.86], [-.58, -1.2, -.54, -1.55, -.41, -1.56], [-.27, -1.56, -.25, -1.2, -.27, -.9]]));
        ear(shape([[.13, -.84], [.1, -1.15, .2, -1.5, .43, -1.5], [.63, -1.5, .66, -1.1, .56, -.66]]), shape([[.27, -.9], [.25, -1.15, .3, -1.36, .42, -1.36], [.52, -1.34, .5, -1.05, .44, -.86]]));
        /* the folded tip */
        felt(c, shape([[.27, -1.42], [.36, -1.6, .66, -1.52, .86, -1.3], [1.04, -1.08, 1.0, -.86, .86, -.88], [.7, -.92, .56, -1.14, .5, -1.22], [.42, -1.34, .34, -1.36, .27, -1.42]]), '#F6D5DA', { x: .65, y: -1.2, r: .4, n: 120, stitch: 'rgba(160,80,100,.55)' });
      },
      face: muzzle({ whiskers: '#C99AA4' }), faceBox: WIDE, extra: teeth },
    /* dog */
    { id: 'biscotte', name: 'Biscotte', animal: 'chien', seed: 101, base: '#DDB886', fur: ['#F6DFBA', '#B68D58'], shade: '110,65,25', arm: '#E3C293', food: F.bone, feet: '#F3DEBE', toes: '#A87945',
      mark: function (c) { ell(c, .41, -.54, .25, .27, -.3); fill(c, '#8E5A34'); ell(c, 0, .55, .46, .52); fill(c, '#F3E2C4'); },
      top: function (c, rand) {
        [-1, 1].forEach(function (s) {
          felt(c, shape([[.3, -.95], [.6, -1.12, .9, -.86, .97, -.45], [1.04, -.1, .92, .06, .77, -.02], [.6, -.14, .66, -.4, .55, -.6], [.48, -.74, .34, -.8, .3, -.95]], s), '#8E5A34', { x: s * .7, y: -.5, r: .55, n: 260, seed: 40 + s });
        });
      },
      eyes: { x: .37, y: -.53, sock: -.527, r: .062, big: .08, line: '#1C1210', ring: '#FBF1DF' },
      face: muzzle({ rx: .3, ry: .2, nose: [.11, .075], noseCol: '#4A2F28' }), extra: tongue },
    /* unicorn */
    { id: 'meringue', name: 'Meringue', animal: 'licorne', seed: 103, base: '#FBF3E2', fur: ['#FFFFFF', '#E8D6B6'], shade: '165,120,80', arm: '#FDF7EA', hair: '#FCF5E8', food: F.starBiscuit,  feet: '#F7C9D8', toes: '#C77F9A', loopX: -.34, loopY: .04,
      box: { x: -1.15, y: -1.65, w: 2.3, h: 2.8 },
      ears: function (c, rand, L) { [-1, 1].forEach(function (s) { pointed(c, L, s, .17, .42, L.base, '#F6B3C4'); }); },
      top: function (c, rand) {
        /* wool mane: thick twisted strands sweeping down the left side, curled at the tips, and a forelock */
        c.save(); c.scale(-1, 1); /* on the outer side, so a neighbour's face stays clear */
        var cols = ['#F7A8C4', '#C3A4EA', '#8ED9BC'], shade = ['#CE6F93', '#8F6CC2', '#4FA687'];
        [[.1, -1.0, -.6, -1.16, -1.02, -.62, -.86, -.34, -.76, -.18], [.05, -1.0, -.5, -1.08, -.94, -.5, -.9, -.06, -.88, .12],
          [-.02, -.99, -.52, -.98, -.8, -.52, -.82, .18, -.84, .36], [-.05, -.97, -.42, -.94, -.66, -.66, -.7, -.3, -.88, -.3],
          [.06, -1.01, -.3, -1.15, -.74, -.96, -.82, -.66, -.98, -.66], [.1, -1.02, -.1, -.9, -.3, -.94, -.34, -.74, -.22, -.68]].forEach(function (d, i) {
          var p = line([[d[0], d[1]], [d[2], d[3], d[4], d[5], d[6], d[7]], [d[8], d[9] + .06, d[8] + .09, d[9] - .02]]), k = i % 3;
          thread(c, p, shade[k], .135); thread(c, p, cols[k], .1);
          thread(c, p, shade[k], .1, [.012, .07]); c.save(); c.translate(-.012, -.02); thread(c, p, 'rgba(255,255,255,.6)', .022, [.05, .045]); c.restore();
        });
        c.restore();
        var horn = shape([[-.02, -1.03], [.1, -1.3, .17, -1.6], [.2, -1.3, .26, -1.0], [.12, -.94, -.02, -1.03]]);
        felt(c, horn, '#F2BC35', { x: .13, y: -1.25, r: .35, n: 60, stitch: '#9A6A08', w: .02 });
        [[-1.13, .1], [-1.25, .08], [-1.37, .055], [-1.47, .03]].forEach(function (s, i) {
          thread(c, line([[.13 - s[1] + i * .012, s[0] + .03], [.14 + i * .01, s[0], .13 + s[1] + i * .006, s[0] - .05]]), '#FFF0B0', .022);
        });
      },
      face: muzzle({}) },
    /* squirrel */
    { id: 'noisette', name: 'Noisette', animal: 'écureuil', seed: 107, base: '#B4522A', fur: ['#E08A55', '#86351A'], shade: '80,25,5', arm: '#BE5C31', food: F.hazelnut, feet: '#F2D4B0', toes: '#A8633C', box: { x: -1.1, y: -1.65, w: 2.45, h: 2.8 },
      behind: function (c, rand) {
        var up = [[.4, .7], [1.25, .85, 1.02, -.3, .9, -.85]], curl = [[.9, -.85], [.75, -1.55, 1.45, -1.55, 1.04, -1.0]];
        tube(c, up, .46, '#C8622F', '#7E3015'); tube(c, curl, .34, '#C8622F', '#7E3015');
        fur(c, rand, up, .46, ['#F2A86C', '#8A3817'], 420); fur(c, rand, curl, .34, ['#F2A86C', '#8A3817'], 200);
        thread(c, line([[.55, .55], [1.0, .35, .92, -.45, .9, -.85], [.85, -1.2, 1.1, -1.35, 1.14, -1.14]]), 'rgba(246,196,146,.55)', .13);
      },
      ears: function (c, rand, L) {
        [-1, 1].forEach(function (s) {
          [-.1, 0, .1].forEach(function (d) { thread(c, line([[s * .62, -1.04], [s * (.7 + d * .4), -1.2, s * (.74 + d), -1.34 + Math.abs(d)]]), '#6E2A12', .045); });
          pointed(c, L, s, .2, .44, L.base, '#F2B49A');
        });
      },
      mark: function (c) { ell(c, 0, .42, .48, .62); fill(c, '#F7E3C3'); },
      face: muzzle({ rx: .28, noseCol: '#8E4A35' }), extra: teeth },
    /* fox */
    { id: 'paprika', name: 'Paprika', animal: 'renard', seed: 109, base: '#F0761A', fur: ['#FFA64D', '#C25405'], shade: '120,40,0', arm: '#F58224', food: F.grapes, feet: '#5A2E20', toes: '#2E140C', box: { x: -1.1, y: -1.3, w: 2.45, h: 2.45 },
      behind: function (c, rand) {
        var tail = shape([[.45, .55], [.8, .5, .9, .2, .92, -.18], [.94, -.4, 1.05, -.45, 1.08, -.4], [1.32, -.1, 1.36, .5, 1.0, .82], [.8, .96, .55, .9, .45, .55]]);
        felt(c, tail, '#EF7418', { x: .9, y: .2, r: .65, n: 260 });
        c.save(); tail(c); c.clip(); shape([[.7, -.6], [1.4, -.6], [1.4, .12], [1.22, .0, 1.14, .16], [1.04, .0, .96, .14], [.86, .0, .7, .1]])(c); fill(c, '#FFF6EA'); c.restore();
      },
      ears: function (c, rand, L) { [-1, 1].forEach(function (s) { pointed(c, L, s, .29, .57, L.base, '#FBE3D0', '#46201A'); }); },
      mark: function (c) {
        [-1, 1].forEach(function (s) { shape([[.02, -.34], [.2, -.44, .45, -.4, .9, -.62], [.9, .02], [.5, .0, .2, -.1, .02, -.34]], s)(c); fill(c, '#FFF6EA'); });
        ell(c, 0, .5, .46, .58); fill(c, '#FFF6EA');
      },
      face: muzzle({ rx: .24, ry: .17, noseCol: '#3A1D18', nose: [.095, .064] }) },
    /* hedgehog */
    { id: 'chataigne', name: 'Châtaigne', animal: 'hérisson', seed: 113, base: '#F2E0C1', fur: ['#FFF4DE', '#CFB48C'], shade: '130,85,40', arm: '#F4E4C8', food: F.apple, seam: false,
      behind: function (c) {
        [[1.29, '#5C3A20', 0, 23], [1.17, '#8A5C34', .5, 23]].forEach(function (ring) {
          for (var i = 0; i <= ring[3]; i++) {
            var f = .66 + (i + ring[2]) / (ring[3] + 1) * .68, p = H.eggPoint(f), a = H.eggPoint(f - .022), b = H.eggPoint(f + .022), k = ring[0];
            var tip = [p[0] * k * 1.02, p[1] * (k * .93 + .02)];
            felt(c, shape([[a[0] * .86, a[1] * .86], tip, [b[0] * .86, b[1] * .86]]), i % 2 ? ring[1] : '#72482A', { x: tip[0], y: tip[1], r: .18, n: 14, stitch: 'rgba(245,215,170,.5)' });
          }
        });
      },
      top: function (c, rand) {
        var cap = [[-.74, -.45]];
        [[-.72, -.66], [-.55, -.6], [-.46, -.76], [-.3, -.66], [-.18, -.79], [0, -.64], [.18, -.79], [.3, -.66], [.46, -.76], [.55, -.6], [.72, -.66], [.74, -.45]].forEach(function (p) { cap.push(p); });
        cap.push([.66, -.9, .36, -1.04, 0, -1.04], [-.36, -1.04, -.66, -.9, -.74, -.45]);
        felt(c, shape(cap), '#80532F', { x: 0, y: -.8, r: .6, n: 240, stitch: 'rgba(245,215,170,.55)' });
        for (var i = 0; i < 46; i++) {
          var x = (rand() - .5) * 1.1, y = -.78 - rand() * .2 + x * x * .2;
          thread(c, line([[x, y], [x * 1.12, y - .09]]), i % 2 ? '#C79A67' : '#4A2C16', .022);
        }
      },
      loopY: -.14, box: { x: -1.15, y: -1.45, w: 2.3, h: 2.6 },
      face: muzzle({ noseCol: '#4A2F28', nose: [.095, .066] }) },
    /* owl */
    { id: 'minuit', name: 'Minuit', animal: 'hibou', seed: 127, base: '#4C3D8C', fur: ['#7C6CC4', '#2B2158'], shade: '15,5,50', arm: '#6857AE', wings: true, wingStitch: '#C9BCF5', rim: '#A99BE0', rimEar: '#A99BE0', food: F.croissant, feet: '#F7A52C', toes: '#B8660C', seam: false,
      ears: function (c, rand, L) { [-1, 1].forEach(function (s) { c.save(); c.translate(s * .06, -.02); pointed(c, L, s, .21, .52, L.base); c.restore(); }); },
      mark: function (c) {
        ell(c, 0, .5, .52, .56); fill(c, '#8B7BCB');
        for (var j = 0; j < 4; j++) for (var i = -3; i <= 3; i++) {
          var x = i * .16 + (j % 2) * .08, y = .36 + j * .13;
          thread(c, line([[x - .065, y], [x, y + .1, x + .065, y]]), '#EDE6FF', .02, [.035, .022]);
        }
      },
      top: function (c) {
        [-1, 1].forEach(function (s) { felt(c, oval(s * .33, -.54, .32, .32), '#FBEFD6', { x: s * .33, y: -.54, r: .32, n: 150, stitch: '#B89A6A' }); });
      },
      eyes: { x: .31, y: -.545, sock: -.542, r: .09, big: .115, line: '#1C1210', ring: '#F4AF2F' },
      mouth: beak({ w: .11, y: -.4 }) },
    /* panda */
    { id: 'domino', name: 'Domino', animal: 'panda', seed: 131, base: '#F6F2EC', fur: ['#FFFFFF', '#D2C9BD'], shade: '110,95,90', arm: '#332D30', armFur: ['#5B5258', '#171316'], ear: '#2E282B', food: F.bamboo, feet: '#332D30', toes: '#8A7F84', hair: '#F7F3EE',
      ears: function (c, rand, L) { roundEars(c, L, rand, .57, -.82, .25); },
      mark: function (c) {
        [-1, 1].forEach(function (s) { ell(c, s * .4, -.51, .19, .25, s * .62); fill(c, '#2E282B'); });
      },
      eyes: { x: .375, y: -.52, sock: -.517, r: .06, big: .08, line: '#FFFFFF', ring: null },
      face: muzzle({ rx: .25, noseCol: '#2E282B', nose: [.09, .06] }) },
    /* chick */
    { id: 'citron', name: 'Citron', animal: 'poussin', seed: 137, base: '#FFD83A', fur: ['#FFF08A', '#E5AC08'], shade: '170,100,0', arm: '#FFCC1F', wings: true, wingStitch: '#B57A05', food: F.corn, feet: '#F7931E', toes: '#B55F00',
      box: { x: -1.1, y: -1.55, w: 2.2, h: 2.7 }, loopX: .3, loopY: .03,
      top: function (c, rand) {
        [[-.26, -1.32, -.34], [-.05, -1.45, .02], [.14, -1.32, .34]].forEach(function (t) {
          felt(c, shape([[-.09, -.95], [t[0] - .12, t[1] + .14, t[0] + t[2] * .1, t[1]], [t[0] + .14, t[1] + .14, .05, -.95]]), '#FFD83A', { x: t[0], y: -1.15, r: .28, n: 40, stitch: '#B57A05' });
        });
        hairs(c, rand, -.02, -.98, .14, .07, 60, '#FFE35E', .07);
      },
      eyes: { x: .34, y: -.52, sock: -.517, r: .062, big: .08, line: '#1C1210' },
      mouth: beak({ w: .16, y: -.43 }) },
    /* pig */
    { id: 'truffe', name: 'Truffe', animal: 'cochon', seed: 139, base: '#F4A3B2', fur: ['#FFC7D0', '#D87C8E'], shade: '140,40,60', arm: '#F7AEBC', food: F.mushroom, feet: '#D9697F', toes: '#9C3D53', box: { x: -1.1, y: -1.3, w: 2.35, h: 2.45 },
      behind: function (c) {
        var d = [[.6, .45], [.85, .55, 1.02, .42, 1.06, .24], [1.14, -.02, .82, -.02, .86, .18], [.9, .36, 1.16, .3, 1.18, .1]];
        thread(c, line(d), '#B55A6E', .1); thread(c, line(d), '#F4A3B2', .062);
      },
      ears: function (c) {
        [-1, 1].forEach(function (s) {
          felt(c, shape([[.2, -.9], [.4, -1.14, .72, -1.24, .9, -1.14], [.93, -.9, .82, -.66, .66, -.62]], s), '#EF92A4', { x: s * .6, y: -.9, r: .45, n: 120, stitch: 'rgba(140,40,60,.5)' });
          felt(c, shape([[.62, -1.19], [.82, -1.24, .91, -1.14], [.96, -.96, .88, -.8], [.74, -.9, .62, -1.19]], s), '#E0758A', { x: s * .8, y: -1.0, r: .25, n: 30, stitch: 'rgba(140,40,60,.6)' });
        });
      },
      face: function (c) {
        blob(c, .03, -.33, .38, '130,30,50', .35);
        felt(c, oval(0, -.44, .25, .17), '#EC7F95', { x: 0, y: -.44, r: .25, n: 90, stitch: '#FBD0D8', w: .018 });
        [-1, 1].forEach(function (s) { ell(c, s * .085, -.44, .04, .062, s * .15); fill(c, '#93354B'); });
      },
      mouth: function (c, o, time) {
        cheeks(c, o, time);
        var y = -.225, m = o.mood;
        if (m === 'surprise' || (m === 'yum' && Math.sin(time * 14) > 0)) { ell(c, 0, y + .02, .045, .048); fill(c, '#8C3448'); return; }
        thread(c, m === 'beurk' ? line([[-.11, y + .04], [-.05, y - .02, 0, y + .03], [.05, y + .08, .11, y + .02]])
          : m === 'happy' ? line([[-.11, y - .01], [0, y + .11, .11, y - .01]]) : line([[-.075, y], [0, y + .06, .075, y]]), '#8C3448', .022);
      } },
    /* frog */
    { id: 'menthe', name: 'Menthe', animal: 'grenouille', seed: 149, base: '#68C55E', fur: ['#A2E58E', '#3F9A40'], shade: '10,80,30', arm: '#72CB67', food: F.strawberry, feet: '#3F9E45', toes: '#1F6B2A', box: { x: -1.1, y: -1.4, w: 2.2, h: 2.55 }, seam: false,
      mark: function (c) { ell(c, 0, .5, .56, .62); fill(c, '#E4F5B6'); },
      top: function (c, rand) {
        [-1, 1].forEach(function (s) {
          var x = s * .39, y = -.93;
          ell(c, x, y, .265, .265); fill(c, '#68C55E');
          blob(c, x - .06, y - .09, .24, '230,255,200', .4);
          c.strokeStyle = 'rgba(20,90,30,.35)'; c.lineWidth = .018; c.beginPath(); c.arc(x, y, .262, Math.PI * .1, Math.PI * .9); c.stroke();
          c.beginPath(); c.arc(x, y, .262, Math.PI, TAU); c.stroke();
          hairs(c, rand, x, y, .262, .262, 110, '#72CB67');
          felt(c, oval(x, y, .17, .17), '#FBFDF2', { shadow: false, x: x, y: y, r: .17, n: 30, stitch: '#3F8A3A' });
        });
        [[-.16, -.62], [.16, -.62]].forEach(function (p) { ell(c, p[0] * .5, p[1], .018, .026, p[0]); fill(c, '#2F7A34'); });
      },
      eyes: { x: .39, y: -.93, sock: -.93, r: .085, big: .11, line: '#1C1210' },
      mouth: function (c, o, time) {
        var m = o.mood, y = -.47;
        c.fillStyle = 'rgba(240,95,110,' + (m === 'happy' || m === 'yum' ? .5 : .28) + ')';
        var p = m === 'yum' ? 1 + Math.sin(time * 14) * .18 : 1;
        [-1, 1].forEach(function (s) { ell(c, s * .52, -.4, .11 * p, .07 * p); c.fill(); });
        if (m === 'beurk') { thread(c, line([[-.34, y + .1], [-.18, y - .02, 0, y + .09], [.18, y + .2, .34, y + .06]]), '#1F5E2A', .026); return; }
        if (m === 'surprise') { ell(c, 0, y + .12, .08, .09); fill(c, '#7A2436'); return; }
        var open = m === 'happy' ? .19 : m === 'yum' ? .06 + Math.max(0, Math.sin(time * 14)) * .13 : 0;
        if (open) {
          c.beginPath(); c.moveTo(-.32, y); c.quadraticCurveTo(0, y + .14, .32, y); c.quadraticCurveTo(0, y + .14 + open * 1.8, -.32, y); fill(c, '#8C2C40');
          ell(c, 0, y + .075 + open * .7, .1, open * .26); fill(c, '#F27C8E');
        }
        thread(c, line([[-.36, y - .02], [0, y + .16, .36, y - .02]]), '#1F5E2A', .026);
        [-1, 1].forEach(function (s) { thread(c, line([[s * .385, y - .05], [s * .335, y + .01]]), '#1F5E2A', .022); });
      } },
    /* bear */
    { id: 'cannelle', name: 'Cannelle', animal: 'ours', seed: 151, base: '#96562F', fur: ['#BE7C4C', '#69371A'], shade: '55,20,5', arm: '#A05F36', food: F.honey, foodSize: 1.24, feet: '#E6BE93', toes: '#8A5A30',
      ears: function (c, rand, L) { roundEars(c, L, rand, .6, -.82, .23, '#E2AE84'); },
      mark: function (c) { ell(c, 0, .48, .5, .57); fill(c, '#D9A774'); },
      face: muzzle({ rx: .32, ry: .215, col: '#EFD0A8', edge: '#D4AA7C', noseCol: '#3E2016', nose: [.11, .07] }) },
    /* penguin */
    { id: 'glacon', name: 'Glaçon', animal: 'pingouin', seed: 157, base: '#27355F', fur: ['#4A5C92', '#141D3C'], shade: '5,10,35', arm: '#2E3E6E', wings: true, wingStitch: '#AFC0EE', rim: '#8FA2D8', food: F.cone, feet: '#F7931E', toes: '#B55F00', seam: false,
      mark: function (c) {
        shape([[0, -.68], [.1, -.9, .62, -.92, .62, -.46], [.62, -.24, .5, -.12, .56, .12], [.74, .5, .56, .93, 0, .93], [-.56, .93, -.74, .5, -.56, .12], [-.5, -.12, -.62, -.24, -.62, -.46], [-.62, -.92, -.1, -.9, 0, -.68]])(c);
        fill(c, '#FBFAF6');
      },
      top: function (c) { [[-.07, -1.1, -.4], [.04, -1.11, .1]].forEach(function (t) { thread(c, line([[0, -.96], [t[0], -1.04, t[0] + t[2] * .1, t[1] - .04]]), '#27355F', .055); }); },
      eyes: { x: .34, y: -.52, sock: -.517, r: .062, big: .08, line: '#1C1210' },
      mouth: beak({ w: .16, y: -.42 }) }
  ];

  LIST.forEach(function (L) {
    var mouth = L.mouth || function (c, o, time) {
      H.mouth(c, o, time);
      if (L.extra) L.extra(c, o);
    };
    B.cast[L.id] = { name: L.name, animal: L.animal, body: body(L), front: front(L), face: L.face, faceBox: L.faceBox, box: L.box, eyes: L.eyes, mouth: mouth };
  });
  B.cast.ids = LIST.map(function (L) { return L.id; });
})();
