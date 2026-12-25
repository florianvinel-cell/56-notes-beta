/* Le goûter: broccoli and seeds fall on the joined pair. Sixty quiet seconds, nothing to lose. */
(function () {
  'use strict';
  var B = window.B, TAU = Math.PI * 2;
  var TIME = 60;
  /* fall and gap: seconds, from the start to the end of the round. duo: chance of one of each at once. sway: like a leaf, in r. */
  var LEVELS = [
    { name: 'Petite faim', text: 'Tout doucement.', fall: [3.4, 2.5], gap: [1.4, .95], duo: 0, sway: 0 },
    { name: 'Bon appétit', text: 'Plus vite, et parfois deux à la fois.', fall: [2.8, 2.1], gap: [1.15, .8], duo: .25, sway: 0 },
    { name: 'Grand festin', text: 'Ça tombe vite, et ça se balance.', fall: [2.4, 1.7], gap: [.95, .68], duo: .35, sway: 1 }
  ];
  var r, x0, x1, px, target, swapped, spin, a, b, snacks, bits, t, spawnT, scores, bellies, over, overT, finger, keys, wasTuto, lastKind, sinceHeart, lastX, clock, movedBy, level, sprites = {};

  function play() {
    var w = Math.min(B.w - B.insets.left - B.insets.right, Math.max(360, B.h * .75));
    var rr = B.clamp(Math.min(w * .15, B.h * .12), 34, 92);
    var mid = B.insets.left + (B.w - B.insets.left - B.insets.right) / 2;
    return { r: rr, x0: mid - w / 2, x1: mid + w / 2 };
  }
  function baseY() { return B.h - B.insets.bottom - r * 1.25; }
  function mouthY() { return baseY() - r * .4; }
  function half() { return B.JOIN.dx / 2 * r; }
  /* snacks keep a margin from the edges, and the pair may slide a little past them:
     either mouth can reach any snack without swapping sides */
  function lo() { return x0 + r * 1.6; }
  function hi() { return x1 - r * 1.6; }
  function clampX(x) { return B.clamp(x, lo() - r * .5, hi() + r * .5); }
  function left() { return swapped ? b : a; }
  function right() { return swapped ? a : b; }

  function sprite(kind) {
    var size = Math.ceil(r * 1.5 * B.dpr), key = kind + size;
    if (sprites[key]) return sprites[key];
    var c = document.createElement('canvas'); c.width = c.height = size;
    var x = c.getContext('2d'); x.scale(size, size); x.translate(.5, .5);
    if (kind === 'heart') B.fabric.motif(x, 'heart', 0, 0, .34, '#C4141B', 1, 3);
    else {
      x.shadowColor = 'rgba(70,20,0,.35)'; x.shadowBlur = size * .05; x.shadowOffsetY = size * .03;
      var tmp = document.createElement('canvas'); tmp.width = tmp.height = size;
      var y = tmp.getContext('2d'); y.translate(size / 2, size / 2); y.scale(size * 1.05, size * 1.05); y.translate(0, -.03);
      B.paintFood[kind](y);
      x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(tmp, 0, 0);
    }
    return (sprites[key] = c);
  }

  function reset() {
    snacks = []; bits = []; t = 0; spawnT = .5; scores = { broccoli: 0, seed: 0 }; bellies = { coton: 0, caramel: 0 };
    over = false; overT = 0; lastKind = ''; sinceHeart = 0; lastX = null; movedBy = 0;
    swapped = false; spin = 1;
    a.mood = b.mood = 'calm'; a.moodT = b.moodT = 0;
  }
  function spawn(kind, x, fall) {
    var top = -r * .4;
    snacks.push({ kind: kind, x: x, fx: x, sway: 0, y: top, vy: (mouthY() - top) / fall, vx: 0, rot: Math.random() * .8 - .4, spin: Math.random() * 1.2 - .6, phase: Math.random() * TAU, state: 'fall', t: 0 });
  }
  /* one snack at a time, or a duo one pair-width apart: everything can be caught */
  function nextSnack() {
    var u = Math.min(1, t / TIME), kind, L = LEVELS[level - 1];
    var fall = L.fall[0] + (L.fall[1] - L.fall[0]) * u, gap = L.gap[0] + (L.gap[1] - L.gap[0]) * u;
    var duo = t > 5 && Math.random() < L.duo;
    if (!duo && ++sinceHeart > 9 && Math.random() < .25) { kind = 'heart'; sinceHeart = 0; }
    else kind = Math.random() < (lastKind === 'broccoli' ? .3 : .7) ? 'broccoli' : 'seed';
    lastKind = kind;
    var l = lo(), w = hi() - l, x = l + Math.random() * w;
    if (lastX !== null) x = B.clamp(x, lastX - w * .6, lastX + w * .6);
    lastX = x;
    if (duo) { /* either way round: this is where swapping sides is needed */
      spawn('broccoli', x + (kind === 'broccoli' ? -1 : 1) * half(), fall);
      spawn('seed', x + (kind === 'broccoli' ? 1 : -1) * half(), fall);
      gap += .4;
    } else {
      spawn(kind, x, fall);
      if (L.sway && !B.reduced) snacks[snacks.length - 1].sway = (Math.random() < .5 ? -1 : 1) * L.sway;
    }
    spawnT = gap;
  }
  function crumbs(x, y, col, n) {
    for (var i = 0; i < (B.reduced ? 2 : n); i++) bits.push({ x: x, y: y, vx: (Math.random() - .5) * r * 4, vy: -r * (1 + Math.random() * 2.4), t: 0, s: r * (.05 + Math.random() * .06), col: col });
  }
  function eat(o, s) {
    var food = o.who === 'coton' ? 'broccoli' : 'seed';
    o.feel('yum', .8); o.sqv += 2.4;
    bellies[o.who] = Math.min(.15, bellies[o.who] + .009);
    if (s.kind === 'heart') return;
    scores[food]++;
    crumbs(s.x, mouthY(), food === 'broccoli' ? 'leaf' : 'star', 4);
  }
  function arrive(s) {
    var d = s.x - px, o = d < 0 ? left() : right();
    if (Math.abs(d) > half() + r * .82) return false;
    if (s.kind === 'heart') {
      eat(a, s); eat(b, s); scores.broccoli++; scores.seed++;
      crumbs(s.x, mouthY(), 'heart', 8); B.sound.munch(); B.sound.win();
    } else if (s.kind === (o.who === 'coton' ? 'broccoli' : 'seed')) {
      eat(o, s); B.sound.munch();
    } else {
      o.feel('beurk', .9); o.wigv += d < 0 ? -3 : 3;
      s.state = 'bounce'; s.t = 0; s.vy = -r * 5; s.vx = (d < 0 ? -1 : 1) * r * 2.6; s.spin = d < 0 ? -6 : 6;
      B.sound.beurk(); B.sound.boing();
      return true;
    }
    s.state = 'gone';
    return true;
  }
  function swap() {
    if (over) return;
    swapped = !swapped; spin = 0;
    a.sqv -= 2; b.sqv -= 2;
    B.sound.pop();
    B.tuto.done(2);
  }
  function end() {
    over = true; overT = 0; snacks = []; finger = null; keys = {};
    a.feel('happy', 0); b.feel('happy', 0);
    B.sound.win();
  }
  function bestKey(n) { return 'gouter.best' + (n > 1 ? n : ''); }
  function best0(n) { return B.store.get(bestKey(n), 0) | 0; }
  function picker() {
    var close, list = document.createElement('div');
    list.className = 'levels'; level = 0; reset();
    LEVELS.forEach(function (L, i) {
      var n = i + 1, best = best0(n), b = B.ui.button('', function () { close(); level = n; reset(); }, 'choice', list);
      B.ui.el('strong', '', n + '. ' + L.name, b);
      B.ui.el('span', '', L.text, b);
      if (best) B.ui.el('span', 'best', 'Record : ' + best, b);
    });
    close = B.ui.panel({ title: 'Quelle faim ?', content: list, buttons: [{ text: 'Retour', onClick: function () { B.go('home'); } }] });
  }
  function endPanel() {
    var total = scores.broccoli + scores.seed, best = best0(level), record = Math.max(total, best);
    var gained = B.collection.addSnacks(total); /* before the best is saved: the first total starts from the bests */
    B.store.set(bestKey(level), record);
    a.feel('sleep', 0); b.feel('sleep', 0);
    function n(v, one, many) { return v + ' ' + (v > 1 ? many : one); }
    var lines = document.createElement('div');
    B.ui.el('p', '', n(scores.broccoli, 'brocoli', 'brocolis') + ' et ' + n(scores.seed, 'graine', 'graines'), lines);
    B.ui.el('p', '', total > best && best ? 'Nouveau record : ' + total + ' !' : 'Record : ' + record, lines);
    if (gained.length) lines.appendChild(B.collection.banner(gained));
    B.announce('Bien mangé ! ' + lines.textContent);
    B.ui.panel({
      title: 'Bien mangé !', text: 'Niveau ' + level + ', ' + LEVELS[level - 1].name, content: lines,
      buttons: [
        { text: 'Encore', primary: true, onClick: reset },
        { text: 'Changer de niveau', onClick: picker },
        { text: 'Retour', onClick: function () { B.go('home'); } }
      ]
    });
  }

  /* ---- tutorial ---- */
  function tutoSnack() {
    for (var i = 0; i < snacks.length; i++) if (snacks[i].state === 'fall') return snacks[i];
    return null;
  }
  function steps() {
    var y = function () { return baseY() - r * 2.6; }; /* above them: the drawn hand hangs below */
    return [
      { text: 'Glisse ton doigt pour les déplacer.', gesture: function () { return { from: { x: px, y: y() }, to: { x: px > (x0 + x1) / 2 ? px - r * 2 : px + r * 2, y: y() } }; } },
      { text: 'Coton mange les brocolis, Caramel mange les graines.', gesture: function () {
        var s = tutoSnack(); if (!s) return null;
        var mouthOf = s.kind === 'broccoli' ? a : b, goal = clampX(s.x + (mouthOf === left() ? half() : -half()));
        return Math.abs(goal - px) < r * .5 ? null : { from: { x: px, y: y() }, to: { x: goal, y: y() } };
      } },
      { text: 'Touche l’écran : ils changent de côté.', gesture: function () { return { tap: { x: px, y: mouthY() - r * 2.2 } }; } }
    ];
  }
  var tutoNext, tutoGot;
  function tutoSpawn(dt) {
    if (B.tuto.step() !== 1 || tutoSnack()) return;
    if (tutoGot.broccoli && tutoGot.seed) return;
    if ((tutoNext -= dt) > 0) return;
    var kind = tutoGot.broccoli ? 'seed' : 'broccoli';
    spawn(kind, kind === 'broccoli' ? lo() : hi(), 5.2);
    tutoNext = .7;
  }
  function startTuto(force) {
    if (!B.tuto.run('gouter', steps(), force)) return;
    reset(); tutoNext = .2; tutoGot = {}; wasTuto = true;
  }

  function hintGesture() {
    if (over) return null;
    var y = baseY() - r * 2.6;
    return { from: { x: px, y: y }, to: { x: px > (x0 + x1) / 2 ? px - r * 2 : px + r * 2, y: y } };
  }
  function keydown(e) {
    if (over || document.querySelector('.veil')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = true; e.preventDefault(); }
    else if (e.key === ' ') {
      var el = e.target;
      if (el && el.tagName === 'BUTTON') { if (el.matches(':focus-visible')) return; el.blur(); }
      e.preventDefault(); if (!e.repeat) swap();
    }
  }
  function keyup(e) { delete keys[e.key]; }
  function blur() { keys = {}; }

  B.scene('gouter', {
    enter: function () {
      B.ui.topbar({ help: function () { startTuto(true); } });
      a = B.life('coton'); b = B.life('caramel');
      var p = play(); r = p.r; x0 = p.x0; x1 = p.x1; px = target = (x0 + x1) / 2;
      finger = null; keys = {}; clock = 0; wasTuto = false; level = 0;
      reset();
      window.addEventListener('keydown', keydown); window.addEventListener('keyup', keyup); window.addEventListener('blur', blur);
      startTuto(false);
      if (!wasTuto) picker();
      B.tuto.hint(hintGesture);
    },
    exit: function () {
      window.removeEventListener('keydown', keydown); window.removeEventListener('keyup', keyup); window.removeEventListener('blur', blur);
      snacks = []; bits = []; sprites = {};
    },
    resize: function () {
      if (!a) return;
      var p = play(), ow = x1 - x0, ox = x0, oh = mouthY();
      r = p.r; x0 = p.x0; x1 = p.x1;
      px = target = clampX(x0 + (px - ox) / ow * (x1 - x0));
      snacks.forEach(function (s) { var k = mouthY() / oh; s.x = x0 + (s.x - ox) / ow * (x1 - x0); s.fx = x0 + (s.fx - ox) / ow * (x1 - x0); s.y *= k; s.vy *= k; });
      sprites = {}; finger = null;
    },
    update: function (dt) {
      clock += dt;
      a.tick(dt); b.tick(dt);
      if (wasTuto && !B.tuto.active) { wasTuto = false; var keep = swapped; reset(); swapped = keep; if (!level) picker(); }
      if (finger && !finger.moving && clock - finger.t0 > .25) finger.moving = true;
      if (finger && finger.moving) target = clampX(finger.x);
      var dir = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
      if (dir) { target = clampX(px + dir * r * 2.2); movedBy += Math.abs(dir) * r * 8 * dt; }
      var before = px;
      px += (target - px) * Math.min(1, dt * 14);
      if (B.tuto.step() === 0 && (movedBy + (finger && finger.moving ? Math.abs(finger.x - finger.sx) : 0)) > 55) B.tuto.done(0);
      var vx = (px - before) / dt;
      if (spin < 1) spin = Math.min(1, spin + dt / .32);

      if (!over) {
        if (B.tuto.active) tutoSpawn(dt);
        else if (level) {
          t += dt;
          if ((spawnT -= dt) <= 0 && t < TIME - 3.2) nextSnack();
          if (t >= TIME) end();
        }
      } else if (overT >= 0 && (overT += dt) > 1) { overT = -1; endPanel(); }

      var floor = B.h - B.insets.bottom - r * .25;
      for (var i = snacks.length - 1; i >= 0; i--) {
        var s = snacks[i];
        if (s.state === 'fall') {
          s.y += s.vy * dt; s.rot += s.spin * dt * .35;
          if (s.sway) s.x = s.fx + s.sway * r * Math.sin(Math.min(1, Math.max(0, s.y / mouthY())) * TAU); /* back on its line at mouth height */
          if (!s.tried && s.y >= mouthY()) {
            s.tried = !arrive(s);
            if (s.state === 'gone' && B.tuto.step() === 1) {
              tutoGot[s.kind] = true;
              if (tutoGot.broccoli && tutoGot.seed) B.tuto.done(1);
            }
          }
          if (s.state === 'fall' && s.y >= floor) { s.y = floor; s.state = 'landed'; s.t = 0; }
        } else if (s.state === 'bounce') {
          s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += r * 14 * dt; s.rot += s.spin * dt;
          if (s.t > 1) s.state = 'gone';
        } else if (s.state === 'landed' && (s.t += dt) > 1.6) s.state = 'gone';
        if (s.state === 'gone') snacks.splice(i, 1);
      }
      for (var j = bits.length - 1; j >= 0; j--) {
        var q = bits[j]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += r * 7 * dt;
        if (q.t > .8) bits.splice(j, 1);
      }

      /* poses: the joined pair glides, leaning into the move */
      var u = B.reduced ? 1 : spin, arc = Math.cos(u * Math.PI), side = swapped ? 1 : -1;
      var lean = B.clamp(vx / (r * 30), -.14, .14);
      [[a, side], [b, -side]].forEach(function (q) {
        var o = q[0], s = q[1]; /* s: where it is heading */
        o.r = r; o.belly = bellies[o.who];
        o.x = px + s * half() * -arc * (1 + bellies[o.who]);
        var hop = Math.sin(u * Math.PI);
        o.y = baseY() - hop * r * (s < 0 ? .7 : .15);
        o.rot = -s * B.JOIN.lean * (u < 1 ? -arc : 1) + lean + (u < 1 ? s * u * TAU : 0);
        var near = null;
        for (var k = 0; k < snacks.length; k++) if (snacks[k].state === 'fall' && (!near || snacks[k].y > near.y)) near = snacks[k];
        if (near) o.lookAt(near.x, near.y); else o.lookAt(px, o.y - r * 3);
      });
    },
    render: function (ctx) {
      B.fabric.draw(ctx, 'gingham');
      /* time: a line of stitches sewing itself */
      if (!B.tuto.active) {
        var y = B.top + 6, l = B.insets.left + 14, w = B.w - B.insets.right - 14 - l, done = Math.min(1, t / TIME);
        B.fabric.stitch(ctx, [{ x: l, y: y }, { x: l + w, y: y }], { color: 'rgba(150,70,50,.28)', width: 3, dash: 3, gap: 9 });
        if (done > .002) B.fabric.stitch(ctx, [{ x: l, y: y }, { x: l + w * done, y: y }], { color: '#B4473B', width: 5, dash: 13, gap: 6 });
        ctx.fillStyle = '#7D2A20'; ctx.beginPath(); ctx.arc(l + w * done, y, 6, 0, TAU); ctx.fill();
      }
      var order = spin < 1 && !swapped ? [b, a] : [a, b];
      order.forEach(function (o) { o.draw(ctx); });
      snacks.forEach(function (s) {
        var size = r * 1.5, sway = s.state === 'fall' && !B.reduced ? Math.sin(clock * 2 + s.phase) * r * .05 : 0;
        ctx.save(); ctx.translate(s.x + sway, s.y); ctx.rotate(s.rot);
        ctx.globalAlpha = s.state === 'landed' ? Math.max(0, 1 - s.t / 1.6) : s.state === 'bounce' ? Math.max(0, 1 - s.t) : 1;
        ctx.drawImage(sprite(s.kind), -size / 2, -size / 2, size, size);
        ctx.restore();
      });
      bits.forEach(function (q) {
        B.fabric.motif(ctx, q.col, q.x, q.y, q.s * (q.col === 'heart' ? 1.5 : 1), q.col === 'leaf' ? '#1F8A45' : q.col === 'star' ? '#5C5563' : '#C4141B', 1, 3, Math.max(0, 1 - q.t / .8));
      });
    },
    down: function (p) {
      if (over) return;
      if (finger) { swap(); return; } /* one finger slides, another one taps */
      finger = { id: p.id, x: p.x, sx: p.x, sy: p.y, t: p.t, t0: clock, moving: false };
    },
    move: function (p) {
      if (!finger || p.id !== finger.id) return;
      finger.x = p.x;
      if (Math.hypot(p.x - finger.sx, p.y - finger.sy) >= 10) finger.moving = true;
    },
    up: function (p) {
      if (!finger || p.id !== finger.id) return;
      var tap = !p.cancel && !finger.moving && p.t - finger.t < 250;
      finger = null;
      if (tap) swap();
    },
    state: function () {
      return {
        t: t, over: over, level: level, tuto: B.tuto.step(), x: px, r: r, x0: x0, x1: x1, mouthY: mouthY(), baseY: baseY(), swapped: swapped,
        mouths: { coton: px + (swapped ? 1 : -1) * half(), caramel: px + (swapped ? -1 : 1) * half() },
        snacks: snacks.map(function (s) { return { kind: s.kind, x: s.x, fx: s.fx, y: s.y, vy: s.vy, state: s.state }; }),
        broccoli: scores.broccoli, seed: scores.seed, record: best0(level || 1), belly: [bellies.coton, bellies.caramel]
      };
    }
  });
})();
