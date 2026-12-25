/* Interactive tutorial inside the game, with a drawn felt hand; idle hints. */
(function () {
  'use strict';
  var B = window.B = window.B || {};
  var T = B.tuto = { active: false };
  var steps = null, game = '', cur = -1, ticking = 0, pending = false, clock = 0, idle = 0, touching = 0, hintFn = null, hintT = 0, fade = 0;

  function el(id) { return document.getElementById(id); }
  function show() {
    var p = el('tuto-text'); p.classList.remove('ticked'); p.textContent = steps[cur].text; el('tuto').hidden = false; clock = 0; idle = 2;
  }
  function finish() {
    if (game) B.store.set('tuto.' + game, true);
    T.active = false; steps = null; cur = -1; ticking = 0; el('tuto').hidden = true; el('tuto-text').textContent = '';
    idle = 0;
  }
  T.run = function (id, list, force) {
    if (!force && B.store.get('tuto.' + id, false)) return false;
    game = id; steps = list; cur = 0; ticking = 0; pending = false; T.active = true; show(); return true;
  };
  T.step = function () { return T.active ? cur : -1; };
  T.done = function (i) {
    if (!T.active) return;
    if (ticking > 0) { if (i === cur + 1) pending = true; return; }
    if (i !== cur) return;
    ticking = .9; el('tuto-text').classList.add('ticked'); B.sound.tick();
  };
  T.hint = function (fn) { hintFn = fn; idle = 0; hintT = 0; };
  T.stop = function () { T.active = false; steps = null; cur = -1; hintFn = null; hintT = 0; touching = 0; idle = 0; el('tuto').hidden = true; };
  T.touch = function (down) { touching = Math.max(0, touching + (down ? 1 : -1)); idle = 0; hintT = 0; };

  document.addEventListener('DOMContentLoaded', function () {
    el('tuto-skip').addEventListener('click', function () { B.sound.unlock(); B.sound.tick(); finish(); });
  });

  T.update = function (dt) {
    if (B.held() === 0) touching = 0;
    clock += dt; if (!touching) idle += dt;
    if (T.active) {
      if (ticking > 0 && (ticking -= dt) <= 0) {
        cur++;
        if (cur >= steps.length) finish();
        else { show(); if (pending) { pending = false; T.done(cur); } }
      }
    } else if (hintFn && !touching && !document.querySelector('.veil')) {
      if (hintT > 0) { if ((hintT -= dt) <= 0) idle = 0; }
      else if (idle > 6) { hintT = 3.6; clock = 0; }
    }
  };

  /* hand: fingertip at (0,0), cream felt with running stitch */
  function hand(ctx, x, y, press, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(-.38); ctx.scale(press, press);
    function shape() {
      ctx.beginPath();
      ctx.moveTo(-11, 8); ctx.bezierCurveTo(-12, -4, 12, -4, 11, 8); ctx.lineTo(11, 36);
      ctx.bezierCurveTo(16, 30, 25, 33, 25, 41); ctx.bezierCurveTo(30, 37, 38, 40, 38, 48);
      ctx.bezierCurveTo(46, 44, 51, 50, 50, 58); ctx.bezierCurveTo(50, 82, 40, 98, 18, 98);
      ctx.bezierCurveTo(-4, 98, -12, 86, -28, 62); ctx.bezierCurveTo(-34, 50, -22, 42, -11, 56); ctx.closePath();
    }
    ctx.save(); ctx.translate(5, 9); shape(); ctx.fillStyle = 'rgba(30,0,0,.3)'; ctx.fill(); ctx.restore();
    shape(); ctx.fillStyle = '#F6EADB'; ctx.fill(); ctx.strokeStyle = '#3B1A14'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.translate(8, 50); ctx.scale(.85, .9); ctx.translate(-8, -50);
    shape(); ctx.setLineDash([5, 5]); ctx.strokeStyle = '#B4473B'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.restore();
  }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function play(ctx, g) {
    var P = 2.2, u = (clock % P) / P, a = Math.min(1, u / .12, (1 - u) / .12);
    if (g.tap || g.release) {
      var at = g.tap || g.release, down = u > .3 && u < .5;
      if (g.tap) {
        if (u > .34 && u < .75) { ctx.globalAlpha = 1 - (u - .34) / .41; B.fabric.ring(ctx, at.x, at.y, 14 + (u - .34) * 80, { dash: 7, gap: 7 }); ctx.globalAlpha = 1; }
        hand(ctx, at.x, at.y, down ? .9 : 1, a);
      } else { /* lift off */
        var l = ease(Math.max(0, Math.min(1, (u - .3) / .5)));
        B.fabric.ring(ctx, at.x, at.y, 18 + l * 16, { dash: 7, gap: 7 });
        hand(ctx, at.x + l * 22, at.y + l * 34, .9 + l * .15, a);
      }
      return;
    }
    var f = g.from, t = g.to, m = ease(Math.max(0, Math.min(1, (u - .2) / .5)));
    B.fabric.stitch(ctx, [f, t], { width: 4, dash: 8, gap: 10 });
    B.fabric.stitch(ctx, [{ x: t.x - 6, y: t.y - 6 }, { x: t.x + 6, y: t.y + 6 }], { width: 4, dash: 20, gap: 1 });
    B.fabric.stitch(ctx, [{ x: t.x + 6, y: t.y - 6 }, { x: t.x - 6, y: t.y + 6 }], { width: 4, dash: 20, gap: 1 });
    if (B.reduced) {
      var second = u > .5, v = (u * 2) % 1;
      hand(ctx, second ? t.x : f.x, second ? t.y : f.y, 1, Math.min(1, v / .25, (1 - v) / .25));
    } else hand(ctx, f.x + (t.x - f.x) * m, f.y + (t.y - f.y) * m, u > .14 && u < .78 ? .92 : 1.04, a);
  }
  T.render = function (ctx) {
    var g = null;
    if (T.active) {
      if (ticking > 0) return;
      var fn = steps[cur].gesture; g = fn && fn();
      if (g && !g.release && (touching || idle < 2)) g = null;
    } else if (hintT > 0 && hintFn && !touching) g = hintFn();
    if (g) play(ctx, g);
  };
})();
