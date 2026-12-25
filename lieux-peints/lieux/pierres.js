// Les pierres : laisser partir.
// Deux démarches. La première : écrire ce qu'on porte, les mots deviennent une pierre, on l'emmène au dolmen.
// La seconde, le soir même ou un autre jour : choisir une pierre et la laisser s'envoler, en gardant le doigt posé.
// L'inspiration : les dessins de sel de Motoi Yamamoto, défaits avec le public puis rendus à la mer.
//
// Le lieu ne garde rien lui-même. Les pierres viennent de l'abri : A.pierres (dans l'app, voir PZ dans ciel.html), ou l'exemple
// en bas de ce fichier (la page d'essai). L'abri donne version(), liste() [{ id, graine, n, mots }], envolees() [{ id, graine }],
// cree(mots) qui rend l'id, envole(id), et s'il le peut relit(id) (montrer les mots, en ajouter) et montre() (choisir dans la liste).
// La forme et les veines viennent de la graine, jamais des mots ; chaque soir où on ajoute des mots allume une veine de plus.
// LES MOTS NE SONT ÉCRITS NULLE PART ICI : ni memoire(), ni console, ni adresse, ni image gardée.
Peint.lieux.pierres = (exemple => async A => {
  const abri = A.pierres || exemple;
  const { P, V, entre, toile, image, touchesG, cielPeintG, massifG, lunePeinte, sprite, boite, lucioles, pierrePeinte, hasard, borne, mele, doux, bruit, fbm, son, arbre, HALO, BRUME, OISEAU } = A;
  const K = borne(V / 585, .74, 1.12);
  const sol = 720;
  const TAU = Math.PI * 2;
  const racine = boite();
  const monde = boite();
  // le ciel est à part : quand la vue s'approche du dolmen, lui ne bouge presque pas
  const ciel = boite();
  racine.addChild(ciel, monde);
  const ajoute = (...e) => monde.addChild(...e);

  // ---------- le fond : ciel, lune, montagnes, brume ----------
  const lx = -Math.min(V * .27, 420), ly = 212;
  const wf = V * 1.1 + 80;
  const fond = image(await A.part('fond', () => cielPeintG({ w: wf, h: 1160, hor: 1060, haut: 0x0c0c20, mil: 0x3a2450, bas: 0xc06a4c, voiles: [[0x7e3f6c, .8, -.1], [0xd8804e, .55, .08], [0x26315c, .55, 0]], lune: [wf / 2 + lx, ly + 330], graine: 9, etoiles: .9, tourne: .5 })));
  fond.y = -330;
  await A.souffle(.35);
  const lueurLune = sprite(HALO, lx, ly, 520, 520, 0xffd9a0, .42, true);
  const lune = sprite(P.Texture.from(lunePeinte(120).c), lx, ly, 120, 120);
  const etoiles = boite();
  ciel.addChild(fond, lueurLune, lune, etoiles);
  const monts = [];
  for (const [y, a, f, o, l, b, g, d] of [[598, 190, .0021, 0x4c2f4c, 0x9c5a5a, 0xc87c62, 3, .3], [650, 160, .0029, 0x35233a, 0x7a4650, 0xa0605a, 8, .5]]) {
    const m = image(await A.part('mont' + g, () => massifG({ w: V + 180, h: 330, Y: x => 118 - a * fbm(x * f + g, g, 4), ombre: o, lumiere: l, brume: b, voile: .75, k: .009, graine: g })));
    m.y = y - 200;
    m.d = d;
    ajoute(m);
    monts.push(m);
  }
  const brumes = [[0, 588, 1.5, 200, .3, .34], [120, 668, 1.2, 150, -.2, .34]].map(([x, y, k, h, v, a]) => {
    const s = sprite(BRUME, x, y, V * k + 300, h, 0xe0a08a, a);
    s.v = v;
    s.o = x;
    ajoute(s);
    return s;
  });
  await A.souffle(.5);

  // ---------- la terre, les herbes, le sentier ----------
  const ar = image(await A.part('arbre', function* () { const ta = toile(430, 430); arbre(ta.x, 210, 428, 400, 12, '#150d18'); return ta; }), .5, 1);
  ar.position.set(Math.min(V * .39, 440), sol + 4);
  ar.scale.set(ar.k0 * mele(.72, 1, borne(V / 1300)));
  ajoute(ar);

  const wt = V + 220, haut = sol - 40;
  // le sentier part du seuil du dolmen et s'élargit vers nous : c'est lui qui laisse voir les pierres au sol
  const milieu = b => wt / 2 + Math.sin(borne(b / 300) * 2.6) * 22 * K;
  const demi = b => (84 + Math.max(0, b - 30) * .4 + 26 * fbm(b * .02, 7, 2)) * K;
  const sentier = (a, b) => 1 - doux(.55, 1.2, Math.abs(a - milieu(b)) / demi(b) + fbm(a * .016, b * .05, 2) * 1.1);
  const braise = (a, b) => { const u = (a - wt / 2) / (215 * K), v = (b - 44) / (110 * K); return Math.exp(-u * u * 1.7 - v * v * 1.3); };
  const terre = image(await A.part('terre', function* () {
    const tt = toile(wt, 345), x = tt.x, r = hasard(4);
    const Ys = a => 38 - 24 * Math.exp(-Math.pow((a - wt / 2) / 300, 2)) + 14 * fbm(a * .008, 2, 3);
    x.save();
    x.beginPath();
    x.moveTo(0, 345);
    for (let a = 0; a <= wt + 4; a += 4) x.lineTo(a, Ys(a));
    x.lineTo(wt, 345);
    x.closePath();
    x.clip();
    const coul = (a, b) => {
      const q = braise(a, b), n = .5 + fbm(a * .012, b * .02, 3), s = sentier(a, b);
      let c = entre([24, 18, 26], [80, 56, 66], n * (1 - b / 400));
      c = entre(c, entre([48, 34, 38], [122, 86, 78], n * (1.05 - b / 420)), s * .8);
      return [c[0] + 176 * q * n, c[1] + 86 * q * n, c[2] + 20 * q * n, .8];
    };
    yield* touchesG(x, { sous: 9, z: [0, 0, wt, 345], couv: 2.6, l: [10, 34], e: [2, 7], r, ang: (a, b) => mele(-1.45, .05, sentier(a, b)) + fbm(a * .01, b * .02, 2) * 1.1, j: 8, coul });
    x.restore();
    // les herbes, rang après rang, du fond vers nous : le pied de chaque rang est caché par le suivant
    for (let j = 0; j < 15; j++) {
      const u = j / 14, base = 26 + u * 322, h = mele(20, 92, u), n = wt * mele(.62, .4, u) | 0;
      for (let i = 0; i < n; i++) {
        if (!(i & 63)) yield;
        const a = r() * wt, k = r(), b = base + (r() - .5) * 16;
        const nu = sentier(a, b);
        if (r() < nu * .95) continue;
        const l = h * (.4 + .7 * r()) * (.75 + .6 * bruit(a * .012, j)) * (1 - nu * .6), p = (r() - .42) * l * .6, q = braise(a, b - l * .4);
        const c = entre(entre([22, 15, 24], [104, 70, 76], k * mele(.9, .3, u)), [250, 152, 74], q * k * .85);
        x.strokeStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
        x.lineWidth = mele(1, 2.8, u) * (.6 + .7 * r());
        x.beginPath();
        x.moveTo(a, b + 5);
        x.quadraticCurveTo(a + p * .2, b - l * .6, a + p, b - l);
        x.stroke();
      }
    }
    return tt;
  }));
  terre.y = haut;
  ajoute(terre);

  // une touffe d'herbe, à mettre au pied de ce qui est posé : rien ne doit flotter
  const touffe = (() => {
    const t = toile(130, 46), r = hasard(15);
    for (let i = 0; i < 74; i++) {
      const a = 10 + r() * 110, bord = 1 - Math.pow(Math.abs(a - 65) / 62, 2), l = (10 + 28 * r()) * (.35 + .65 * bord), p = (r() - .45) * l * .7, v = 110 + r() * 145 | 0;
      t.x.strokeStyle = `rgb(${v},${v},${v})`;
      t.x.lineWidth = 1 + r() * 1.7;
      t.x.beginPath();
      t.x.moveTo(a, 47);
      t.x.quadraticCurveTo(a + p * .2, 46 - l * .6, a + p, 46 - l);
      t.x.stroke();
    }
    const g = t.x.createLinearGradient(0, 30, 0, 45);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, '#000');
    t.x.globalCompositeOperation = 'destination-out';
    t.x.fillStyle = g;
    t.x.fillRect(0, 0, 130, 50);
    return P.Texture.from(t.c);
  })();
  const herbe = (ou, x, y, w, h, teinte) => { const s = sprite(touffe, x, y, w, h, teinte); s.anchor.set(.5, 1); ou.addChild(s); return s; };

  // ---------- les menhirs et le dolmen ----------
  const large = V > 900;
  for (const [x, w, h, g, a, y] of large ? [[-340, 60, 150, 5, -.08, 0], [-424, 46, 98, 6, .1, 4], [330, 64, 168, 7, .07, 0], [424, 44, 104, 8, -.1, 5]] : [[-V * .435 / K, 40, 104, 5, -.07, -4], [V * .455 / K, 38, 92, 7, .08, -6]]) {
    const m = image(await A.part('menhir' + g, function* () {
      const t = toile(w * 1.8, h * 1.4);
      pierrePeinte(t.x, w * .9, h * .7, w, h, g, { rot: a, lumX: x < 0 ? 1 : -1 });
      return t;
    }), .5, .5);
    m.scale.set(m.k0 * K);
    m.position.set(x * K, sol + y - h * .43 * K);
    ajoute(m);
    herbe(monde, x * K, sol + y + 14 * K, w * 1.9 * K, 30 * K, 0x4a3038);
  }
  await A.souffle(.75);

  const D = boite();
  D.position.set(0, sol);
  D.scale.set(K);
  ajoute(D);
  const dolmen = image(await A.part('dolmen', function* () {
    const td = toile(500, 380), cx = 250, cy = 330, x = td.x, r = hasard(17);
    // la dalle du fond, en retrait, puis le sol de l'abri, éclairé
    pierrePeinte(x, cx + 4, cy - 108, 232, 184, 3, { feu: [cx, cy - 44, 150], ombre: [30, 20, 24], clair: [70, 56, 60] });
    const O = x.createRadialGradient(cx, cy - 30, 40, cx, cy - 60, 150);
    O.addColorStop(0, 'rgba(24,10,12,0)');
    O.addColorStop(1, 'rgba(20,9,14,.62)');
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = O;
    x.fillRect(0, 0, 500, 380);
    x.globalCompositeOperation = 'source-over';
    x.save();
    x.beginPath();
    x.ellipse(cx, cy + 10, 150, 32, 0, 0, 7);
    x.clip();
    yield* touchesG(x, { z: [cx - 150, cy - 24, cx + 150, cy + 44], couv: 3.2, l: [12, 34], e: [2, 6], r, j: 10, ang: () => .03, coul: (a, b) => {
      const d = Math.hypot((a - cx) / 118, (b - cy + 4) / 34), q = Math.exp(-d * d), n = .6 + fbm(a * .03, b * .08, 2), e = 1 - doux(.62, 1, Math.hypot((a - cx) / 150, (b - cy - 10) / 32));
      return [52 + 178 * q * n, 32 + 88 * q * n, 32 + 20 * q * n, .85 * e];
    } });
    x.restore();
    yield;
    // les deux piliers et la table
    pierrePeinte(x, cx - 142, cy - 90, 84, 206, 1, { rot: .05, feu: [cx - 60, cy - 60, 96] });
    pierrePeinte(x, cx + 146, cy - 88, 78, 202, 2, { rot: -.06, feu: [cx + 66, cy - 60, 96] });
    pierrePeinte(x, cx + 4, cy - 232, 452, 92, 4, { rot: .035, carre: .62, feu: [cx, cy - 158, 120] });
    return td;
  }), .5, 330 / 380);
  const lueurFeu = sprite(HALO, 0, -62, 400, 300, 0xff9a44, .5, true);
  const lueurSol = sprite(HALO, 0, 18, 640, 120, 0xff8a3c, .4, true);
  D.addChild(dolmen);
  [[-150, 24, 128, 40], [-196, 20, 70, 30], [152, 24, 122, 38], [196, 22, 66, 28]].forEach(([x, y, w, h]) => herbe(D, x, y, w, h, 0x7a4c40));

  // le feu : quelques branches et des langues peintes, qui vacillent
  const flammeTex = (() => {
    const t = toile(70, 120, 1.2), r = hasard(31), x = t.x;
    // des gouttes emboîtées, du rouge au jaune pâle, puis des touches qui montent
    [[27, 1, '255,84,28', .2], [22, .86, '255,120,38', .3], [16, .68, '255,170,70', .42], [10, .46, '255,226,150', .6]].forEach(([l, h, c, a]) => {
      for (let i = 0; i < 5; i++) {
        const k = 1 - i * .11, y = 114 - 104 * h * (1 - i * .05), d = Math.sin(h * 5) * 3;
        x.fillStyle = `rgba(${c},${a * .42})`;
        x.beginPath();
        x.moveTo(35 + d, y);
        x.bezierCurveTo(35 + d + l * .2 * k, y + 34 * h, 35 + l * k, 114 - 46 * h, 35 + l * .72 * k, 112 - 12 * h);
        x.quadraticCurveTo(35, 120, 35 - l * .72 * k, 112 - 12 * h);
        x.bezierCurveTo(35 - l * k, 114 - 46 * h, 35 + d - l * .1 * k, y + 40 * h, 35 + d, y);
        x.fill();
      }
    });
    for (let i = 0; i < 60; i++) {
      const v = r(), l = 20 * Math.sin(Math.min(1, v + .12) * 2.7) * (1 - v * .6), u = r() + r() - 1, y = 108 - v * 74;
      x.strokeStyle = `rgba(255,${170 + 70 * r() | 0},${90 + 60 * r() | 0},${.1 + .2 * r() * (1 - v)})`;
      x.lineWidth = 1.5 + r() * 3;
      x.beginPath();
      x.moveTo(35 + u * l, y);
      x.quadraticCurveTo(35 + u * l * 1.1, y - 8, 35 + u * l * .7, y - 12 - r() * 10);
      x.stroke();
    }
    return P.Texture.from(t.c);
  })();
  {
    const t = toile(100, 30), r = hasard(6);
    for (let i = 0; i < 7; i++) {
      const g = (r() - .5) * .8, x = 50 + (r() - .5) * 26, y = 20 + (r() - .5) * 6, l = 20 + r() * 14;
      for (const [w, c] of [[7, '#1a0d0d'], [2.4, i % 2 ? '#c8502a' : '#5a2a20']]) {
        t.x.strokeStyle = c;
        t.x.lineWidth = w;
        t.x.beginPath();
        t.x.moveTo(x - Math.cos(g) * l, y - Math.sin(g) * l * .5);
        t.x.lineTo(x + Math.cos(g) * l, y + Math.sin(g) * l * .5);
        t.x.stroke();
      }
    }
    const b = image(t, .5, 1);
    b.y = 4;
    D.addChild(b);
  }
  const flammes = [[-19, 38, 46, .3], [18, 36, 52, 1.7], [-1, 50, 82, 3.1], [-10, 34, 66, 4.4], [10, 30, 60, 5.6]].map(([x, w, h, p]) => {
    const s = sprite(flammeTex, x, -2, w, h, 0xffffff, .75, true);
    s.anchor.set(.5, .96);
    s.p = p;
    D.addChild(s);
    return s;
  });
  D.addChild(lueurFeu, lueurSol);

  // ---------- les couches vivantes, dans l'ordre : pierres à l'abri, pierres refroidies, herbes, pierre qu'on porte ----------
  const dedans = boite(), froides = boite(), proche = boite();
  dedans.sortableChildren = froides.sortableChildren = true;
  const rangee = async (y, h, n, graine, d, bas, creux, sombre) => {
    const s = image(await A.part('herbe' + graine, function* () {
    const w = V + 240, t = toile(w, h), r = hasard(graine);
    for (let i = 0; i < w * n; i++) {
      if (!(i & 63)) yield;
      const a = r() * w, k = r(), m = 1 - creux * Math.exp(-Math.pow((a - w / 2) / (170 * K), 2)), l = h * (.3 + .62 * r()) * (.75 + .5 * bruit(a * .01, graine)) * m, p = (r() - .42) * l * .5, q = Math.exp(-Math.pow((a - w / 2) / (230 * K), 2)) * k * (bas ? .3 : .75);
      const c = entre(entre([20, 13, 22], [92, 62, 70], k * sombre), [255, 160, 76], q);
      if (r() > m + .25) continue;
      t.x.strokeStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
      t.x.lineWidth = 1.2 + r() * 2.4;
      t.x.beginPath();
      t.x.moveTo(a, h + 4);
      t.x.quadraticCurveTo(a + p * .2, h - l * .6, a + p, h - l);
      t.x.stroke();
    }
    if (!bas) { // le pied du rang se fond dans la terre : c'est ce bord coupé net qui faisait une bande sombre
      const g = t.x.createLinearGradient(0, h * .5, 0, h - 3);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, '#000');
      t.x.globalCompositeOperation = 'destination-out';
      t.x.fillStyle = g;
      t.x.fillRect(0, 0, w, h + 6);
    }
    return t;
    }), .5, 1);
    s.y = y;
    s.d = d;
    return s;
  };
  const herbes = [await rangee(sol + 112, 96, .5, 11, 1.02, false, .97, .75), await rangee(1022, 150, .6, 12, 1.14, true, .45, .42)];
  const basse = sprite(BRUME, 0, sol + 44, V * 1.3 + 260, 110, 0xd89a90, .13);
  ajoute(dedans, froides, herbes[0], basse, proche, herbes[1]);
  const vivantes = lucioles(monde, 26, () => [(Math.random() - .5) * V * 1.05, 540 + Math.random() * 330, .6 + Math.random() * .9]);
  await A.souffle(.88);

  // ---------- une pierre : une forme et des veines, tirées d'une graine ----------
  const ampleur = V > 900 ? 1 : .55; // sur un téléphone, trop s'approcher couperait la table
  const PW = 170, PH = 144, MX = 85, MY = 72, finesse = 1.5 * K;
  const trace = (x, v, n) => { x.beginPath(); v.forEach((p, i) => { if (i < n) i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.stroke(); };
  const TRAITS = [[9, 'rgba(255,176,70,.22)'], [4.4, 'rgba(255,176,70,.5)'], [1.8, '#fff0c0']];
  // un chemin de fissure, qui avance en changeant un peu d'avis
  const fissure = (r, a, b, g, n) => { const v = [[a, b]]; for (let i = 0; i < n; i++) { g += (r() - .5) * 1.3; a += Math.cos(g) * 9; b += Math.sin(g) * 9; v.push([a, b]); } return v; };
  const VEINES = 10, combien = fiche => Math.min(VEINES, 3 + (fiche.n || 1));
  const formes = graine => {
    const r = hasard(graine), f = { graine: 20 + graine % 180, w: 112 + r() * 24, h: 84 + r() * 18, rot: (r() - .5) * .16, carre: .7 + r() * .2, veines: [], fentes: [] };
    // la même silhouette que pierrePeinte, pour connaître le vrai point le plus bas : c'est lui qui touche le sol
    let bas = 0;
    for (let i = 0; i < 110; i++) {
      const a = i / 110 * 6.283, c = Math.cos(a), s = Math.sin(a), k = 1 + fbm(c * 1.3 + f.graine, s * 1.3, 3) * .26, e = v => Math.sign(v) * Math.pow(Math.abs(v), f.carre);
      bas = Math.max(bas, MY + e(c) * f.w / 2 * k * Math.sin(f.rot) + e(s) * f.h / 2 * k * Math.cos(f.rot));
    }
    f.pied = bas - 5;
    const n = 4, tour = r() * TAU;
    for (let i = 0; i < VEINES; i++) {
      const a = tour + i * 2.4 + (r() - .5) * .5; // l'angle d'or : les premières sont déjà bien réparties, les suivantes se glissent entre elles
      f.veines.push(fissure(r, MX + Math.cos(a) * f.w * .5, MY + Math.sin(a) * f.h * .5, a + Math.PI + (r() - .5) * .9, 7 + r() * 3 | 0));
    }
    for (let i = 0; i < 9; i++) {
      const v = f.veines[i % n], p = v[2 + (r() * (v.length - 3) | 0)];
      f.fentes.push(fissure(r, p[0], p[1], r() * TAU, 6));
    }
    return f;
  };
  const peintCorps = (x, f, froid) => pierrePeinte(x, MX, MY, f.w, f.h, f.graine, froid ? { rot: f.rot, carre: f.carre, ombre: [34, 30, 42], clair: [158, 152, 170], feu: [260, 90, 90] } : { rot: f.rot, carre: f.carre, ombre: [32, 25, 35], clair: [146, 130, 142], feu: [MX, MY + 68, 62] });
  // les veines, allumées jusqu'à « combien » (2,5 = deux veines et la moitié de la troisième)
  const peintVeines = (p, combien) => {
    const x = p.tv.x;
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, PW, PH);
    for (const [w, c] of TRAITS) {
      x.lineWidth = w;
      x.strokeStyle = c;
      p.f.veines.forEach((v, i) => { const n = Math.ceil(borne(combien - i) * v.length); if (n > 1) trace(x, v, n); });
    }
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(p.tc.c, 0, 0, PW, PH);
    p.veines.texture.source.update();
  };
  // une toile de travail, pour la pierre qui naît ou qui se défait : une seule à la fois
  const travail = toile(PW, PH, finesse), texTravail = P.Texture.from(travail.c);
  // un petit tas de grains, au bord émietté plutôt que rond ; sert à défaire une pierre comme à la former
  const miette = (x, a, b, l, h, g) => {
    x.beginPath();
    x.ellipse(a, b, l, h, g, 0, 7);
    for (let i = 0; i < 11; i++) {
      const u = i * 2.4 + g, d = 1 + .22 * (i % 4), k = .7 + (i * 7 % 5) * .42;
      const c = a + Math.cos(u) * l * d, e = b + Math.sin(u) * l * d;
      x.moveTo(c + k, e);
      x.arc(c, e, k, 0, 7);
    }
    x.fill();
  };
  const pierres = [];
  function nouvelle(fiche) {
    const f = formes(fiche.graine), p = { f, fiche, tc: toile(PW, PH, finesse), tv: toile(PW, PH, finesse), x: 0, y: 0, s: 1, h: 0, eclat: .5, k: 1, nb: combien(fiche) };
    p.allumees = p.nb;
    peintCorps(p.tc.x, f);
    p.b = boite();
    p.haute = boite();
    p.ombre = sprite(HALO, 0, 0, 10, 10, 0x0a0508, .8);
    p.lueur = sprite(HALO, 0, 0, 230, 200, 0xffa94e, .3, true);
    p.corps = image(p.tc, .5, f.pied / PH);
    p.texture = p.corps.texture;
    p.veines = image(p.tv, .5, f.pied / PH);
    p.coeur = sprite(HALO, 0, MY - f.pied, 150, 120, 0xffc070, 0, true);
    p.lueur.y = MY - f.pied;
    p.haute.addChild(p.lueur, p.corps, p.veines, p.coeur);
    p.b.addChild(p.ombre, p.haute);
    peintVeines(p, p.nb);
    return p;
  }
  const pose = p => {
    p.b.position.set(p.x, p.y);
    p.b.zIndex = p.y;
    p.haute.y = -p.h;
    p.haute.scale.set(p.s);
    const loin = 1 / (1 + p.h / (60 * K));
    p.ombre.setSize(p.f.w * p.s * mele(2, 1.45, loin), 30 * p.s * mele(1.7, 1, loin));
    p.ombre.alpha = .85 * loin * p.vu;
  };
  const cx0 = p => p.x, cy0 = p => p.y - p.h + (MY - p.f.pied) * p.s;
  // un trajet : d'une pose à l'autre, avec un soulèvement au milieu
  const va = (p, x, y, s, h, duree, arc = 0) => { p.de = [p.x, p.y, p.s, p.h]; p.vers = [x, y, s, h]; p.k = 0; p.duree = duree; p.arc = arc; };
  const avance = (p, dt) => {
    if (p.k >= 1) return;
    p.k = Math.min(1, p.k + dt / p.duree);
    const e = p.k * p.k * p.k * (p.k * (p.k * 6 - 15) + 10);
    p.x = mele(p.de[0], p.vers[0], e);
    p.y = mele(p.de[1], p.vers[1], e);
    p.s = mele(p.de[2], p.vers[2], e);
    p.h = mele(p.de[3], p.vers[3], e) + p.arc * Math.sin(p.k * Math.PI);
  };

  // les places à l'abri, sur le sol du dolmen puis sur le seuil : [x, y, taille]
  const PLACES = [[-68, 8, .54], [66, 9, .5], [-27, 36, .6], [42, 38, .58], [0, 58, .62], [-82, 55, .58], [86, 58, .56], [-44, 84, .62], [46, 86, .62], [0, 108, .62]];
  const libre = () => { for (let i = 0; i < PLACES.length; i++) if (!pierres.some(p => p.fiche.place === i)) return i; return Math.random() * PLACES.length | 0; };
  const chez = p => { const [x, y, s] = PLACES[p.fiche.place]; return [x * K, sol + y * K, s * K, 0]; };
  // l'abri a changé (premier chargement, mots ajoutés, autre appareil) : on remet le lieu d'accord avec lui
  let vue = -1;
  const envolees = new Set(), MONTREES = 16;
  function accorde() {
    if (vue === abri.version()) return;
    vue = abri.version();
    const liste = abri.liste();
    [...pierres].forEach(p => { if (!liste.some(f => f.id === p.fiche.id)) oublie(p); });
    liste.forEach(f => {
      let p = pierres.find(q => q.fiche.id === f.id);
      if (p) {
        p.fiche = { ...f, place: p.fiche.place };
        p.nb = combien(f);
        return;
      }
      p = nouvelle({ ...f, place: libre() });
      p.vu = 1;
      [p.x, p.y, p.s, p.h] = chez(p);
      dedans.addChild(p.b);
      pierres.push(p);
      pose(p);
    });
    // ce qui s'est envolé : une étoile chacune, et la pierre refroidie dans l'herbe pour les plus récentes
    const parties = abri.envolees();
    parties.forEach((f, i) => {
      if (envolees.has(f.id)) return;
      envolees.add(f.id);
      allume(...place(i));
      filantes[filantes.length - 1].n = 9;
      if (i < parties.length - MONTREES) return;
      refroidie(formes(f.graine), i % MONTREES);
      dore();
      froide.ombre.alpha = froide.touffe.alpha = .9;
      froide.dore = 9;
      froide = null;
    });
  }

  // ---------- le sel ----------
  // chaque image posée contient plusieurs grains : quelques centaines d'images suffisent pour des milliers de grains
  const sel = (w, h, d) => { const t = toile(w, h, 1.3), r = hasard(w * 7 + h); d((x, y, k = 1) => { t.x.fillStyle = `rgba(255,255,255,${.45 + r() * .55})`; t.x.beginPath(); t.x.ellipse(x, y, k * (1 + r() * .9), k * (.8 + r() * .5), r() * 3, 0, 7); t.x.fill(); }, r, t.x); return P.Texture.from(t.c); };
  const SEL = [
    sel(50, 50, (g, r) => { for (let i = 0; i < 62; i++) { const a = r() * TAU, d = 17 + Math.sin(a * 3 + 1) * 2.2 + (r() + r() - 1) * 6; g(25 + Math.cos(a) * d, 25 + Math.sin(a) * d * .8, .45 + r() * r() * 1.1); } }), // une maille
    sel(60, 26, (g, r) => { for (let i = 0; i < 46; i++) { const u = r(); g(4 + u * 52, 8 + Math.sin(u * Math.PI) * 9 + (r() + r() - 1) * 5, .4 + r() * r() * 1.2); } }), // un trait courbe
    sel(34, 34, (g, r) => { for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * 15; g(17 + Math.cos(a) * d, 17 + Math.sin(a) * d, .4 + r() * r() * 1.2); } }), // une pincée
    sel(24, 24, (g, r, x) => { const h = x.createRadialGradient(12, 12, 0, 12, 12, 12); h.addColorStop(0, 'rgba(255,255,255,.5)'); h.addColorStop(.3, 'rgba(255,255,255,.16)'); h.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = h; x.fillRect(0, 0, 24, 24); g(12, 12, 1.5); g(8 + r() * 3, 14, .7); g(15, 8 + r() * 3, .7); }) // un grain qui luit
  ];
  const TS = [[50, 50], [60, 26], [34, 34]];
  const G = 470, LOURD = 6;
  const couche = boite();
  ajoute(couche);
  // le dessin dans l'air : une grande spirale de mailles, comme les tourbillons de sel de Yamamoto
  const RX = Math.min(V * .4, 285), table = sol - 285 * K, RY = Math.min(RX * .62, (table - 142) / 2), centre = [Math.min(V * .03, 30), table - RY - 4]; // entre le titre et la table
  const q = hasard(56);
  const grains = Array.from({ length: G }, (_, i) => {
    const lourd = i % LOURD === 5, u = Math.pow(i / G, .9), type = lourd ? 2 : [0, 1, 0, 1, 2][i % 5], bras = (i - (i / LOURD | 0)) % 3; // les grains gris ne comptent pas, sinon un bras serait plus maigre
    const d = .13 + .87 * Math.sqrt(u), ecart = ((i * .618034) % 1 - .5) * mele(1.25, .95, u) + (q() - .5) * .12;
    const s = sprite(SEL[type], 0, 0, TS[type][0], TS[type][1], lourd ? 0xa79aa8 : [0xfff4de, 0xffe2ac, 0xffcf8a, 0xffffff, 0xe6d6ff][i * 7 % 5], 0, !lourd);
    s.lourd = lourd;
    s.type = type;
    s.d = d;
    s.g = bras * TAU / 3 + 2.35 * Math.log(d * 7) + ecart; // l'angle sur le bras de la spirale
    s.t = mele(.36, .82, d) * (.8 + q() * .4) * (type === 2 ? .8 : 1) * mele(.85, 1.1, borne(K));
    s.h1 = q();
    s.h2 = q();
    s.h3 = q();
    s.mode = 0;
    s.n = 0;
    s.visible = false;
    couche.addChild(s);
    return s;
  });
  // où tombent les grains dans la pierre : [x, y] entre -1 et 1
  const points = Array.from({ length: G }, () => { const a = q() * TAU, d = Math.sqrt(q()); return [Math.cos(a) * d, Math.sin(a) * d]; });
  const N1 = 330, montee = points.slice(0, N1).sort((a, b) => (b[1] - a[1]) + (bruit(a[0] * 9, a[1] * 9) - bruit(b[0] * 9, b[1] * 9)) * .3);
  const eteint = () => grains.forEach(s => { s.mode = 0; s.visible = false; });

  // ---------- les oiseaux et les étoiles ----------
  const oiseaux = Array.from({ length: 44 }, (_, i) => {
    const s = sprite(OISEAU, 0, 0, 31, 19, i % 4 ? 0xffd994 : 0xfff3d6, 0);
    s.o = [q(), q(), q(), q()];
    s.g = grains[(i * 9 + 3) % G];
    s.visible = false;
    ajoute(s);
    return s;
  });
  // les places du ciel : toutes visibles sans bouger, loin du titre, de la lune et de l'arbre
  const CIEUX = [[.2, 214], [.38, 278], [.05, 286], [-.1, 345], [.28, 318], [.1, 176], [-.36, 352], [.44, 196], [-.22, 318], [.14, 352], [-.44, 300], [-.02, 236]];
  // au-delà, elles se glissent entre les premières, plus petites, sans jamais tomber sur la lune
  const place = i => {
    if (i >= CIEUX.length) for (let k = i * 3; ; k++) {
      const x = ((k * .7549) % 1 - .5) * Math.min(V * .92, 1300), y = 170 + ((k * .5698) % 1) * (table - 215);
      if (Math.hypot(x - lx, y - ly) > 110) return [x, y];
    }
    const [x, y] = CIEUX[i]; return [x * V * (V > 900 ? .8 : 1), Math.min(y, table - 34)];
  };
  const filantes = [];
  function allume(x, y) {
    const b = boite(sprite(HALO, 0, 0, 130, 130, 0xffb866, .42, true), sprite(HALO, 0, 0, 62, 4, 0xffd98e, .55, true), sprite(HALO, 0, 0, 4, 74, 0xffd98e, .55, true), sprite(HALO, 0, 0, 34, 34, 0xffdf9c, .8, true), sprite(HALO, 0, 0, 15, 15, 0xffffff, 1, true));
    b.position.set(x, y);
    b.n = 0;
    b.g = filantes.length < CIEUX.length ? 1 : .55;
    b.p = Math.random() * 6;
    etoiles.addChild(b);
    filantes.push(b);
  }

  // ---------- ce qui se passe ----------
  // repos → naissance → pres (elle attend près de nous) → depot → repos
  // repos → choisie → (doigt posé) defaite → envol → repos ; et retour, si on préfère la garder
  let etape = 'repos', p0 = null, n = 0, ud = 0, fait = 0, fendu = 0, ordre = [], tenu = 0, libreDoigt = false, note = 0, coup = 0, mot = '', demandee = false, seule = false; // seule : elle s'envole sans le doigt, parce qu'on le lui a dit
  let zoom = 1, pan = 0, chaleur = 0, feu = 1, froide = null, horloge = 0, cible = null;
  const passe = e => { etape = e; n = 0; note = 0; };
  const devant = [0, A.H < 700 ? 750 : 786, 1.2 * K], centreP = [0, sol + 34 * K, 1.22 * K, 74 * K];

  async function creer() {
    if (demandee || etape !== 'repos') return;
    demandee = true;
    const mots = await A.demande({ titre: 'Qu’est-ce que tu portes ?', exemple: 'Un moment, une pensée, quelqu’un que tu aimes', bouton: 'En faire une pierre', max: 600 });
    demandee = false;
    if (!mots || etape !== 'repos' || monde.destroyed) return;
    const id = abri.cree(mots), p = nouvelle({ ...abri.liste().find(f => f.id === id), place: libre() });
    p.vu = 0;
    [p.x, p.y, p.s] = devant;
    peintVeines(p, 0);
    travail.x.globalCompositeOperation = 'source-over';
    travail.x.clearRect(0, 0, PW, PH);
    texTravail.source.update();
    p.motif = travail.x.createPattern(p.tc.c, 'no-repeat');
    p.motif.setTransform(new DOMMatrix().scale(PW / p.tc.c.width, PH / p.tc.c.height));
    p.corps.texture = texTravail;
    proche.addChild(p.b);
    pierres.push(p);
    p0 = p;
    mot = '';
    fait = 0;
    eteint();
    for (let i = 0; i < N1; i++) {
      const s = grains[i], [a, b] = montee[i];
      s.mode = 1;
      s.texture = SEL[i % 2 ? 3 : 2];
      s.n = -(.2 + i / N1 * 4.4 + s.h1 * .5); // chacun part à son heure
      s.dx = a * p.f.w * .48;
      s.dy = b * p.f.h * .48;
      // un sur trois vient du vent, les autres se lèvent de l'herbe
      const vent = i % 3 === 0, cote = s.h2 < .5 ? -1 : 1;
      s.x0 = vent ? -V * .62 - s.h3 * 80 : cote * (60 + s.h3 * V * .46);
      s.y0 = vent ? 380 + s.h1 * 330 : 770 + s.h1 * 170;
    }
    passe('naissance');
  }
  function emmene() {
    if (etape !== 'pres') return;
    const [x, y, s] = chez(p0);
    va(p0, x, y, s, 0, 4.6, 74 * K);
    son(4, .5);
    passe('depot');
  }
  let aLire = false; // choisie dans la liste : ses mots s'ouvrent dès qu'elle est là
  function choisit(p) {
    aLire = false;
    p0 = p;
    const { mots } = p.fiche;
    mot = '« ' + (mots.length > 74 ? mots.slice(0, 72).trim() + '…' : mots) + ' »';
    seule = false;
    va(p, ...centreP, 1.9, 16 * K);
    proche.addChild(p.b);
    libreDoigt = false;
    son(2, .5);
    ud = fait = fendu = 0;
    // l'ordre dans lequel elle se défera : d'abord le long des veines
    ordre = points.map(([a, b]) => {
      const x = MX + a * p.f.w * .56, y = MY + b * p.f.h * .58;
      let m = 99;
      p.f.veines.slice(0, p.nb).forEach(v => v.forEach(k => { m = Math.min(m, Math.hypot(k[0] - x, k[1] - y)); }));
      return [x, y, m + bruit(x * .3, y * .3) * 18];
    }).sort((a, b) => a[2] - b[2]);
    passe('choisie');
  }
  // relire ses mots, et en ajouter si quelque chose revient : une veine de plus s'allume
  async function relit() {
    const p = p0;
    if (demandee || etape !== 'choisie') return;
    demandee = true;
    await abri.relit(p.fiche.id);
    demandee = false;
    const f = abri.liste().find(q => q.id === p.fiche.id);
    if (f && !monde.destroyed) {
      if (f.n !== p.fiche.n) { son(9, .5); son(4, .4); coup = .6; }
      p.fiche = { ...f, place: p.fiche.place };
      p.nb = combien(f);
    }
  }
  // l'image d'une pierre, avec ses veines, pour la choisir dans la liste
  function portrait(id) {
    const p = pierres.find(q => q.fiche.id === id);
    if (!p) return null;
    const c = document.createElement('canvas'), k = p.tc.c.width / PW, w = p.f.w + 26, h = p.f.h + 26;
    c.width = 200;
    c.height = Math.round(200 * h / w);
    [p.tc.c, p.tv.c].forEach(s => c.getContext('2d').drawImage(s, (MX - w / 2) * k, (MY - h / 2) * k, w * k, h * k, 0, 0, c.width, c.height));
    return c;
  }
  // tout le dolmen se touche : les pierres se chevauchent, on choisit dans la liste celle qu'on veut relire
  async function cherche() {
    if (demandee || etape !== 'repos') return;
    demandee = true;
    son(0, .4);
    const id = await abri.montre(portrait);
    demandee = false;
    const p = pierres.find(q => q.fiche.id === id);
    if (p && etape === 'repos' && !monde.destroyed) { choisit(p); aLire = true; }
  }
  // se dire merci, avant de reprendre sa route
  function merci() {
    if (etape !== 'merci') return;
    coup = 1.6;
    son(-7, .6);
    [0, 2, 4, 9, 11].forEach((k, i) => setTimeout(() => son(k, .5 - i * .06), i * 90));
    etincelles(0, sol + 30 * K);
    passe('lumiere');
  }
  function repose() {
    const [x, y, s] = chez(p0);
    va(p0, x, y, s, 0, 1.7, 0);
    son(0, .4);
    passe('repose');
  }
  // les premières fissures : on prépare la pierre à se défaire, et sa sœur refroidie dans l'herbe
  const COINS = [[-206, 60, 1], [208, 66, -1], [-150, 92, -1], [158, 96, 1], [-262, 92, 1], [262, 98, -1], [-214, 122, 1], [216, 126, -1]];
  function refroidie(f, i) {
    const [a, b, sens] = COINS[i % COINS.length], plein = toile(PW, PH, finesse * .8), t = toile(PW, PH, finesse * .8);
    peintCorps(plein.x, f, true);
    const s = image(t, .5, f.pied / PH);
    froide = { t, s, f, n: 0, dore: 0, b: boite(), x: borne((a + Math.sign(a) * 30 * (i / COINS.length | 0)) * K, -V * .42, V * .42), y: sol + b * K, e: .62 * K };
    froide.motif = t.x.createPattern(plein.c, 'no-repeat');
    froide.motif.setTransform(new DOMMatrix().scale(PW / plein.c.width, PH / plein.c.height));
    s.scale.set(s.k0 * froide.e * sens, s.k0 * froide.e);
    froide.ombre = sprite(HALO, 0, 0, f.w * froide.e * 1.6, 26 * froide.e, 0x0a0508, 0);
    froide.lueur = sprite(HALO, 0, -28 * K, 110 * K, 80 * K, 0xffc060, 0, true);
    froide.b.addChild(froide.ombre, s);
    froide.touffe = herbe(froide.b, 0, 13 * K, f.w * froide.e * 1.5, 36 * K, 0x7a5254);
    froide.touffe.alpha = 0;
    froide.b.addChild(froide.lueur);
    froide.b.position.set(froide.x, froide.y);
    froide.b.zIndex = froide.y;
    froides.addChild(froide.b);
  }
  function entame() {
    const p = p0, x = travail.x;
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, PW, PH);
    x.drawImage(p.tc.c, 0, 0, PW, PH);
    x.drawImage(p.tv.c, 0, 0, PW, PH);
    texTravail.source.update();
    p.corps.texture = texTravail;
    p.veines.visible = false;
    eteint();
    refroidie(p.f, envolees.size % MONTREES);
    passe('defaite');
  }
  function defait(jusque) {
    const x = travail.x, f = p0.f;
    // les fissures s'étendent d'abord
    const vises = borne(ud / .36) * f.fentes.length * 7 | 0;
    if (vises > fendu) {
      x.globalCompositeOperation = 'source-atop';
      for (; fendu < vises; fendu++) {
        const v = f.fentes[fendu / 7 | 0], i = fendu % 7;
        if (i) for (const [w, c] of TRAITS) { x.lineWidth = w * .8; x.strokeStyle = c; x.beginPath(); x.moveTo(v[i - 1][0], v[i - 1][1]); x.lineTo(v[i][0], v[i][1]); x.stroke(); }
      }
    }
    x.globalCompositeOperation = 'destination-out';
    x.fillStyle = '#000';
    for (; fait < jusque; fait++) {
      const [a, b] = ordre[fait], s = grains[fait];
      miette(x, a, b, 8.4, 6.6, a);
      s.mode = s.lourd ? 3 : 2;
      s.texture = SEL[s.type];
      s.n = 0;
      s.x0 = cx0(p0) + (a - MX) * p0.s;
      s.y0 = cy0(p0) + (b - MY) * p0.s;
      s.visible = true;
    }
    x.globalCompositeOperation = 'source-over';
    texTravail.source.update();
  }
  // un grain gris est retombé : la pierre refroidie se reforme, du bas vers le haut
  function depose(s) {
    const F = froide, i = F.n++, [a, b] = montee[Math.min(N1 - 1, i * N1 / (G / LOURD) | 0)], x = F.t.x;
    x.fillStyle = F.motif;
    miette(x, MX + a * F.f.w * .5, MY + b * F.f.h * .52, 23, 15, a);
    F.s.texture.source.update();
    F.ombre.alpha = F.touffe.alpha = Math.min(1, F.n / 26) * .9;
    s.mode = 0;
    s.visible = false;
  }
  // la jointure d'or, comme une céramique réparée
  function dore() {
    const F = froide, x = F.t.x, r = hasard(F.f.graine), pente = .62 + r() * .3, v = [], w = [];
    for (let i = 0; i < 18; i++) v.push([MX - 78 + i * 7.6 + (r() - .5) * 5, MY + (i - 11) * 7.6 * pente * .62 + (r() - .5) * 11]);
    for (let i = 0; i < 12; i++) w.push([v[8][0] + i * 6.4 + (i ? (r() - .5) * 5 : 0), v[8][1] - i * 4.4 + (i ? (r() - .5) * 8 : 0)]);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = F.motif;
    x.fillRect(0, 0, PW, PH);
    x.globalCompositeOperation = 'source-atop';
    for (const [l, c] of [[7, 'rgba(26,16,20,.75)'], [3.8, '#b8792c'], [1.7, '#ffe09a']]) { x.lineWidth = l; x.strokeStyle = c; trace(x, v, 99); trace(x, w, 99); }
    x.globalCompositeOperation = 'source-over';
    F.s.texture.source.update();
    F.dore = 1;
  }
  function etincelles(x, y) {
    for (let i = 0; i < 40; i++) {
      const s = grains[(i * 6) % G], a = -Math.PI * (.08 + .84 * s.h1), v = (110 + 190 * s.h2) * K;
      s.mode = 4;
      s.texture = SEL[3];
      s.n = -s.h3 * .25;
      s.x0 = x + (s.h3 - .5) * 50 * K;
      s.y0 = y - 8;
      s.dx = Math.cos(a) * v;
      s.dy = Math.sin(a) * v;
      s.visible = true;
    }
    coup = 1;
  }
  // elle s'envole : ses mots disparaissent tout de suite, il ne reste que sa graine
  const relache = p => {
    p.fiche.mots = null;
    mot = '';
    envolees.add(p.fiche.id);
    abri.envole(p.fiche.id);
  };
  const oublie = p => {
    pierres.splice(pierres.indexOf(p), 1);
    p.b.parent.removeChild(p.b);
    const v = p.veines.texture;
    p.b.destroy({ children: true });
    p.texture.destroy(true);
    v.destroy(true);
  };

  accorde();

  const MELODIE = [0, 4, 2, 6, 4, 7, 5, 9, 7, 11, 9, 13];
  const joue = (dt, tous, force) => { note -= dt; if (note > 0) return false; note = tous; son(MELODIE[Math.min(11, ud * 12 | 0)], force); return true; };

  function grain(s, i, t, dt, envol) {
    if (!s.mode) return;
    s.n += dt;
    const p = p0;
    if (s.mode === 1) { // il arrive, tourne un peu et prend sa place
      const m = s.n / 2.1;
      if (m >= 1) {
        const x = travail.x;
        x.fillStyle = p.motif;
        miette(x, MX + s.dx, MY + s.dy, 13, 10, s.h1 * 3);
        fait++;
        s.mode = 0;
        s.visible = false;
        return;
      }
      s.visible = m > 0;
      if (m <= 0) return;
      const e = m * m * (3 - 2 * m), o = Math.sin(m * Math.PI), a = s.h1 * TAU + m * 5;
      s.position.set(mele(s.x0, p.x + s.dx * p.s, e) + Math.cos(a) * 46 * o, mele(s.y0, cy0(p) + s.dy * p.s, e) - o * (40 + 90 * s.h2) + Math.sin(a) * 26 * o);
      s.rotation = a;
      s.alpha = doux(0, .25, m) * (.75 + .25 * Math.sin(t * 5 + i));
      s.scale.set(s.kx * mele(1.05, .8, e), s.ky * mele(1.05, .8, e));
      return;
    }
    if (s.mode === 4) { // une étincelle du dépôt
      if (s.n < 0) { s.alpha = 0; return; }
      const m = s.n / 1.5;
      if (m >= 1) { s.mode = 0; s.visible = false; return; }
      s.position.set(s.x0 + s.dx * s.n * .8, s.y0 + s.dy * s.n + 120 * K * s.n * s.n);
      s.alpha = .8 * (1 - m * m);
      s.rotation = s.n * 3;
      s.scale.set(s.kx * (1 - m * .5), s.ky * (1 - m * .5));
      return;
    }
    const revient = etape === 'retour' ? 1 - doux(0, 1.9, n) : 1;
    if (s.mode === 3) { // lourd : il retombe vers l'herbe
      const m = borne(s.n / 1.9), e = m * m * mele(m, 1, .3);
      if (m >= 1 && etape !== 'retour') { depose(s); return; }
      s.position.set(mele(s.x0, mele(s.x0, froide.x + (s.h1 - .5) * 40 * K, doux(0, 1, m)), revient), mele(s.y0, mele(s.y0, froide.y - 14 * K, e) - Math.sin(m * Math.PI) * 40 * K, revient));
      s.alpha = .9 * Math.min(1, s.n * 6) * Math.min(1, revient * 3);
      s.rotation = s.n * 2;
      s.scale.set(s.kx * .6, s.ky * .6);
      return;
    }
    // léger : il monte prendre sa place dans le dessin, qui tourne lentement
    const e = 1 - Math.pow(1 - borne(s.n / 3.4), 3), a = s.g + horloge * .11, o = Math.sin(borne(s.n / 3.4) * Math.PI);
    const chute = envol ? doux(2.4 + s.h1 * 1.6, 7 + s.h1 * 2.4, envol) : 0;
    const ouvre = 1 + (envol ? doux(1.8, 5, envol) * .3 : 0), souffle = 1 + .018 * Math.sin(t * .9 + s.d * 5);
    const X = centre[0] + Math.cos(a) * s.d * RX * ouvre * souffle, Y = centre[1] + Math.sin(a) * s.d * RY * ouvre * souffle;
    s.position.set(mele(s.x0, X, e * revient) + Math.sin(s.n * 1.7 + s.h1 * 6) * 54 * o * revient, mele(s.y0, Y, e * revient) + chute * chute * (sol + 40 - Y + s.h2 * 120));
    s.rotation = Math.atan2(Math.cos(a) * .62, -Math.sin(a)) * e + (1 - e) * s.h2 * 6 + chute * s.h3 * 3;
    const brille = .66 + .3 * Math.sin(t * (1.1 + s.h2) + s.h1 * 6);
    s.alpha = Math.min(1, s.n * 4) * brille * (1 - doux(.55, 1, chute)) * Math.min(1, revient * 4 + .15);
    s.visible = chute < 1;
    const k = s.t * mele(.6, 1, e) * (1 - .5 * chute);
    s.scale.set(s.kx * k, s.ky * k);
  }

  function vole(s, t, envol, cible) {
    // ils naissent des mailles, font une ronde au-dessus du dolmen, puis montent
    const [a, b, c, d] = s.o, ne = 2.6 + c * 1.7, m = (envol - ne) / (12.4 - ne - (1 - c) * .5);
    s.visible = m > 0 && m < 1;
    if (!s.visible) return;
    const ronde = doux(0, .3, m), monte = doux(.62, 1, m), an = a * 1.9 + m * TAU * 2.05 + d * .7;
    const rx = (105 + 150 * b) * K * mele(1, .06, monte), ry = rx * .42;
    const X = mele(0, cible[0], monte) + Math.cos(an) * rx, Y = mele(sol - (378 + 70 * d) * K, cible[1], monte) + Math.sin(an) * ry + Math.sin(t * 1.3 + d * 6) * 6 * (1 - monte);
    const x = mele(s.g.lourd ? centre[0] : s.g.x, X, ronde), y = mele(s.g.lourd ? centre[1] : Math.min(s.g.y, 480), Y, ronde);
    const pres = .5 + .5 * Math.sin(an), z = mele(.62 + .55 * pres, .3, monte) * (.8 + .4 * d);
    s.rotation = borne((y - s.y) / (Math.abs(x - s.x) + .6), -.7, .7) * (x < s.x ? -.5 : .5);
    s.position.set(x, y);
    s.scale.set(s.kx * z, s.ky * z * (.4 + .85 * Math.abs(Math.sin(t * (4.6 + d * 2.6) + a * 6))));
    s.alpha = doux(0, .1, m) * (1 - doux(.95, 1, m));
  }

  const lieu = [0, 0];
  const versMonde = (x, y) => { lieu[0] = (x * V / 2 - monde.x) / monde.scale.x; lieu[1] = (500 - y * 500 - monde.y) / monde.scale.y; return lieu; };
  const compte = ['Le dolmen est vide.', 'Une pierre à l’abri.', 'Deux pierres à l’abri.', 'Trois pierres à l’abri.', 'Quatre pierres à l’abri.', 'Cinq pierres à l’abri.', 'Six pierres à l’abri.', 'Sept pierres à l’abri.', 'Huit pierres à l’abri.'];

  return {
    racine,
    lecon: () => demandee ? '' : etape === 'repos' || etape === 'choisie' ? 'pierres' : '',
    astuce: () => ({
      repos: pierres.length ? abri.montre ? 'Touche le dolmen pour choisir une pierre à relire, ou dépose ici autre chose.' : 'Touche une pierre pour la retrouver, ou dépose ici autre chose.' : 'Écris ce que tu portes : il devient une pierre, à l’abri du dolmen. Le jour venu, tu la laisses s’envoler.',
      naissance: 'Ce que tu portes prend forme.',
      pres: 'Touche ta pierre pour l’emmener au dolmen.',
      depot: 'Elle rejoint l’abri.',
      choisie: 'Le moment venu, garde le doigt posé sur elle pour la laisser s’envoler. Sinon, touche ailleurs.',
      repose: 'Elle retourne à l’abri.',
      defaite: tenu ? '' : 'Tu peux t’arrêter là un moment. Repose le doigt pour continuer.',
      retour: 'Elle reste encore un peu.',
      envol: '',
      merci: 'Dis-toi merci, d’avoir su laisser derrière toi quelque chose d’important.',
      lumiere: 'Merci. Ce n’était pas rien, de la laisser partir.'
    })[etape],
    etat() {
      if (etape === 'choisie') return n > .5 ? mot : '';
      if (etape === 'merci') return 'Une étoile de plus.';
      if (etape === 'repos') return mot || compte[pierres.length] || 'Beaucoup de pierres à l’abri.';
      return '';
    },
    boutons() {
      if (etape === 'repos') return [{ nom: 'Créer une pierre', fait: creer }, ...(pierres.length && abri.montre ? [{ nom: 'Mes pierres', fait: cherche }] : [])];
      if (etape === 'pres') return [{ nom: 'L’emmener au dolmen', fait: emmene }];
      if (etape === 'choisie' && abri.relit) return [{ nom: 'Relire ses mots', fait: relit }];
      if (etape === 'defaite' && !tenu && ud < 1) return [{ nom: 'Pas ce soir', fait() { if (etape === 'defaite') { son(3, .4); passe('retour'); } } }];
      if (etape === 'merci') return [{ nom: 'Merci', fait: merci }];
      return [];
    },
    // ce qu'on peut faire en le disant à voix haute
    voix() {
      if (etape === 'choisie') return { nom: 'Dire « envole-toi »', mots: /envole|fly/i, fait() { if (etape === 'choisie') seule = true; } };
      if (etape === 'merci') return { nom: 'Dire « merci »', mots: /merci|thank/i, fait: merci };
      return null;
    },
    // au clavier : là où poser le doigt
    visee: () => (etape === 'choisie' || etape === 'defaite') && p0 ? [(p0.x * monde.scale.x + monde.x) * 2 / V, 1 - (cy0(p0) * monde.scale.y + monde.y) / 500] : null,
    touche(x, y) {
      const [a, b] = versMonde(x, y);
      if (etape === 'pres' && Math.hypot(a - p0.x, b - cy0(p0)) < 130 * K) return emmene();
      if (etape === 'choisie') {
        const dessus = Math.hypot(a - p0.x, b - cy0(p0)) < 112 * K;
        if (p0.k >= 1 && dessus) libreDoigt = true;
        else if (!dessus) repose();
        return;
      }
      if (etape !== 'repos') return;
      let choix = null, pres = 58 * K;
      pierres.forEach(p => { const d = Math.hypot(a - p.x, (b - cy0(p)) * 1.1); if (d < pres) { pres = d; choix = p; } });
      // au-dessus des pierres et sous toute la table du dolmen : le choix dans la liste (une seule pierre vient tout de suite)
      if (abri.montre && pierres.length && (choix || Math.abs(a) < 235 * K && b > sol - 290 * K && b < sol + 70 * K)) {
        if (pierres.length > 1) cherche();
        else { choisit(pierres[0]); aLire = true; }
      } else if (choix) choisit(choix);
    },
    image(t, dt, i) {
      n += dt;
      horloge += dt * (etape === 'envol' ? 1.5 : 1);
      const envol = etape === 'envol' ? n : 0;
      let vz = 1, vp = 0;

      if (etape === 'naissance') {
        vz = 1.03;
        if (n < 7) {
          if (joue(dt, .95, .3)) note += Math.sin(n * 9) * .2;
          p0.vu = doux(.8, 5, n);
        }
        // puis les veines s'allument, l'une après l'autre
        const V0 = 7.1, pas = .62, nb = p0.nb, av = (n - V0) / pas;
        if (n > 7 && p0.corps.texture === texTravail) { p0.corps.texture = p0.texture; p0.motif = null; }
        if (av > 0 && av < nb + .2) { if ((av | 0) !== p0.derniere && av < nb) { p0.derniere = av | 0; son([0, 2, 4, 7, 9, 11, 13][av | 0], .55); } peintVeines(p0, av); }
        else if (n < 7) texTravail.source.update();
        p0.eclat = doux(V0, V0 + pas * nb + .8, n) * 1.15;
        if (av > nb + 1.2) { peintVeines(p0, nb); passe('pres'); }
      } else if (etape === 'pres') {
        vz = 1.03;
        p0.eclat = .95 + .2 * Math.sin(t * 1.6);
      } else if (etape === 'depot') {
        vz = 1 + .17 * ampleur;
        p0.eclat = mele(1, .6, p0.k);
        if (p0.k > .62 && p0.b.parent !== dedans) dedans.addChild(p0.b);
        if (p0.k >= 1 && !p0.posee) { p0.posee = true; son(-7, .8); son(4, .4); etincelles(p0.x, p0.y); n = 0; }
        if (p0.posee && n > 2) { p0 = null; mot = 'Ce soir ou un autre jour, touche le dolmen pour la retrouver, ou la laisser s’envoler.'; passe('repos'); }
      } else if (etape === 'choisie') {
        vz = 1 + .13 * ampleur;
        if (aLire && p0.k >= 1 && !tenu) { aLire = false; if (abri.relit) relit(); }
        // un cœur lent : deux battements, puis une pause
        const c = n % 1.9;
        p0.eclat = .75 + .75 * Math.exp(-Math.pow((c - .3) / .13, 2)) + .5 * Math.exp(-Math.pow((c - .66) / .16, 2));
        tenu = i.tenu && libreDoigt ? tenu + dt : 0;
        if (p0.allumees !== p0.nb) { // des mots ajoutés : la nouvelle veine s'allume
          p0.allumees = Math.min(p0.nb, p0.allumees + dt / 1.6);
          peintVeines(p0, p0.allumees);
        }
        if (tenu > .35 || seule && p0.k >= 1) entame();
      } else if (etape === 'repose') {
        p0.eclat = mele(.8, .5, p0.k);
        if (p0.k >= 1) { dedans.addChild(p0.b); p0 = null; mot = ''; passe('repos'); }
      } else if (etape === 'defaite') {
        vz = mele(1 + .13 * ampleur, 1, doux(0, .5, ud));
        tenu = i.tenu || seule ? tenu + dt : 0;
        if (tenu) {
          ud = Math.min(1, ud + dt / 8);
          defait(doux(.16, 1.03, ud) * G | 0);
          joue(dt, mele(.95, .6, ud), mele(.4, .6, ud));
        }
        p0.eclat = 1 + ud * .5 - 1.1 * doux(.45, 1, ud);
        if (ud >= 1) { defait(G); p0.haute.visible = false; tenu = 0; son(-7, .7); son(7, .6); son(11, .5); cible = place(envolees.size); relache(p0); passe('envol'); }
      } else if (etape === 'retour') {
        if (n > 1.9) {
          eteint();
          p0.corps.texture = p0.texture;
          p0.veines.visible = true;
          const T = froide.s.texture;
          froide.b.destroy({ children: true });
          T.destroy(true);
          froide = null;
          tenu = 0;
          repose();
        }
      } else if (etape === 'envol') {
        vp = 46 * doux(3, 9, n) * (1 - doux(14, 18, n));
        p0.vu = 1 - doux(0, 1.5, n);
        const av = n - dt, a = k => av < k && n >= k;
        if (a(2.8)) son(4, .35);
        if (a(4.4)) { dore(); son(0, .4); }
        if (a(6)) son(7, .3);
        if (a(8.6)) son(9, .3);
        if (a(12.3)) { allume(...cible); son(14, .6); son(11, .3); }
        oiseaux.forEach(s => vole(s, t, n, cible));
        // puis le silence : plus aucun son
        if (n > 17) { oublie(p0); eteint(); p0 = null; froide = null; seule = false; passe('merci'); }
      } else if (etape === 'lumiere') {
        if (n > 6.5) { eteint(); passe('repos'); }
      }
      if (etape !== 'choisie' && etape !== 'defaite') tenu = 0;
      if (etape === 'repos') {
        accorde();
        if (n > 10 && mot) mot = '';
      }

      // les pierres
      for (const p of pierres) {
        avance(p, dt);
        if (p !== p0) p.eclat = .5 + .12 * Math.sin(t * .7 + p.f.graine);
        else if (etape === 'choisie' || etape === 'defaite') p.h = (p.k >= 1 ? centreP[3] : p.h) + (p.k >= 1 ? Math.sin(t * .9) * 3 * doux(0, 1, n - 1.9) : 0);
        pose(p);
        p.veines.alpha = Math.min(1, .62 + p.eclat * .4) * (p === p0 && etape === 'naissance' ? 1 : 1);
        p.lueur.alpha = .3 * p.eclat;
        p.coeur.alpha = .26 * Math.max(0, p.eclat - .45);
      }
      if (etape === 'naissance' || etape === 'depot' || etape === 'lumiere' || etape === 'defaite' || etape === 'retour' || envol) grains.forEach((s, j) => grain(s, j, t, dt, envol));
      if (froide && froide.dore) { froide.dore += dt; froide.lueur.alpha = .55 * Math.exp(-(froide.dore - 1) * .35); }
      filantes.forEach(b => { b.n += dt; const e = 1 + 2.4 * Math.exp(-b.n * 1.5) * doux(0, .25, b.n), v = .82 + .12 * Math.sin(t * 1.7 + b.p) + .06 * Math.sin(t * 4.1 + b.p); b.alpha = doux(0, .5, b.n) * v; b.scale.set(e * b.g * mele(.94, 1.04, v)); });

      // le feu et la lumière : elle monte un peu avec chaque pierre à l'abri
      coup *= Math.exp(-dt * 1.5);
      const nb = pierres.length - (etape === 'naissance' || etape === 'pres' || envol ? 1 : 0);
      chaleur += (.62 + .075 * Math.min(nb, 8) + (etape === 'defaite' ? ud * .18 : 0) - chaleur) * (1 - Math.exp(-dt * 1.4));
      feu = chaleur * (.92 + .07 * Math.sin(t * 1.7) + .05 * Math.sin(t * 5.3) + .04 * Math.sin(t * 8.9 + 1)) + coup * .3;
      lueurFeu.alpha = .5 * feu;
      lueurSol.alpha = .4 * feu;
      flammes.forEach(s => { const v = bruit(t * 1.9 + s.p * 7, s.p) * .5 + Math.sin(t * 6.1 + s.p * 3) * .09; s.scale.set(s.kx * (1 - v * .2), s.ky * (.8 + v * .5 + chaleur * .22 + coup * .3)); s.skew.x = (bruit(t * 1.3, s.p * 5) * .5 + .05) * .7; s.alpha = .55 + v * .3; });

      // la vue s'approche, puis s'éloigne ; les plans glissent les uns sur les autres
      const glisse = 1 - Math.exp(-dt * .95);
      zoom += (vz - zoom) * glisse;
      pan += (vp - pan) * glisse;
      const px = -i.x * 26;
      monde.scale.set(zoom);
      monde.position.set(px * .6, (sol - 40) * (1 - zoom) + pan - i.y * 8);
      const zc = 1 + (zoom - 1) * .2;
      ciel.scale.set(zc);
      ciel.position.set(px * .1, ly * (1 - zc) + pan - i.y * 4);
      lune.x = lueurLune.x = lx + px * .08;
      monts.forEach(m => { m.x = -px * (.6 - m.d); });
      herbes.forEach((s, j) => { s.x = px * (s.d - .6); s.skew.x = Math.sin(t * .8 + j) * .03 + Math.sin(t * .31 + j * 2) * .02; });
      brumes.forEach(s => { s.x = s.o + Math.sin(t * .05 + s.v * 9) * 90 * Math.sign(s.v); });
      basse.x = Math.sin(t * .07) * 80;
      basse.alpha = .11 + .04 * Math.sin(t * .23);
      vivantes(t);
    },
    // les images d'appoint, que la page ne sait pas toutes retrouver
    ferme() {
      pierres.forEach(p => { if (p.corps.texture !== p.texture) p.texture.destroy(true); });
      mot = '';
      [texTravail, ...SEL, touffe, flammeTex].forEach(T => { if (!T.destroyed) T.destroy(true); });
    }
  };
})((() => {
  // l'exemple de la page d'essai : trois pierres inventées, en mémoire, effacées quand on ferme la page
  let version = 0;
  const P = [[4107, 'Un exemple : une chose que je n’ai pas su dire.', 3], [812, 'Un exemple : l’été d’avant.', 1], [2963, 'Un exemple : une porte refermée trop vite.', 2]].map(([graine, mots, n]) => ({ id: 'e' + graine, graine, mots, n })), envolees = [];
  return {
    version: () => version,
    liste: () => P,
    envolees: () => envolees,
    cree(mots) { const graine = Math.random() * 1e6 | 0; P.push({ id: 'e' + graine, graine, mots, n: 1 }); version++; return 'e' + graine; },
    envole(id) { const i = P.findIndex(p => p.id === id); if (i >= 0) envolees.push({ id, graine: P.splice(i, 1)[0].graine }); version++; }
  };
})());
