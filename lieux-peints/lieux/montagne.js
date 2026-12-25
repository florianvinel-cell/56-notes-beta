// La montagne : avancer.
// Deux vues qui s'enchaînent : le cirque, vu de la vallée, où l'on choisit son chemin ;
// puis la montée, de profil, avec le vide derrière le marcheur du premier pas jusqu'au sommet.
// Le sol de la montée est fait de quelques morceaux peints, réutilisés et inclinés selon la pente du chemin.
// Chaque chemin accompagne une émotion (l'anxiété, la colère, la tristesse) ; dans ses refuges, une petite chose à faire (refuges.js).
// Pour s'ouvrir vite, seule la vallée est peinte d'abord. La montée se peint derrière, par petites tranches (A.part), puis les refuges du chemin choisi.
Peint.lieux.montagne = async A => {
  const { P, V, S, gpu, hx, entre, num, toile, image, touches, touchesG, cielPeintG, massifG, lunePeinte, sprite, boite, pierrePeinte, sapin, lucioles, hasard, borne, mele, doux, bruit, fbm, crete, son, HALO, ANNEAU, TOUCHE, BRUME } = A;
  const large = borne((V - 600) / 1100); // 0 sur un téléphone, 1 sur un grand écran
  const sc = boite();
  const reserve = boite(); // garde une image de chaque morceau peint : le socle sait ainsi les compter et les rendre
  reserve.visible = false;
  sc.addChild(reserve);
  const garde = (t, ax = .5, ay = 0) => {
    const s = image(t, ax, ay);
    reserve.addChild(s);
    return { t: s.texture, w: t.w, h: t.h, ax, ay };
  };
  const pose = (g, x, y, k = 1, c = 0xffffff) => {
    const s = new P.Sprite(g.t);
    s.anchor.set(g.ax, g.ay);
    s.position.set(x, y);
    s.setSize(g.w * k, g.h * k);
    s.tint = c;
    s.kx = s.scale.x;
    s.ky = s.scale.y;
    return s;
  };
  // au-delà de 16 000 touches le pinceau s'arrête : on découpe les grandes surfaces en colonnes
  const peins = function* (x, o) {
    const [a, b, c, d] = o.z, n = Math.ceil((c - a) / 800);
    for (let i = 0; i < n; i++) yield* touchesG(x, { ...o, z: [mele(a, c, i / n), b, mele(a, c, (i + 1) / n), d] });
  };

  // ---------- le ciel : le soir en bas, la nuit en haut ----------
  const wf = V * 1.1 + 80, xl = -Math.min(V * .28, 340);
  const pBas = A.part('bas', () => cielPeintG({ w: wf, h: 1060, hor: 900, haut: 0x1a1a40, mil: 0x5a3c70, bas: 0xf0a878, voiles: [[0xa85a78, .7, -.08], [0xf0b080, .5, .1]], graine: 23, etoiles: .5 }));
  const bas = boite(), haut = boite(), nuit = boite(haut), etapesFaites = { n: 0 };
  const lune = sprite(P.Texture.from(lunePeinte(84).c), xl, 200, 84, 84);
  nuit.addChild(sprite(HALO, xl, 200, 380, 380, 0xffe9c0, .4, true), lune);
  nuit.ne = 0;
  sc.addChild(bas, nuit);

  // l'aurore du sommet : des rideaux de touches verticales
  const ta = toile(300, 460, .7);
  {
    const r = hasard(41);
    for (let i = 0; i < 420; i++) {
      const x = 20 + r() * 260, b = 400 - 70 * Math.sin(x * .021) - r() * 40, l = 90 + r() * 230, f = Math.sin(Math.PI * x / 300);
      const g = ta.x.createLinearGradient(0, b, 0, b - l);
      g.addColorStop(0, 'rgba(150,255,210,0)');
      g.addColorStop(.14, `rgba(120,240,170,${.17 * f})`);
      g.addColorStop(.5, `rgba(120,130,220,${.09 * f})`);
      g.addColorStop(1, 'rgba(190,80,200,0)');
      ta.x.strokeStyle = g;
      ta.x.lineWidth = 3 + r() * 9;
      ta.x.beginPath();
      ta.x.moveTo(x, b);
      ta.x.lineTo(x + 14 * (r() - .3), b - l);
      ta.x.stroke();
    }
  }
  const gAurore = garde(ta), aurore = boite();
  const na = 3 + Math.round(large * 4);
  for (let i = 0; i < na; i++) {
    const s = pose(gAurore, ((i + .5) / na - .5) * (V + 160), 60 + (i % 2) * 40, 1.15);
    s.width = (V + 160) / na * 1.7;
    s.blendMode = 'add';
    s.x0 = s.x;
    s.kx = s.scale.x;
    aurore.addChild(s);
  }
  sc.addChild(aurore);

  // ---------- les crêtes lointaines, qu'on découvre en montant ----------
  const wm = V + 180, m = wm / 2;
  const pic = (c, w, h) => x => Math.pow(Math.max(0, 1 - Math.abs(x - c) / w), 1.2) * h;
  const loin = [
    [330, [pic(m - 210, 300, 190), pic(m + 200, 330, 240), pic(m - 760, 380, 220), pic(m + 880, 380, 210)], 0x5c4478, 0xf0b0a0, 0xd08a98, 0xffeede, 5, .14],
    [330, [pic(m - 40, 260, 130), pic(m + 460, 320, 190), pic(m - 440, 320, 200), pic(m + 1050, 330, 180)], 0x3a2c5c, 0xb87484, 0xa86c88, 0xf6d8d8, 9, .26]
  ].map(([h, ps, o, l, b, n, g, d], i) => {
    const Y = x => {
      const q = Math.max(...ps.map(p => p(x)), 20);
      return h - 40 - q - 30 * fbm(x * .007 + g, g, 4) - 26 * crete(x * .017, g, 3) * borne(q / 100);
    };
    const s = boite(sprite(P.Texture.WHITE, 0, h + 250, wm, 600, b)); // sous la peinture, la même brume continue : pas de bord coupé
    s.alpha = 0;
    s.d = d;
    s.peint = function* () {
      const tl = yield* massifG({ w: wm, h, Y, ombre: o, lumiere: l, brume: b, neige: n, sommet: 60, alt: 150, voile: .9, k: .014, graine: g, gain: 3.2, l: [9, 28], e: [2, 5] });
      const f = tl.x.createLinearGradient(0, h - 56, 0, h - 4);
      f.addColorStop(0, 'rgba(0,0,0,0)');
      f.addColorStop(1, 'rgba(0,0,0,1)');
      tl.x.globalCompositeOperation = 'destination-out';
      tl.x.fillStyle = f;
      tl.x.fillRect(0, h - 56, wm, 60);
      return tl;
    };
    return s;
  });
  sc.addChild(...loin);

  // ---------- la mer de nuages ----------
  const nuage = function* () {
    const tn = toile(760, 210), r = hasard(77), x = tn.x;
    for (let i = 0; i < 1500; i++) {
      const v = Math.pow(r(), .8), a = 50 + r() * 660, bord = Math.sin(Math.PI * a / 760), dessus = 78 - 46 * bord * (1 + .9 * fbm(a * .011, 3, 3)), b = mele(dessus, 190, v), q = 12 + 26 * r() * (1 - v * .3);
      const c = entre([255, 226, 214], [132, 98, 150], borne(v * 1.25 + (r() - .5) * .35));
      x.strokeStyle = `rgba(${c.map(Math.round)},${.36 * Math.min(1, bord * 1.7) * (1 - doux(.55, 1, v))})`;
      x.lineWidth = 4 + r() * 8;
      x.beginPath();
      x.arc(a, b + q * .5, q, 3.4 + r() * .5, 5.4 + r() * .9);
      x.stroke();
      if (!(i & 63)) yield;
    }
    return tn;
  };
  const rang = (n, y, k, c, v) => {
    const b = boite(), pas = 430 * k, nb = Math.ceil((V + 500) / pas) + 1;
    b.garnis = g => {
      for (let i = 0; i < nb; i++) {
        const s = pose(g, 0, (i * 53 % 34) * k, k, c);
        if (i % 2) s.scale.x *= -1;
        b.addChild(s);
      }
    };
    b.tour = nb * pas;
    b.pas = pas;
    b.y0 = y;
    b.v = v;
    b.n = n;
    return b;
  };
  const mer = [rang(0, 486, .62, 0xe8c4d8, 3), rang(1, 540, .85, 0xf4d4d4, -5), rang(2, 612, 1.15, 0xffffff, 7), rang(3, 724, 1.5, 0xe6d4ee, -10)];
  loin[1].removeFromParent();
  sc.addChild(mer[0], loin[1], mer[1]);

  // ---------- le cirque ----------
  // On le voit du fond de la vallée : le mur du fond est le plus loin, les deux bras viennent vers nous.
  // Une altitude donnée se dessine donc de plus en plus écartée de l'horizon quand on s'approche des bords.
  const Lc = borne(V * .6, 300, 900), HO = 664, Y0 = 130;
  const recul = u => 1 - .6 * Math.pow(borne(Math.abs(u) / 1.15), 1.55);
  const lieu = (u, alt) => [u * Lc, HO - alt / recul(u)];
  const VIRES = [92, 196, 284], us = .13, lp = borne(.5 * Lc, 150, 300);
  const crestAlt = u => {
    // le sommet n'est pas un cône : une face courte et raide à gauche, une longue épaule à droite, des ressauts
    const e = (u - us) * Lc / lp, dent = (c, w, h, p) => Math.pow(Math.max(0, 1 - Math.abs(e - c) / w), p) * h;
    let pointe = Math.max(e < 0 ? dent(0, .82, 166, 1.05) : dent(0, 1.25, 166, 1.5), dent(.52, .5, 92, .9), dent(-.62, .42, 58, .8));
    pointe = mele(pointe, Math.round(pointe / 30) * 30, .42 * borne((150 - pointe) / 30));
    const bloc = (c, w, h) => h * doux(w, w * .72, Math.abs(u - c));
    const breche = 46 * doux(.034, .022, Math.abs(u + .3));
    const rude = 15 * crete(u * Lc * .021, 3, 3) + 20 * fbm(u * Lc * .034, 8, 4) - 9;
    return 322 - 118 * Math.pow(Math.abs(u), 1.6) + Math.max(pointe, bloc(-.5, .15, 40), bloc(.66, .12, 34), bloc(-.2, .06, 24)) - breche + rude * borne(1.15 - pointe / 175);
  };
  const wc = V + 260, hc = 780, YC = new Float32Array(Math.ceil(wc) + 8);
  for (let i = 0; i < YC.length; i++) {
    const u = (i - wc / 2) / Lc;
    YC[i] = lieu(u, crestAlt(u))[1] - Y0;
  }
  const crest = a => YC[borne(Math.round(a), 0, YC.length - 1)];
  const OMBRE = [58, 38, 78], ROCHE = [214, 138, 104], FROID = [92, 70, 122], NEIGE = [255, 236, 222], NEIGEO = [150, 128, 178], BRUM = [214, 142, 138];
  const relief = (a, b) => .62 * crete(a * .0085, b * .003 + 2, 2) + .5 * crete(a * .024, b * .006 + 7, 3);
  const jour = (a, b, u, alt) => { // la lumière vient de la gauche : le bras droit la reçoit, le bras gauche reste dans l'ombre
    const e = u * Lc - us * Lc, g = 3 * (relief(a + 6, b) - relief(a - 6, b)), corps = borne(.42 + u * .55);
    const pointe = doux(270, 340, alt) * doux(lp * 1.1, lp * .7, Math.abs(e));
    return borne(mele(corps, e + 46 * bruit(b * .017, 4) - (b + Y0 - 190) * .16 < 0 ? .86 : .2, pointe) + g);
  };
  const pied = u => HO + 44 / recul(u) - Y0;
  const coulC = (a, b) => {
    if (b < crest(a) - 3) return 0;
    const u = (a - wc / 2) / Lc, d = recul(u), alt = (HO - b - Y0) * d, bp = pied(u);
    if (b > bp) { // la prairie
      const v = borne((b - bp) / 170), n = .5 + fbm(a * .009, b * .03, 3), c = entre([176, 116, 92], [72, 52, 66], borne(v * 1.15));
      return [...entre(c, [212, 152, 92], borne(n * 1.6 - .75) * (1 - v * .6)), .8];
    }
    const L = jour(a, b, u, alt), l = L * L * (3 - 2 * L);
    let c = entre(entre(OMBRE, FROID, borne(-u) * .5), ROCHE, l);
    const o = 9 * bruit(a * .014, 5) + 5 * bruit(a * .05, 9);
    for (let i = 0; i < 3; i++) { // les gradins : une ombre sous la vire, la neige posée dessus
      const q = alt - VIRES[i] - o;
      if (q > -16 && q < 0) c = entre(c, [40, 26, 60], .55 * (1 + q / 16));
      const ep = 14 + 16 * bruit(a * .022 + i * 7, 2) + (i === 1 ? 5 : 0);
      if (q >= 0 && q < ep && bruit(a * .021 + i * 11, 1) > -.42) c = entre(c, entre(NEIGEO, NEIGE, borne(l * .8 + .3)), .92);
    }
    if (bruit(a * .034, 6) > .3 && bruit(a * .034 + b * .004, 8 + Math.floor(alt / 95)) > .12) c = entre(c, entre(NEIGEO, NEIGE, l), .7); // des couloirs de neige
    if (Math.abs(bruit(a * .01, b * .11)) < .05) c = entre(c, [48, 30, 62], .35); // les strates
    const haute = doux(282, 345, alt + 30 * bruit(a * .04, b * .03)); // au-dessus du dernier gradin, la neige tient
    c = entre(c, entre(NEIGEO, NEIGE, l), haute * doux(-.32, .1, bruit(a * .045 + 3, b * .02) + l * .35));
    const cone = 30 + 34 * (1 - Math.abs(bruit(a * .013 + 2, 3)) * 3.2); // les cônes d'éboulis
    if (alt < -44 + cone + 20) c = entre(c, entre([112, 78, 98], [220, 164, 134], l * .7 + .2), .85 * doux(-24 + cone, -44 + cone * .6, alt));
    c = entre(c, BRUM, .12 * (1 - Math.abs(u)) + .4 * doux(170, -40, alt) * (1.1 - Math.abs(u) * .6));
    return [...c, .85];
  };
  const angC = (a, b) => {
    const u = (a - wc / 2) / Lc, d = recul(u), alt = (HO - b - Y0) * d;
    if (b > pied(u)) return .04 * Math.sin(a * .02);
    const o = 9 * bruit(a * .014, 5) + 5 * bruit(a * .05, 9);
    for (const v of VIRES) if (alt - v - o > -4 && alt - v - o < 24) return -.5 * u * (v / 260) + .06;
    if (alt < 4) return u > us ? 2.3 : .85;
    return alt > 292 ? (u < us ? 2.25 : .9) : Math.PI / 2 + .12 * bruit(a * .03, b * .02);
  };
  const pCirque = A.part('cirque', function* () {
    const tc = toile(wc, hc), x = tc.x, r = hasard(19);
    x.save();
    x.beginPath();
    x.moveTo(0, hc);
    for (let i = 0; i <= wc + 2; i += 2) x.lineTo(i, crest(i));
    x.lineTo(wc, hc);
    x.closePath();
    x.clip();
    yield* peins(x, { sous: 8, z: [0, 20, wc, hc], couv: 1, l: [16, 40], e: [5, 10], ang: angC, coul: coulC, r, j: 7 });
    yield* peins(x, { z: [0, 20, wc, 640], couv: 1, l: [7, 21], e: [1.6, 4.2], ang: angC, coul: coulC, r, j: 11 });
    x.restore();
    // le torrent, qui vient du pied de la cascade
    const uc = -.45, [xg] = lieu(uc, 0), py = pied(uc);
    const lit = [[xg, py - 4], [xg * .8, py + 14], [xg * .3, py + 24], [xg * .05, py + 40], [xg * .5, py + 66], [xg * .45, py + 110], [xg * .1, py + 190]];
    for (const [k, c] of [[1.7, 'rgba(60,40,66,.6)'], [1, 'rgba(214,170,178,.9)'], [.35, 'rgba(255,232,214,.9)']]) for (let i = 0; i < lit.length - 1; i++) {
      const p = lit[i], q = lit[i + 1];
      x.strokeStyle = c;
      x.lineWidth = k * (2.4 + i * 2.2);
      x.beginPath();
      x.moveTo(p[0] + wc / 2, p[1]);
      x.quadraticCurveTo(q[0] + wc / 2 + (i % 2 ? 26 : -26), mele(p[1], q[1], .5), q[0] + wc / 2, q[1]);
      x.stroke();
    }
    // la grande cascade, en deux sauts
    for (let i = 0; i < 90; i++) {
      const saut = r() < .45, [, h1] = lieu(uc, saut ? VIRES[1] + 6 : VIRES[0] + 4), [, h2] = lieu(uc, saut ? VIRES[0] : -36), k = saut ? 5 : 10, t1 = r() * .6, t2 = t1 + .2 + r() * .5;
      const px = xg + wc / 2 + (saut ? -5 : 3), e = (r() - .5) * k;
      x.strokeStyle = `rgba(255,244,238,${.2 + r() * .5})`;
      x.lineWidth = .8 + r() * 1.8;
      x.beginPath();
      x.moveTo(px + e * (.35 + t1), mele(h1, h2, Math.min(1, t1)) - Y0);
      x.lineTo(px + e * (.35 + t2), mele(h1, h2, Math.min(1, t2)) - Y0);
      x.stroke();
    }
    // de tout petits sapins au pied des parois : ce sont eux qui donnent la taille du cirque
    for (let i = 0; i < wc * .3; i++) {
      const a = r() * wc, u = (a - wc / 2) / Lc, v = Math.pow(r(), 1.6), y = pied(u) - 8 + v * 86, bois = bruit(a * .012 + 4, v * 2) + Math.abs(u) * .7;
      if (bois < .22 || Math.abs(a - wc / 2 - xg) < 22) continue;
      sapin(x, a, y, 11 + v * 32 + r() * 6, [46, 32, 50], [122, 78, 76], r);
    }
    // une grange éclairée dans la prairie
    const gx = .36 * Lc + wc / 2, gy = pied(.36) + 34;
    x.fillStyle = '#2a1a28';
    x.fillRect(gx - 9, gy - 9, 18, 10);
    x.fillStyle = '#7a5058';
    x.beginPath();
    x.moveTo(gx - 12, gy - 8);
    x.lineTo(gx - 6, gy - 17);
    x.lineTo(gx + 7, gy - 17);
    x.lineTo(gx + 12, gy - 8);
    x.fill();
    x.fillStyle = '#ffd27c';
    x.fillRect(gx - 5, gy - 6, 4, 4);
    x.fillRect(gx + 2, gy - 6, 3, 7);
    return tc;
  });
  const cirque = boite(), paroi = boite();
  paroi.y = Y0;
  cirque.addChild(paroi, sprite(HALO, .36 * Lc, pied(.36) + 30 + Y0, 54, 44, 0xffb055, .7, true));
  // l'eau qui tombe : des touches claires qui descendent
  const eau = [], xe = lieu(-.45, 0)[0];
  for (let i = 0; i < 18; i++) {
    const s = sprite(TOUCHE, xe, 0, 26, 5, 0xfff4ee, 0);
    s.rotation = Math.PI / 2;
    s.p = i / 18;
    s.dx = (i * 37 % 11 - 5);
    eau.push(s);
    cirque.addChild(s);
  }
  const yBrise = lieu(-.45, VIRES[0])[1], yTete = lieu(-.45, VIRES[1])[1], yFond = lieu(-.45, -38)[1];
  const embruns = [sprite(HALO, xe, yFond, 110, 60, 0xffe0d8, .5), sprite(HALO, xe, yBrise, 40, 22, 0xffe8e0, .5)];
  const nappe = [sprite(BRUME, -60, 690, V * .9 + 300, 120, 0xf0b8b0, .3), sprite(BRUME, 120, 560, V * .7 + 260, 90, 0xe8a8b8, .18)];
  cirque.addChild(...embruns, ...nappe);

  // ---------- les trois chemins, en touches de lumière ----------
  const [xs, ys] = lieu(us, crestAlt(us)), dp = Math.min(V * .31, 270);
  const lisseLigne = p => { // une courbe qui passe par tous les points, puis des points à écart régulier
    const f = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < 14; j++) {
        const t = j / 14, q = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
        f.push([q(0), q(1)]);
      }
    }
    f.push(p[p.length - 1]);
    const s = [f[0]];
    let reste = 15;
    for (let i = 1; i < f.length; i++) {
      let [a, b] = f[i - 1];
      const [c, d] = f[i];
      let l = Math.hypot(c - a, d - b);
      while (l > reste) {
        a += (c - a) * reste / l;
        b += (d - b) * reste / l;
        s.push([a, b]);
        l -= reste;
        reste = 15;
      }
      reste -= l;
    }
    s.push(f[f.length - 1]);
    return s;
  };
  const surCrete = u => [u * Lc, lieu(u, crestAlt(u))[1] + 5];
  const ub = Math.min(.84, (V / 2 - 34) / Lc); // le bras droit, sans sortir de l'écran
  const yd = A.H < 700 ? 704 : 762, y2 = A.H < 700 ? 688 : 728; // sur un petit écran, les noms restent au-dessus des boutons
  const court = [[0, yd], [6, y2]];
  for (let i = 0; i < 9; i++) court.push(lieu(mele(.02, us, i / 8) + (i % 2 ? 1 : -1) * mele(.075, .022, i / 8) * 300 / Math.min(Lc, 480), mele(-10, 420, i / 8.6)));
  const CH = {
    refuges: { nom: ['apaiser', 'l’anxiété'], pente: .52, etapes: ['pas', 'labyrinthe', 'pas', 'bougies', 'pas', 'lucioles', 'sommet'], points: [[-dp, yd], [-dp * 1.08, y2], lieu(-.66, 20), lieu(-.7, 60), lieu(-.62, 101), lieu(-.45, 101), lieu(-.2, 101), lieu(-.12, 130), lieu(-.22, 170), lieu(-.34, 206), lieu(-.16, 207), lieu(-.04, 232), lieu(-.16, 268), lieu(-.26, 295), lieu(-.1, 298), lieu(.0, 340), lieu(.06, 400), [xs, ys]] },
    court: { nom: ['décharger', 'la colère'], pente: .82, etapes: ['pas', 'braise', 'pas', 'arche', 'sommet'], points: [...court, [xs, ys]] },
    crete: { nom: ['accueillir', 'la tristesse'], pente: .32, etapes: ['pas', 'pas', 'pluie', 'pas', 'bateaux', 'pas', 'main', 'pas', 'sommet'], points: [[dp, yd], [dp * 1.05, y2], lieu(ub * .9, -6), lieu(ub * .97, 50), lieu(ub * .9, 100), lieu(ub, 150), ...[1, .86, .72, .6, .48, .36, .26].filter(k => k * ub > us + .05).map(k => surCrete(k * ub)), [xs, ys]] }
  };
  const traces = boite();
  cirque.addChild(traces);
  for (const id in CH) {
    const c = CH[id];
    c.ligne = lisseLigne(c.points);
    c.vue = 0;
    c.touches = c.ligne.map((p, i) => {
      const q = c.ligne[Math.min(i + 1, c.ligne.length - 1)], o = c.ligne[Math.max(0, i - 1)], s = boite(sprite(HALO, 0, 0, 34, 20, 0x2a1030, .75), sprite(TOUCHE, 0, 0, 18, 9, 0xffc862), sprite(HALO, 0, 0, 34, 24, 0xffb850, .8, true));
      s.position.set(p[0], p[1]);
      s.rotation = Math.atan2(q[1] - o[1], q[0] - o[0]);
      traces.addChild(s);
      return s;
    });
    // son nom, écrit au départ du chemin
    const t = toile(190, 62, 1.4);
    t.x.textAlign = 'center';
    t.x.lineWidth = 5;
    t.x.strokeStyle = 'rgba(24,14,26,.75)';
    t.x.fillStyle = '#ffeccb';
    c.nom.forEach((m, i) => {
      t.x.font = `italic 500 ${(V < 640 ? 25 : 29) - i * 4}px "Cormorant Garamond", Georgia, serif`;
      t.x.strokeText(A.dit(m), 95, 24 + i * 25);
      t.x.fillText(A.dit(m), 95, 24 + i * 25);
    });
    c.titre = image(t);
    c.titre.position.set(c.points[0][0], yd + 2);
    c.depart = sprite(HALO, c.points[0][0], yd - 2, 40, 34, 0xffc878, 0, true);
    c.titre.alpha = 0;
  }
  // les refuges se voient de la vallée ; une lueur dit où l'on en est
  const huttes = [lieu(-.62, 101), lieu(-.16, 207), lieu(-.26, 295)].map(([x, y]) => sprite(HALO, x, y - 3, 30, 26, 0xffb055, .7, true));
  const phare = sprite(HALO, xs, ys - 4, 46, 46, 0xffe2a8, 0, true), ici = boite(sprite(HALO, 0, 0, 74, 74, 0xffb860, .8, true), sprite(HALO, 0, 0, 16, 16, 0xfffbe0, 1, true));
  ici.visible = false;
  cirque.addChild(...huttes, phare, ici);
  cirque.pivot.set(0, 760);
  sc.addChild(cirque);

  // les sapins du premier plan
  const wa = V + 260, pDevant = A.part('devant', function* () {
    const tv = toile(wa, 400), x = tv.x, r = hasard(8), Ys = a => 196 - 78 * Math.pow(Math.abs(a / wa - .5) * 2, 2) - 16 * fbm(a * .01, 1, 3);
    for (let i = 0; i < wa * .07; i++) {
      const a = r() * wa, c = Math.abs(a / wa - .5) * 2;
      if (r() > Math.pow(c, 1.5) * 1.25 - .1) continue;
      sapin(x, a, Ys(a) + 16 + r() * 26, 60 + 120 * c * (.4 + r() * .6), [24, 15, 30], [96, 56, 62], r);
    }
    x.save();
    x.beginPath();
    x.moveTo(0, 400);
    for (let a = 0; a <= wa + 4; a += 5) x.lineTo(a, Ys(a) + 18);
    x.lineTo(wa, 400);
    x.clip();
    yield* peins(x, { sous: 10, z: [0, 100, wa, 400], couv: 1.6, l: [10, 30], e: [2, 5], r, j: 8, ang: (a, b) => -1.3 + fbm(a * .012, b * .02, 2) * 1.4, coul: (a, b) => entre([62, 40, 48], [20, 13, 24], borne((b - Ys(a) - 10) / 90)) });
    x.restore();
    return tv;
  });
  const devant = boite();
  sc.addChild(devant);
  const voile = sprite(P.Texture.WHITE, 0, 500, V + 80, 1100, 0x140c1c, 0);
  sc.addChild(voile);
  const noms = boite();
  for (const id in CH) noms.addChild(CH[id].depart, CH[id].titre);
  // la vallée est la seule chose qu'on attende
  await Promise.all([[pBas, bas], [pCirque, paroi], [pDevant, devant]].map(([p, b]) => p.then(t => {
    b.addChild(image(t));
    return A.souffle(++etapesFaites.n / 3.2);
  })));
  bas.y = haut.y = -30;

  // ---------- la montée ----------
  // Des aiguilles au second plan : elles passent plus lentement que le sol, et donnent le vide.
  const aiguille = (g, o, l, b) => function* () {
    const w = 460, h = 520, t = yield* massifG({ w, h, Y: x => 30 + 470 * Math.pow(Math.abs(x / w - .5 - .05 * Math.sin(g)) * 2, 1.15) - 90 * (crete(x * .016, g, 3) - .55) * doux(0, .18, Math.abs(x / w - .5)) + 14 * bruit(x * .08, g), ombre: o, lumiere: l, brume: b, neige: 0xffe6da, sommet: 80, alt: 260, voile: .85, k: .012, graine: g, gain: 3.4, l: [9, 26], e: [2, 5] });
    const f = t.x.createLinearGradient(0, 230, 0, h);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(1, 'rgba(0,0,0,1)');
    t.x.globalCompositeOperation = 'destination-out';
    t.x.fillStyle = f;
    t.x.fillRect(0, 0, w, h);
    return t;
  };
  const gAig = [], AIG = [aiguille(3, 0x44305e, 0xd08c88, 0xb47890), aiguille(12, 0x3a2c5a, 0xc08490, 0xa87090)];
  const second = boite();
  second.visible = false;
  sc.addChild(second, mer[2]);

  // Les morceaux de sol. Leur dessus est à zéro aux deux bouts : ils se raccordent dans n'importe quel ordre.
  const PW = 360, MG = 26, MD = 54, HM = 60, HP = 380, FOND = [30, 21, 42];
  const morceau = (graine, o) => {
    const R = v => v < 0 || v > 1 ? 0 : (o.bosse * fbm(v * 3.1 + graine, 2, 3) + o.cran * (Math.round(fbm(v * 2.2 + graine * 3, 5, 2) * 7) / 7)) * doux(0, .16, v) * doux(1, .84, v);
    const w = MG + PW + MD, haut = x => { // hors du morceau, le sol plonge : rien ne dépasse du voisin
      const v = (x - MG) / PW, h = v < 0 ? Math.pow(-v * PW / 5, 2) : v > 1 ? Math.pow((v - 1) * PW / 8, 2) : 0;
      return HM + R(v) + h;
    };
    const f = (a, b) => crete(a * .017 + graine, b * .008 + graine, 3);
    const coul = (a, b) => {
      const p = b - haut(a);
      if (p < -2) return 0;
      const n = bruit(a * .05 + graine, b * .09);
      if (p < 34 + 8 * n) { // le dessus, là où l'on marche
        const c = entre(o.sol, o.solOmbre, borne(p / 40 + n * .5));
        const trace = Math.exp(-Math.pow((p - 15 - 3 * Math.sin(a * .03)) / 6, 2));
        return [...entre(c, o.sentier, trace * .85), .85];
      }
      const l = borne(.42 + 3.2 * (f(a - 5, b) - f(a + 5, b)) + .2 * n), e = l * l * (3 - 2 * l);
      let c = entre(o.ombre, o.lumiere, e * (1 - .35 * borne(p / 260)));
      const banc = (p + 12 * bruit(a * .02, graine)) % 78; // les vires du rocher
      if (banc < 15 && bruit(a * .024 + graine, Math.floor(p / 78)) > o.vire) c = entre(c, o.dessus, .8);
      else if (banc > 66) c = entre(c, [24, 16, 34], .4);
      return [...entre(c, FOND, doux(90, 318, p)), .85];
    };
    const ang = (a, b) => {
      const p = b - haut(a);
      if (p < 36) return Math.atan2(haut(a + 4) - haut(a - 4), 8) + (o.herbe && p < 9 ? -1.2 : 0);
      return (p + 12 * bruit(a * .02, graine)) % 78 < 15 ? .05 : 1.35 + .7 * bruit(a * .02, b * .02 + graine);
    };
    const peint = function* () {
    const t = toile(w, HP), r = hasard(graine), x = t.x;
    x.save();
    x.beginPath();
    x.moveTo(0, HP);
    for (let a = 0; a <= w + 2; a += 2) x.lineTo(a, haut(a));
    x.lineTo(w, HP);
    x.closePath();
    x.clip();
    yield* touchesG(x, { sous: 7, z: [0, HM - 34, w, HP], couv: 1.1, l: [18, 42], e: [5, 10], ang, coul, r, j: 6 });
    yield* touchesG(x, { z: [0, HM - 34, w, 300], couv: .9, l: [8, 24], e: [1.6, 4.6], ang, coul, r, j: 10 });
    x.restore();
    if (o.herbe) for (let i = 0; i < 150; i++) {
      const a = MG + r() * PW, h = 5 + r() * 12, c = entre(o.sol, o.lumiere, r());
      x.strokeStyle = `rgb(${c.map(Math.round)})`;
      x.lineWidth = 1 + r() * 1.4;
      x.beginPath();
      x.moveTo(a, haut(a) + 3);
      x.quadraticCurveTo(a + 1, haut(a) - h * .6, a + 7 * (r() - .3), haut(a) - h);
      x.stroke();
    }
    // le bord gauche se fond dans le morceau d'avant
    x.globalCompositeOperation = 'destination-out';
    for (const [x0, x1, y0] of [[MG - 9, MG + 1, 0], [MG - 8, MG + 34, HM + 38]]) {
      const g = x.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(0, y0, x1, HP);
    }
    return t;
    };
    return { R, peint, garde: t => Object.assign(garde(t, MG / w, HM / HP), { R }) };
  };
  const ALPAGE = { bosse: 26, cran: 0, herbe: true, sol: [186, 128, 78], solOmbre: [92, 62, 60], sentier: [236, 190, 138], ombre: [54, 36, 56], lumiere: [186, 118, 84], dessus: [168, 122, 82], vire: 0 };
  const ROCHER = { bosse: 22, cran: 34, sol: [206, 144, 112], solOmbre: [98, 66, 82], sentier: [246, 206, 168], ombre: [52, 36, 66], lumiere: [206, 134, 106], dessus: [255, 232, 218], vire: -.12 };
  const NEVE = { bosse: 30, cran: 18, sol: [255, 238, 228], solOmbre: [176, 150, 196], sentier: [214, 176, 196], ombre: [52, 44, 88], lumiere: [176, 136, 160], dessus: [250, 236, 240], vire: -.4 };
  const MORCEAUX = [[21, ALPAGE], [33, ALPAGE], [45, ROCHER], [58, ROCHER], [64, NEVE], [71, NEVE]].map(m => morceau(...m)), SOLS = [[], [], []];

  // de quoi habiller le chemin
  const gSapin = [], gPierre = [];
  const sapins = [5, 9].map(g => function* () {
    const t = toile(120, 170);
    sapin(t.x, 60, 168, 160, [38, 26, 42], [142, 84, 74], hasard(g));
    return t;
  });
  const cailloux = [81, 86, 92].map(g => function* () {
    const t = toile(84, 56, 1.3);
    pierrePeinte(t.x, 42, 28, 66, 40, g, { carre: .7, ombre: [58, 42, 62], clair: [250, 206, 182] });
    return t;
  });

  // un mur de pierres sèches : des rangs de pierres inégales, sans mortier
  const mur = (x, z, h, l, coul, r) => {
    for (let y = z[1]; y < z[3];) {
      const k = mele(h[0], h[1], r());
      for (let a = z[0] - r() * l[1]; a < z[2];) {
        const w = mele(l[0], l[1], r()), c = coul(a + w / 2, y + k / 2), q = () => (r() - .5) * k * .24;
        if (c) {
          const d = (r() - .5) * 26, e = c.map(v => v + d | 0);
          x.fillStyle = `rgb(${e})`;
          x.beginPath();
          x.moveTo(a + 1 + q(), y + 2 + q());
          x.lineTo(a + w * .5, y + 1 + q());
          x.lineTo(a + w - 1 + q(), y + 2 + q());
          x.lineTo(a + w - 2 + q(), y + k - 1 + q());
          x.lineTo(a + 2 + q(), y + k - 1 + q());
          x.closePath();
          x.fill();
          for (let i = 0; i < 3; i++) {
            const m = 1.12 + r() * .3 - i * .2, b = y + k * (.24 + i * .24);
            x.strokeStyle = `rgba(${e.map(v => v * m | 0)},.7)`;
            x.lineWidth = k * .17;
            x.beginPath();
            x.moveTo(a + w * .18, b + q() * .5);
            x.lineTo(a + w * (.55 + r() * .28), b + q() * .5);
            x.stroke();
          }
        }
        a += w;
      }
      y += k;
    }
  };

  // les trois refuges : une maison à l'arche, une borie ronde, une tour à la fenêtre ronde
  const refuge = n => function* () {
    const t = toile(260, 240, 1.25), x = t.x, r = hasard(100 + n), c = 130, sol = 226;
    const forme = () => {
      x.beginPath();
      if (n === 0) { x.moveTo(46, sol); x.lineTo(50, 122); x.lineTo(210, 122); x.lineTo(214, sol); }
      if (n === 1) { x.moveTo(40, sol); x.bezierCurveTo(38, 120, 84, 52, c, 44); x.bezierCurveTo(176, 52, 222, 120, 220, sol); }
      if (n === 2) { x.moveTo(62, sol); x.lineTo(70, 74); x.lineTo(190, 74); x.lineTo(198, sol); }
      x.closePath();
    };
    x.save();
    forme();
    x.clip();
    x.fillStyle = '#1d1220';
    x.fillRect(0, 0, 260, 240);
    mur(x, [30, 40, 230, sol], [8, 13], [14, 34], (a, b) => entre([222, 156, 124], [74, 50, 74], borne((a - 60) / 130 + (b - 60) / 700 + .12 * bruit(a * .05, b * .05))), r);
    x.restore();
    const porte = (px, w, h) => { // une porte ronde, avec sa lumière au fond
      const g = x.createRadialGradient(px, sol - h * .4, 2, px, sol - h * .4, h * .9);
      g.addColorStop(0, '#ffdf94');
      g.addColorStop(.6, '#e88a3c');
      g.addColorStop(1, '#6a2c22');
      x.beginPath();
      x.moveTo(px - w / 2, sol);
      x.lineTo(px - w / 2, sol - h + w / 2);
      x.arc(px, sol - h + w / 2, w / 2, Math.PI, 0);
      x.lineTo(px + w / 2, sol);
      x.closePath();
      x.fillStyle = g;
      x.fill();
      for (let i = 0; i <= 8; i++) { // les pierres de l'arc
        const a = Math.PI + i * Math.PI / 8, q = w / 2 + 6;
        x.save();
        x.translate(px + Math.cos(a) * q, sol - h + w / 2 + Math.sin(a) * q);
        x.rotate(a + Math.PI / 2);
        x.fillStyle = `rgb(${entre([240, 184, 146], [112, 76, 88], borne(i / 8 + (r() - .5) * .3)).map(Math.round)})`;
        x.fillRect(-w * .16, -6, w * .32, 12);
        x.restore();
      }
    };
    const toit = (pts, neige) => {
      x.fillStyle = '#4a3040';
      x.beginPath();
      pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p));
      x.closePath();
      x.fill();
      x.save();
      x.clip();
      const y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1]));
      touches(x, { z: [20, y0, 240, y1], couv: 2, l: [14, 34], e: [3, 7], r, j: 12, ang: () => .03, coul: (a, b) => b - y0 < (y1 - y0) * neige + 8 * bruit(a * .06, n) ? [...entre([255, 236, 224], [176, 146, 184], borne((a - 70) / 130)), .9] : [...entre([176, 112, 96], [70, 46, 70], borne((a - 60) / 140)), .85] });
      x.restore();
    };
    if (n === 0) { toit([[34, 128], [66, 78], [194, 78], [226, 128]], .35); porte(118, 46, 72); }
    if (n === 1) { porte(134, 42, 66); toit([[98, 56], [114, 38], [150, 38], [164, 56]], .7); }
    if (n === 2) {
      toit([[52, 82], [84, 34], [176, 34], [208, 82]], .85);
      porte(112, 38, 62);
      const g = x.createRadialGradient(150, 122, 2, 150, 122, 20);
      g.addColorStop(0, '#dfe8ff');
      g.addColorStop(1, '#5a6cc0');
      x.fillStyle = g;
      x.beginPath();
      x.arc(150, 122, 17, 0, 7);
      x.fill();
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        x.fillStyle = `rgb(${entre([236, 184, 156], [96, 66, 88], borne(.5 + Math.cos(a) * .5)).map(Math.round)})`;
        x.beginPath();
        x.ellipse(150 + Math.cos(a) * 22, 122 + Math.sin(a) * 22, 6.4, 5, a + 1.57, 0, 7);
        x.fill();
      }
    }
    return t;
  };
  const gRefuge = [];

  // le marcheur : une cape, un sac, un chapeau, un bâton ; ses jambes sont à part, pour qu'il marche vraiment
  const trait = (x, c, w, ...p) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.beginPath();
    p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q));
    x.stroke();
  };
  const plein = (x, c, ...p) => {
    x.fillStyle = c;
    x.beginPath();
    p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q));
    x.closePath();
    x.fill();
  };
  const buste = (x, a, b) => { // a, b : le bas du cou
    trait(x, '#5c3a34', 11, [a - 9, b + 7], [a - 10, b + 19]);
    trait(x, '#a4694a', 3, [a - 14, b + 3], [a - 6, b + 2]);
    plein(x, '#7c2f34', [a - 3, b - 1], [a + 5, b], [a + 10, b + 27], [a - 9, b + 28]);
    plein(x, '#b9504a', [a - 3, b - 1], [a + 1, b], [a - 1, b + 27], [a - 9, b + 28]);
    trait(x, '#e09a66', 1.6, [a - 3, b], [a - 8, b + 25]);
    x.fillStyle = '#caa088';
    x.beginPath();
    x.arc(a + 2, b - 6, 5.6, 0, 7);
    x.fill();
    trait(x, '#2c1a26', 4, [a - 7, b - 9.500], [a + 11, b - 8.500]);
    trait(x, '#46283a', 6, [a - 1, b - 13], [a + 5, b - 13]);
  };
  const tm = toile(60, 70, 2);
  buste(tm.x, 28, 20);
  trait(tm.x, '#8c5a3c', 2.4, [44, 16], [47, 68]);
  trait(tm.x, '#7c2f34', 4.5, [33, 27], [44, 34]);
  const tj = toile(16, 30, 2);
  trait(tj.x, '#2a1a2a', 5.5, [7, 3], [7, 25]);
  trait(tj.x, '#1c1019', 5, [7, 26], [11, 26]);
  const tA = toile(64, 56, 2); // assis, les mains vers le feu
  trait(tA.x, '#2a1a2a', 6.5, [24, 46], [40, 39], [44, 51]);
  trait(tA.x, '#1c1019', 5, [44, 52], [49, 52]);
  buste(tA.x, 24, 20);
  trait(tA.x, '#7c2f34', 4.5, [28, 28], [44, 33]);
  const marcheur = boite(), jambes = [image(tj, 7 / 16, .1), image(tj, 7 / 16, .1)], debout = image(tm, 28 / 60, 0), assis = image(tA, 26 / 64, 53 / 56);
  jambes.forEach((j, i) => j.position.set(1 - i * 2, -26));
  jambes[1].tint = 0xb8a8c0;
  debout.y = -69;
  assis.x = -4;
  const lanterne = boite(sprite(HALO, 0, 0, 130, 130, 0xffb860, .6, true), sprite(HALO, 0, 0, 15, 15, 0xfff0c8, 1, true));
  lanterne.position.set(17, -36);
  marcheur.addChild(jambes[1], jambes[0], debout, assis, lanterne);
  // le feu du repos
  const tf = toile(54, 22, 1.6);
  trait(tf.x, '#3a2026', 7, [8, 17], [44, 12]);
  trait(tf.x, '#5c3230', 6, [12, 11], [46, 17]);
  trait(tf.x, '#e08040', 2, [16, 12], [38, 15]);
  const buches = image(tf, .5, 19 / 22), feu = boite(sprite(HALO, 0, -10, 300, 210, 0xff9440, .55, true), buches);
  const flammes = [[-7, 26, 13, 0xff7a30], [6, 30, 14, 0xff9a3c], [0, 38, 15, 0xffc860], [0, 22, 9, 0xfff0b0]].map(([x, h, e, c]) => {
    const s = sprite(TOUCHE, x, -4 - h * .42, h, e, c, .9, true);
    s.rotation = Math.PI / 2;
    s.x0 = x;
    return s;
  });
  const etincelles = Array.from({ length: 7 }, (_, i) => {
    const s = sprite(HALO, 0, 0, 5, 5, 0xffc070, 0, true);
    s.p = i / 7;
    return s;
  });
  feu.addChild(...flammes, ...etincelles);

  // ---------- le petit cirque vu d'en haut, dans une trouée de nuages ----------
  const vuDenHaut = function* () {
    const tp = toile(300, 170, 1.2), x = tp.x, r = hasard(52), E = [[74, 25, 112], [84, 32, 98], [95, 39, 82], [108, 46, 66]]; // le plancher, puis le bord de chaque gradin
    const sur = (j, a) => { // un bord ébréché, plus haut au fond : une montagne creusée, pas une arène
      const n = 1 + .16 * bruit(a * 2.6, 3) + .05 * j * bruit(a * 8, j + 5);
      return [150 + Math.cos(a) * E[j][0] * n, E[j][2] - Math.sin(a) * E[j][1] * n - j * 5 * bruit(a * 5 + 2, 9)];
    };
    // les neiges autour, qui se perdent dans les nuages
    touches(x, { z: [0, 0, 300, 160], couv: 4, l: [8, 22], e: [2, 5], r, j: 9, ang: (a, b) => (a < 150 ? -.5 : .5) + .6 * bruit(a * .03, b * .04), coul: (a, b) => {
      const d = Math.hypot((a - 150) / 146, (b - 78) / 74);
      return d < 1 ? [...entre([92, 72, 122], [252, 226, 222], borne(.55 + .9 * bruit(a * .035, b * .05))), .9 * doux(1, .74, d)] : 0;
    } });
    for (let j = 3; j > 0; j--) {
      for (let i = 0; i < 520; i++) { // les parois, de haut en bas ; la gauche dans l'ombre, la droite dans la lumière
        const a = mele(-.62, Math.PI + .62, r()), p = sur(j, a), q = sur(j - 1, a), l = borne(.42 + .5 * Math.cos(a) + .9 * bruit(a * 4, j * 3));
        const c = entre([54, 40, 88], [198, 134, 124], l);
        trait(x, `rgba(${c.map(Math.round)},.85)`, 1 + r() * 1.8, p, [mele(p[0], q[0], .3), q[1] + 1]);
      }
      for (let i = 0; i < 90; i++) {
        const a = mele(-.62, Math.PI + .62, r()), p = sur(j, a), q = sur(j, a + .05);
        if (bruit(a * 7, j * 4) > -.2) trait(x, r() < .6 ? '#f6e4e4' : '#a892c4', 1 + r() * (1.4 + j * .7), p, q);
      }
    }
    // le plancher et la vallée qui s'ouvre
    touches(x, { z: [40, 84, 260, 168], couv: 4, l: [6, 16], e: [1.6, 4], r, j: 8, ang: () => .05, coul: (a, b) => {
      const d = Math.hypot((a - 150) / 74, (b - 112) / 25), ouv = b > 112 && Math.abs(a - 150) < 74 - (b - 112) * .3;
      return d < 1 || ouv ? [...entre([90, 62, 76], [176, 122, 88], borne(.5 + bruit(a * .04, b * .09))), .9 * doux(166, 132, b)] : 0;
    } });
    trait(x, 'rgba(255,248,240,.95)', 1.8, [118, 74], [118, 96]);
    trait(x, 'rgba(255,238,226,.9)', 1.4, [118, 96], [130, 104], [142, 110], [138, 120], [150, 130], [146, 146]);
    [[164, 114], [170, 118], [160, 122], [172, 126]].forEach(p => { x.fillStyle = '#ffd890'; x.fillRect(p[0], p[1], 2, 2); });
    return tp;
  };
  const petit = boite(), lueurVal = sprite(HALO, 16, 34, 60, 36, 0xffb868, .5, true), trouee = boite(petit, lueurVal, sprite(BRUME, 0, -46, 330, 60, 0xe2b6cc, .55), // les nuages reviennent sur tous les bords : une trouée, pas une île
    sprite(BRUME, -128, -6, 250, 120, 0xecc4d2, .95), sprite(BRUME, 132, -2, 250, 120, 0xf2ccd6, .95), sprite(BRUME, -104, 44, 280, 110, 0xf2ccd8, 1), sprite(BRUME, 108, 48, 280, 110, 0xf6d4dc, 1), sprite(BRUME, 0, 84, 460, 120, 0xf6d8e0, 1), sprite(BRUME, 20, 92, 460, 100, 0xf6d8e0, 1));
  trouee.visible = false;

  const monde = boite(), fondSol = boite(), derriere = boite(), sols = boite(), objets = boite(), avant = boite(), traits = boite();
  monde.addChild(fondSol, sols, derriere, objets, feu, marcheur, traits);
  monde.visible = false;
  sc.addChild(trouee, mer[3], monde, avant, noms);
  const lucio = lucioles(sc, 16 + Math.round(large * 14), () => [(Math.random() - .5) * V * 1.1, 420 + Math.random() * 380, .5 + Math.random() * .7]);

  // ---------- l'intérieur des refuges : un mur commun, et une œuvre par refuge ----------
  const wi = V + 60, YI = 742;
  const interieur = function* () {
    const ti = toile(wi, 1000, .62), x = ti.x, r = hasard(61);
    x.fillStyle = '#0f090f';
    x.fillRect(0, 0, wi, 1000);
    const clair = (a, b) => borne(1.12 - Math.hypot((a - wi / 2) / 430, (b - 500) / 470)) ** 1.4;
    mur(x, [0, 0, wi, YI + 6], [26, 46], [44, 128], (a, b) => entre([26, 17, 26], [168, 124, 108], clair(a, b)), r);
    yield;
    mur(x, [0, YI + 4, wi, 1000], [30, 52], [120, 260], (a, b) => entre([22, 15, 22], [138, 100, 90], clair(a, mele(b, 560, .55))), r); // les dalles du sol
    for (let i = 0; i < 2; i++) yield* peins(x, { z: [Math.max(0, wi / 2 - 520), 60, Math.min(wi, wi / 2 + 520), 1000], couv: .32, l: [18, 60], e: [3, 10], r, j: 16, ang: (a, b) => .5 * bruit(a * .01, b * .02), coul: (a, b) => [...entre([30, 18, 30], [212, 156, 126], clair(a, b) * (.55 + .8 * bruit(a * .03, b * .05 + i))), .3] });
    const g = x.createLinearGradient(0, YI - 26, 0, YI + 22);
    g.addColorStop(0, 'rgba(10,6,12,0)');
    g.addColorStop(.6, 'rgba(10,6,12,.55)');
    g.addColorStop(1, 'rgba(10,6,12,0)');
    x.fillStyle = g;
    x.fillRect(0, YI - 26, wi, 48);
    return ti;
  };
  const dedans = boite(), murI = boite(), salle = boite(), KO = borne(V / 520, .82, 1.12);
  dedans.visible = false;
  dedans.pivot.set(0, 520);
  dedans.y = 520;
  salle.position.set(0, YI);
  salle.scale.set(KO);
  dedans.addChild(murI, salle);
  sc.addChild(dedans);
  const REFUGES = Peint.lieux.montagne.annexe(A);

  // ---------- ce qui se peint derrière, pendant qu'on regarde la vallée ----------
  // Dans l'ordre où l'on en aura besoin. « depart » suffit pour quitter la vallée ; les lointains, eux, apparaissent en fondu quand ils sont prêts.
  const attendus = {};
  const peinsPlusTard = (nom, g, f) => attendus[nom] || (attendus[nom] = A.part(nom, g).then(t => { f(t); }));
  const depart = [
    ...MORCEAUX.map((m, i) => peinsPlusTard('sol' + i, m.peint, t => { SOLS[i >> 1][i % 2] = m.garde(t); })),
    ...sapins.map((g, i) => peinsPlusTard('sapin' + i, g, t => { gSapin[i] = garde(t, .5, 165 / 170); })),
    ...cailloux.map((g, i) => peinsPlusTard('pierre' + i, g, t => { gPierre[i] = garde(t, .5, 47 / 56); })),
    ...[0, 1, 2].map(i => peinsPlusTard('hutte' + i, refuge(i), t => { gRefuge[i] = Object.assign(garde(t, .5, 226 / 240), { porte: [[-12, 72], [4, 66], [-18, 62]][i] }); }))
  ];
  const hauteurs = [
    peinsPlusTard('haut', () => cielPeintG({ w: wf, h: 1060, hor: 1000, haut: 0x05071a, mil: 0x1c1c50, bas: 0xa8607a, voiles: [[0x3a2f86, .8, -.1], [0x2c7a80, .7, .02], [0xc88458, .4, .16]], lune: [wf / 2 + xl, 230], graine: 31, etoiles: 2.2 }), t => { haut.addChild(image(t)); nuit.pret = true; }),
    ...loin.map((s, i) => peinsPlusTard('loin' + i, s.peint, t => { s.addChild(image(t)); s.pret = true; })),
    ...AIG.map((g, i) => peinsPlusTard('aiguille' + i, g, t => { gAig[i] = garde(t); if (gAig[0] && gAig[1] && C) aiguilles(); })),
    peinsPlusTard('nuage', nuage, t => { const g = garde(t); mer.forEach(b => b.garnis(g)); }),
    peinsPlusTard('petit', vuDenHaut, t => { petit.addChild(image(t, .5, .5)); })
  ];
  const lesRefuges = id => [peinsPlusTard('interieur', interieur, t => { murI.addChild(image(t)); }), ...CH[id].etapes.filter(e => REFUGES[e]).map(e => unRefuge(e))];
  const unRefuge = e => { // toutes les images d'une œuvre, sous « refuge-<nom>-… »
    const q = REFUGES[e];
    q.T = q.T || {};
    return Promise.all(Object.keys(q.peint).map(n => peinsPlusTard(`refuge-${e}-${n}`, q.peint[n], t => { q.T[n] = garde(t, .5, .5); })));
  };
  const rate = () => {}; // une image qui manque n'empêche pas de marcher
  hauteurs.forEach(p => p.catch(rate));

  // ---------- construire un chemin : poser les morceaux bout à bout ----------
  let C = null; // le chemin en cours : ses morceaux, ses haltes, son sommet
  const vide = b => b.removeChildren().forEach(c => c.destroy({ children: true })); // les images peintes restent, elles servent à tous
  const ORDRE = [[-1, -36, 52, 27], [1, 8, 56, 29], [2, 42, 46, 25], [0, -14, 50, 26, 21], [1, 24, 46, 24, 21], [2, 4, 45, 24, 40]]; // le bas du cairn
  const DESSUS = [[2, 40, 22, 59], [1, 34, 20, 75], [0, 27, 17, 90], [-2, 20, 14, 103], [-74, 38, 22, -3], [80, 40, 23, -3], [-60, 28, 17, 14], [66, 27, 17, 14], [-108, 30, 18, -4], [112, 32, 18, -4], [-92, 22, 14, 10], [96, 23, 14, 10], [-136, 26, 16, -5], [140, 24, 15, -5]];
  const solY = x => {
    let p = C.sols[0];
    for (const q of C.sols) if (q.x <= x) p = q;
    return p.y - p.pente * (x - p.x) + p.g.R((x - p.x) / p.l);
  };
  // sur une pente, un objet large se pose sur son point le plus bas : sinon un de ses bords flotte
  const assise = (x, d) => Math.max(solY(x - d), solY(x), solY(x + d));
  function batis(id) {
    [fondSol, sols, derriere, objets, traits, second, avant].forEach(vide);
    const c = CH[id], r = hasard(id.length * 7 + 3), raide = mele(1, .56, large);
    C = { id, sols: [], haltes: [], refuges: [], feux: [] };
    let x = 0, y = 0, n = 0;
    const met = (etage, pente, l = PW) => {
      const g = SOLS[etage][n++ % 2], p = { x, y, l, pente, g }, a = Math.atan(-pente);
      C.sols.push(p);
      for (const [dx, dy, t, b] of [[0, 330, 0, fondSol], [0, 250, 0x9c90b4, fondSol], [0, 0, 0xffffff, sols]]) {
        if (!t) { // sous le sol peint, un fond uni de la même couleur
          const f = sprite(P.Texture.WHITE, x + l / 2, y - pente * l / 2 + dy + 700, l + 4, 1400, num(FOND));
          b.addChildAt(f, 0);
          continue;
        }
        const s = pose(g, x + dx, y + dy, 1, t);
        s.scale.set(s.kx * l / PW / Math.cos(a), s.ky);
        s.skew.y = a;
        b.addChild(s);
      }
      x += l;
      y -= pente * l;
      return p;
    };
    // avant le départ, la prairie qu'on vient de traverser
    const avantDepart = 3 + Math.round(large * 2);
    x = -avantDepart * PW;
    y = avantDepart * PW * .07;
    for (let i = 0; i < avantDepart; i++) met(0, .07);
    C.haltes.push({ x: -40 });
    const N = c.etapes.length;
    c.etapes.forEach((e, i) => {
      const etage = Math.min(2, Math.floor((i + .35) / N * 3)), p = c.pente * raide * (.88 + .24 * r());
      if (e === 'pas') {
        met(etage, p);
        C.haltes.push({ x: x - 4, etage });
      } else if (e === 'sommet') {
        met(2, Math.max(p, .7 * raide), 300);
        C.cairn = x + 112;
        C.haltes.push({ x: x + 14, sommet: true, etage: 2 });
        met(2, .02, 210);
        met(2, -.75 * mele(1, .7, large), 330);
        met(2, -1.05 * mele(1, .7, large));
        met(2, -.9 * mele(1, .7, large));
        met(2, -.8 * mele(1, .7, large));
      } else {
        met(etage, p, 270);
        const bx = x + 188;
        C.haltes.push({ x: x + 44, refuge: e, etage });
        C.refuges.push({ n: e, x: bx });
        met(etage, .015, 340);
      }
    });
    C.fin = C.haltes[N].x;
    C.haut = -solY(C.fin);
    // les refuges, enfoncés de quelques unités dans le sol
    C.refuges.forEach(q => {
      const g = gRefuge[REFUGES[q.n].hutte], b = solY(q.x) + 12, s = pose(g, q.x, b, 1.04);
      q.y = b;
      q.lueur = sprite(HALO, q.x + g.porte[0], b - 26, 150, 130, 0xffa850, .3, true);
      q.seuil = sprite(HALO, q.x + g.porte[0], b + 5, 170, 34, 0xffa850, .2, true);
      derriere.addChild(s);
      objets.addChild(q.lueur, q.seuil);
      for (const [dx, k, i] of [[-122, .5, 0], [104, .62, 1], [128, .4, 2]]) objets.addChild(pose(gPierre[i], q.x + dx, solY(q.x + dx) + 12, k, 0xe0c8d0));
    });
    // une lumière à chaque halte : trois pierres et une flamme
    C.haltes.forEach((h, i) => {
      if (!i || h.refuge !== undefined || h.sommet) return;
      const hx2 = h.x + 78, b = assise(hx2, 15) + 9;
      objets.addChild(pose(gPierre[0], hx2, b, .46), pose(gPierre[1], hx2 + 1, b - 14, .36), pose(gPierre[2], hx2, b - 25, .24));
      h.lueur = boite(sprite(HALO, 0, 0, 90, 90, 0xffb860, .8, true), sprite(HALO, 0, 0, 15, 15, 0xfff0c0, 1, true));
      h.lueur.position.set(hx2, b - 36);
      objets.addChild(h.lueur);
    });
    // les sapins en bas, puis des rochers, de plus en plus rares
    const libre = a => C.haltes.every(h => Math.abs(h.x + 34 - a) > 100) && C.refuges.every(q => Math.abs(q.x - a) > 170);
    C.sols.forEach(p => {
      const e = SOLS.findIndex(s => s.includes(p.g)), nb = e === 0 ? 5 : e === 1 ? 3 : 1;
      for (let i = 0; i < nb; i++) {
        const a = p.x + r() * p.l;
        if (!libre(a) || a > C.fin - 60) continue;
        if (e === 0 || (e === 1 && r() < .3)) {
          const s = pose(gSapin[i % 2], a, assise(a, 12) + 7, e ? .42 + r() * .25 : .6 + r() * .55);
          if (r() < .5) s.scale.x *= -1;
          derriere.addChild(s);
        } else {
          const q = .35 + r() * .5;
          objets.addChild(pose(gPierre[i % 3], a, assise(a, q * 30) + (r() < .5 ? 8 : 30), q, e === 2 ? 0xdcd4f0 : 0xe8ccc8));
        }
      }
    });
    // le cairn du sommet
    C.pierres = boite();
    C.pierres.position.set(C.cairn, solY(C.cairn) + 14);
    objets.addChild(C.pierres);
    ORDRE.forEach(([i, a, w, h, b = 0], j) => C.pierres.addChild(caillou(j, a, w, h, b)));
    for (let i = 0; i < Math.min(memo.pierres || 0, DESSUS.length); i++) C.pierres.addChild(posee(i));
    C.pierres.scale.set(1.25);
    C.veille = sprite(HALO, C.cairn, solY(C.cairn) - 50, 380, 320, 0xffc27a, .3, true);
    derriere.addChild(C.veille);
    C.eclat = sprite(HALO, C.cairn - 40, solY(C.cairn) - 40, 230, 190, 0xff9c50, .4, true);
    objets.addChild(C.eclat);
    // les aiguilles du second plan, chacune réglée pour passer à un moment du chemin
    aiguilles();
    // le tout premier plan : de grandes ombres qui défilent plus vite
    for (let i = 0; i < 5; i++) {
      const s = i < 2 ? pose(gSapin[i], 0, 0, 2.1, 0x2c2034) : pose(gPierre[i % 3], 0, 0, 4.2, 0x2c2440);
      s.q = i / 4.6;
      s.x0 = (i % 2 ? 1 : -1) * V * .44;
      avant.addChild(s);
    }
    C.x = C.haltes[pas].x;
  }
  function aiguilles() {
    vide(second);
    if (!gAig[0] || !gAig[1]) return;
    const n = 3 + Math.round(large * 3), r = hasard(C.id.length * 11);
    for (let i = 0; i < n; i++) {
      const s = pose(gAig[i % 2], 0, 0, mele(.8, 1.15, r()));
      if (i % 2) s.scale.x *= -1;
      s.q = (i + .75) / (n + .3);
      s.x0 = [-.34, .3, -.12, .42][i % 4] * V * .9;
      s.alpha = 0;
      second.addChild(s);
    }
  }
  const caillou = (j, a, w, h, b) => {
    const s = pose(gPierre[j % 3], a, -b, 1);
    s.setSize(w * 84 / 66, h * 56 / 40);
    return s;
  };
  const posee = i => {
    const [a, w, h, b] = DESSUS[i];
    return caillou(i + 1, a, w, h, b);
  };

  // ---------- ce qui se passe ----------
  const memoire = A.memoire('montagne'), lu = memoire.lis();
  const memo = lu && typeof lu === 'object' ? lu : {};
  const note = () => memoire.ecris({ but: memo.but || null, chemin: memo.chemin || null, pas: memo.pas || 0, pierres: memo.pierres || 0, trace: 2 });
  if (!CH[memo.chemin]) memo.chemin = null;
  if (memo.chemin === 'court' && !memo.trace && memo.pas > 3) memo.pas++; // le chemin court a gagné un refuge juste avant le sommet (V79)
  let mode = 'cirque', pas = 0, promenade = false, marche = null, dans = null, jeu = null, attend = null, visite = false, repos = 9, pierre = null, deposee = false, occupe = false, eveil = 0;
  let vo = 0, h = 0, di = 0, cx = 0, cy = 0, zg = .84, ph = 0, teinte = -1;
  const doigt = { x: 0, y: 0, tenu: false, vite: 0 }; // le doigt, dans le repère de l'œuvre
  const halte = () => C && C.haltes[pas];
  const ZT = mele(.84, .9, large);

  function pars(id) { // on quitte la vallée par ce chemin
    if (!promenade) {
      memo.chemin = id;
      memo.pas = 0;
      note();
    }
    pas = 0;
    entre2(id);
    son(4);
    setTimeout(() => son(7, .6), 260);
  }
  // un court moment d'attente, si le chemin n'est pas encore peint ; la vallée reste vivante pendant ce temps
  async function patiente(quoi, promesses, noms) {
    attend = quoi;
    A.hate(true, noms);
    try {
      await Promise.all(promesses);
      return true;
    } finally {
      attend = null;
      A.hate(false);
    }
  }
  async function entre2(id) {
    if (attend) return;
    try {
      await patiente(id, pas ? [...depart, ...hauteurs] : depart, pas ? null : ['sol', 'sapin', 'pierre', 'hutte']);
    } catch (e) {
      return;
    }
    lesRefuges(id).forEach(p => p.catch(rate));
    deposee = false;
    visite = false;
    marche = null;
    repos = pas ? 9 : 0;
    batis(id);
    mode = 'montee';
    dans = null;
    h = pas / CH[id].etapes.length;
    [cx, cy, zg] = cadre();
  }
  function avance() {
    if (marche || dans || attend || !C || pas >= C.haltes.length - 1) return;
    pas++;
    if (!promenade) {
      memo.pas = pas;
      note();
    }
    visite = false;
    repos = 0;
    marche = { de: C.x, a: C.haltes[pas].x, t: 0, d: Math.abs(C.haltes[pas].x - C.x) / 92 };
    son([0, 2, 4, 5, 7, 9, 11, 12, 14][pas % 9]);
  }
  function arrivee() {
    const k = halte();
    if (k.refuge !== undefined) [7, 9, 11].forEach((d, i) => setTimeout(() => son(d, .6), i * 170));
    else if (k.sommet) [0, 4, 7, 11, 14].forEach((d, i) => setTimeout(() => son(d, .8), i * 230));
    else son(7, .5);
  }
  function auCirque() {
    mode = 'cirque';
    marche = null;
    if (promenade || deposee) {
      promenade = false;
      pas = memo.chemin ? memo.pas || 0 : 0;
    }
  }
  async function entrer() {
    const e = halte().refuge;
    if (dans || attend || !e) return;
    son(4, .8);
    try {
      await patiente('refuge', [peinsPlusTard('interieur'), unRefuge(e)], ['interieur', 'refuge-' + e]);
    } catch (x) {
      return;
    }
    vide(salle);
    doigt.tenu = false;
    jeu = REFUGES[e].monte(salle, REFUGES[e].T);
    murI.tint = REFUGES[e].teinte;
    dans = e;
    visite = true;
  }
  // la leçon : un doigt de lumière fait le geste, sur le vrai refuge ; quand elle se referme, le refuge est remis à neuf
  let demo = null, monteX = 0, monteY = 0; // pendant la leçon, la pièce se pousse pour ne pas être cachée par la feuille
  const main = boite();
  {
    const t = toile(64, 150, 2), x = t.x, g = x.createLinearGradient(0, 0, 0, 150);
    g.addColorStop(0, 'rgba(255,236,206,.98)');
    g.addColorStop(.45, 'rgba(240,186,150,.9)');
    g.addColorStop(1, 'rgba(200,130,110,0)');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(12, 150);
    x.bezierCurveTo(10, 90, 12, 60, 14, 30);
    x.bezierCurveTo(16, -4, 48, -4, 50, 30);
    x.bezierCurveTo(52, 60, 54, 90, 52, 150);
    x.fill();
    x.fillStyle = 'rgba(255,250,238,.75)';
    x.beginPath();
    x.ellipse(32, 20, 10, 13, 0, 0, 7);
    x.fill();
    x.strokeStyle = 'rgba(120,60,60,.35)';
    x.lineWidth = 1.6;
    for (const b of [56, 62]) { x.beginPath(); x.moveTo(22, b); x.quadraticCurveTo(32, b + 4, 42, b); x.stroke(); }
    main.rond = sprite(ANNEAU, 0, 0, 60, 60, 0xffe0a0, 0, true);
    main.halo = sprite(HALO, 0, 0, 120, 120, 0xffd890, .4, true);
    main.doigt = image(t, .5, .1);
    main.doigt.rotation = -.3;
    main.addChild(main.halo, main.rond, main.doigt);
  }
  const neuf = () => {
    salle.removeChild(main);
    vide(salle);
    jeu = REFUGES[dans].monte(salle, REFUGES[dans].T);
  };
  function montreLeGeste(oui, haut = 1000, cote = 0) { // haut : où commence la feuille (0 à 1000) ; cote : la place qu'elle prend à droite
    if (!dans || !oui === !demo) return;
    monteX = oui ? -cote / 2 : 0;
    monteY = oui && !cote ? -Math.max(0, YI + 62 * KO - haut) : 0;
    A.coupe(!!oui); // la leçon est muette : le premier son vient du vrai doigt
    neuf();
    demo = oui ? { t: 0, x: 0, y: -40, tenu: false, vite: 0, a: 0 } : null;
    if (demo) salle.addChild(main);
  }
  function joueLeGeste(t, dt) {
    const d = demo, [x, y, tenu] = jeu.montre ? jeu.montre(d.t += dt) : [0, -200, false], k = 1 - Math.exp(-dt * 9), ax = d.x, ay = d.y;
    d.x += (x - d.x) * k;
    d.y += (y - d.y) * k;
    d.vite = mele(d.vite, 0, 1 - Math.exp(-dt * 5)) + (d.tenu ? Math.hypot(d.x - ax, d.y - ay) : 0);
    if (tenu && !d.tenu) { d.tenu = true; d.vite = 0; if (jeu.touche) jeu.touche(d.x, d.y); } else if (!tenu && d.tenu) { d.tenu = false; if (jeu.relache) jeu.relache(d.x, d.y); }
    jeu.image(t, dt, d);
    d.a = mele(d.a, d.tenu ? 1 : 0, 1 - Math.exp(-dt * 12));
    if (salle.children[salle.children.length - 1] !== main) salle.addChild(main);
    main.position.set(d.x, d.y);
    main.doigt.scale.set(main.doigt.k0 * mele(1.16, .98, d.a));
    main.doigt.alpha = mele(.72, 1, d.a);
    main.doigt.y = mele(-6, 0, d.a);
    main.halo.alpha = .2 + .4 * d.a;
    const e = 46 + 22 * (t * 1.2 % 1);
    main.rond.setSize(e, e);
    main.rond.alpha = d.a * .9 * (1 - t * 1.2 % 1);
  }
  const ausol = (x, y) => { // de l'écran au repère de l'œuvre
    doigt.x = (x - dedans.x) / KO;
    doigt.y = (y - YI) / KO;
  };
  function posePierre() {
    if (pierre || deposee) return;
    const i = Math.min(memo.pierres || 0, DESSUS.length - 1), s = posee(i);
    pierre = { s, t: 0, x: s.x, y: s.y };
    C.pierres.addChild(s);
    memo.pierres = (memo.pierres || 0) + 1;
    memo.but = memo.chemin = null;
    memo.pas = 0;
    note();
  }
  async function poseBut() {
    if (occupe) return;
    occupe = true;
    const but = await A.demande({ titre: 'Vers quoi veux-tu avancer ?', exemple: 'Apprendre un morceau', bouton: 'Choisir mon chemin', max: 60 });
    occupe = false;
    if (!but) return; // on n'a rien écrit : rien ne change
    memo.but = but;
    memo.chemin = null;
    memo.pas = 0;
    note();
    promenade = false;
    pas = 0;
    mode = 'choix';
  }
  // où la vue doit se poser : le marcheur et la lumière suivante dans le même cadre
  function cadre() {
    const k = C.haltes[pas], s = C.haltes[Math.min(pas + 1, C.haltes.length - 1)];
    const y = solY(C.x);
    if (k.sommet && !marche) return [C.cairn - mele(54, 0, large), y + 26, ZT * .92];
    const vers = marche ? marche.a : s.x, dx = borne((vers - C.x) * .42, -40, 170), dy = (solY(C.x + dx * 2) - y) * .3;
    return [C.x + dx, y + dy, ZT * (k.refuge !== undefined && !marche ? 1.08 : 1)];
  }
  const FY = 672; // la hauteur du sol sous le marcheur, à l'écran

  if (memo.but && memo.chemin) pas = borne(memo.pas || 0, 0, CH[memo.chemin].etapes.length);

  const scene = {
    racine: sc,
    arrive() {
      if (memo.but && !memo.chemin && mode === 'cirque') mode = 'choix';
    },
    image(t, dt, i) {
      const k = 1 - Math.exp(-dt * 1.5), monte = mode === 'montee', px = -i.x * 22;
      vo = borne(vo + (monte ? dt : -dt) / 2.6);
      const v = doux(0, 1, vo), N = C ? C.haltes.length - 1 : 1;

      // ----- la marche -----
      let allure = 0;
      if (marche && vo > .55) {
        marche.t += dt / marche.d;
        const e = doux(0, 1, borne(marche.t)), avantX = C.x;
        C.x = mele(marche.de, marche.a, e);
        allure = borne((C.x - avantX) / Math.max(dt, .001) / 60);
        ph += (C.x - avantX) * .125;
        if (marche.t >= 1) {
          marche = null;
          arrivee();
        }
      } else if (!marche) repos += dt;
      if (C) {
        const kc = 1 - Math.exp(-dt * 2.2), [a, b, z] = cadre();
        cx = mele(cx, a, kc);
        cy = mele(cy, b, kc);
        zg = mele(zg, z, k);
      }
      const but = C ? borne((C.x + 40) / (C.fin + 40)) : 0;
      h = mele(h, but, k);
      const hv = h * v, auSommet = C && halte() && halte().sommet && !marche && monte;

      // ----- le ciel, qui s'ouvre avec la hauteur -----
      nuit.ne = mele(nuit.ne, nuit.pret ? 1 : 0, k);
      nuit.alpha = doux(.12, .8, hv) * nuit.ne;
      bas.x = haut.x = px * .1;
      eveil = mele(eveil, auSommet ? (deposee ? 1 : .55) : doux(.72, 1, hv) * .3, k * .5);
      aurore.visible = eveil > .01;
      aurore.children.forEach((s, j) => {
        s.x = s.x0 + Math.sin(t * .11 + j * 1.9) * 46;
        s.scale.x = s.kx * (1 + .22 * Math.sin(t * .17 + j * 2.3));
        s.alpha = eveil * (.36 + .24 * Math.sin(t * .43 + j * 1.7));
      });

      // ----- les lointains : ils descendent quand on monte -----
      const leve = doux(.05, .75, hv);
      loin.forEach(s => {
        s.visible = hv > .02;
        s.alpha = mele(s.alpha, s.pret ? 1 : 0, k);
      });
      loin[0].position.set(px * .14, 300 + 40 * hv - 20 * leve);
      loin[1].position.set(px * .26, 372 + 40 * hv + 60 * (1 - large) * doux(.6, .9, hv));
      const nu = doux(.45, .82, hv);
      mer.forEach((b, j) => {
        b.visible = nu > .01;
        if (!b.visible) return;
        b.alpha = nu;
        b.y = b.y0 + (1 - nu) * (180 + j * 60);
        b.children.forEach((s, q) => { s.x = ((q * b.pas + t * b.v) % b.tour + b.tour) % b.tour - b.tour / 2 + px * (.3 + j * .25); });
      });

      // ----- le cirque -----
      const chute = doux(.12, .74, hv);
      cirque.visible = chute < .995;
      cirque.scale.set(1 + .22 * v);
      cirque.position.set(px * mele(.45, .35, v), 760 + 50 * v + chute * 760 + hv * 130);
      devant.position.set(px * 1.5, 640 + v * 460);
      devant.visible = vo < .98;
      if (cirque.visible) {
        eau.forEach(s => {
          const p = (t * .34 + s.p) % 1, a = p < .42 ? mele(yTete, yBrise, p / .42) : mele(yBrise, yFond, (p - .42) / .58);
          s.position.set(xe + (p < .42 ? -5 : 3) + s.dx * (p < .42 ? .3 : .75), a);
          s.alpha = .75 * Math.sin(Math.PI * p);
        });
        embruns[0].alpha = .42 + .08 * Math.sin(t * 1.3);
        nappe.forEach((s, j) => { s.x = (j ? 120 : -60) + Math.sin(t * .06 + j * 2) * 50; });
        const actif = memo.but && memo.chemin && !promenade ? memo.chemin : null;
        for (const id in CH) {
          const c = CH[id], cible = attend === id ? 1.2 : mode === 'choix' ? (attend ? .25 : 1) : monte ? 0 : actif === id ? .9 : 0;
          c.vue = mele(c.vue, cible, k);
          c.touches.forEach((s, j) => {
            s.visible = c.vue > .02;
            s.alpha = c.vue * (.72 + .28 * Math.sin(t * 2.2 - j * .42));
          });
          const nom = mode === 'choix' ? 1 : 0;
          c.titre.alpha = mele(c.titre.alpha, nom, k);
          c.depart.alpha = c.titre.alpha * .8;
        }
        huttes.forEach((s, j) => { s.alpha = (.62 + .1 * Math.sin(t * 2.1 + j * 2)) * (1 - v); });
        phare.alpha = ((memo.pierres ? .75 : .3) + .12 * Math.sin(t * 1.1)) * (1 - v);
        ici.visible = !!actif && vo < .6;
        if (ici.visible) {
          const l = CH[actif].ligne, p = l[Math.round(borne(pas / CH[actif].etapes.length) * (l.length - 1))];
          ici.position.set(p[0], p[1] - 4);
          ici.scale.set(1 + .08 * Math.sin(t * 2.4));
        }
      }
      noms.visible = mode === 'choix' || CH.court.titre.alpha > .02;
      noms.x = cirque.x;
      voile.alpha = mele(voile.alpha, mode === 'choix' ? .22 : 0, k);
      voile.visible = voile.alpha > .01;

      // ----- la montée -----
      monde.visible = second.visible = avant.visible = !!C && vo > .02;
      if (monde.visible) {
        const recule = (1 - v) * 620;
        monde.scale.set(zg);
        monde.position.set(px - cx * zg, FY - cy * zg - i.y * 8 + recule);
        // la lumière du soir s'éteint sur la pierre (par paliers, et seulement avec la carte graphique)
        const niv = gpu ? Math.round(h * 14) : 0;
        if (niv !== teinte) {
          teinte = niv;
          const c = num(entre([255, 255, 255], [164, 172, 232], niv / 14));
          sols.tint = derriere.tint = fondSol.tint = c;
          second.tint = num(entre([255, 255, 255], [150, 152, 222], niv / 14));
          loin.forEach(s => { s.tint = num(entre([255, 255, 255], [206, 196, 244], niv / 14)); });
        }
        second.children.forEach(s => {
          const e = h - s.q;
          s.position.set(s.x0 - e * V * 1.1 + px * .6, 430 + e * 620 + recule * .5);
          s.alpha = v * doux(-.42, -.2, e) * doux(.36, .22, e) * (1 - doux(.8, .93, hv)) * .95;
          s.visible = s.y < 900 && s.alpha > .01;
        });
        avant.children.forEach(s => {
          const e = h - s.q;
          s.position.set(s.x0 - e * V * 5 + px * 2.2, 1050 + Math.abs(e) * 260 + recule);
          s.visible = Math.abs(s.x) < V && s.y < 1300;
        });
        // le marcheur, debout ou assis près du feu
        const y = solY(C.x) + 15, k2 = halte(), pose2 = !marche && repos > 2.2 && !(k2.sommet) && !dans, sur = k2.sommet ? 0 : doux(1.6, 2.8, marche ? 0 : repos);
        assis.visible = pose2;
        debout.visible = jambes[0].visible = jambes[1].visible = !pose2;
        marcheur.position.set(C.x, y - Math.abs(Math.sin(ph)) * 2.4 * allure);
        marcheur.scale.set(1.12);
        jambes[0].rotation = Math.sin(ph) * .5 * allure;
        jambes[1].rotation = -Math.sin(ph) * .5 * allure;
        debout.rotation = .05 * allure;
        lanterne.visible = !pose2;
        lanterne.rotation = Math.sin(ph) * .05 * allure;
        const fx = C.x + 36, penche = Math.atan2(solY(C.x + 34) - solY(C.x - 14), 48);
        assis.rotation = penche;
        assis.y = -9 * Math.sin(penche); // sur la pente, on s'assoit dans la pente
        feu.visible = sur > .01;
        feu.alpha = sur;
        feu.position.set(fx, solY(fx) + 20);
        buches.rotation = penche;
        flammes.forEach((s, j) => {
          s.scale.set(s.kx * (.85 + .2 * Math.sin(t * 9 + j * 2) + .1 * Math.sin(t * 17 + j)), s.ky * (.9 + .15 * Math.sin(t * 11 + j * 3)));
          s.x = s.x0 + Math.sin(t * 6 + j * 2) * 1.6;
        });
        etincelles.forEach((s, j) => {
          const p = (t * .32 + s.p) % 1;
          s.position.set(Math.sin(t * 1.4 + j * 2.1) * (4 + 14 * p), -20 - p * 86);
          s.alpha = (1 - p) * .9;
        });
        C.haltes.forEach((q, j) => {
          if (!q.lueur) return;
          const vu = Math.abs(q.x - cx) < V;
          q.lueur.visible = vu;
          if (vu) q.lueur.alpha = (C.x > q.x - 30 ? .95 : j === pas + 1 ? .72 : .4) + .08 * Math.sin(t * 3 + j);
        });
        C.refuges.forEach((q, j) => {
          const la = Math.abs(C.x - q.x) < 160 ? 1 : 0;
          q.lueur.alpha = mele(q.lueur.alpha, .34 + .5 * la + .05 * Math.sin(t * 2.6 + j), k);
          q.seuil.alpha = mele(q.seuil.alpha, .14 + .6 * la, k);
        });
        C.veille.alpha = mele(C.veille.alpha, deposee ? .6 + .1 * Math.sin(t * 1.7) : .24, k);
        if (pierre) { // la pierre quitte la main et se pose
          pierre.t += dt / 1.5;
          const e = doux(0, 1, borne(pierre.t));
          pierre.s.position.set(mele((C.x + 14 - C.cairn) / 1.25, pierre.x, e), mele(-46, pierre.y, e) - Math.sin(Math.PI * e) * 74);
          pierre.s.rotation = (1 - e) * -1.6;
          if (pierre.t >= 1) {
            pierre = null;
            deposee = true;
            [0, 4, 7, 9, 11, 14].forEach((d, j) => setTimeout(() => son(d, .8), j * 210));
          }
        }
      }
      // le cirque, tout petit, entre deux nuages
      const pt = doux(.8, 1, hv);
      trouee.visible = pt > .01;
      trouee.alpha = pt;
      trouee.position.set((large > .5 ? V * .29 : -V * .29) + px * .5, 640 + (1 - pt) * 60);
      trouee.scale.set(mele(.8, 1.35, large));
      lueurVal.alpha = .4 + .1 * Math.sin(t * 1.2);

      // ----- l'intérieur d'un refuge -----
      di = borne(di + (dans ? dt : -dt) / 1.1);
      dedans.visible = di > .005;
      if (dedans.visible) {
        const e = doux(0, 1, di);
        dedans.alpha = e;
        dedans.scale.set(1.16 - .16 * e);
        dedans.x = px * .3;
        doigt.vite = mele(doigt.vite, 0, 1 - Math.exp(-dt * 5));
        salle.x += (monteX - salle.x) * (1 - Math.exp(-dt * 8));
        salle.y += (YI + monteY - salle.y) * (1 - Math.exp(-dt * 8));
        if (demo) joueLeGeste(t, dt);
        else if (jeu) jeu.image(t, dt, doigt);
      } else if (jeu) {
        jeu = null;
        if (demo) { demo = null; A.coupe(false); salle.removeChild(main); }
        monteX = monteY = 0;
        salle.position.set(0, YI);
        vide(salle);
      }
      lucio(t);
    },
    touche(x, y) {
      const X = x * V / 2, Y = (1 - y) * 500;
      if (dans) {
        if (di < .6 || demo) return;
        ausol(X, Y);
        doigt.tenu = true;
        doigt.vite = 0;
        if (jeu.touche) jeu.touche(doigt.x, doigt.y);
        return;
      }
      if (attend) return;
      if (mode === 'choix') {
        let mieux = null, d = 62;
        for (const id in CH) {
          for (const p of [...CH[id].ligne, [CH[id].points[0][0], yd + 20], [CH[id].points[0][0], yd + 48]]) {
            const e = Math.hypot(p[0] - X, p[1] - Y);
            if (e < d) {
              d = e;
              mieux = id;
            }
          }
        }
        if (mieux) pars(mieux);
        return;
      }
      if (mode === 'montee' && !marche && C && halte().refuge !== undefined) {
        const q = C.refuges.find(r => r.n === halte().refuge), a = monde.x + q.x * zg, b = monde.y + q.y * zg;
        if (Math.abs(X - a) < 130 && Y < b + 30 && Y > b - 220) entrer();
      }
    },
    glisse(dx, dy) {
      if (!dans || !doigt.tenu) return;
      doigt.x += dx / KO;
      doigt.y += dy / KO;
      doigt.vite += Math.hypot(dx, dy);
      if (jeu && jeu.glisse) jeu.glisse(doigt.x, doigt.y);
    },
    relache() {
      if (!doigt.tenu) return;
      doigt.tenu = false;
      if (jeu && jeu.relache) jeu.relache(doigt.x, doigt.y);
    },
    // ce que l'app peut expliquer ici, dans une petite page : la montagne, ou le refuge où l'on est
    lecon: () => occupe || attend || marche ? '' : dans ? (di >= 1 ? dans : '') : mode === 'montee' ? '' : 'montagne',
    montreLeGeste,
    boutons() {
      if (occupe || attend) return [];
      if (mode === 'choix') return [{ nom: 'Pas maintenant', fait() { mode = 'cirque'; promenade = false; } }];
      if (mode === 'cirque') {
        if (memo.but && memo.chemin) return [{ nom: 'Reprendre le chemin', fait() { promenade = false; pas = borne(memo.pas || 0, 0, CH[memo.chemin].etapes.length); entre2(memo.chemin); son(4); } }, { nom: 'Changer de but', fait: poseBut }];
        if (memo.but) return [{ nom: 'Choisir mon chemin', fait() { mode = 'choix'; } }, { nom: 'Changer de but', fait: poseBut }];
        return [{ nom: 'Poser un but', fait: poseBut }, { nom: 'Me promener', fait() { promenade = true; mode = 'choix'; } }];
      }
      if (dans) return [{ nom: 'Ressortir', fait() { dans = null; son(0, .6); } }];
      if (marche || pierre || !C) return [];
      const k = halte(), cirq = { nom: 'Revoir le cirque', fait: auCirque };
      if (k.sommet) {
        const autre = { nom: 'Poser un autre but', async fait() { const n = memo.but; await poseBut(); if (memo.but !== n || mode === 'choix') son(4); } };
        if (memo.but && !promenade) return [{ nom: 'Poser ma pierre', fait: posePierre }];
        return [{ nom: 'Redescendre', fait: auCirque }, autre];
      }
      return [{ nom: promenade ? 'Un pas de plus' : 'J’ai avancé', fait: avance }, k.refuge !== undefined && !visite ? { nom: 'Entrer', fait: entrer } : cirq];
    },
    astuce() {
      if (attend) return attend === 'refuge' ? 'On allume les lampes…' : 'Le chemin se dessine…';
      if (mode === 'choix') return 'Chaque chemin accompagne une émotion. Touche celui qu’il te faut aujourd’hui.';
      if (mode === 'cirque') return memo.but && memo.chemin ? 'Ton chemin t’attend, là où tu l’as laissé.' : 'Pose un but, ou va simplement te promener.';
      if (dans) return jeu ? jeu.dit() : '';
      const k = halte();
      if (marche || !k) return '';
      if (k.sommet) return deposee ? 'Ta pierre est là. Elle reste.' : memo.but && !promenade ? 'Tu y es. Ajoute ta pierre au cairn.' : 'Tu y es. Regarde.';
      if (k.refuge !== undefined) return visite ? 'Repose-toi autant que tu veux.' : REFUGES[k.refuge].dehors;
      if (!pas) return { refuges: 'Trois refuges t’attendent en route. Dans chacun, une petite chose à faire pour calmer l’anxiété.', court: 'Deux refuges t’attendent en route, pour donner sa place à la colère.', crete: 'Trois refuges t’attendent en route, où la tristesse a le droit d’être là.' }[C.id];
      return promenade ? 'Avance quand tu en as envie.' : pas ? (repos > 2.2 ? 'Le feu est allumé. Rien ne presse.' : '') : 'Quand tu as avancé un peu, dis-le ici.';
    },
    etat() {
      const but = memo.but && !promenade ? `«\u00a0${memo.but}\u00a0»` : '';
      if (mode !== 'montee') return but;
      const k = halte();
      const ou = dans || (k.refuge !== undefined && !marche) ? REFUGES[k.refuge].titre : k.sommet && !marche ? 'Le sommet' : !pas ? 'Au pied du cirque' : ['Dans les alpages', 'Dans les rochers', 'Dans la neige'][k.etage];
      return but ? `${but} · ${ou}` : ou;
    }
  };
  return scene;
};
