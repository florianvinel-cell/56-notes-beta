// Le socle des lieux peints, avec PixiJS (2D) : la peinture, les images communes, l'affichage.
// Un lieu = un fichier dans lieux/, qui s'inscrit avec Peint.lieux.<nom> = async A => scene. Voir LISEZMOI.md.
// Chaque lieu est peint une seule fois au démarrage, touche par touche, sur quelques couches.
// Ensuite le téléphone n'a plus qu'à faire glisser ces images : c'est ce qui les rend légères.
// Repère : l'écran fait 1000 unités de haut et V de large, le zéro horizontal est au milieu.
const Peint = (() => {
  const { hasard, borne, mele, doux, bruit, fbm, crete, phaseLune } = Commun;
  let P, R, W = 1, H = 1, V = 1000, S = 1, SP = 1, ratio = 1, gpu = false, cours = null, base = null, progres = () => {}; const scenes = {}, lieux = {};
  const hx = h => [h >> 16 & 255, h >> 8 & 255, h & 255], entre = (a, b, t) => [mele(a[0], b[0], t), mele(a[1], b[1], t), mele(a[2], b[2], t)];
  const num = c => (borne(c[0], 0, 255) << 16) | (borne(c[1], 0, 255) << 8) | borne(c[2], 0, 255);

  // ---------- la peinture ----------
  function toile(w, h, k = 1) { const s = Math.min(SP * k, 4096 / w, 4096 / h), c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); const x = c.getContext('2d'); x.scale(s, s); x.lineCap = 'round'; x.lineJoin = 'round'; return { c, x, w, h }; }
  const image = (t, ax = .5, ay = 0) => { const s = new P.Sprite(P.Texture.from(t.c)); s.anchor.set(ax, ay); s.setSize(t.w, t.h); s.k0 = s.scale.x; return s; };
  // le pinceau : des touches de couleur posées au hasard, chacune demande sa couleur et sa direction à l'endroit où elle tombe
  function* touchesG(x, { z, couv = 1.4, l, e, ang, coul, r, j = 9, courbe = .18, sous = 0 }) {
    if (sous) for (let b = z[1]; b < z[3]; b += sous) { for (let a = z[0]; a < z[2]; a += sous) { const c = coul(a + sous / 2, b + sous / 2); if (c) { x.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; x.fillRect(a, b, sous + 1, sous + 1); } } yield; } // la sous-couche, pour qu'aucun trou ne se voie
    const n = Math.min(16000, couv * (z[2] - z[0]) * (z[3] - z[1]) / ((l[0] + l[1]) * (e[0] + e[1]) / 4)) | 0;
    for (let i = 0; i < n; i++) { if (!(i & 63)) yield; const px = mele(z[0], z[2], r()), py = mele(z[1], z[3], r()), c = coul(px, py); if (!c) continue; const g = ang(px, py) + (r() - .5) * .3, L = mele(l[0], l[1], r()) / 2, dx = Math.cos(g) * L, dy = Math.sin(g) * L, d = (r() - .5) * 2 * j, q = (r() - .5) * 2 * courbe;
      x.strokeStyle = `rgba(${c[0] + d | 0},${c[1] + d * .9 | 0},${c[2] + d * .8 | 0},${c[3] === undefined ? .8 : c[3]})`; x.lineWidth = mele(e[0], e[1], r()); x.beginPath(); x.moveTo(px - dx, py - dy); x.quadraticCurveTo(px - dy * q, py + dx * q, px + dx, py + dy); x.stroke(); } }
  // Chaque façon de peindre existe deux fois : « …G » s'arrête souvent, pour peindre par petites tranches pendant que l'image bouge ; l'autre va d'un trait.
  const dun = g => { let r; while (!(r = g.next()).done); return r.value; };
  const touches = (x, o) => dun(touchesG(x, o)), cielPeint = o => dun(cielPeintG(o)), massif = o => dun(massifG(o));

  // un ciel peint, qui tourne doucement autour de la lune
  function* cielPeintG({ w, h, hor = h, haut, mil, bas, voiles = [], lune, graine = 1, etoiles = 1, chaud = [255, 226, 170], tourne = 1 }) {
    const t = toile(w, h), x = t.x, r = hasard(graine), A = hx(haut), B = hx(mil), C = hx(bas), g = x.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, `rgb(${A})`); g.addColorStop(.6, `rgb(${B})`); g.addColorStop(1, `rgb(${C})`); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const coul = (px, py) => { const v = borne(py / hor); let c = v < .6 ? entre(A, B, v / .6) : entre(B, C, (v - .6) / .4); const n = fbm(px * .0021 + graine, py * .0043, 3); voiles.forEach(([co, f, s], i) => { const m = doux(s, s + .34, fbm(px * .0017 + i * 9 + graine, py * .0036 + i * 5, 3)) * f; c = entre(c, hx(co), m); }); c = entre(c, [c[0] * 1.35, c[1] * 1.3, c[2] * 1.28], borne(.5 + n * 1.6)); if (lune) { const d = Math.hypot(px - lune[0], py - lune[1]); c = entre(c, chaud, .5 * Math.exp(-d / 46) + .2 * Math.exp(-d / 170)); } return [...c, .62]; };
    const ang = (px, py) => { let a = fbm(px * .0015 + 3, py * .0026 + graine, 2) * 2.3; if (lune) { const dx = px - lune[0], dy = py - lune[1], d = Math.hypot(dx, dy), k = tourne * Math.exp(-d * d / 52000), b = Math.atan2(dy, dx) + Math.PI / 2; a = Math.atan2(mele(Math.sin(2 * a), Math.sin(2 * b), k), mele(Math.cos(2 * a), Math.cos(2 * b), k)) / 2; } return a; }; // angles doublés : une touche n'a pas de sens, seulement une direction ; sans cela, les cercles se pincent en forme d'œil
    yield* touchesG(x, { sous: 14, z: [0, 0, w, h], couv: 1.6, l: [60, 130], e: [12, 26], ang, coul, r, j: 6 }); yield* touchesG(x, { z: [0, 0, w, h], couv: 1.1, l: [26, 64], e: [4, 10], ang, coul, r, j: 10 }); yield* touchesG(x, { z: [0, 0, w, h], couv: .22, l: [16, 44], e: [1.2, 2.6], ang, coul: (a, b) => { const c = coul(a, b); return [c[0] * 1.35 + 10, c[1] * 1.3 + 9, c[2] * 1.25 + 10, .5]; }, r });
    const n = w * hor / 2600 * etoiles | 0; for (let i = 0; i < n; i++) { const px = r() * w, py = Math.pow(r(), 1.25) * hor * .92, m = r(), k = m > .97 ? 3 : m > .82 ? 1.9 : .8 + r() * .5, c = r() > .75 ? '255,214,150' : r() > .6 ? '196,214,255' : '255,246,226'; if (lune && Math.hypot(px - lune[0], py - lune[1]) < 70) continue; if (k > 1.5) { const q = x.createRadialGradient(px, py, 0, px, py, k * 6); q.addColorStop(0, `rgba(${c},.4)`); q.addColorStop(.35, `rgba(${c},.11)`); q.addColorStop(1, `rgba(${c},0)`); x.fillStyle = q; x.fillRect(px - k * 6, py - k * 6, k * 12, k * 12); } x.fillStyle = `rgba(${c},${(.45 + r() * .5) * (1 - .6 * py / hor)})`; x.beginPath(); x.ellipse(px, py, k * (1 + r() * .4), k * .85, r() * 3, 0, 7); x.fill(); }
    return t; }

  // un massif : une silhouette découpée, puis peinte versant par versant, selon la lumière
  function* massifG({ w, h, Y, ombre, lumiere, brume, neige, voile = .8, pied = h, k = .008, sens = -1, graine = 1, l = [16, 44], e = [3, 8], couv = 2, gain = 3, sommet = 0, alt = 0 }) {
    const t = toile(w, h), x = t.x, r = hasard(graine), O = hx(ombre), L = hx(lumiere), B = hx(brume), N = neige && hx(neige); x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w + 3; i += 3) x.lineTo(i, Y(i)); x.lineTo(w, h); x.closePath(); x.save(); x.clip(); x.fillStyle = `rgb(${entre(O, B, .3).map(Math.round)})`; x.fillRect(0, 0, w, h);
    const f = (a, b) => crete((a + (b - Y(a)) * .28 * sens) * k + graine, b * k * .5 + graine, 3), lum = (a, b) => borne(.5 + sens * gain * (f(a + 6, b) - f(a - 6, b)));
    const coul = (a, b) => { const y = Y(a); if (b < y - 6) return 0; const u = lum(a, b), pr = b - y; let c = entre(O, L, u * u * (3 - 2 * u) * (1 - .45 * borne(pr / 420))); if (N) { const m = doux(sommet + alt, sommet, b + bruit(a * .03, b * .03) * alt * .5) * doux(.25, .6, u + bruit(a * .05 + 5, b * .02) * .5); c = entre(c, entre(entre(O, N, .45), N, u), m); } c = entre(c, B, voile * Math.pow(borne((b - y * .6 - pied * .1) / (pied * .9 - y * .6)), 1.7)); return [...c, .82]; };
    const ang = (a, b) => lum(a, b) > .5 ? Math.PI / 2 - .62 * sens : Math.PI / 2 + .5 * sens, z = [0, 0, w, h]; let hy = h; for (let i = 0; i < w; i += 12) hy = Math.min(hy, Y(i)); z[1] = Math.max(0, hy - 6);
    yield* touchesG(x, { sous: 10, z, couv: couv * .8, l: [l[0] * 1.6, l[1] * 1.6], e: [e[0] * 1.8, e[1] * 1.8], ang, coul, r, j: 7 }); yield* touchesG(x, { z, couv: couv * .6, l, e, ang, coul, r, j: 10 });
    x.restore(); return t; }

  // la lune du soir, avec sa vraie phase
  function lunePeinte(d) { const t = toile(d, d, 1.4), n = t.c.width, q = t.x.createImageData(n, n), a = (phaseLune() - .5) * 6.28318, sx = -Math.sin(a), sz = Math.cos(a); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i / n - .5) * 2.06, y = (j / n - .5) * 2.06, r = Math.hypot(x, y); if (r > 1) continue; const z = Math.sqrt(1 - r * r), l = doux(-.08, .22, x * sx + z * sz), m = doux(-.25, .2, fbm(x * 1.7 + 3, y * 1.7 + 1, 4)), o = (j * n + i) * 4; q.data.set([mele(196, 255, m), mele(182, 244, m), mele(164, 214, m), 255 * doux(1, .94, r) * mele(.1, 1, l)], o); } t.x.putImageData(q, 0, 0); return t; }

  // les petites images communes : la lueur, la touche de pinceau, la brume
  let HALO, TOUCHE, BRUME, ANNEAU, OISEAU;
  function communes() { if (HALO) return; const f = (w, h, d) => { const c = document.createElement('canvas'); c.width = w; c.height = h; d(c.getContext('2d')); return P.Texture.from(c); };
    HALO = f(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 10; i++) { const t = i / 10; g.addColorStop(t, `rgba(255,255,255,${Math.max(0, Math.exp(-t * t * 4.2) - .015)})`); } x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
    TOUCHE = f(64, 32, x => { const r = hasard(8); x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const y = 6 + r() * 20, a = Math.abs(y - 16) / 10; x.strokeStyle = `rgba(255,255,255,${.25 + r() * .5})`; x.lineWidth = 1 + r() * 2.4; x.beginPath(); x.moveTo(5 + a * 10 + r() * 6, y); x.lineTo(59 - a * 10 - r() * 9, y + (r() - .5) * 3); x.stroke(); } });
    BRUME = f(512, 128, x => { const r = hasard(21); x.lineCap = 'round'; for (let i = 0; i < 520; i++) { const px = 90 + r() * 332, py = 34 + r() * 60, k = 1 - Math.hypot((px - 256) / 190, (py - 64) / 34); if (k <= 0) continue; const l = 30 + r() * 60; x.strokeStyle = `rgba(255,255,255,${.05 * k + .012})`; x.lineWidth = 5 + r() * 13; x.beginPath(); x.moveTo(px - l, py); x.quadraticCurveTo(px, py + (r() - .5) * 9, px + l, py + (r() - .5) * 5); x.stroke(); } });
    ANNEAU = f(256, 256, x => { const r = hasard(5); x.lineCap = 'round'; for (let i = 0; i < 230; i++) { const a = r() * 6.283, d = 104 + (r() + r() - 1) * 15, l = .05 + r() * .2; x.strokeStyle = `rgba(255,255,255,${.12 + r() * .42})`; x.lineWidth = .8 + r() * 2.6; x.beginPath(); x.arc(128, 128, d, a, a + l); x.stroke(); } });
    OISEAU = f(64, 40, x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(32, 26); x.quadraticCurveTo(20, 6, 2, 8); x.quadraticCurveTo(18, 14, 29, 31); x.quadraticCurveTo(32, 36, 35, 31); x.quadraticCurveTo(46, 14, 62, 8); x.quadraticCurveTo(44, 6, 32, 26); x.fill(); }); }
  const sprite = (t, x, y, w, h, c = 0xffffff, a = 1, add = false) => { const s = new P.Sprite(t); s.anchor.set(.5); s.position.set(x, y); s.setSize(w, h); s.tint = c; s.alpha = a; if (add) s.blendMode = 'add'; s.kx = s.scale.x; s.ky = s.scale.y; return s; };
  const boite = (...e) => { const c = new P.Container(); if (e.length) c.addChild(...e); return c; };
  const place = (s, x, y) => { s.position.set(x, y); return s; };
  // des lucioles qui dérivent
  function lucioles(c, n, tirage, coul = [0xffc46a, 0xff9d5c, 0xffe3b0]) { const L = []; for (let i = 0; i < n; i++) { const [x, y, k = 1] = tirage(i), s = sprite(HALO, x, y, 15 * k, 15 * k, coul[i % coul.length], 0, true); s.o = [x, y, Math.random() * 6.3, .3 + Math.random() * .6]; c.addChild(s); L.push(s); } return t => L.forEach(s => { const [x, y, p, v] = s.o; s.position.set(x + Math.sin(t * v + p) * 16, y + Math.cos(t * v * .8 + p * 2) * 10); s.alpha = .3 + .6 * Math.max(0, Math.sin(t * v * 1.7 + p * 3)); }); }
  // une pierre peinte : éclairée par la lune d'un côté, par le feu de l'autre
  function pierrePeinte(x, cx, cy, w, h, graine, { rot = 0, feu, carre = .5, ombre = [38, 30, 36], clair = [150, 142, 150], lumX = -1 } = {}) { const r = hasard(graine), n = 110, pts = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283, c = Math.cos(a), s = Math.sin(a), k = 1 + fbm(c * 1.3 + graine, s * 1.3, 3) * .26, e = v => Math.sign(v) * Math.pow(Math.abs(v), carre), px = e(c) * w / 2 * k, py = e(s) * h / 2 * k; pts.push([cx + px * Math.cos(rot) - py * Math.sin(rot), cy + px * Math.sin(rot) + py * Math.cos(rot)]); }
    x.save(); x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.clip(); x.fillStyle = `rgb(${ombre})`; x.fill();
    const coul = (a, b) => { const u = (a - cx) / w * 2, v = (b - cy) / h * 2, m = fbm(a * .02 + graine, b * .026, 3), li = borne(.3 + lumX * u * .42 - v * .5 + m * .9); let c = entre(ombre, clair, li * li * .95); if (feu) { const d = Math.hypot(a - feu[0], b - feu[1]) / feu[2], q = Math.exp(-d * d) * (.75 + m); c = [c[0] + 215 * q, c[1] + 112 * q, c[2] + 34 * q]; } return [...c, .8]; }, ang = (a, b) => rot + (h > w ? 1.45 : .06) + fbm(a * .012, b * .012 + graine, 2) * 1.7, z = [cx - w * .75 - h * .1, cy - h * .75 - w * .1, cx + w * .75 + h * .1, cy + h * .75 + w * .1], k = borne(Math.min(w, h) / 90, .4, 1.3);
    touches(x, { sous: 7, z, couv: 1.8, l: [16 * k, 42 * k], e: [5 * k, 11 * k], ang, coul, r, j: 9 }); touches(x, { z, couv: 1, l: [7 * k, 24 * k], e: [1.4 * k, 4 * k], ang, coul: (a, b) => { const c = coul(a + 5, b - 6); return [c[0] * 1.16, c[1] * 1.14, c[2] * 1.12, .75]; }, r, j: 14 });
    x.strokeStyle = 'rgba(214,206,220,.42)'; x.lineWidth = 3.4 * k; x.beginPath(); let d = 0; pts.forEach((p, i) => { const h2 = (p[1] - cy) / h * 2 < -.18 && (p[0] - cx) * lumX > -w * .36; if (h2) d ? x.lineTo(...p) : x.moveTo(...p); d = h2; }); x.stroke(); x.restore(); }
  // des herbes au premier plan
  function herbes(w, h, n, graine, coul, haut = 1) { const t = toile(w, h), r = hasard(graine); for (let i = 0; i < n; i++) { const x = r() * w, k = r(), l = h * (.3 + .62 * r()) * haut * (.7 + .5 * (.5 + bruit(x * .01, graine))), p = (r() - .42) * l * .5, c = coul(x, k); t.x.strokeStyle = `rgb(${c.map(Math.round)})`; t.x.lineWidth = 1.2 + r() * 2.6; t.x.beginPath(); t.x.moveTo(x, h + 4); t.x.quadraticCurveTo(x + p * .2, h - l * .6, x + p, h - l); t.x.stroke(); } return t; }
  function sapin(x, px, py, h, c1, c2, r) { x.lineCap = 'round'; for (let i = 0; i < 15; i++) { const t = i / 15, y = py - h * .06 - h * .94 * t, l = h * .23 * (1 - t) * (.75 + r() * .5) + 1; for (const s of [-1, 1]) { const c = s < 0 && r() > .45 ? c2 : c1; x.strokeStyle = `rgb(${c.map(v => v + (r() - .5) * 10 | 0)})`; x.lineWidth = h * .055 * (1.25 - t); x.beginPath(); x.moveTo(px, y - h * .035); x.quadraticCurveTo(px + s * l * .6, y, px + s * l, y + h * .05); x.stroke(); } } }

  // ---------- ce que chaque lieu reçoit : tout l'atelier, plus la taille de l'écran au moment où il se peint ----------
  const memoire = id => { const k = 'lieux-peints-' + id; return { lis() { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, ecris(v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* le lieu vit très bien sans */ } } }; };
  const A = { ...Commun, hx, entre, num, toile, image, touches, cielPeint, massif, lunePeinte, sprite, boite, place, lucioles, pierrePeinte, herbes, sapin, memoire, touchesG, cielPeintG, massifG,
    get P() { return P; }, get R() { return R; }, get W() { return W; }, get H() { return H; }, get V() { return gel ? gel.V : V; }, get S() { return gel ? gel.S : S; }, get gpu() { return gpu; }, get HALO() { return HALO; }, get TOUCHE() { return TOUCHE; }, get BRUME() { return BRUME; }, get ANNEAU() { return ANNEAU; }, get OISEAU() { return OISEAU; },
    dit: t => t, // l'app la remplace pour l'anglais : seulement pour les mots peints sur l'image
    demande: async () => null, // la page la remplace : A.demande({ titre, exemple, bouton, max }) -> le texte, ou null
    souffle: p => { progres(p || 0); return new Promise(r => setTimeout(r, 0)); } };

  // ---------- garder ce qui est peint ----------
  // Un décor peint est gardé sur l'appareil (IndexedDB) : la visite suivante n'a plus qu'à l'ouvrir. Seulement les décors, jamais ce que la personne
  // écrit ou dépose. L'empreinte du code fait partie du nom : dès qu'un lieu change, ses anciennes images sont jetées. Sans IndexedDB, elles
  // restent en mémoire, compressées, le temps de la visite. « famille » : le début du nom d'une image dont on ne garde que la dernière version.
  let cadence = () => 40; // combien de millisecondes de peinture à la fois : la page en demande moins quand la personne fait autre chose
  let gel = null; // la taille d'écran avec laquelle le lieu en cours se construit
  const empreinte = t => { let h = 7; for (let i = 0; i < t.length; i++) h = Math.imul(h, 31) + t.charCodeAt(i) | 0; return (h >>> 0).toString(36); };
  const SOCLE = [touchesG, cielPeintG, massifG, pierrePeinte, herbes, sapin, toile].join('');
  const signe = id => empreinte(SOCLE + lieux[id] + (lieux[id].annexe || ''));
  const armoire = (() => { let db = null; const M = new Map(), ouvre = () => db || (db = new Promise(ok => { setTimeout(() => ok(null), 1500); try { const q = indexedDB.open('lieux-peints', 1); q.onupgradeneeded = () => q.result.createObjectStore('images'); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch (e) { ok(null); } }));
    const fais = async (mode, f) => { const d = await ouvre(); if (!d) return undefined; return new Promise(ok => { try { const t = d.transaction('images', mode), q = f(t.objectStore('images')); t.oncomplete = () => ok(q ? q.result : 1); t.onerror = t.onabort = () => ok(undefined); } catch (e) { ok(undefined); } }); };
    return { async lis(k) { return M.get(k) || await fais('readonly', o => o.get(k)); },
      async ecris(k, v) { if (await fais('readwrite', o => { o.put(v, k); }) === undefined) { M.set(k, v); if (M.size > 60) M.delete(M.keys().next().value); } },
      async trie(debut, bon) { for (const k of [...M.keys()]) if (k.startsWith(debut) && k !== bon) M.delete(k); const vieux = (await fais('readonly', o => o.getAllKeys()) || []).filter(k => k.startsWith(debut) && k !== bon); if (vieux.length) await fais('readwrite', o => { vieux.forEach(k => o.delete(k)); }); },
      async menage(id, bon) { for (const k of [...M.keys()]) if (k.startsWith(id + '|') && !k.startsWith(bon)) M.delete(k); const ks = await fais('readonly', o => o.getAllKeys()) || [], vieux = ks.filter(k => k.startsWith(id + '|') && !k.startsWith(bon)); if (vieux.length) await fais('readwrite', o => { vieux.forEach(k => o.delete(k)); }); } }; })();
  let rangement = Promise.resolve();
  const range = (k, t) => { rangement = rangement.then(async () => { await new Promise(r => setTimeout(r, 250)); for (let i = 0; travaux.length && i < 8; i++) await new Promise(r => setTimeout(r, 400)); if (!t.c.toBlob) return; const b = await new Promise(r => t.c.toBlob(r, 'image/webp', .95)); if (b) await armoire.ecris(k, { b, w: t.w, h: t.h }); }).catch(() => {}); };

  // ---------- peindre par morceaux ----------
  // A.part(nom, function* () { ... return toile }) : l'image gardée si elle existe, sinon on la peint, un peu à chaque image.
  const travaux = []; let presse = false;
  function tranche(ms, id) { const fin = performance.now() + ms, s0 = SP; while (travaux.length && performance.now() < fin) { let i = travaux.findIndex(j => j.id === id && j.vite); if (i < 0) i = travaux.findIndex(j => j.id === id); if (i < 0) i = 0; const j = travaux[i]; SP = j.s; try { let q; do q = j.g.next(); while (!q.done && performance.now() < fin); if (q.done) { travaux.splice(i, 1); j.ok(q.value); } } catch (e) { travaux.splice(i, 1); j.non(e); } } SP = s0; }
  const partage = (id, c, s) => async (nom, g, vite = false, famille = '') => { const k = `${c}|${nom}`, v = await armoire.lis(k); if (v) { try { return { c: await createImageBitmap(v.b), w: v.w, h: v.h }; } catch (e) { /* illisible : on repeint */ } }
    const j = { id, g: g(), s, nom, vite }, t = await new Promise((ok, non) => { j.ok = ok; j.non = non; travaux.push(j); }); range(k, t); if (famille) armoire.trie(`${c}|${famille}`, k); return t; };
  // tant qu'aucune image n'est à l'écran, on peint à plein temps, en laissant respirer la page
  async function construis(id) { const c = `${id}|${signe(id)}|${cle()}`; gel = await armoire.lis(c) || { V, S }; armoire.menage(id, `${id}|${signe(id)}|`); armoire.ecris(c, { V: gel.V, S: gel.S }); SP = gel.S; let fini = false; const s = gel.S;
    const B = Object.create(A, { part: { value: partage(id, c, s) }, hate: { value: (oui, noms) => { presse = oui; if (noms) travaux.forEach(j => { j.vite = noms.some(n => j.nom.startsWith(n)); }); } }, reste: { value: () => travaux.filter(j => j.id === id).length } });
    try { const p = lieux[id](B).finally(() => { fini = true; }); (async () => { while (!fini) { const ms = cadence(); if (ms && travaux.length) tranche(ms, id); await new Promise(r => ms < 40 ? setTimeout(r, 12) : setTimeout(r, 0)); } })(); const e = await p; e.s = s; return e; } finally { gel = null; } }
  const cle = () => `${Math.round(Math.log(V) * 9)}-${Math.round(Math.log(S) * 5)}`;
  const jette = id => { const s = scenes[id]; if (!s) return; delete scenes[id]; for (let i = travaux.length; i--;) if (travaux[i].id === id) travaux.splice(i, 1); if (s.ferme) s.ferme(); base.removeChild(s.racine); const T = new Set(); (function va(c) { if (c.texture instanceof P.Texture && c.texture !== P.Texture.EMPTY && ![HALO, TOUCHE, BRUME, ANNEAU, OISEAU, P.Texture.WHITE].includes(c.texture)) T.add(c.texture); (c.children || []).forEach(va); })(s.racine); s.racine.destroy({ children: true }); T.forEach(t => { if (!t.destroyed) t.destroy(true); }); };
  return {
    lieux, A,
    async init(cv, o = {}) { P = PIXI; R = await P.autoDetectRenderer({ canvas: cv, width: 300, height: 300, resolution: 1, preference: 'webgl', antialias: false, backgroundColor: 0x0a0809, powerPreference: 'high-performance' }); gpu = R.type === P.RendererType.WEBGL; communes(); base = boite(); if (o.demande) A.demande = o.demande; if (o.progres) progres = o.progres; if (o.cadence) cadence = o.cadence; if (o.memoire) A.memoire = o.memoire; if (o.dit) A.dit = o.dit; },
    oublie(...ids) { (ids.length ? ids : Object.keys(scenes)).forEach(id => { if (scenes[id] === cours) cours = null; jette(id); }); }, // rendre la mémoire ; le lieu se repeindra
    prete: id => !!scenes[id] && scenes[id].cle === cle(),
    // on ne garde que deux lieux peints à la fois, pour ne pas remplir la mémoire du téléphone
    async montre(id) { if (scenes[id] && scenes[id].cle !== cle()) jette(id); if (!scenes[id]) { Object.keys(scenes).sort((a, b) => scenes[a].vu - scenes[b].vu).slice(0, -1).forEach(jette); const k = cle(), s = await construis(id); s.cle = k; presse = false; scenes[id] = s; } cours = scenes[id]; SP = cours.s; cours.id = id; cours.vu = performance.now(); base.removeChildren(); base.addChild(cours.racine); if (cours.taille) cours.taille(); return cours; },
    taille(w, h, q) { W = w; H = h; ratio = q; V = 1000 * w / h; S = borne(h * q / 1000, .5, 1.5); R.resize(w, h, q); base.scale.set(h / 1000); base.position.set(w / 2, 0); if (cours && cours.cle === cle() && cours.taille) cours.taille(); },
    image(t, dt, i) { cours.image(t, dt, i); if (cours.avant) cours.avant(); R.render({ container: base }); if (travaux.length) tranche(presse ? 26 : 5, cours.id); },
    occupe: () => travaux.length > 0, // on peint encore : ce n'est pas le moment de juger la fluidité
    octets() { let n = 0; const T = new Set(); (function va(c) { if (c.texture instanceof P.Texture) T.add(c.texture.source); (c.children || []).forEach(va); })(base); T.forEach(t => n += t.pixelWidth * t.pixelHeight * 4); return Math.round(n / 1e6); }
  };
})();
