/* Retrouvailles: sling Caramel across the felt until the magnet takes over.
   The physics (top part) is pure and fixed-step; tests/levels.mjs runs it in node. */
(function (root) {
  'use strict';
  var W = 360, H = 640, DT = 1 / 60, TAU = Math.PI * 2;
  var R = 30, MAGNET = 78, VMAX = 1250, DRAG = .9, FRICTION = 210, PULL = 150;

  var none = [];
  /* cushions [cx,cy,w,h], buttons [cx,cy,r], velcro [cx,cy,w,h], sliders [cx,cy,w,h,ampX,ampY,period s] */
  var LEVELS = [
    { coton: [180, 235], caramel: [180, 500] },
    { coton: [180, 160], caramel: [180, 530], cushions: [[180, 350, 150, 42]] },
    { coton: [80, 120], caramel: [80, 550], cushions: [[110, 410, 220, 38], [250, 250, 220, 38]] },
    { coton: [180, 290], caramel: [180, 565], cushions: [[180, 405, 170, 36], [80, 270, 36, 200], [280, 270, 36, 200]] },
    { coton: [180, 120], caramel: [180, 550], buttons: [[180, 230, 34], [105, 290, 30], [255, 290, 30], [180, 420, 30]] },
    { coton: [90, 120], caramel: [90, 560], cushions: [[115, 420, 230, 36], [255, 250, 210, 36]], buttons: [[315, 500, 28], [50, 320, 24]] },
    { coton: [180, 320], caramel: [180, 575], cushions: [[180, 445, 170, 34], [180, 195, 170, 34], [62, 320, 34, 150], [298, 320, 34, 150]], buttons: [[180, 75, 30]] },
    { coton: [90, 135], caramel: [90, 555], cushions: [[115, 345, 230, 38]], velcro: [[295, 345, 130, 90]] },
    { coton: [75, 95], caramel: [75, 575], cushions: [[115, 480, 230, 34], [245, 330, 230, 34], [115, 190, 230, 34]], velcro: [[295, 480, 120, 44]], buttons: [[45, 262, 24]] },
    { coton: [180, 130], caramel: [180, 560], cushions: [[35, 310, 70, 34], [325, 310, 70, 34], [180, 215, 130, 32]], sliders: [[180, 310, 150, 34, 60, 0, 7]], buttons: [[180, 440, 28]] },
    { coton: [180, 300], caramel: [180, 575], cushions: [[180, 425, 190, 34], [70, 300, 34, 160], [290, 300, 34, 160]], buttons: [[180, 185, 40]], velcro: [[45, 120, 90, 60], [315, 120, 90, 60]] },
    { coton: [180, 235], caramel: [180, 590], buttons: [[180, 125, 30], [276, 180, 30], [276, 292, 30], [84, 292, 30], [84, 180, 30]], cushions: [[180, 347, 170, 30], [65, 460, 130, 32], [295, 460, 130, 32]], sliders: [[180, 515, 80, 30, 40, 0, 7]] }
  ];

  function sliderAt(s, tick) {
    var a = Math.sin(tick * DT / s[6] * TAU);
    return [s[0] + s[4] * a, s[1] + s[5] * a, s[2], s[3]];
  }
  function bounce(st, nx, ny, e, min) {
    var vn = st.vx * nx + st.vy * ny;
    if (vn >= 0) return false;
    var out = -vn * e;
    if (min && out > 60) out = Math.max(out, min);
    st.vx += nx * (out - vn); st.vy += ny * (out - vn);
    return out > 40;
  }
  function cushion(st, c) {
    var cr = 16, hx = c[2] / 2 - cr, hy = c[3] / 2 - cr;
    var qx = Math.max(c[0] - hx, Math.min(c[0] + hx, st.x)), qy = Math.max(c[1] - hy, Math.min(c[1] + hy, st.y));
    var dx = st.x - qx, dy = st.y - qy, d = Math.hypot(dx, dy), min = R + cr;
    if (d >= min) return false;
    if (d < .001) { dx = 0; dy = st.y < c[1] ? -1 : 1; d = 1; }
    st.x = qx + dx / d * min; st.y = qy + dy / d * min;
    return bounce(st, dx / d, dy / d, .8);
  }
  function walls(st) {
    var hit = false;
    if (st.x < R) { st.x = R; hit = bounce(st, 1, 0, .78) || hit; }
    if (st.x > W - R) { st.x = W - R; hit = bounce(st, -1, 0, .78) || hit; }
    if (st.y < R) { st.y = R; hit = bounce(st, 0, 1, .78) || hit; }
    if (st.y > H - R) { st.y = H - R; hit = bounce(st, 0, -1, .78) || hit; }
    return hit;
  }
  /* one fixed step. st={x,y,vx,vy,tick}; returns 'win' | 'stop' | 'button' | 'cushion' | 'wall' | 'velcro' | '' */
  function step(L, st) {
    st.tick++;
    var sp = Math.hypot(st.vx, st.vy), ev = '', i;
    var stuck = false, vs = L.velcro || none;
    for (i = 0; i < vs.length; i++) if (Math.abs(st.x - vs[i][0]) < vs[i][2] / 2 && Math.abs(st.y - vs[i][1]) < vs[i][3] / 2) stuck = true;
    var ns = sp - (DRAG * sp + FRICTION + (stuck ? 4.2 * sp + 260 : 0)) * DT;
    if (ns <= 6 || st.tick - st.from > 600) { st.vx = st.vy = 0; return 'stop'; }
    st.vx *= ns / sp; st.vy *= ns / sp;
    st.x += st.vx * DT; st.y += st.vy * DT;
    if (stuck) ev = 'velcro';
    if (walls(st)) ev = 'wall';
    var cs = L.cushions || none;
    for (i = 0; i < cs.length; i++) if (cushion(st, cs[i])) ev = 'cushion';
    var ss = L.sliders || none;
    for (i = 0; i < ss.length; i++) if (cushion(st, sliderAt(ss[i], st.tick))) ev = 'cushion';
    var bs = L.buttons || none;
    for (i = 0; i < bs.length; i++) {
      var b = bs[i], dx = st.x - b[0], dy = st.y - b[1], d = Math.hypot(dx, dy) || 1, min = R + b[2];
      if (d < min) { st.x = b[0] + dx / d * min; st.y = b[1] + dy / d * min; /* lively for a few bounces only, so nothing can ping-pong for ever */
        var lively = st.kicks < 6;
        if (bounce(st, dx / d, dy / d, lively ? 1.08 : .7, lively ? 250 : 0)) { st.kicks++; ev = 'button'; } }
    }
    walls(st);
    if (Math.hypot(st.x - L.coton[0], st.y - L.coton[1]) < MAGNET) return 'win';
    return ev;
  }
  /* pull: the drag vector from the finger back to where it started, in field units */
  function launch(x, y, px, py, tick) {
    var len = Math.hypot(px, py) || 1, v = Math.min(1, len / PULL) * VMAX;
    return { x: x, y: y, vx: px / len * v, vy: py / len * v, tick: tick || 0, from: tick || 0, kicks: 0 };
  }
  function run(L, st, trace) {
    var path = trace ? [{ x: st.x, y: st.y }] : null, first = -1, ev = '';
    for (var n = 0; n < 900 && ev !== 'win' && ev !== 'stop'; n++) {
      ev = step(L, st);
      if (path) { path.push({ x: st.x, y: st.y }); if (first < 0 && (ev === 'wall' || ev === 'cushion' || ev === 'button')) first = path.length - 1; }
    }
    return { win: ev === 'win', x: st.x, y: st.y, tick: st.tick, path: path, bounce: first };
  }
  var Puzzle = { W: W, H: H, R: R, MAGNET: MAGNET, PULL: PULL, LEVELS: LEVELS, launch: launch, step: step, run: run, sliderAt: sliderAt };
  root.BoopiesPuzzle = Puzzle;

  var B = root.B;
  if (!B || !B.scene) return;

  /* ---------------- the game ---------------- */
  var ART = 42; /* drawn half height, in field units */
  var level, L, gained, launches, st, moving, rest, aim, tick, coton, caramel, pull, won, winT, hearts, view, layer, layerKey, bar, lvlBtn, countLbl, panelOpen;

  function data() {
    var d = B.store.get('retrouvailles', null);
    if (!d || typeof d !== 'object') d = {};
    d.best = d.best || {}; d.reached = B.clamp(d.reached | 0 || 1, 1, 12); d.current = B.clamp(d.current | 0 || 1, 1, d.reached);
    return d;
  }
  function elans(n) { return n + (n > 1 ? ' élans' : ' élan'); }
  function load(n) {
    var d = data(); level = n; d.current = n; B.store.set('retrouvailles', d);
    L = LEVELS[n - 1]; launches = 0; moving = false; aim = null; tick = 0; won = false; pull = null; winT = 0; hearts = []; layerKey = '';
    coton = B.life('coton'); caramel = B.life('caramel');
    coton.r = caramel.r = ART;
    coton.x = L.coton[0]; coton.y = L.coton[1]; caramel.x = L.caramel[0]; caramel.y = L.caramel[1];
    rest = { x: caramel.x, y: caramel.y };
    hud();
  }
  function hud() {
    lvlBtn.textContent = 'Niveau ' + level;
    lvlBtn.setAttribute('aria-label', 'Niveau ' + level + ', choisir un niveau');
    countLbl.textContent = elans(launches);
  }
  function layout() {
    var side = false, top = B.top, bottom = B.h - B.insets.bottom - 70;
    var s = Math.min((B.w - 12) / W, (bottom - top) / H);
    var tall = Math.min((B.w - 12) / W, (B.h - B.insets.top - B.insets.bottom - 16) / H);
    if ((B.w - W * tall) / 2 >= 160) { side = true; s = tall; top = B.insets.top + 8; bottom = B.h - B.insets.bottom - 8; }
    view = { s: s, x: (B.w - W * s) / 2, y: top + (bottom - top - H * s) / 2 };
    if (bar) {
      var z = bar.style;
      z.flexDirection = side ? 'column' : 'row'; z.alignItems = side ? 'flex-start' : 'center';
      z.left = side ? 'calc(10px + var(--sal))' : '0'; z.right = side ? 'auto' : '0';
    }
  }
  function field(p) { return { x: (p.x - view.x) / view.s, y: (p.y - view.y) / view.s }; }
  function screen(x, y) { return { x: view.x + x * view.s, y: view.y + y * view.s }; }

  /* ---- drawing the obstacles (cached) ---- */
  function rounded(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function drawCushion(c, x, y, w, h, colors) {
    c.save();
    c.fillStyle = 'rgba(0,20,26,.4)'; rounded(c, x - w / 2 + 3, y - h / 2 + 7, w, h, 16); c.fill();
    rounded(c, x - w / 2, y - h / 2, w, h, 16); c.fillStyle = colors[0]; c.fill(); c.save(); c.clip();
    /* quilted diamonds: puffs then stitched diagonals */
    var p = 26, i;
    c.fillStyle = 'rgba(255,245,220,.16)';
    for (var gx = x - w / 2; gx <= x + w / 2 + p; gx += p) for (var gy = y - h / 2; gy <= y + h / 2 + p; gy += p) {
      c.beginPath(); c.arc(gx - 2, gy - 2, 8, 0, TAU); c.fill();
    }
    c.strokeStyle = colors[1]; c.lineWidth = 1.6; c.setLineDash([4, 3]); c.beginPath();
    for (i = -h - w; i < w + h; i += p) {
      c.moveTo(x - w / 2 + i, y - h / 2); c.lineTo(x - w / 2 + i + h, y + h / 2);
      c.moveTo(x - w / 2 + i + h, y - h / 2); c.lineTo(x - w / 2 + i, y + h / 2);
    }
    c.stroke(); c.setLineDash([]);
    var g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    g.addColorStop(0, 'rgba(255,240,210,.3)'); g.addColorStop(.4, 'rgba(255,240,210,0)'); g.addColorStop(1, 'rgba(60,10,0,.35)');
    var g2 = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    var e = Math.min(.45, 22 / w);
    g2.addColorStop(0, 'rgba(60,10,0,.3)'); g2.addColorStop(e, 'rgba(60,10,0,0)'); g2.addColorStop(1 - e, 'rgba(60,10,0,0)'); g2.addColorStop(1, 'rgba(60,10,0,.3)');
    c.fillStyle = g; c.fillRect(x - w / 2, y - h / 2, w, h); c.fillStyle = g2; c.fillRect(x - w / 2, y - h / 2, w, h);
    c.restore();
    c.setLineDash([7, 5]); c.strokeStyle = '#F6EADB'; c.lineWidth = 1.8; rounded(c, x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 11); c.stroke();
    c.restore();
  }
  var BTN = [['#E9B44C', '#8C5A12'], ['#E5737B', '#8E2F3C'], ['#EFE3CC', '#8A7350']];
  function drawButton(c, x, y, r, col) {
    function disc(dx, dy, rr, fill) { c.beginPath(); c.arc(x + dx, y + dy, rr, 0, TAU); c.fillStyle = fill; c.fill(); }
    disc(3, 7, r, 'rgba(0,20,26,.4)'); disc(0, 0, r, col[0]);
    var g = c.createRadialGradient(x - r * .4, y - r * .45, 1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,20,0,.3)');
    disc(0, 0, r, g);
    disc(0, 1.5, r * .68, 'rgba(255,255,255,.35)'); disc(0, 0, r * .66, col[0]); disc(0, 0, r * .66, 'rgba(60,20,0,.12)');
    var o = r * .22;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { disc(q[0] * o, q[1] * o, r * .11, col[1]); });
    c.lineCap = 'round'; c.strokeStyle = '#17505A'; c.lineWidth = Math.max(2.5, r * .1);
    c.beginPath(); c.moveTo(x - o, y - o); c.lineTo(x + o, y + o); c.moveTo(x + o, y - o); c.lineTo(x - o, y + o); c.stroke();
  }
  function drawVelcro(c, v) {
    var x = v[0] - v[2] / 2, y = v[1] - v[3] / 2, w = v[2], h = v[3], k = 9;
    function rnd() { k = (k * 16807) % 2147483647; return k / 2147483647; }
    c.save(); rounded(c, x, y, w, h, 9); c.fillStyle = '#26323A'; c.fill(); c.clip();
    c.lineWidth = 1.2; c.lineCap = 'round';
    for (var i = 0; i < w * h / 16; i++) {
      var px = x + rnd() * w, py = y + rnd() * h;
      c.strokeStyle = rnd() < .5 ? 'rgba(200,214,220,.6)' : 'rgba(5,12,16,.8)';
      c.beginPath(); c.arc(px, py, 2.4, rnd() * TAU, rnd() * TAU + 3); c.stroke();
    }
    c.restore();
    c.save(); c.setLineDash([6, 5]); c.lineWidth = 2; c.strokeStyle = '#A9D8D4'; rounded(c, x + 4, y + 4, w - 8, h - 8, 6); c.stroke(); c.restore();
  }
  function buildLayer() {
    layerKey = [level, B.w, B.h, B.dpr].join();
    layer = layer || document.createElement('canvas');
    layer.width = Math.round(B.w * B.dpr); layer.height = Math.round(B.h * B.dpr);
    var c = layer.getContext('2d'); c.scale(B.dpr, B.dpr);
    B.fabric.draw(c, 'felt');
    c.translate(view.x, view.y); c.scale(view.s, view.s);
    /* the walls: a stitched hem around the field */
    c.setLineDash([11, 9]); c.lineCap = 'round'; c.lineWidth = 3;
    c.strokeStyle = 'rgba(0,20,26,.4)'; rounded(c, 0, 1.5, W, H, 22); c.stroke();
    c.strokeStyle = 'rgba(246,234,219,.75)'; rounded(c, 0, 0, W, H, 22); c.stroke();
    c.setLineDash([]);
    (L.velcro || []).forEach(function (v) { drawVelcro(c, v); });
    (L.cushions || []).forEach(function (q) { drawCushion(c, q[0], q[1], q[2], q[3], ['#C2533F', '#F2C9A0']); });
    (L.buttons || []).forEach(function (q, i) { drawButton(c, q[0], q[1], q[2], BTN[(i + level) % 3]); });
  }

  /* ---- play ---- */
  function aimVector() {
    if (!aim) return null;
    var dx = (aim.x0 - aim.x) / view.s, dy = (aim.y0 - aim.y) / view.s;
    return Math.hypot(dx, dy) < 18 ? null : { x: dx, y: dy };
  }
  function shoot(v) {
    st = launch(caramel.x, caramel.y, v.x, v.y, tick);
    moving = true; launches++; hud();
    caramel.sqv -= 3; caramel.feel('surprise', .5);
    B.sound.pop();
    B.tuto.done(1);
  }
  function capture() {
    moving = false; won = true; winT = 0;
    var side = caramel.x >= coton.x ? 1 : -1, dx = B.JOIN.dx * ART;
    if (coton.x + side * dx > W - 28 || coton.x + side * dx < 28) side = -side;
    pull = { x: caramel.x, y: caramel.y, tx: coton.x + side * dx, side: side };
    coton.feel('surprise', .6);
    var d = data(), b = d.best[level];
    if (!b || launches < b) d.best[level] = launches;
    if (level < 12) { d.reached = Math.max(d.reached, level + 1); d.current = level + 1; }
    B.store.set('retrouvailles', d);
    gained = B.collection.check();
  }
  function clac() {
    pull.done = true;
    B.sound.clac(Math.min(1, launches / 4 + .25)); B.sound.win();
    [coton, caramel].forEach(function (o) { o.sq = .18; o.sqv = 0; o.feel('happy', 0); });
    var x = (coton.x + caramel.x) / 2, y = coton.y - ART * .5;
    for (var i = 0; i < (B.reduced ? 3 : 10); i++) hearts.push({ x: x, y: y, vx: (Math.random() - .5) * 190, vy: -60 - Math.random() * 170, t: 0, s: 5 + Math.random() * 5 });
  }
  function winPanel() {
    panelOpen = true;
    B.tuto.stop();
    var best = data().best[level], last = level === 12;
    var buttons = last ? [
      { text: 'Choisir un niveau', primary: true, onClick: picker },
      { text: 'Recommencer', onClick: function () { panelOpen = false; load(12); } }
    ] : [
      { text: 'Suivant', primary: true, onClick: function () { panelOpen = false; load(level + 1); } },
      { text: 'Recommencer', onClick: function () { panelOpen = false; load(level); } }
    ];
    B.ui.panel({
      title: last ? 'Tous réunis.' : 'Retrouvés en ' + elans(launches) + '.',
      text: (last ? 'Retrouvés en ' + elans(launches) + '. ' : '') + 'Ton meilleur : ' + elans(best) + '.',
      content: gained.length ? B.collection.banner(gained) : null,
      buttons: buttons
    });
    /* leave the reunited pair in sight */
    var z = B.ui.root.lastChild.style;
    if (view.x >= 160) z.justifyContent = 'flex-end'; /* wide screen: beside the field */
    else z.alignItems = coton.y < H / 2 ? 'flex-end' : 'flex-start';
  }
  function picker() {
    var d = data(), grid = document.createElement('div'), close;
    panelOpen = true; aim = null;
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:12px 8px';
    LEVELS.forEach(function (x, i) {
      var n = i + 1, b = B.ui.button(String(n), function () { close(); panelOpen = false; load(n); }, '', grid);
      b.style.cssText = 'width:auto;padding:8px 0';
      if (n > d.reached) { b.disabled = true; b.style.opacity = '.4'; b.style.cursor = 'default'; }
      else if (d.best[n]) b.style.backgroundColor = '#FFD98A';
      b.setAttribute('aria-label', 'Niveau ' + n + (n > d.reached ? ', pas encore ouvert' : d.best[n] ? ', meilleur : ' + elans(d.best[n]) : ''));
    });
    close = B.ui.panel({ title: 'Les niveaux', content: grid, buttons: [{ text: 'Fermer', onClick: function () { panelOpen = false; if (won) load(level < 12 ? level + 1 : 12); } }] });
  }

  function aimGesture() {
    if (won || moving || panelOpen) return null;
    var dx = caramel.x - coton.x, dy = caramel.y - coton.y, d = Math.hypot(dx, dy) || 1;
    var from = screen(caramel.x, caramel.y);
    var to = screen(B.clamp(caramel.x + dx / d * 105, 0, W), B.clamp(caramel.y + dy / d * 105, 0, H + 40));
    return { from: from, to: to };
  }
  function steps() {
    return [
      { text: 'Pose ton doigt sur Caramel et tire en arrière.', gesture: aimGesture },
      { text: 'Vise Coton, puis lâche.', gesture: aimGesture }
    ];
  }

  B.scene('retrouvailles', {
    enter: function () {
      panelOpen = false;
      B.ui.topbar({ help: function () { panelOpen = false; load(1); B.tuto.run('retrouvailles', steps(), true); B.tuto.hint(aimGesture); } });
      bar = B.ui.el('div', 'bottom');
      lvlBtn = B.ui.button('', picker, 'small', bar);
      countLbl = B.ui.label('', 'small', bar); countLbl.setAttribute('role', 'status');
      B.ui.button('Recommencer', function () { load(level); }, 'small', bar);
      var d = data();
      load(B.store.get('tuto.retrouvailles', false) ? d.current : 1);
      layout();
      B.tuto.run('retrouvailles', steps());
      B.tuto.hint(aimGesture);
    },
    resize: function () { if (L) { layout(); layerKey = ''; } },
    exit: function () { bar = null; layer = null; aim = null; L = null; },
    update: function (dt) {
      tick++;
      coton.tick(dt); caramel.tick(dt);
      if (moving) {
        /* the slider clock is the launch clock, so the preview is exactly the path */
        var ev = step(L, st);
        caramel.x = st.x; caramel.y = st.y;
        caramel.rot += (B.clamp(st.vx / 900, -.4, .4) - caramel.rot) * .15;
        if (ev === 'cushion' || ev === 'wall') { B.sound.boing(); caramel.sqv += 2.2; }
        else if (ev === 'button') { B.sound.boing(); caramel.sqv += 3.5; caramel.wigv += 3; }
        else if (ev === 'velcro' && tick % 7 === 0) B.sound.tick();
        if (ev === 'stop') { moving = false; rest = { x: st.x, y: st.y }; }
        if (ev === 'win') capture();
      } else if (!won && L.sliders) {
        var push = { x: caramel.x, y: caramel.y, vx: 0, vy: 0 };
        L.sliders.forEach(function (s) { cushion(push, sliderAt(s, tick)); });
        walls(push); caramel.x = push.x; caramel.y = push.y;
      }
      if (!moving && !won) caramel.rot *= .85;
      if (pull) {
        winT += dt;
        var u = Math.min(1, winT / .3), k = u * u;
        caramel.x = pull.x + (pull.tx - pull.x) * k; caramel.y = pull.y + (coton.y - pull.y) * k;
        caramel.rot += (-pull.side * B.JOIN.lean - caramel.rot) * (u < 1 ? k : 1);
        coton.rot += (pull.side * B.JOIN.lean - coton.rot) * (u < 1 ? k : 1);
        if (u >= 1 && !pull.done) clac();
        if (winT > 1.5 && !panelOpen) winPanel();
      } else {
        var near = Math.hypot(caramel.x - coton.x, caramel.y - coton.y) < MAGNET + 70;
        if (near && moving) coton.mood = 'surprise'; else if (coton.mood === 'surprise' && !coton.moodT) coton.mood = 'calm';
      }
      var v = aimVector();
      if (v) { caramel.lookAt(caramel.x + v.x, caramel.y + v.y); coton.lookAt(caramel.x, caramel.y - 20); }
      else { caramel.lookAt(coton.x, coton.y - 20); coton.lookAt(caramel.x, caramel.y - 20); }
      for (var i = hearts.length - 1; i >= 0; i--) {
        var p = hearts[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt;
        if (p.t > 1.2) hearts.splice(i, 1);
      }
    },
    render: function (ctx) {
      if (layerKey !== [level, B.w, B.h, B.dpr].join()) buildLayer();
      ctx.drawImage(layer, 0, 0, B.w, B.h);
      ctx.save(); ctx.translate(view.x, view.y); ctx.scale(view.s, view.s);
      (L.sliders || []).forEach(function (s) {
        var q = sliderAt(s, moving ? st.tick : tick);
        B.fabric.stitch(ctx, [{ x: s[0] - s[4], y: s[1] - s[5] }, { x: s[0] + s[4], y: s[1] + s[5] }], { color: 'rgba(246,234,219,.45)', width: 3, dash: 3, gap: 9 });
        drawCushion(ctx, q[0], q[1], q[2], q[3], ['#D79A2B', '#FFF0C8']);
      });
      if (!won) {
        var pulse = B.reduced ? 0 : Math.sin(tick / 18);
        B.fabric.ring(ctx, coton.x, coton.y, MAGNET + pulse * 3, { color: 'rgba(246,234,219,' + (.75 + pulse * .2) + ')', dash: 10, gap: 8 });
      }
      var v = !moving && !won && aimVector();
      if (v) {
        var res = run(L, launch(caramel.x, caramel.y, v.x, v.y, tick), true), path = res.path;
        var len = [0], i;
        for (i = 1; i < path.length; i++) len.push(len[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y));
        var show = len[len.length - 1] * .55;
        if (res.bounce > 0) show = Math.max(show, len[res.bounce] + 45);
        var next = 14;
        ctx.lineCap = 'round';
        for (i = 1; i < path.length && len[i] <= show; i++) {
          if (len[i] < next) continue;
          next = len[i] + 17;
          var a = path[i - 1], b = path[i], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / d * 4.5, uy = (b.y - a.y) / d * 4.5;
          ctx.globalAlpha = 1 - .6 * len[i] / show;
          ctx.strokeStyle = 'rgba(0,20,26,.5)'; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(b.x - ux, b.y - uy + 2); ctx.lineTo(b.x + ux, b.y + uy + 2); ctx.stroke();
          ctx.strokeStyle = '#FFE9B8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.x - ux, b.y - uy); ctx.lineTo(b.x + ux, b.y + uy); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        /* the taut thread behind Caramel */
        var m = Math.min(1, PULL / Math.hypot(v.x, v.y));
        B.fabric.stitch(ctx, [{ x: caramel.x, y: caramel.y }, { x: caramel.x - v.x * m * .7, y: caramel.y - v.y * m * .7 }], { color: '#F6A6B2', width: 3, dash: 7, gap: 5 });
      }
      coton.draw(ctx); caramel.draw(ctx);
      hearts.forEach(function (p) { B.fabric.motif(ctx, 'heart', p.x, p.y, p.s, '#F6A6B2', 1, 3, Math.max(0, 1 - p.t / 1.2)); });
      ctx.restore();
    },
    down: function (p) {
      if (aim || moving || won || panelOpen) return;
      aim = { id: p.id, x0: p.x, y0: p.y, x: p.x, y: p.y };
    },
    move: function (p) {
      if (!aim || p.id !== aim.id) return;
      aim.x = p.x; aim.y = p.y;
      var v = aimVector();
      if (v && Math.hypot(v.x, v.y) > 40) B.tuto.done(0);
    },
    up: function (p) {
      if (!aim || p.id !== aim.id) return;
      aim.x = p.x; aim.y = p.y;
      var v = aimVector(), f = field(p);
      aim = null;
      if (p.cancel || moving || won) return;
      if (v) shoot(v);
      else if (Math.hypot(f.x - caramel.x, f.y - caramel.y) < ART * 1.3) { caramel.wigv += 4; caramel.sqv += 2; B.sound.squeak(); }
    },
    state: function () {
      var c = screen(coton.x, coton.y), m = screen(caramel.x, caramel.y);
      return { level: level, tick: tick, launches: launches, moving: moving, won: won, panel: panelOpen, tuto: B.tuto.step(), scale: view.s, field: { x: view.x, y: view.y }, coton: c, caramel: m, at: { x: caramel.x, y: caramel.y }, aiming: !!aim };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
