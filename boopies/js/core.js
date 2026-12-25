/* Shared API (global B, classic scripts)
 * SCENES  B.scene(name,{enter(),exit(),update(dt),render(ctx),down(p),move(p),up(p),resize(),state()}); B.go(name).
 *   Names: home, clac, retrouvailles, gouter, collection. Canvas is in CSS px (B.w, B.h, B.dpr); render must paint the whole screen.
 *   enter() builds its HTML; B.go() clears B.ui.root and the tuto itself. resize() is called after enter and on resize.
 * INPUT   p={id,x,y,t(ms)}; pointercancel/blur/panel all arrive as up(p) with p.cancel. B.held() = number of pointers down.
 * HELPERS B.clamp(v,a,b), B.reduced, B.store.get(key,def)/set(key,val) (prefix "boopies."), B.insets {top,right,bottom,left},
 *   B.top = y below the top bar, B.announce(text).
 * UI      B.ui.root; B.ui.el(tag,cls,text,parent); B.ui.button(text,onClick,cls,parent); B.ui.label(text,cls,parent);
 *   B.ui.topbar({help:fn}) = Retour, "?", Son; B.ui.mute(parent);
 *   B.ui.panel({title,text,content:node,buttons:[{text,primary,onClick,keep}]}) -> close(). Buttons close unless keep.
 * TUTO    B.tuto.run(gameId,steps,force) : runs if never seen (or force). step={text,gesture:()=>({from:{x,y},to:{x,y}})
 *   | {tap:{x,y}} | {release:{x,y}} | null}. B.tuto.done(i) completes step i (ignored unless current or next).
 *   B.tuto.step() = current index or -1; B.tuto.active (freeze timers while true). B.tuto.hint(fn gesture) = idle hand after 6 s.
 * SOUND   B.sound.clac(0..1), pop(), squeak(), boing(), munch(), beurk(), tick(), win(), muted, setMuted(bool).
 * BOOPIE  B.drawBoopie(ctx,{who,x,y,r(half height),rot,sx,sy,look:{x,y -1..1},blink 0..1,mood,belly,food,shadow,breath})
 *   moods: calm happy yum beurk surprise sleep. B.life(who) = object with tick(dt), feel(mood,secs), lookAt(x,y), draw(ctx),
 *   springs sqv (squash) and wigv (wiggle). B.joinedPose(cx,cy,r,leftWho) -> [left,right]; B.JOIN={dx (centre distance / r),lean};
 *   B.temple(pose,side ±1); B.hitBoopie(pose,x,y); new B.Pair({r,bounds,onClac,onPop,onTap,onGrab,onRelease}).
 * CAST   js/cast.js adds B.cast[id] (name, animal, layers); ids work wherever who does. B.Pair takes who:[left,right].
 * COLLECT B.collection = {check() -> newly unlocked ids, pair(), choose(id), count(), unseen(), addSnacks(n), announce(ids),
 *   banner(ids)}; store keys collection, gouter.total.
 * FABRIC  B.fabric.draw(ctx,kind,variant) kind: fleece(red|green|mustard|night)|felt|gingham (cached);
 *   motif(ctx,type,x,y,size,color,progress,seed,alpha) types heart star flower leaf paw; stitch(ctx,points,{color,width,dash,gap,close});
 *   ring(ctx,x,y,r,opts); tickMark(ctx,x,y,s,progress).
 */
(function () {
  'use strict';
  var B = window.B = window.B || {};
  var scenes = {}, current = null, name = '', pointers = {};

  B.clamp = function (v, a, b) { return a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)); };
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  B.reduced = !!(mq && mq.matches);
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { B.reduced = mq.matches; });

  var memory = {};
  B.store = {
    get: function (k, def) {
      try { var v = localStorage.getItem('boopies.' + k); if (v !== null) return JSON.parse(v); } catch (e) { /* blocked */ }
      return k in memory ? memory[k] : def;
    },
    set: function (k, v) { memory[k] = v; try { localStorage.setItem('boopies.' + k, JSON.stringify(v)); } catch (e) { /* blocked */ } }
  };

  B.announce = function (t) { var el = document.getElementById('announce'); el.textContent = ''; setTimeout(function () { el.textContent = t; }, 30); };

  /* ---- HTML helpers ---- */
  var ui = B.ui = {};
  ui.el = function (tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    (parent || ui.root).appendChild(e);
    return e;
  };
  ui.button = function (text, onClick, cls, parent) {
    var b = ui.el('button', 'label ' + (cls || ''), text, parent);
    b.type = 'button';
    b.addEventListener('click', function (e) { B.sound.unlock(); B.sound.tick(); onClick(e); });
    return b;
  };
  ui.label = function (text, cls, parent) { return ui.el('div', 'label ' + (cls || ''), text, parent); };
  ui.mute = function (parent, cls) {
    var b = ui.button('', function () { B.sound.setMuted(!B.sound.muted); sync(); }, 'small mute ' + (cls || ''), parent);
    function sync() { b.textContent = B.sound.muted ? 'Son coupé' : 'Son'; b.setAttribute('aria-pressed', String(B.sound.muted)); b.setAttribute('aria-label', B.sound.muted ? 'Remettre le son' : 'Couper le son'); }
    sync(); return b;
  };
  ui.topbar = function (o) {
    var bar = ui.el('div', 'topbar');
    ui.button('Retour', function () { B.go('home'); }, 'small back', bar);
    if (o && o.help) ui.button('?', o.help, 'small help', bar).setAttribute('aria-label', 'Revoir le tutoriel');
    ui.mute(bar);
    return bar;
  };
  ui.panel = function (o) {
    releaseAll();
    var veil = ui.el('div', 'veil'), p = ui.el('div', 'panel', null, veil), first = null;
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', o.title || '');
    if (o.title) ui.el('h2', '', o.title, p);
    if (o.text) ui.el('p', '', o.text, p);
    if (o.content) p.appendChild(o.content);
    function close() { if (veil.parentNode) veil.parentNode.removeChild(veil); }
    (o.buttons || []).forEach(function (d) {
      var b = ui.button(d.text, function () { if (!d.keep) close(); if (d.onClick) d.onClick(); }, d.primary ? 'primary' : '', p);
      if (d.primary || !first) first = b;
    });
    if (first && !first.classList.contains('primary') && o.content) first = o.content.querySelector('button:not([disabled])') || first;
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
    B.announce((o.title || '') + ' ' + (o.text || ''));
    return close;
  };

  /* ---- scenes ---- */
  B.scene = function (n, s) { scenes[n] = s; };
  B.go = function (n) {
    if (!scenes[n]) return;
    releaseAll();
    if (current && current.exit) current.exit();
    if (B.tuto) B.tuto.stop();
    ui.root.textContent = '';
    name = n; current = scenes[n];
    if (current.enter) current.enter();
    if (current.resize) current.resize();
  };
  B.sceneName = function () { return name; };
  window.__boopies = {
    scene: function () { return name; },
    state: function () { return current && current.state ? current.state() : {}; },
    go: function (n) { B.go(n); }
  };

  /* ---- input ---- */
  B.held = function () { return Object.keys(pointers).length; };
  function pt(e) { return { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }; }
  function end(p) {
    if (!pointers[p.id]) return;
    delete pointers[p.id];
    if (B.tuto) B.tuto.touch(false);
    if (current && current.up) current.up(p);
  }
  function releaseAll() {
    Object.keys(pointers).forEach(function (k) { var p = pointers[k]; end({ id: p.id, x: p.x, y: p.y, t: performance.now(), cancel: true }); });
  }

  B.resize = function () {
    var c = B.canvas;
    B.w = window.innerWidth; B.h = window.innerHeight;
    B.dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(B.w * B.dpr); c.height = Math.round(B.h * B.dpr);
    c.style.width = B.w + 'px'; c.style.height = B.h + 'px';
    B.ctx.setTransform(B.dpr, 0, 0, B.dpr, 0, 0);
    var s = getComputedStyle(B.probe);
    B.insets = { top: parseFloat(s.paddingTop) || 0, right: parseFloat(s.paddingRight) || 0, bottom: parseFloat(s.paddingBottom) || 0, left: parseFloat(s.paddingLeft) || 0 };
    B.top = B.insets.top + 66;
    if (current && current.resize) current.resize();
  };

  B.start = function () {
    ui.root = document.getElementById('ui');
    var c = B.canvas = document.getElementById('game');
    B.ctx = kontra.init(c).context;
    B.probe = document.body.appendChild(document.createElement('div'));
    B.probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:var(--sat) var(--sar) var(--sab) var(--sal)';
    c.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      e.preventDefault(); B.sound.unlock();
      try { c.setPointerCapture(e.pointerId); } catch (x) { /* synthetic */ }
      var p = pointers[e.pointerId] = pt(e);
      if (B.tuto) B.tuto.touch(true);
      if (current && current.down) current.down(p);
    });
    c.addEventListener('pointermove', function (e) {
      if (!pointers[e.pointerId]) return;
      var p = pointers[e.pointerId] = pt(e);
      if (current && current.move) current.move(p);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { c.addEventListener(n, function (e) { var p = pt(e); p.cancel = n === 'pointercancel'; end(p); }); });
    c.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('touchmove', function (e) { if (e.target === c) e.preventDefault(); }, { passive: false });
    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', releaseAll);
    window.addEventListener('resize', B.resize);
    window.addEventListener('orientationchange', B.resize);
    B.resize();
    B.go('home');
    kontra.GameLoop({
      blur: true, clearCanvas: false,
      update: function (dt) { if (current && current.update) current.update(dt); B.tuto.update(dt); },
      render: function () {
        B.ctx.setTransform(B.dpr, 0, 0, B.dpr, 0, 0);
        if (current && current.render) current.render(B.ctx);
        B.tuto.render(B.ctx);
      }
    }).start();
  };
})();
