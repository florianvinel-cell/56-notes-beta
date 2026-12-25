/* Home: title, the two live Boopies (same magnet as Clac), three games. */
(function () {
  'use strict';
  var B = window.B, pair = null, stage = null;
  function rect() { return stage.getBoundingClientRect(); }
  function bounds() {
    var s = rect(), r = pair ? pair.r : 60;
    return { x0: Math.max(r * .85, s.left), x1: Math.min(B.w - r * .85, s.right), y0: s.top + r * 1.05, y1: s.bottom - r * .98 };
  }
  function radius() { var s = rect(); return B.clamp(Math.min(s.height * .36, s.width * .22), 34, 130); }
  var GAMES = [['clac', 'Clac !', 'Écarte-les, puis lâche.'], ['retrouvailles', 'Retrouvailles', 'Lance l’un vers l’autre.'], ['gouter', 'Le goûter', 'À chacun son en-cas.']];

  B.scene('home', {
    enter: function () {
      var root = B.ui.el('main', 'home');
      var head = B.ui.el('header', '', null, root);
      B.ui.el('h1', '', 'Boopies', head);
      B.ui.el('p', '', 'Deux hamsters inséparables.', head);
      stage = B.ui.el('div', 'stage', null, root);
      var nav = B.ui.el('nav', 'menu', null, root);
      GAMES.forEach(function (g) {
        var btn = B.ui.button('', function () { B.go(g[0]); }, '', nav);
        B.ui.el('b', '', g[1], btn); B.ui.el('span', '', g[2], btn);
      });
      B.ui.mute(root);
      var owned = B.collection.count(), unseen = B.collection.unseen();
      var entry = B.ui.button('', function () { B.go('collection'); }, 'small col-entry', root);
      B.ui.el('b', '', 'Collection', entry); B.ui.el('span', '', owned + '/' + B.collection.total, entry);
      if (unseen) B.ui.el('i', 'dot', null, entry);
      entry.setAttribute('aria-label', 'Collection, ' + owned + ' Boopies sur ' + B.collection.total + (unseen ? ', du nouveau' : ''));
      pair = new B.Pair({
        r: radius(), bounds: bounds,
        onClac: function (x, y, d) { B.sound.clac(Math.min(1, d / (pair.r * 6))); },
        onPop: function () { B.sound.pop(); },
        onTap: function () { B.sound.squeak(); }
      });
      var s = rect(); pair.place(s.left + s.width / 2, s.top + s.height / 2);
      B.tuto.hint(function () {
        var o = pair.a, f = { x: o.x, y: o.y };
        return { from: f, to: { x: f.x - pair.r * .7, y: f.y + pair.r * .4 } };
      });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (B.sceneName() === 'home') B.scene.homeResize(); });
    },
    resize: function () {
      if (!pair) return;
      var s = rect();
      pair.resize(radius());
      if (pair.joined) pair.place(s.left + s.width / 2, s.top + s.height / 2);
    },
    exit: function () { pair = null; },
    update: function (dt) { pair.update(dt); },
    render: function (ctx) { B.fabric.draw(ctx, 'fleece', 'red'); pair.draw(ctx); },
    down: function (p) { pair.down(p); },
    move: function (p) { pair.move(p); },
    up: function (p) { pair.up(p); },
    state: function () { return pairState(pair); }
  });
  function pairState(P) {
    return { joined: P.joined, flying: !!P.flight, r: P.r, a: { x: P.a.x, y: P.a.y, rot: P.a.rot }, b: { x: P.b.x, y: P.b.y, rot: P.b.rot } };
  }
  B.pairState = pairState;
  B.scene.homeResize = function () { if (!pair) return; var s = rect(); pair.resize(radius()); if (pair.joined) pair.place(s.left + s.width / 2, s.top + s.height / 2); };
})();
