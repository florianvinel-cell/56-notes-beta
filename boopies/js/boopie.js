/* Boopies: drawing (cached plush sprites + live face) and magnet pair physics. */
(function () {
  'use strict';
  var B = window.B = window.B || {};
  var TAU = Math.PI * 2;

  var LOOK = {
    coton: { base: '#F3ECE8', cap: '#D9A98C', ear: '#D5A084', inner: '#EDA9A4', shade: '150,100,80', fur: ['#FFFFFF', '#DCCBC2'], arm: '#F6F0EC' },
    caramel: { base: '#E0A04E', cap: '#E0A04E', ear: '#7A4A36', inner: '#E59A92', shade: '110,52,10', fur: ['#F7CB86', '#B9772F'], arm: '#E9AE5E' }
  };

  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  /* egg in unit coords: half height 1, widest (0.8) in the lower third */
  function egg(c, k) {
    k = k || 1;
    c.beginPath();
    c.moveTo(0, -k);
    c.bezierCurveTo(.54 * k, -k, .8 * k, -.4 * k, .8 * k, .28 * k);
    c.bezierCurveTo(.8 * k, .75 * k, .48 * k, k, 0, k);
    c.bezierCurveTo(-.48 * k, k, -.8 * k, .75 * k, -.8 * k, .28 * k);
    c.bezierCurveTo(-.8 * k, -.4 * k, -.54 * k, -k, 0, -k);
    c.closePath();
  }
  function eggHalfWidth(y) { /* rough outline x for a given y */
    var t = y < .28 ? (y - .28) / 1.28 : (y - .28) / .72;
    return .8 * Math.sqrt(Math.max(0, 1 - t * t * (y < .28 ? 1 : 1)));
  }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }
  function fill(c, col) { c.fillStyle = col; c.fill(); }

  /* short pile: tiny strokes inside the current clip, flowing downward */
  function pile(c, rand, n, x0, y0, w, h, cols, len, alpha) {
    c.lineCap = 'round'; c.lineWidth = .009;
    for (var k = 0; k < cols.length; k++) {
      c.strokeStyle = cols[k]; c.globalAlpha = alpha; c.beginPath();
      for (var i = 0; i < n / cols.length; i++) {
        var x = x0 + rand() * w, y = y0 + rand() * h, a = Math.PI / 2 - x * .7 + (rand() - .5) * 1.1, l = len * (.5 + rand());
        c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  /* fuzzy rim: hairs poking out of a path given as point function */
  function fuzz(c, rand, pt, n, col, len) {
    c.strokeStyle = col; c.lineWidth = .009; c.lineCap = 'round'; c.globalAlpha = .6; c.beginPath();
    n = Math.round(n * 1.7); len *= .48;
    for (var i = 0; i < n; i++) {
      var p = pt(i / n + rand() * .004), a = p[2] + (rand() - .5) * 1.2, l = len * (.4 + rand());
      c.moveTo(p[0] - Math.cos(a) * .012, p[1] - Math.sin(a) * .012); c.lineTo(p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l);
    }
    c.stroke(); c.globalAlpha = 1;
  }
  function bez(a, b, c, d, t) { var u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; }
  var SEGS = [[0, -1, .54, -1, .8, -.4, .8, .28], [.8, .28, .8, .75, .48, 1, 0, 1], [0, 1, -.48, 1, -.8, .75, -.8, .28], [-.8, .28, -.8, -.4, -.54, -1, 0, -1]];
  function eggPoint(f) {
    f = f % 1; var i = Math.floor(f * 4), t = f * 4 - i, s = SEGS[i];
    var x = bez(s[0], s[2], s[4], s[6], t), y = bez(s[1], s[3], s[5], s[7], t);
    return [x, y, Math.atan2(y - .1, x * 1.4)];
  }
  function blob(c, x, y, r, col, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function seam(c, path, col) {
    c.lineCap = 'round';
    path(); c.strokeStyle = 'rgba(' + col + ',.28)'; c.lineWidth = .034; c.stroke();
    c.save(); c.translate(.018, .01); path(); c.strokeStyle = 'rgba(255,248,235,.4)'; c.lineWidth = .016; c.stroke(); c.restore();
    path(); c.setLineDash([.03, .045]); c.strokeStyle = 'rgba(' + col + ',.35)'; c.lineWidth = .014; c.stroke(); c.setLineDash([]);
  }

  function cordLoop(c) {
    /* white cord loop */
    c.lineCap = 'round';
    c.beginPath(); c.ellipse(.05, -1.09, .085, .13, .35, 0, TAU);
    c.strokeStyle = 'rgba(70,0,0,.25)'; c.lineWidth = .06; c.stroke();
    c.strokeStyle = '#F4EEE6'; c.lineWidth = .045; c.stroke();
    c.setLineDash([.02, .03]); c.strokeStyle = '#CFC3B6'; c.lineWidth = .02; c.stroke(); c.setLineDash([]);
  }
  function feet(c, col, line) {
    /* feet: little pink embroidered feet */
    [-1, 1].forEach(function (s) {
      c.save(); c.translate(s * .34, .86); c.rotate(-s * .22);
      blob(c, 0, .03, .2, '90,35,20', .25);
      c.fillStyle = col;
      ell(c, 0, .025, .13, .075); c.fill();
      for (var i = -1; i <= 1; i++) { ell(c, i * .075, -.045 + Math.abs(i) * .015, .038, .048, i * .35); c.fill(); }
      c.strokeStyle = line; c.lineWidth = .012; c.beginPath();
      for (var j = -4; j <= 4; j++) { c.moveTo(j * .024 - .012, .065); c.lineTo(j * .024 + .012, -.005); }
      c.stroke(); c.restore();
    });
  }

  /* ---- body layer: loop, ears, egg, patches, feet ---- */
  function paintBody(c, who) {
    var L = LOOK[who], rand = rng(who === 'coton' ? 11 : 29);
    cordLoop(c);
    /* ears, behind the head */
    [-1, 1].forEach(function (s) {
      c.save(); c.translate(s * .55, -.8); c.rotate(s * .62); c.scale(.8, .8);
      ell(c, 0, -.03, .185, .2); fill(c, L.ear);
      blob(c, s * .04, .08, .22, '50,15,5', .25);
      fuzz(c, rand, function (f) { var a = f * TAU; return [Math.cos(a) * .185, -.03 + Math.sin(a) * .2, a]; }, 110, L.ear, .035);
      ell(c, -s * .005, -.055, .1, .11); fill(c, L.inner);
      ell(c, -s * .005, -.055, .1, .11); c.setLineDash([.025, .03]); c.strokeStyle = 'rgba(120,50,45,.35)'; c.lineWidth = .012; c.stroke(); c.setLineDash([]);
      c.restore();
    });
    /* egg */
    c.save(); egg(c); fill(c, L.base); c.clip();
    var capPath, botPath;
    if (who === 'coton') {
      capPath = function () { c.beginPath(); c.moveTo(-.85, -.46); c.bezierCurveTo(-.45, -.82, .05, -.86, .3, -.62); c.bezierCurveTo(.55, -.38, .5, -.05, .9, .2); };
      botPath = function () { c.beginPath(); c.moveTo(-.85, .62); c.bezierCurveTo(-.4, .84, .3, .86, .85, .52); };
      capPath(); c.lineTo(.9, -1.1); c.lineTo(-.9, -1.1); c.closePath(); fill(c, L.cap);
      botPath(); c.lineTo(.9, 1.1); c.lineTo(-.9, 1.1); c.closePath(); fill(c, L.cap);
    }
    pile(c, rand, 3000, -.82, -1.02, 1.64, 2.04, L.fur, .023, .26);
    /* light top-left, shade bottom-right and along the edge */
    var g = c.createRadialGradient(-.3, -.42, .05, -.08, -.02, 1.22);
    g.addColorStop(0, 'rgba(255,253,245,.34)'); g.addColorStop(.42, 'rgba(255,250,240,0)');
    g.addColorStop(.74, 'rgba(' + L.shade + ',.08)'); g.addColorStop(1, 'rgba(' + L.shade + ',.42)');
    c.fillStyle = g; c.fillRect(-1, -1.1, 2, 2.2);
    if (who === 'coton') {
      seam(c, capPath, '130,75,55'); seam(c, botPath, '130,75,55');
      seam(c, function () { c.beginPath(); c.moveTo(.3, -.62); c.quadraticCurveTo(.2, -.86, .06, -1); }, '130,75,55');
    } else {
      seam(c, function () { c.beginPath(); c.moveTo(.02, -1); c.bezierCurveTo(-.04, -.4, .08, .4, .01, 1); }, '125,65,15');
    }
    /* faint pink patches */
    [[-.64, .34, .07, .16, .12], [.25, .66, .2, .085, -.55], [.66, .5, .055, .12, -.2]].forEach(function (p) {
      ell(c, p[0], p[1], p[2], p[3], p[4]); c.globalAlpha = who === 'coton' ? .42 : .28; fill(c, '#E8857F');
      c.setLineDash([.022, .03]); c.strokeStyle = '#B9605C'; c.lineWidth = .012; c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    });
    c.restore();
    fuzz(c, rand, function (f) {
      var p = eggPoint(f); return p;
    }, 380, who === 'coton' ? '#F6EEE9' : '#E6AC60', .038);
    if (who === 'coton') { /* tan hairs where the cap and base reach the edge */
      fuzz(c, rand, function (f) { return eggPoint((f * .33 + .9) % 1); }, 140, L.cap, .04);
      fuzz(c, rand, function (f) { return eggPoint(.42 + f * .2); }, 80, L.cap, .04);
    }
    feet(c, '#EEA9A6', '#C9706F');
  }

  /* ---- muzzle: small high white oval with satin nose ---- */
  var MY = -.47;
  function paintMuzzle(c) {
    var rand = rng(5);
    blob(c, .03, MY + .11, .37, '90,40,25', .46);
    var g = c.createRadialGradient(-.07, MY - .08, .02, 0, MY, .3);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(.7, '#FAF5F0'); g.addColorStop(1, '#E6D8CE');
    ell(c, 0, MY, .265, .172); c.fillStyle = g; c.fill();
    fuzz(c, rand, function (f) { var a = f * TAU; return [Math.cos(a) * .262, MY + Math.sin(a) * .17, a]; }, 170, '#FBF7F3', .038);
    c.save(); ell(c, 0, MY, .26, .168); c.clip(); pile(c, rand, 160, -.27, MY - .17, .54, .34, ['#FFFFFF', '#DDCFC6'], .03, .5); c.restore();
    /* nose */
    c.save(); ell(c, 0, MY - .055, .092, .056); fill(c, '#EE9C9F'); c.clip();
    c.strokeStyle = '#D56E77'; c.lineWidth = .011; c.beginPath();
    for (var i = -7; i <= 7; i++) { c.moveTo(i * .022 - .03, MY + .02); c.lineTo(i * .022 + .03, MY - .13); }
    c.stroke(); blob(c, -.03, MY - .08, .05, '255,235,235', .7); c.restore();
  }

  /* ---- front layer: food, arms, felt paws ---- */
  function broccoli(c, rand) {
    c.lineCap = 'round';
    c.save(); c.translate(-.05, .19); c.rotate(.42);
    c.beginPath(); c.moveTo(-.085, 0); c.lineTo(-.1, .24); c.quadraticCurveTo(0, .29, .1, .24); c.lineTo(.085, 0); c.closePath(); fill(c, '#9CC65A');
    c.setLineDash([.03, .028]); c.strokeStyle = '#6E9636'; c.lineWidth = .014; c.beginPath(); c.moveTo(-.02, .03); c.lineTo(-.03, .24); c.moveTo(.045, .03); c.lineTo(.055, .23); c.stroke(); c.setLineDash([]);
    c.restore();
    var tufts = [[0, -.14, .15], [-.17, -.04, .14], [.17, -.04, .14], [-.11, .12, .13], [.11, .12, .13], [0, .02, .18]];
    c.fillStyle = '#12592D'; tufts.forEach(function (t) { ell(c, t[0] + .014, t[1] + .022, t[2] * 1.07, t[2] * 1.07); c.fill(); });
    tufts.forEach(function (t) {
      ell(c, t[0], t[1], t[2], t[2]); fill(c, '#1F8A45');
      for (var i = 0; i < 46; i++) { /* boucle loops */
        var a = rand() * TAU, d = Math.sqrt(rand()) * t[2], x = t[0] + Math.cos(a) * d, y = t[1] + Math.sin(a) * d;
        var light = (x - t[0]) + (y - t[1]) < 0;
        c.strokeStyle = rand() < .3 ? '#14693A' : light ? '#46B56A' : '#1D7E3F'; c.lineWidth = .014;
        c.beginPath(); c.arc(x, y, .017 + rand() * .016, rand() * TAU, rand() * TAU + 4); c.stroke();
      }
    });
  }
  function seedShape(c) {
    c.beginPath(); c.moveTo(-.02, -.25);
    c.bezierCurveTo(.11, -.23, .24, .06, .22, .22); c.bezierCurveTo(.2, .39, -.18, .41, -.21, .23); c.bezierCurveTo(-.24, .05, -.12, -.24, -.02, -.25); c.closePath();
  }
  function seed(c, rand) {
    c.save(); c.translate(.0, .0); c.rotate(-.12);
    c.save(); c.translate(.015, .025); seedShape(c); fill(c, 'rgba(80,35,10,.3)'); c.restore();
    seedShape(c); fill(c, '#5C5563'); c.save(); c.clip();
    c.strokeStyle = '#F1EAE4'; c.lineCap = 'round';
    c.lineWidth = .055; c.beginPath(); c.moveTo(0, -.24); c.bezierCurveTo(.08, -.08, .13, .14, .1, .4); c.stroke();
    c.lineWidth = .04; c.beginPath(); c.moveTo(-.05, -.2); c.bezierCurveTo(-.14, -.02, -.16, .16, -.13, .38); c.stroke();
    pile(c, rand, 300, -.25, -.27, .5, .66, ['#8D8694', '#3E3845'], .035, .5);
    blob(c, -.09, -.08, .2, '255,250,255', .25); blob(c, .14, .3, .26, '30,20,40', .45);
    c.restore();
    c.setLineDash([.028, .032]); c.strokeStyle = 'rgba(240,232,225,.5)'; c.lineWidth = .012; seedShape(c); c.stroke(); c.setLineDash([]);
    c.restore();
  }
  function armPath(c, s) { /* from the flank toward the food */
    c.beginPath(); c.moveTo(s * .6, -.04); c.quadraticCurveTo(s * .55, .17, s * .31, .14);
  }
  function arm(c, s, L, rand) {
      c.lineCap = 'round';
      c.save(); c.translate(.005, .045); armPath(c, s); c.strokeStyle = 'rgba(' + L.shade + ',.2)'; c.lineWidth = .325; c.stroke();
      armPath(c, s); c.lineWidth = .27; c.stroke(); c.restore();
      armPath(c, s); c.strokeStyle = L.arm; c.lineWidth = .265; c.stroke();
      /* volume and pile along the arm */
      for (var i = 0; i < 200; i++) {
        var t = rand(), u = 1 - t, x = s * (u * u * .6 + 2 * u * t * .55 + t * t * .31), y = u * u * -.04 + 2 * u * t * .17 + t * t * .14;
        var a = rand() * TAU, d = Math.sqrt(rand()) * .13, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
        c.strokeStyle = L.fur[i % 2]; c.globalAlpha = .42; c.lineWidth = .011;
        c.beginPath(); c.moveTo(px, py); c.lineTo(px - s * .035, py + .012 + (rand() - .5) * .03); c.stroke(); c.globalAlpha = 1;
      }
      armPath(c, s); c.save(); c.translate(0, -.05); armPath(c, s); c.strokeStyle = 'rgba(255,255,250,.18)'; c.lineWidth = .09; c.stroke(); c.restore();
  }
  function paw(c, s) {
      /* pink felt paw with three toes */
      c.save(); c.translate(s * .27, .135); c.rotate(s * .12); c.scale(s, 1);
      c.beginPath();
      c.moveTo(.07, -.09); c.quadraticCurveTo(-.01, -.11, -.1, -.1); c.quadraticCurveTo(-.11, -.055, -.055, -.042);
      c.quadraticCurveTo(-.16, -.03, -.145, .012); c.quadraticCurveTo(-.11, .035, -.055, .022);
      c.quadraticCurveTo(-.12, .065, -.085, .1); c.quadraticCurveTo(-.02, .11, .07, .085); c.quadraticCurveTo(.11, 0, .07, -.09);
      c.closePath(); c.fillStyle = '#EDA5A5'; c.fill(); c.strokeStyle = '#C36E72'; c.lineWidth = .013; c.stroke();
      c.beginPath(); c.moveTo(.04, -.04); c.lineTo(-.07, -.075); c.moveTo(.04, 0); c.lineTo(-.1, -.005); c.moveTo(.04, .04); c.lineTo(-.06, .065);
      c.setLineDash([.022, .018]); c.stroke(); c.setLineDash([]); c.restore();
  }
  function paintFront(c, who, food) {
    var L = LOOK[who], rand = rng(who === 'coton' ? 41 : 53);
    if (food) (who === 'coton' ? broccoli : seed)(c, rand);
    [-1, 1].forEach(function (s) { arm(c, s, L, rand); paw(c, s); });
  }

  B.paintFood = { broccoli: function (c) { broccoli(c, rng(61)); }, seed: function (c) { seed(c, rng(67)); } };

  /* what js/cast.js builds its characters with */
  B.cast = {};
  B.plush = { rng: rng, egg: egg, eggPoint: eggPoint, ell: ell, fill: fill, blob: blob, pile: pile, fuzz: fuzz, seam: seam,
    cordLoop: cordLoop, feet: feet, arm: arm, paw: paw, mouth: mouth, MY: MY };

  /* ---- cache ---- */
  var cache = {}, BOX = { x: -1.1, y: -1.3, w: 2.2, h: 2.45 };
  /* each layer is cached at its own size: blitting empty pixels is what costs */
  var MUZZLE_BOX = { x: -.42, y: -.76, w: .86, h: .8 }, FRONT_BOX = { x: -.85, y: -.36, w: 1.7, h: 1.04 };
  function sprite(key, px, paint, box) {
    var k = key + px, s = cache[k];
    if (!s) {
      box = box || BOX;
      var cv = document.createElement('canvas');
      cv.width = Math.ceil(box.w * px); cv.height = Math.ceil(box.h * px);
      var c = cv.getContext('2d'); c.scale(px, px); c.translate(-box.x, -box.y); paint(c);
      s = cache[k] = { cv: cv, box: box, w: cv.width / px, h: cv.height / px };
    }
    return s;
  }
  function put(ctx, s) { ctx.drawImage(s.cv, s.box.x, s.box.y, s.w, s.h); }
  var shadowSprite;
  function shadow() {
    if (!shadowSprite) {
      shadowSprite = document.createElement('canvas'); shadowSprite.width = shadowSprite.height = 128;
      blob(shadowSprite.getContext('2d'), 64, 64, 64, '45,0,5', .6);
    }
    return shadowSprite;
  }

  /* ---- live face ---- */
  /* E: where the eyes are and how they are drawn (the hamsters' by default) */
  var EYES = { x: .375, y: -.515, sock: -.512, r: .056, big: .074, line: '#1C1210' };
  function eyes(c, o, E) {
    E = E || EYES;
    var mood = o.mood, lx = Math.max(-1, Math.min(1, o.look ? o.look.x : 0)) * .024, ly = Math.max(-1, Math.min(1, o.look ? o.look.y : 0)) * .02;
    [-1, 1].forEach(function (s) {
      var x = s * E.x + lx, y = E.y + ly, r = mood === 'surprise' ? E.big : E.r;
      ell(c, s * E.x, E.sock, E.r + .032, E.r + .022); c.fillStyle = 'rgba(120,55,30,.16)'; c.fill();
      if (E.ring) { ell(c, s * E.x, E.y, r * 1.45, r * 1.45); fill(c, E.ring); }
      c.strokeStyle = E.line; c.lineCap = 'round'; c.lineWidth = .03;
      if (mood === 'happy') { c.beginPath(); c.moveTo(x - .075, y + .025); c.quadraticCurveTo(x, y - .085, x + .075, y + .025); c.stroke(); return; }
      if (mood === 'sleep') { c.beginPath(); c.moveTo(x - .07, y); c.quadraticCurveTo(x, y + .055, x + .07, y); c.stroke(); return; }
      if (mood === 'beurk' && s === 1) { c.beginPath(); c.moveTo(x + .06, y - .045); c.lineTo(x - .05, y); c.lineTo(x + .06, y + .045); c.stroke(); return; }
      var open = 1 - Math.max(0, Math.min(1, o.blink || 0));
      if (open < .18) { c.beginPath(); c.moveTo(x - .06, y); c.lineTo(x + .06, y); c.stroke(); return; }
      if (E.iris) { /* coloured iris, black pupil */
        ell(c, x, y, r * 1.3, r * 1.3 * open); fill(c, E.iris);
        ell(c, x + lx * .5, y, r * .62, r * 1.08 * open); fill(c, '#140C0B');
      } else { ell(c, x, y, r, r * open); fill(c, '#140C0B'); }
      c.fillStyle = '#FFF'; ell(c, x - r * .35, y - r * .38 * open, r * .3, r * .3 * open); c.fill();
      c.globalAlpha = .6; ell(c, x + r * .35, y + r * .35 * open, r * .15, r * .15 * open); c.fill(); c.globalAlpha = 1;
    });
  }
  function mouth(c, o, time) {
    var m = o.mood, y = MY + .045;
    if (m === 'happy' || m === 'yum') {
      c.fillStyle = 'rgba(238,110,110,.3)';
      var p = m === 'yum' ? 1 + Math.sin(time * 14) * .18 : 1;
      [-1, 1].forEach(function (s) { ell(c, s * .46, -.35, .11 * p, .07 * p); c.fill(); });
    }
    c.strokeStyle = '#8C4A48'; c.lineWidth = .017; c.lineCap = 'round'; c.beginPath();
    c.moveTo(0, MY - .005); c.lineTo(0, y);
    if (m === 'beurk') { c.moveTo(-.1, y + .05); c.quadraticCurveTo(-.05, y - .01, 0, y + .045); c.quadraticCurveTo(.05, y + .1, .1, y + .035); c.stroke(); return; }
    c.moveTo(-.07, y + .02); c.quadraticCurveTo(-.035, y + .055, 0, y); c.quadraticCurveTo(.035, y + .055, .07, y + .02); c.stroke();
    if (m === 'surprise' || (m === 'yum' && Math.sin(time * 14) > 0)) { ell(c, 0, y + .065, .035, .04); fill(c, '#8C4A48'); }
  }

  B.drawBoopie = function (ctx, o) {
    var r = o.r, who = o.who || 'coton', mood = o.mood || 'calm';
    var dpr = B.dpr || window.devicePixelRatio || 1;
    var px = Math.min(520, Math.ceil(r * Math.min(dpr, 2) / 24) * 24);
    var belly = o.belly || 0, food = o.food !== false;
    ctx.save();
    ctx.translate(o.x, o.y);
    if (o.shadow !== false) ctx.drawImage(shadow(), -r * 1.02 + r * .12, r * .3, r * 2.04, r * 1.05);
    ctx.rotate(o.rot || 0);
    var br = o.breath || 0;
    ctx.scale(r * (o.sx || 1) * (1 + belly + br * .35), r * (o.sy || 1) * (1 + belly * .3 - br * .2));
    var C = B.cast[who]; /* the Boopies of js/cast.js bring their own layers */
    put(ctx, sprite('body-' + who, px, C ? C.body : function (c) { paintBody(c, who); }, C && C.box));
    var time = performance.now() / 1000;
    eyes(ctx, { mood: mood, blink: o.blink, look: o.look }, C && C.eyes);
    if (!C) { put(ctx, sprite('muzzle', px, paintMuzzle, MUZZLE_BOX)); mouth(ctx, { mood: mood }, time); }
    else {
      if (C.face) put(ctx, sprite('face-' + who, px, C.face, C.faceBox || MUZZLE_BOX));
      C.mouth(ctx, { mood: mood }, time);
    }
    put(ctx, sprite('front-' + who + food, px, C ? function (c) { C.front(c, food); } : function (c) { paintFront(c, who, food); }, FRONT_BOX));
    ctx.restore();
  };

  /* ---- geometry shared by the games ---- */
  var TEMPLE = { x: .69, y: -.48 }, LEAN = .19;
  var JOINX = TEMPLE.x * Math.cos(LEAN) - TEMPLE.y * Math.sin(LEAN); /* temple offset from centre, joined */
  var JOINY = TEMPLE.x * Math.sin(LEAN) + TEMPLE.y * Math.cos(LEAN);
  B.JOIN = { dx: JOINX * 2, lean: LEAN, templeY: JOINY };
  /* poses of a joined pair centred on cx,cy; leftWho is the one on the left */
  B.joinedPose = function (cx, cy, r, leftWho) {
    var other = leftWho === 'caramel' ? 'coton' : 'caramel';
    return [{ who: leftWho || 'coton', x: cx - JOINX * r, y: cy, r: r, rot: LEAN }, { who: other, x: cx + JOINX * r, y: cy, r: r, rot: -LEAN }];
  };
  B.temple = function (p, side) { /* side: 1 right, -1 left */
    var c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0), x = TEMPLE.x * side * p.r, y = TEMPLE.y * p.r;
    return { x: p.x + x * c - y * s, y: p.y + x * s + y * c };
  };
  B.hitBoopie = function (p, x, y) {
    var c = Math.cos(-(p.rot || 0)), s = Math.sin(-(p.rot || 0)), dx = x - p.x, dy = y - p.y;
    var lx = (dx * c - dy * s) / (p.r * .95), ly = (dx * s + dy * c) / (p.r * 1.15);
    return lx * lx + ly * ly <= 1;
  };

  /* blinking, breathing and impact springs for one character */
  B.life = function (who) {
    return {
      who: who, x: 0, y: 0, r: 80, rot: 0, sx: 1, sy: 1, breath: 0, blink: 0, mood: 'calm', look: { x: 0, y: 0 },
      t: Math.random() * 9, nextBlink: 1 + Math.random() * 3, moodT: 0, sq: 0, sqv: 0, wig: 0, wigv: 0,
      tick: function (dt) {
        this.t += dt; this.breath = Math.sin(this.t * 2.1) * .016;
        this.nextBlink -= dt;
        this.blink = this.nextBlink < 0 ? Math.sin(Math.min(1, -this.nextBlink / .16) * Math.PI) : 0;
        if (this.nextBlink < -.16) this.nextBlink = 1.5 + Math.random() * 3.5;
        this.sqv += (-this.sq * 260 - this.sqv * 13) * dt; this.sq += this.sqv * dt;
        this.wigv += (-this.wig * 220 - this.wigv * 9) * dt; this.wig += this.wigv * dt;
        this.sx = 1 - this.sq; this.sy = 1 + this.sq * .75;
        if (this.moodT > 0 && (this.moodT -= dt) <= 0) this.mood = 'calm';
      },
      feel: function (mood, secs) { this.mood = mood; this.moodT = secs || 0; },
      lookAt: function (x, y) {
        var dx = x - this.x, dy = y - (this.y - this.r * .5), d = Math.hypot(dx, dy) || 1;
        this.look.x += (dx / d - this.look.x) * .2; this.look.y += (dy / d - this.look.y) * .2;
      },
      draw: function (ctx) {
        var rot = this.rot; this.rot = rot + this.wig; B.drawBoopie(ctx, this); this.rot = rot;
      }
    };
  };

  /* ---- the magnet pair (home and Clac) ----
     opts: r, bounds() -> {x0,y0,x1,y1} for centres, onClac(x,y,dist), onPop(), onTap(body), onGrab(body), onRelease() */
  B.Pair = function (opts) {
    var P = this;
    P.opts = opts; P.r = opts.r;
    var who = opts.who || ['coton', 'caramel'];
    P.a = B.life(who[0]); P.b = B.life(who[1]);
    P.list = [P.a, P.b];
    P.list.forEach(function (o) { o.r = opts.r; o.vx = 0; o.vy = 0; o.held = null; });
    P.joined = true; P.flight = null; P.armed = false; P.maxSep = 0; P.hearts = [];
    P.place(0, 0);
  };
  var proto = B.Pair.prototype;
  proto.other = function (o) { return o === this.a ? this.b : this.a; };
  proto.place = function (cx, cy) {
    var p = B.joinedPose(cx, cy, this.r, 'coton');
    this.a.x = p[0].x; this.a.y = p[0].y; this.a.rot = p[0].rot;
    this.b.x = p[1].x; this.b.y = p[1].y; this.b.rot = p[1].rot;
    this.joined = true; this.flight = null;
  };
  proto.center = function () { return { x: (this.a.x + this.b.x) / 2, y: (this.a.y + this.b.y) / 2 }; };
  proto.resize = function (r) {
    this.r = r; this.a.r = this.b.r = r;
    var b = this.opts.bounds();
    if (this.joined) {
      var c = this.center(), half = JOINX * r;
      this.place(clamp(c.x, b.x0 + half, b.x1 - half), clamp(c.y, b.y0, b.y1));
    } else this.list.forEach(function (o) { o.x = clamp(o.x, b.x0, b.x1); o.y = clamp(o.y, b.y0, b.y1); });
  };
  function clamp(v, a, b) { return a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)); }
  /* distance between the two facing temples */
  proto.gap = function () {
    var a = this.a, b = this.b, side = a.x <= b.x ? 1 : -1;
    var p = B.temple(a, side), q = B.temple(b, -side);
    return Math.hypot(p.x - q.x, p.y - q.y);
  };
  proto.down = function (p) {
    var list = this.joined ? [this.a, this.b] : [this.b, this.a];
    var best = null;
    for (var i = 0; i < 2; i++) {
      var o = list[i];
      if (o.held !== null || !B.hitBoopie(o, p.x, p.y)) continue;
      if (!best || Math.hypot(p.x - o.x, p.y - o.y) < Math.hypot(p.x - best.x, p.y - best.y)) best = o;
    }
    if (!best) return false;
    best.held = p.id;
    best.grab = { dx: best.x - p.x, dy: best.y - p.y, px: p.x, py: p.y, x0: p.x, y0: p.y, t0: p.t, moved: 0, trail: [{ x: p.x, y: p.y, t: p.t }] };
    best.vx = best.vy = 0; best.sqv += 1.2;
    if (this.flight) { this.flight = null; this.armed = true; }
    if (this.opts.onGrab) this.opts.onGrab(best);
    return true;
  };
  proto.move = function (p) {
    var o = this.a.held === p.id ? this.a : this.b.held === p.id ? this.b : null;
    if (!o) return;
    var g = o.grab; g.px = p.x; g.py = p.y;
    g.moved = Math.max(g.moved, Math.hypot(p.x - g.x0, p.y - g.y0));
    g.trail.push({ x: p.x, y: p.y, t: p.t });
    while (g.trail.length > 2 && p.t - g.trail[0].t > 90) g.trail.shift();
  };
  proto.up = function (p) {
    var o = this.a.held === p.id ? this.a : this.b.held === p.id ? this.b : null;
    if (!o) return;
    var g = o.grab; o.held = null;
    var tap = g.moved < 10 && p.t - g.t0 < 260;
    var f = g.trail[0], dt = (p.t - f.t) / 1000;
    if (dt > .008 && !tap) {
      var vx = (p.x - f.x) / dt, vy = (p.y - f.y) / dt, v = Math.hypot(vx, vy), k = v > 1800 ? 1800 / v : 1;
      o.vx = vx * k; o.vy = vy * k;
    }
    if (tap) { o.wigv += o === this.a ? 4 : -4; o.sqv += 2; o.feel('surprise', .5); if (this.opts.onTap) this.opts.onTap(o); }
    if (!this.joined && this.a.held === null && this.b.held === null) this.fly();
    if (this.opts.onRelease) this.opts.onRelease(o);
  };
  proto.fly = function () {
    var a = this.a, b = this.b, r = this.r, bd = this.opts.bounds(), half = JOINX * r;
    var side = a.x <= b.x ? 1 : -1; /* 1: coton on the left */
    var d = this.gap();
    var T = .25 + Math.min(1, d / (r * 7)) * .45;
    /* thrown ones drag the meeting point along */
    var cx = (a.x + b.x) / 2 + (a.vx + b.vx) * .06, cy = (a.y + b.y) / 2 + (a.vy + b.vy) * .06;
    cx = clamp(cx, bd.x0 + half, bd.x1 - half); cy = clamp(cy, bd.y0, bd.y1);
    this.flight = {
      t: 0, T: T, dist: d, list: [a, b].map(function (o, i) {
        var s = (i === 0 ? -1 : 1) * side;
        return { o: o, x: o.x, y: o.y, rot: o.rot, vx: o.vx, vy: o.vy, tx: cx + s * half, ty: cy, trot: -s * LEAN };
      })
    };
    a.vx = a.vy = b.vx = b.vy = 0;
  };
  proto.clac = function (dist) {
    this.joined = true; this.flight = null; this.armed = false;
    var a = this.a, b = this.b, side = a.x <= b.x ? 1 : -1;
    var p = B.temple(a, side), q = B.temple(b, -side);
    var x = (p.x + q.x) / 2, y = (p.y + q.y) / 2;
    var power = .12 + Math.min(1, dist / (this.r * 6)) * .1;
    this.list.forEach(function (o) { o.sq = power; o.sqv = 0; o.feel('happy', 1.1); o.vx = o.vy = 0; });
    for (var i = 0; i < (B.reduced ? 2 : 6); i++) {
      this.hearts.push({ x: x, y: y - this.r * .15, vx: (i - (B.reduced ? .5 : 2.5)) * this.r * .42, vy: -this.r * (1.2 + Math.random()), t: 0, s: this.r * (.09 + Math.random() * .07) });
    }
    if (this.opts.onClac) this.opts.onClac(x, y, dist);
  };
  proto.update = function (dt) {
    var self = this, r = this.r, bd = this.opts.bounds(), a = this.a, b = this.b;
    this.list.forEach(function (o) { o.tick(dt); });
    var held = this.list.filter(function (o) { return o.held !== null; });
    function want(o) { return { x: clamp(o.grab.px + o.grab.dx, bd.x0, bd.x1), y: clamp(o.grab.py + o.grab.dy, bd.y0, bd.y1) }; }

    if (this.joined) {
      if (held.length) {
        var side = a.x <= b.x ? 1 : -1, pull, h = held[0], o = this.other(h), s = (h === a ? -1 : 1) * side;
        if (!this.anchor) this.anchor = this.center();
        var c = this.anchor, half = JOINX * r;
        var home = { x: c.x + s * half, y: c.y };
        var w = want(h), dx = w.x - home.x, dy = w.y - home.y, ox = 0, oy = 0;
        if (held.length === 2) { var w2 = want(o); ox = w2.x - (c.x - s * half); oy = w2.y - c.y; }
        pull = Math.hypot(dx - ox, dy - oy);
        if (pull > r * .55) {
          this.joined = false; this.anchor = null; this.armed = false;
          h.x = w.x; h.y = w.y; h.feel('surprise', .45); o.feel('surprise', .45); h.sqv -= 2.5; o.sqv += 2.5;
          o.wigv += s * 2.2;
          if (this.opts.onPop) this.opts.onPop();
        } else {
          var stretch = pull / (r * .55);
          h.x = home.x + dx * .38; h.y = home.y + dy * .38;
          o.x = c.x - s * half + dx * .07 + ox * .38; o.y = c.y + dy * .07 + oy * .38;
          h.rot = -s * (LEAN + stretch * .1); o.rot = s * (LEAN + stretch * .05);
          h.sy = 1 + stretch * .05; h.sx = 1 - stretch * .04;
        }
      } else {
        if (this.anchor) { this.anchor = null; }
        this.settle(dt, bd);
      }
    } else if (this.flight) {
      var fl = this.flight; fl.t += dt;
      var u = Math.min(1, fl.t / fl.T), k = Math.pow(u, 2.3), m = 1 - Math.pow(1 - u, 3);
      fl.list.forEach(function (f) {
        var carry = fl.T * u * Math.pow(1 - u, 2);
        f.o.x = clamp(f.x + (f.tx - f.x) * k + f.vx * carry, bd.x0, bd.x1);
        f.o.y = clamp(f.y + (f.ty - f.y) * k + f.vy * carry, bd.y0, bd.y1);
        f.o.rot = f.rot + (f.trot - f.rot) * m;
      });
      if (u >= 1) this.clac(fl.dist);
    } else {
      this.list.forEach(function (o) {
        var other = self.other(o);
        if (o.held !== null) {
          var w = want(o), vx = w.x - o.x;
          o.x += vx * Math.min(1, dt * 30); o.y += (w.y - o.y) * Math.min(1, dt * 30);
          o.rot += (clamp(vx / r * .5, -.35, .35) - o.rot) * .15;
        } else {
          o.x += o.vx * dt; o.y += o.vy * dt;
          var fr = Math.exp(-4 * dt); o.vx *= fr; o.vy *= fr;
          if (o.x < bd.x0 || o.x > bd.x1) { o.x = clamp(o.x, bd.x0, bd.x1); o.vx *= -.55; o.sqv += 2; }
          if (o.y < bd.y0 || o.y > bd.y1) { o.y = clamp(o.y, bd.y0, bd.y1); o.vy *= -.55; o.sqv -= 2; }
          o.rot += (clamp((other.x - o.x) / r * .09, -.24, .24) - o.rot) * .08; /* leans toward the other */
        }
      });
      if (held.length) {
        var g = this.gap();
        if (g > r * .5) this.armed = true;
        if (this.armed && g < r * .34) {
          /* clac while held: the free one comes to the held one */
          var hh = held[0], oo = this.other(hh), sd = (hh.x <= oo.x ? 1 : -1);
          var dist = this.maxSep;
          if (held.length === 1) { oo.x = hh.x + sd * JOINX * 2 * r; oo.y = hh.y; }
          else { var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; hh.x = mx - sd * JOINX * r; oo.x = mx + sd * JOINX * r; hh.y = oo.y = my; }
          oo.x = clamp(oo.x, bd.x0, bd.x1); hh.x = oo.x - sd * JOINX * 2 * r;
          hh.rot = sd * LEAN; oo.rot = -sd * LEAN;
          this.list.forEach(function (o) { if (o.held !== null) { o.grab.dx = o.x - o.grab.px; o.grab.dy = o.y - o.grab.py; } });
          this.anchor = this.center();
          this.clac(dist);
        }
      } else this.fly();
    }
    if (!this.joined) this.maxSep = Math.max(this.maxSep, this.gap()); else this.maxSep = 0;

    /* eyes: toward the finger, else toward each other */
    this.list.forEach(function (o) {
      var other = self.other(o);
      if (o.held !== null) o.lookAt(o.grab.px, o.grab.py);
      else if (held.length) o.lookAt(held[0].x, held[0].y - r * .5);
      else o.lookAt(other.x, other.y - r * .5);
    });
    for (var i = this.hearts.length - 1; i >= 0; i--) {
      var p = this.hearts[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += r * 2.2 * dt; p.vx *= .98;
      if (p.t > .9) this.hearts.splice(i, 1);
    }
  };
  proto.settle = function (dt, bd) {
    var a = this.a, b = this.b, r = this.r, side = a.x <= b.x ? 1 : -1;
    var c = this.center(), half = JOINX * r;
    c.x = clamp(c.x, bd.x0 + half, bd.x1 - half); c.y = clamp(c.y, bd.y0, bd.y1);
    var k = Math.min(1, dt * 18);
    a.x += (c.x - side * half - a.x) * k; b.x += (c.x + side * half - b.x) * k;
    a.y += (c.y - a.y) * k; b.y += (c.y - b.y) * k;
    a.rot += (side * LEAN - a.rot) * k; b.rot += (-side * LEAN - b.rot) * k;
  };
  proto.draw = function (ctx) {
    var order = this.a.held !== null ? [this.b, this.a] : [this.a, this.b];
    order.forEach(function (o) { o.draw(ctx); });
    this.hearts.forEach(function (p) {
      if (B.fabric) B.fabric.motif(ctx, 'heart', p.x, p.y, p.s * Math.min(1, p.t * 8), '#FBE3D6', 1, 3, Math.max(0, 1 - p.t / .9));
    });
  };
})();
