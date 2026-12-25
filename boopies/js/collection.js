/* The collection: who is unlocked, how, the page, and the "new Boopie" announcements. */
(function () {
  'use strict';
  var B = window.B;
  var HAMSTERS = { coton: { name: 'Coton', animal: 'hamster' }, caramel: { name: 'Caramel', animal: 'hamster' } };
  /* by: clac = clacs in all, level = Retrouvailles level won, snack = snacks eaten in all */
  var GROUPS = [
    { title: 'Les premiers', ids: [['coton'], ['caramel']] },
    { title: 'Clac !', by: 'clac', ids: [['praline', 100], ['reglisse', 200], ['guimauve', 400], ['biscotte', 800], ['meringue', 1600]] },
    { title: 'Retrouvailles', by: 'level', ids: [['noisette', 4], ['paprika', 6], ['chataigne', 8], ['minuit', 10], ['domino', 12]] },
    { title: 'Le goûter', by: 'snack', ids: [['citron', 50], ['truffe', 150], ['menthe', 300], ['cannelle', 500], ['glacon', 800]] }
  ];
  var ALL = [], RULE = {};
  GROUPS.forEach(function (g) { g.ids.forEach(function (d) { ALL.push(d[0]); if (g.by) RULE[d[0]] = { by: g.by, need: d[1] }; }); });
  function info(id) { return HAMSTERS[id] || B.cast[id]; }

  /* ---- storage, never trusted ---- */
  function num(v) { v = Number(v); return isFinite(v) && v > 0 ? Math.floor(v) : 0; }
  function known(list) {
    return (Array.isArray(list) ? list : []).filter(function (id, i, a) { return ALL.indexOf(id) >= 0 && a.indexOf(id) === i; });
  }
  function read() {
    var d = B.store.get('collection', null) || {};
    var owned = known(d.owned);
    ['caramel', 'coton'].forEach(function (id) { if (owned.indexOf(id) < 0) owned.unshift(id); });
    var mine = function (id) { return owned.indexOf(id) >= 0; };
    var pair = known(d.pair).filter(mine);
    if (pair.length !== 2) pair = ['coton', 'caramel'];
    return { owned: owned, unseen: known(d.unseen).filter(mine), pair: pair, last: pair.indexOf(d.last) >= 0 ? d.last : pair[1] };
  }
  function write(d) { B.store.set('collection', d); }

  function snacks() {
    var v = B.store.get('gouter.total', null);
    if (typeof v === 'number' && isFinite(v) && v >= 0) return v;
    v = num(B.store.get('gouter.best', 0)) + num(B.store.get('gouter.best2', 0)) + num(B.store.get('gouter.best3', 0));
    B.store.set('gouter.total', v);
    return v;
  }
  function progress() {
    var c = B.store.get('clac', null) || {}, r = B.store.get('retrouvailles', null) || {}, best = r.best || {};
    return {
      clac: num(c.total) || (Array.isArray(c.motifs) ? c.motifs.length : 0),
      reached: Math.min(12, num(r.reached) || 1), won: function (n) { return num(best[n]) > 0 || Math.min(12, num(r.reached)) > n; },
      snack: snacks()
    };
  }
  /* unlock what has been earned; returns the newcomers */
  function check() {
    var d = read(), p = progress();
    var gained = ALL.filter(function (id) {
      var u = RULE[id];
      if (!u || d.owned.indexOf(id) >= 0) return false;
      return u.by === 'clac' ? p.clac >= u.need : u.by === 'level' ? p.won(u.need) : p.snack >= u.need;
    });
    if (gained.length) { d.owned = d.owned.concat(gained); d.unseen = d.unseen.concat(gained); write(d); }
    return gained;
  }
  function goal(id, p) {
    var u = RULE[id];
    if (u.by === 'level') return { text: 'Réussis le niveau ' + u.need, part: Math.min(1, (p.reached - 1) / u.need) };
    var have = Math.min(p[u.by], u.need), what = u.by === 'clac' ? ' clacs' : ' en-cas';
    return { text: have.toLocaleString('fr-FR') + ' / ' + u.need.toLocaleString('fr-FR') + what, part: have / u.need };
  }
  /* the chosen one replaces whoever was chosen longest ago; false if already chosen */
  function choose(id) {
    var d = read();
    if (d.owned.indexOf(id) < 0 || d.pair.indexOf(id) >= 0) return false;
    d.pair[d.pair[0] === d.last ? 1 : 0] = id; d.last = id; write(d);
    return true;
  }

  /* ---- portraits: drawn once per size, then copied ---- */
  var made = {};
  function keyOf(cv, id, locked) { return [id, locked, cv.width, cv.height].join(); }
  function paint(cv, id, locked) {
    var w = cv.width, h = cv.height, key = keyOf(cv, id, locked), src = made[key];
    if (!src) {
      src = made[key] = document.createElement('canvas'); src.width = w; src.height = h;
      var x = src.getContext('2d'), r = Math.min(w / 2.6, h / 2.8), dpr = B.dpr || 1;
      var draw = document.createElement('canvas'); draw.width = w; draw.height = h;
      var y = draw.getContext('2d'); y.scale(dpr, dpr);
      B.drawBoopie(y, { who: id, x: w / 2 / dpr, y: r * 1.7 / dpr, r: r / dpr, shadow: false });
      if (!locked) x.drawImage(draw, 0, 0);
      else { /* a patch in the same cloth: darker hem, paler middle, running stitch */
        var tint = function (col) { y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = col; y.fillRect(0, 0, w, h); };
        tint('#C4A58C'); x.drawImage(draw, 0, 0);
        tint('#DCC5AE'); x.drawImage(draw, w * .035, r * 1.7 * .06, w * .93, h * .94);
        x.translate(w / 2, r * 1.7); x.scale(r, r);
        B.plush.egg(x, .8); x.setLineDash([.09, .09]); x.lineWidth = .045; x.strokeStyle = '#A8846A'; x.stroke();
      }
    }
    var c = cv.getContext('2d'); c.clearRect(0, 0, w, h); c.drawImage(src, 0, 0);
  }
  function portrait(w, h, parent) {
    var cv = document.createElement('canvas'), dpr = B.dpr || 1;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    cv.setAttribute('aria-hidden', 'true');
    if (parent) parent.appendChild(cv);
    return cv;
  }

  /* ---- announcements ---- */
  function sentence(ids) {
    var names = ids.map(function (id) { return info(id).name; }), last = names.pop();
    return (names.length ? 'Nouveaux Boopies\u00a0: ' + names.join(', ') + ' et ' + last : 'Nouveau Boopie\u00a0: ' + last) + '\u00a0!';
  }
  /* for the end panels of Retrouvailles and Goûter */
  function banner(ids) {
    var box = document.createElement('div'); box.className = 'unlock';
    var row = B.ui.el('div', 'faces', null, box), size = ids.length > 3 ? 40 : 52;
    ids.forEach(function (id) { paint(portrait(size, Math.round(size * 1.08), row), id); });
    B.ui.el('p', '', sentence(ids), box);
    return box;
  }
  /* Clac: a sewn label that never gets in the way */
  var toast = null, timer = 0;
  function announce(ids) {
    hide();
    toast = B.ui.el('div', 'toast label');
    paint(portrait(46, 50, toast), ids[0]);
    B.ui.el('p', '', sentence(ids), toast);
    B.ui.button('Voir', function () { B.go('collection'); }, 'small', toast);
    B.sound.win(); B.announce(sentence(ids));
    timer = setTimeout(hide, 5000);
  }
  function hide() {
    clearTimeout(timer);
    if (toast && toast.parentNode) toast.parentNode.removeChild(toast);
    toast = null;
  }

  B.collection = {
    total: ALL.length, check: check, choose: choose, banner: banner, announce: announce,
    count: function () { return read().owned.length; },
    unseen: function () { return read().unseen.length; },
    pair: function () { return read().pair; },
    addSnacks: function (n) { B.store.set('gouter.total', snacks() + num(n)); return check(); }
  };

  /* ---------------- the page ---------------- */
  var pair, stage, names, cards, jobs, news, beat = 0;

  function rect() { return stage.getBoundingClientRect(); }
  function radius() { var s = rect(); return B.clamp(Math.min((s.height - 30) * .36, s.width * .19), 30, 120); }
  function bounds() {
    var s = rect(), r = pair ? pair.r : radius();
    return { x0: s.left + r * .9, x1: s.right - r * .9, y0: s.top + r * 1.12, y1: s.bottom - r * 1.02 - 28 };
  }
  function place() {
    var s = rect(), y = s.top + (s.height - 28) / 2 + pair.r * .08;
    pair.place(s.left + s.width / 2, y);
    names.style.top = Math.min(s.height - 26, y - s.top + pair.r * 1.08) + 'px'; /* just under their feet */
  }
  function makePair() {
    var who = read().pair;
    pair = new B.Pair({
      r: radius(), bounds: bounds, who: who,
      onClac: function (x, y, d) { B.sound.clac(Math.min(1, d / (pair.r * 6))); },
      onPop: function () { B.sound.pop(); },
      onTap: function () { B.sound.squeak(); }
    });
    place();
    names.textContent = info(who[0]).name + ' et ' + info(who[1]).name;
  }
  function wiggle(el) { el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); }
  function select() {
    var chosen = read().pair;
    Object.keys(cards).forEach(function (id) {
      var el = cards[id];
      if (el.dataset.locked) return;
      el.setAttribute('aria-pressed', String(chosen.indexOf(id) >= 0));
    });
  }
  function card(id, mine, p, grid) {
    var b = B.ui.el('button', 'card' + (mine ? '' : ' locked'), null, grid), cv = portrait(94, 101, b);
    b.type = 'button';
    if (mine) {
      B.ui.el('b', '', info(id).name, b); B.ui.el('span', '', info(id).animal, b);
      if (news.indexOf(id) >= 0) B.ui.el('i', 'new', 'Nouveau', b);
    } else {
      var g = goal(id, p);
      b.dataset.locked = '1';
      B.ui.el('b', '', '?', b); B.ui.el('span', '', g.text, b);
      B.ui.el('em', '', null, B.ui.el('u', '', null, b)).style.width = Math.round(g.part * 100) + '%';
      b.setAttribute('aria-label', 'Boopie à débloquer : ' + g.text);
    }
    b.addEventListener('click', function () {
      B.sound.unlock();
      if (mine && choose(id)) {
        select(); makePair(); pair.clac(pair.r * 2);
        B.announce(names.textContent + ' joueront à Clac.');
      } else {
        wiggle(b);
        if (mine) { B.sound.squeak(); pair.list.forEach(function (o) { if (o.who === id) { o.wigv += 4; o.sqv += 2; o.feel('surprise', .5); } }); }
        else B.sound.boing();
      }
    });
    cards[id] = b;
    if (made[keyOf(cv, id, !mine)]) paint(cv, id, !mine); /* already drawn: a copy costs nothing */
    else jobs.push(function () { paint(cv, id, !mine); });
  }
  function build() {
    check();
    var d = read(), p = progress();
    news = d.unseen; cards = {}; jobs = [];
    d.unseen = []; write(d);
    B.ui.topbar();
    var root = B.ui.el('main', 'col');
    B.ui.el('h1', 'sr', 'Collection', root);
    stage = B.ui.el('div', 'col-stage', null, root);
    names = B.ui.el('p', 'col-names', '', stage);
    var side = B.ui.el('section', 'col-side', null, root);
    var list = B.ui.el('div', 'col-scroll', null, side);
    B.ui.el('p', 'col-help', 'Touche deux Boopies : ce sont eux qui joueront à Clac !', list);
    GROUPS.forEach(function (g) {
      B.ui.el('h2', '', g.title, list);
      var grid = B.ui.el('div', 'col-grid', null, list);
      g.ids.forEach(function (e) { card(e[0], d.owned.indexOf(e[0]) >= 0, p, grid); });
    });
    B.ui.button('Jouer à Clac !', function () { B.go('clac'); }, 'col-play', B.ui.el('div', 'col-foot', null, side));
    select();
  }

  B.scene('collection', {
    enter: function () { build(); makePair(); },
    resize: function () {
      if (!pair) return;
      pair.resize(radius()); place();
    },
    exit: function () { pair = null; jobs = []; cards = {}; },
    update: function (dt) {
      pair.update(dt);
      /* a few portraits per frame: the page opens at once */
      if (++beat % 2 && jobs.length) jobs.shift()(); /* canvas work is paid after the script: count, do not time */
    },
    render: function (ctx) { B.fabric.draw(ctx, 'fleece', 'red'); pair.draw(ctx); },
    down: function (p) { pair.down(p); },
    move: function (p) { pair.move(p); },
    up: function (p) { pair.up(p); },
    state: function () {
      var s = B.pairState(pair), d = read();
      s.pair = d.pair; s.owned = d.owned; s.pending = jobs.length;
      return s;
    }
  });

  check(); /* what was earned before the collection existed */
})();
