// Le ciel : se souvenir.
// Cinquante-six soirs sur un fil. Chaque soir vécu est un petit ciel peint, dans la couleur de son mode.
// On voyage du doigt, on entre dans un soir comme dans un tableau, on les range tous en mosaïque (7 par semaine).
// L'idée des petits ciels alignés vient des « Sunday Paintings » de Byron Kim.
// Les soirs viennent de l'app (A.soirs, voir « l'abri » plus bas) ; ce lieu ne garde rien et ne connaît aucun mot. Dans la page d'essai, ils sont inventés.
Peint.lieux.ciel = async A => {
  const { P, V, gpu, entre, num, toile, image, touches, cielPeintG, massifG, lunePeinte, sprite, boite, herbes, hasard, borne, mele, doux, bruit, fbm, son, MODES, HALO, ANNEAU, TOUCHE } = A;
  const lisse = v => v < .5 ? 4 * v * v * v : 1 - Math.pow(2 - 2 * v, 3) / 2;

  // ====================================================================
  // 1. Les petits ciels : vingt temps qu'il peut faire, jamais deux fois le même dans la même couleur
  // ====================================================================
  // Repère d'un petit ciel : u et v de -1 à 1 dans le carré ; ça continue au-delà quand le tableau est plus haut ou plus large.
  const TEMPS = {
    aube: { nom: 'L’aube', ton: 'soir', hz: .42, soleil: [.25, .4, .2, .75], nuages: [.1, .8, 3.4, .55], monts: [[.44, .07, 1.6]] },
    pleine: { nom: 'Pleine lune', ton: 'nuit', lune: [-.18, -.14, .36, .6], nuages: [.02, .9, 3, .6], devant: 1, etoiles: 14 },
    croissant: { nom: 'Un croissant de lune', ton: 'nuit', lune: [.3, -.3, .27, .4], croissant: 1, etoiles: 26, monts: [[.52, .16, 1.3], [.74, .1, 2.1]] },
    pluie: { nom: 'Une pluie fine', ton: 'gris', nuages: [-.2, 1, 1.9, .95], pluie: 1, monts: [[.62, .1, 1.2]] },
    grands: { nom: 'De grands nuages', ton: 'jour', nuages: [-.06, .72, 1.15, 1], blanc: 1 },
    raye: { nom: 'Un ciel rayé', ton: 'soir', nuages: [-.04, .38, 5.6, .9], soleil: [-.3, .28, .15, .5], monts: [[.74, .05, 1.4]] },
    lactee: { nom: 'La Voie lactée', ton: 'nuit', lactee: 1, etoiles: 90, monts: [[.66, .1, 1.7]] },
    orage: { nom: 'Un orage au loin', ton: 'gris', nuages: [-.24, 1.1, 1.8, 1], eclair: 1, monts: [[.6, .05, 1.1]] },
    lac: { nom: 'La lune sur l’eau', ton: 'nuit', hz: .16, eau: 1, lune: [.12, -.36, .2, .6], etoiles: 16, rive: 1 },
    couchant: { nom: 'Le soleil se couche', ton: 'soir', hz: .24, eau: 1, soleil: [-.1, .12, .38, .5], nuages: [.12, .6, 4.4, .6] },
    aurore: { nom: 'Une aurore', ton: 'nuit', aurore: 1, etoiles: 30, monts: [[.6, .2, 1.8], [.82, .06, 2]] },
    neige: { nom: 'Il neige', ton: 'pale', neige: 1, monts: [[.3, .16, 1.2], [.56, .12, 1]], blancs: 1 },
    arbre: { nom: 'Un arbre seul', ton: 'soir', nuages: [.08, .7, 2.6, .5], monts: [[.56, .1, .7]], arbre: 1 },
    oiseaux: { nom: 'Un vol d’oiseaux', ton: 'jour', nuages: [.1, .7, 2.4, .6], blanc: 1, oiseaux: 1 },
    brume: { nom: 'Des collines dans la brume', ton: 'pale', soleil: [.34, -.3, .16, .4], monts: [[-.02, .16, 1.3], [.22, .15, 1.6], [.46, .13, 1.4], [.72, .1, 1.8]], brume: 1 },
    gloire: { nom: 'Une éclaircie', ton: 'gris', nuages: [-.12, .95, 2.1, .95], rayons: [.1, -.42], monts: [[.6, .09, 1.5]] },
    toits: { nom: 'Les toits', ton: 'soir', nuages: [.06, .6, 3.4, .5], etoiles: 8, toits: 1 },
    filante: { nom: 'Une étoile filante', ton: 'nuit', etoiles: 44, filante: 1, monts: [[.7, .13, 1.1]] },
    nu: { nom: 'Un ciel tout simple', ton: 'jour' },
    plumes: { nom: 'Des nuages de plume', ton: 'jour', plumes: 1, blanc: 1, monts: [[.8, .05, 1.5]] }
  };
  // la lumière du moment : trois couleurs de haut en bas, toujours tirées de la couleur du mode
  const TONS = {
    nuit: m => [entre([8, 7, 24], m, .12), entre([18, 16, 50], m, .38), entre([44, 36, 74], m, .74)],
    soir: m => [entre([22, 16, 50], m, .34), entre([58, 42, 84], m, .8), entre(m, [255, 230, 190], .6)],
    jour: m => [entre(m, [34, 34, 84], .3), entre(m, [255, 240, 220], .12), entre(m, [255, 240, 220], .58)],
    gris: m => [entre([20, 18, 38], m, .26), entre([52, 48, 74], m, .5), entre([168, 158, 170], m, .62)],
    pale: m => [entre([92, 90, 122], m, .55), entre([176, 170, 188], m, .5), entre([244, 232, 220], m, .24)]
  };

  // ---------- l'abri : les soirs, prêtés par l'app ----------
  // liste() : [{ id, etat: 'vecu' | 'silence' | 'soir' | 'avenir', mode (0 à 6), hauteur (midi), temps (le ciel choisi, ou rien), n, c, l }], c et l : la case dans la mosaïque
  function exemple() {
    const q = hasard(56);
    const L = Array.from({ length: 56 }, (_, i) => ({ id: i, n: i, c: i % 7, l: i / 7 | 0, etat: i === 17 || i === 30 ? 'silence' : i < 41 ? 'vecu' : i === 41 ? 'soir' : 'avenir', mode: (i * 3 + (q() * 3 | 0)) % 7, hauteur: 58 + (q() * 24 | 0), temps: '' }));
    return { version: () => 1, liste: () => L, titre: i => `Soir ${i + 1}`, sonne: (i, f) => son(L[i].hauteur % 14, f), vise: () => null };
  }
  const abri = A.soirs || exemple();
  const donnees = abri.liste();
  const N = donnees.length;
  const LIGNES = 1 + Math.max(...donnees.map(d => d.l));
  // le ciel d'un soir, tant que personne ne l'a choisi : les vingt dans le désordre, puis vingt autres. Il ne dépend que du soir, donc il ne change jamais tout seul.
  const TOUS = Object.keys(TEMPS);
  const melange = [0, 1, 2, 3].map(k => { const q = hasard(19 + k * 23); return TOUS.map(n => [q(), n]).sort((a, b) => a[0] - b[0]).map(e => e[1]); });
  const tempsDe = d => TEMPS[d.temps] ? d.temps : melange[(d.n / 20 | 0) % 4][d.n % 20];
  function facon(d, temps) {
    const a = hasard(d.n * 97 + 11);
    const t = temps || tempsDe(d);
    return { mode: d.mode, temps: t, ...TEMPS[t], sens: a() > .5 ? 1 : -1, g: a() * 40, du: (a() - .5) * .3, dv: (a() - .5) * .16, cle: .86 + a() * .28 };
  }
  const soirs = donnees.map(d => facon(d));
  const r = hasard(56);

  // les étoiles d'un soir : toujours les mêmes, pour pouvoir les faire scintiller plus tard
  function etoilesDe(i, f = soirs[i]) {
    const q = hasard(i * 31 + 5);
    const bas = f.eau ? f.hz - .1 : f.monts ? f.monts[0][0] - .2 : .8;
    const L = [];
    // aucune étoile devant la lune
    const a = f.lune ? [(f.lune[0] + (f.eau ? 0 : f.du)) * f.sens, f.lune[1] + f.dv, f.lune[2] + .1] : [0, 0, 0];
    for (let k = 0; k < (f.etoiles || 0) * 2.4; k++) {
      const u = (q() * 2 - 1) * 1.9;
      const v = -2 + (bas + 2) * q();
      const e = [u, v, q() > .86 ? 1.8 + q() : .6 + q() * .7, q()];
      if (Math.hypot(u - a[0], v - a[1]) > a[2]) L.push(e);
    }
    return L;
  }
  const bosse = (f, k, u) => {
    const [v, amp, kx] = f.monts[k];
    return v + f.dv * .5 - amp * fbm(u * kx * f.sens + f.g + k * 7.7, k * 3.1 + 1, 3) * 2.2;
  };

  // Peint le soir i dans x, sur w × h ; le milieu du carré est à (w / 2, h * cy). C'est un générateur : le grand tableau se peint par petits bouts, sans jamais figer l'écran.
  function* peintSoir(x, i, w, h, cy, grand, f = soirs[i]) {
    const m = MODES[f.mode];
    const U = Math.min(w, h) / 2;
    const X0 = w / 2;
    const Y0 = h * cy;
    const q = hasard(i * 13 + 3);
    const [haut, mil, bas] = TONS[f.ton](m).map(c => c.map(v => v * f.cle));
    const hz = f.eau ? f.hz + f.dv * .4 : f.monts ? f.monts[f.monts.length > 2 ? 1 : 0][0] + .05 : 1;
    const creme = entre([255, 238, 204], m, .1);
    const astre = f.lune || f.soleil;
    const au = astre ? (astre[0] + (f.eau ? 0 : f.du)) * f.sens : 0;
    const av = astre ? astre[1] + (f.soleil ? f.dv * .3 : f.dv) : 0;
    const nuage = (u, v) => {
      const [s, kx, ky] = f.nuages;
      return doux(s, s + .2, fbm(u * kx * f.sens + f.g, v * ky + f.g * 1.7, 4));
    };
    const nClair = f.blanc ? entre([255, 246, 232], m, .16) : entre(bas, creme, f.ton === 'nuit' ? .1 : .4);
    const nSombre = f.blanc ? entre(mil, [70, 62, 104], .28) : entre(haut, mil, .35);

    // la couleur du ciel nu, puis des nuages, à un endroit donné
    const ciel = (u, v, sansNuage) => {
      const y = borne((v + 1.15) / (hz + 1.15));
      let c = y < .55 ? entre(haut, mil, y / .55) : entre(mil, bas, Math.pow((y - .55) / .45, 1.25));
      const n = fbm(u * .9 + f.g, v * 1.8 - f.g, 2);
      c = entre(c, [c[0] * 1.3 + 6, c[1] * 1.26 + 5, c[2] * 1.26 + 8], borne(.45 + n * 1.5));
      if (f.lactee) {
        const d = (u * f.sens * .8 + v * .95 + .25) + fbm(u * 1.4 + f.g, v * 1.4, 2) * .5;
        const k = Math.exp(-d * d * 7) * borne(.62 + fbm(u * 3.4 + f.g, v * 3.4, 3) * 1.7);
        c = entre(c, entre(m, [255, 240, 224], .5), .8 * k);
      }
      if (f.aurore) {
        const b = u * f.sens + .34 * Math.sin(v * 1.7 + f.g) + .16 * Math.sin(u * 3 + f.g);
        const pli = Math.pow(borne(.52 + bruit(b * 3.6 + f.g, 1.5) * 1.25), 1.6);
        const pied = .2 + .16 * Math.sin(b * 2.6 + f.g);
        const k = doux(pied + .05, pied - .05, v) * Math.exp((v - pied) * 1.25) * (.16 + pli * 1.7);
        const vif = Math.exp(-Math.abs(v - pied + .08) * 5);
        c = entre(c, entre(m, [226, 255, 224], .3 + .45 * vif), borne(k));
      }
      if (f.rayons && v > f.rayons[1]) {
        const a = Math.atan2(u - f.rayons[0] * f.sens, v - f.rayons[1] + .3);
        const k = Math.pow(borne(.5 + bruit(a * 5.2 + f.g, 3) * 1.5), 2) * Math.exp(-Math.abs(a) * 1.1) * doux(-.45, -.1, v);
        c = entre(c, creme, borne(k * 1.2));
      }
      if (f.plumes) {
        const a = u * f.sens;
        const k = doux(.0, .34, fbm(a * .75 + v * 1.5 + f.g, v * 4.2 - a * 1.9 + f.g, 4));
        c = entre(c, nClair, k * .86);
      }
      if (f.eclair) {
        const d = Math.hypot(u - .1 * f.sens, v + .1);
        c = entre(c, entre(m, [255, 246, 240], .5), .62 * Math.exp(-d * d * 3.2));
      }
      if (astre) {
        const d = Math.max(0, Math.hypot(u - au, v - av) - astre[2]);
        c = entre(c, entre(creme, m, .25), astre[3] * Math.exp(-d / .16) + .34 * Math.exp(-d / .5));
      }
      if (f.nuages && !sansNuage) {
        const k = nuage(u, v);
        if (k > .02) {
          const l = borne(.42 + (k - nuage(u - .05 * f.sens, v - .1)) * 1.1 + bruit(u * 5 + f.g, v * 6) * .3 - (f.ton === 'gris' ? .18 : 0));
          let cn = entre(nSombre, nClair, l);
          if (astre) cn = entre(cn, creme, .6 * Math.exp(-Math.hypot(u - au, v - av) / .4));
          c = entre(c, cn, k * f.nuages[3]);
        }
      }
      return c;
    };
    const coul = (a, b) => [...ciel((a - X0) / U, (b - Y0) / U), .78];
    const ang = (a, b) => {
      const u = (a - X0) / U;
      const v = (b - Y0) / U;
      if (f.aurore && v < .4) return 1.57 + .3 * Math.sin(v * 1.7 + f.g) + (v < -.9 ? 1 : 0);
      if (f.rayons && v > f.rayons[1] + .1) return Math.atan2(v - f.rayons[1] + .3, u - f.rayons[0] * f.sens);
      if (f.plumes) return .42 * f.sens + fbm(u + f.g, v, 2);
      if (f.lactee) return -.7 * f.sens + fbm(u * 1.2 + f.g, v, 2) * 1.6;
      let g = fbm(u * .9 + f.g, v * 1.6, 2) * (f.nuages && f.nuages[2] > 4 ? .5 : 2);
      if (astre) {
        const d = Math.hypot(u - au, v - av);
        const t = Math.atan(Math.tan(Math.atan2(v - av, u - au) + 1.5708));
        const k = Math.exp(-Math.max(0, d - astre[2]) / .42);
        g = Math.atan2(mele(Math.sin(g), Math.sin(t), k), mele(Math.cos(g), Math.cos(t), k));
      }
      return g;
    };
    // trois grosseurs de pinceau ; en grand, les touches sont bien plus fines que le motif
    const gros = grand ? { sous: 9, couv: 1.5, l: [30, 84], e: [6, 15], parts: 5 } : { sous: 6, couv: 1.7, l: [12, 32], e: [3, 8], parts: 1 };
    const fin = grand ? { couv: 1.1, l: [14, 42], e: [2.2, 5.5], parts: 7 } : { couv: .7, l: [7, 18], e: [1.2, 3], parts: 1 };
    const trait = grand ? 1.6 : 1;

    // le bord : une toile un peu irrégulière, jamais tirée à la règle
    x.save();
    x.beginPath();
    const bord = grand ? 3.2 : 1.7;
    const cote = (ax, ay, bx, by, k) => {
      const n = grand ? 60 : 16;
      for (let j = 0; j < n; j++) {
        const t = j / n;
        const e = bord + bruit(t * (grand ? 17 : 6) + k * 5 + i, k) * bord * 1.5;
        x.lineTo(mele(ax, bx, t) + (k === 1 ? -e : k === 3 ? e : 0), mele(ay, by, t) + (k === 0 ? e : k === 2 ? -e : 0));
      }
    };
    cote(bord, 0, w - bord, 0, 0);
    cote(w, bord, w, h - bord, 1);
    cote(w - bord, h, bord, h, 2);
    cote(0, h - bord, 0, bord, 3);
    x.closePath();
    x.clip();

    const horizonPx = Math.min(h, Y0 + (f.eau ? hz + .03 : f.monts && !f.brume ? f.monts[0][0] + .32 : 9) * U);
    for (let p = 0; p < gros.parts; p++) {
      if (p === 0) for (let k = 0; k < gros.parts; k++) {
        touches(x, { sous: gros.sous, z: [0, horizonPx * k / gros.parts, w, horizonPx * (k + 1) / gros.parts], couv: 0, l: [1, 1], e: [1, 1], ang, coul, r: q });
        yield;
      }
      touches(x, { z: [0, 0, w, horizonPx], couv: gros.couv / gros.parts, l: gros.l, e: gros.e, ang, coul, r: q, j: 7 });
      yield;
    }
    for (let p = 0; p < fin.parts; p++) {
      touches(x, { z: [0, 0, w, horizonPx], couv: fin.couv / fin.parts, l: fin.l, e: fin.e, ang, coul, r: q, j: 12 });
      yield;
    }

    // les étoiles
    if (f.etoiles) etoilesDe(i, f).forEach(([u, v, k, c]) => {
      const a = X0 + u * U;
      const b = Y0 + v * U;
      const t = k * trait * (grand ? .95 : .62);
      const co = c > .7 ? '255,214,156' : '255,248,232';
      if (k > 1.8) {
        const gr = x.createRadialGradient(a, b, 0, a, b, t * 5);
        gr.addColorStop(0, `rgba(${co},.5)`);
        gr.addColorStop(1, `rgba(${co},0)`);
        x.fillStyle = gr;
        x.fillRect(a - t * 5, b - t * 5, t * 10, t * 10);
      }
      x.fillStyle = `rgba(${co},${.5 + c * .45})`;
      x.beginPath();
      x.ellipse(a, b, t * 1.2, t, c * 3, 0, 7);
      x.fill();
    });

    // la lune ou le soleil : un disque peint à part, pour que son bord reste net
    if (astre) {
      const R = astre[2] * U * (f.lune ? .8 : 1);
      const a0 = X0 + au * U;
      const b0 = Y0 + av * U;
      x.save();
      x.beginPath();
      for (let k = 0; k < 40; k++) {
        const an = k / 40 * 6.283;
        const d = R * (1 + bruit(Math.cos(an) * 1.6 + i, Math.sin(an) * 1.6) * .06);
        x.lineTo(a0 + Math.cos(an) * d, b0 + Math.sin(an) * d);
      }
      x.closePath();
      x.clip();
      if (f.croissant) {
        // la part d'ombre : on retire un second disque du premier
        x.beginPath();
        x.rect(a0 - R * 2, b0 - R * 2, R * 4, R * 4);
        x.arc(a0 - R * .52 * f.sens, b0 - R * .2, R * .95, 0, 6.2832, true);
        x.clip('evenodd');
      }
      const sombre = f.lune ? entre(creme, mil, .42) : entre(creme, m, .55);
      const coulAstre = (a, b) => {
        const u = (a - a0) / R;
        const v = (b - b0) / R;
        const k = f.lune ? borne(.62 + fbm(u * 1.3 + f.g, v * 1.3, 3) * 1.5) : borne(.75 - v * .45);
        return [...entre(sombre, [255, 250, 228], k), .85];
      };
      const kR = borne(R / 60, .32, 1.3);
      touches(x, { sous: Math.max(2, 5 * kR), z: [a0 - R, b0 - R, a0 + R, b0 + R], couv: 2, l: [10 * kR, 34 * kR], e: [3 * kR, 8 * kR], ang: (a, b) => Math.atan2(b - b0, a - a0) + 1.57, coul: coulAstre, r: q, j: 8 });
      x.restore();
      // un ou deux longs voiles passent devant, plus clairs au bord que la nuit
      if (f.devant || (f.nuages && f.nuages[2] > 4)) for (const [dv, l, e] of [[.34, 1.7, .11], [.62, 1.25, .08]]) {
        const cote = q() > .5 ? 1 : -1;
        const n = grand ? 46 : 15;
        for (let k = 0; k < n; k++) {
          const p = q() * 2 - 1;
          const a = a0 + (p * l + cote * .35) * R;
          const b = b0 + (dv + (q() - .5) * e * 2.4 * (1 - p * p) + Math.sin(p * 2 + i) * .05) * R;
          const lo = R * (.22 + q() * .4);
          const c = entre(entre(nSombre, nClair, .25 + q() * .35), creme, .12 + q() * .16);
          x.strokeStyle = `rgba(${c.map(Math.round)},${(.35 + q() * .4) * (1 - .6 * p * p)})`;
          x.lineWidth = R * e * (.25 + q() * .55);
          x.beginPath();
          x.moveTo(a - lo, b + R * .02);
          x.quadraticCurveTo(a, b - R * .04, a + lo, b + R * .015);
          x.stroke();
        }
      }
      yield;
    }

    // l'éclair
    if (f.eclair) {
      const pts = [];
      const fin2 = f.monts[0][0] + .02;
      let u = .06 * f.sens;
      for (let k = 0; k <= 9; k++) {
        pts.push([X0 + u * U, Y0 + mele(-.5, fin2, k / 9) * U]);
        u += (q() - .5 + .1 * f.sens) * .26;
      }
      const branche = pts[4];
      const suite = [branche, [branche[0] - .16 * U * f.sens, branche[1] + .14 * U], [branche[0] - .2 * U * f.sens, branche[1] + .3 * U], [branche[0] - .36 * U * f.sens, branche[1] + .42 * U]];
      const ligne = (L, e, c) => { x.strokeStyle = c; x.lineWidth = e; x.beginPath(); L.forEach((p, k) => k ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); };
      [[.14, .1], [.07, .18], [.024, .95]].forEach(([e, a]) => {
        ligne(pts, e * U, `rgba(255,248,232,${a})`);
        ligne(suite, e * U * .6, `rgba(255,248,232,${a * .85})`);
      });
    }
    // l'étoile filante
    if (f.filante) {
      const a = X0 + .5 * U * f.sens;
      const b = Y0 - .52 * U;
      const a2 = a - 1.05 * U * f.sens;
      const b2 = b + .62 * U;
      const lg = x.createLinearGradient(a, b, a2, b2);
      lg.addColorStop(0, 'rgba(255,246,222,0)');
      lg.addColorStop(1, 'rgba(255,248,228,.9)');
      x.fillStyle = lg;
      const an = Math.atan2(b2 - b, a2 - a) + 1.5708;
      for (const e of [.036, .017]) {
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a2 + Math.cos(an) * U * e, b2 + Math.sin(an) * U * e);
        x.lineTo(a2 - Math.cos(an) * U * e, b2 - Math.sin(an) * U * e);
        x.fill();
      }
      const gr = x.createRadialGradient(a2, b2, 0, a2, b2, U * .2);
      gr.addColorStop(0, 'rgba(255,250,232,.95)');
      gr.addColorStop(.2, 'rgba(255,240,206,.4)');
      gr.addColorStop(1, 'rgba(255,240,206,0)');
      x.fillStyle = gr;
      x.fillRect(a2 - U * .2, b2 - U * .2, U * .4, U * .4);
    }

    // l'eau : le ciel à l'envers, plus sombre, en touches couchées
    if (f.eau) {
      const Yh = Y0 + hz * U;
      const coulEau = (a, b) => {
        const u = (a - X0) / U;
        const v = (b - Y0) / U;
        const p = v - hz;
        let c = ciel(u + bruit(u * 2, v * 14) * .16, hz - p * 1.25 - .02, true);
        c = entre(c, [c[0] * .5, c[1] * .52, c[2] * .6], .62 + .3 * borne(p));
        const large = (f.soleil ? .3 : .12) + p * .22;
        const k = Math.exp(-Math.pow((u - au) / large, 2)) * borne(.6 + bruit(u * 3 + f.g, v * 17) * 1.7);
        return [...entre(c, creme, .88 * k), .85];
      };
      const parts = grand ? 5 : 1;
      x.save();
      x.beginPath();
      x.rect(0, Yh, w, h);
      x.clip();
      touches(x, { sous: grand ? 6 : 4, z: [0, Yh, w, h], couv: 0, l: [1, 1], e: [1, 1], ang, coul: coulEau, r: q });
      yield;
      for (let p = 0; p < parts; p++) {
        touches(x, { z: [0, Yh, w, h], couv: 2 / parts, l: grand ? [18, 60] : [8, 24], e: grand ? [2, 5.5] : [1.4, 3.4], ang: () => 0, coul: coulEau, r: q, j: 10, courbe: .05 });
        yield;
      }
      x.restore();
      if (f.rive) {
        // l'autre rive, posée sur la ligne de l'eau
        x.fillStyle = `rgb(${entre(haut, mil, .22).map(Math.round)})`;
        x.beginPath();
        x.moveTo(0, Yh + 1);
        for (let a = 0; a <= w; a += 3) x.lineTo(a, Yh - U * (.05 + .13 * borne(.5 + fbm((a - X0) / U * 1.7 + f.g, 2, 3) * 1.5)));
        x.lineTo(w, Yh + 1);
        x.closePath();
        x.fill();
      }
    }

    // la pluie, sous les nuages et devant les collines lointaines
    const pluie = () => {
      const n = grand ? 420 : 46;
      for (let k = 0; k < n; k++) {
        const a = q() * w * 1.2 - w * .1;
        const b = Y0 + mele(-.3, .95, q()) * U;
        const l = U * (.1 + q() * .2);
        x.strokeStyle = `rgba(${entre(bas, [255, 255, 255], .35).map(Math.round)},${.16 + q() * .34})`;
        x.lineWidth = (grand ? 1 : .7) + q() * (grand ? 1.4 : .8);
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a - l * .28 * f.sens, b + l);
        x.stroke();
      }
    };

    // les collines, de la plus lointaine à la plus proche
    if (f.monts) for (let k = 0; k < f.monts.length; k++) {
      const n = f.monts.length;
      const pr = n === 1 ? 1 : k / (n - 1);
      const fonce = f.blancs ? entre(entre([206, 204, 222], m, .28), [255, 250, 244], pr * .7) : f.brume ? entre(entre(bas, m, .3), entre([30, 24, 52], m, .3), Math.pow(pr, .9)) : entre(entre([24, 19, 44], m, .3), [13, 10, 24], .25 + .5 * pr);
      const liseré = f.blancs ? [255, 253, 248] : entre(fonce, f.brume ? bas : m, f.brume ? .5 : .42);
      const Yk = a => Y0 + bosse(f, k, (a - X0) / U) * U;
      let hautK = h;
      x.save();
      x.beginPath();
      x.moveTo(-2, h + 2);
      for (let a = -2; a <= w + 4; a += grand ? 4 : 2.5) {
        const y = Yk(a);
        hautK = Math.min(hautK, y);
        x.lineTo(a, y);
      }
      x.lineTo(w + 4, h + 2);
      x.closePath();
      x.clip();
      const pente = a => Math.atan2(Yk(a + 6) - Yk(a - 6), 12);
      const coulMont = (a, b) => {
        const p = (b - Yk(a)) / U;
        let c = entre(liseré, fonce, borne(.12 + p * (f.blancs ? 2.2 : 4.5) + bruit(a * .05 + k, b * .06) * .5));
        if (f.blancs) c = entre(c, entre([146, 144, 178], m, .4), borne(p * 1.2 + bruit(a * .02, b * .03 + k) * .6) * .7);
        if (f.brume && k < n - 1) c = entre(c, bas, borne(p * 2.6) * .8);
        return [...c, .85];
      };
      const z = [0, Math.max(0, hautK - 4), w, h];
      if (z[1] < h) {
        touches(x, { sous: grand ? 9 : 5, z, couv: grand ? 1.1 : 1.2, l: grand ? [18, 56] : [8, 22], e: grand ? [3, 9] : [2, 5], ang: (a, b) => pente(a) + bruit(a * .02, b * .03 + k) * .5, coul: coulMont, r: q, j: f.brume || f.blancs ? 7 : 5 });
        yield;
        if (grand) touches(x, { z, couv: .5, l: [10, 30], e: [1.2, 3], ang: a => pente(a) + .1, coul: (a, b) => { const c = coulMont(a, b); return [c[0] * 1.14 + 4, c[1] * 1.12 + 3, c[2] * 1.12 + 5, .6]; }, r: q, j: 9 });
      }
      x.restore();
      if (grand && k === n - 1 && !f.blancs && !f.brume) {
        // en grand, la dernière crête porte des herbes : on est tout près
        for (let e = 0; e < w / 2.2; e++) {
          const a = q() * w;
          const touffe = borne(.45 + bruit(a * .022, i) * 1.5);
          const lo = U * (.025 + .13 * q() * touffe);
          const b = Yk(a) + q() * q() * U * .5;
          x.strokeStyle = `rgba(${entre(fonce, liseré, q() * .55).map(Math.round)},.9)`;
          x.lineWidth = .9 + q() * 1.7;
          x.beginPath();
          x.moveTo(a, b + 3);
          x.quadraticCurveTo(a + lo * .1 * f.sens, b - lo * .6, a + (q() - .3) * lo * .7 * f.sens, b - lo);
          x.stroke();
        }
      }
      if (f.pluie) pluie();
      yield;
    }

    if (f.arbre) {
      const u = -.28 * f.sens;
      const y = Y0 + bosse(f, 0, u) * U;
      const noir = `rgb(${entre([16, 12, 28], m, .1).map(Math.round)})`;
      A.arbre(x, X0 + u * U, y + U * .03, U * .92, 30 + i, noir);
    }
    if (f.toits) {
      const nuit = entre([15, 12, 30], m, .12);
      [[.4, .3, entre(nuit, mil, .4)], [.66, .24, nuit]].forEach(([base, amp, c], k) => {
        let u = -2.6;
        while (u < 2.6) {
          const l = .2 + q() * .24;
          const v = base + (q() - .5) * amp;
          const a = X0 + u * U;
          const b = Y0 + v * U;
          const L = l * U;
          const pointe = q() > .3 ? .1 + q() * .12 : 0;
          x.fillStyle = `rgb(${c.map(o => o * (.85 + q() * .3) | 0)})`;
          x.beginPath();
          x.moveTo(a - 1, h);
          x.lineTo(a - 1, b);
          x.lineTo(a + L * .5, b - pointe * U);
          x.lineTo(a + L + 1, b);
          x.lineTo(a + L + 1, h);
          x.fill();
          // le mur et le toit reçoivent aussi des coups de pinceau
          x.save();
          x.clip();
          const traits = grand ? 60 : 9;
          for (let e = 0; e < traits; e++) {
            const t = q();
            const g = q();
            const lu = 1.02 + (1 - t) * .55 * q();
            const pa = a + g * L;
            const pb = b - pointe * U + t * U * .9;
            const pl = (grand ? 9 : 4) + q() * L * .22;
            const pe = pb < b + 2 ? (g < .5 ? -1 : 1) * pointe * U / (L * .5) : 0;
            x.strokeStyle = `rgba(${c.map(o => o * lu + 5 | 0)},.6)`;
            x.lineWidth = grand ? 2 + q() * 5 : 1 + q() * 2;
            x.beginPath();
            x.moveTo(pa - pl, pb - pl * pe);
            x.lineTo(pa + pl, pb + pl * pe);
            x.stroke();
          }
          x.restore();
          if (q() > .5) x.fillRect(a + L * .68, b - U * (pointe * .5 + .09), L * .14, U * .16);
          // quelques fenêtres allumées
          for (let e = 0; e < 3; e++) for (let g = 0; g < 2; g++) if (q() > .62) {
            x.fillStyle = `rgba(255,${206 + q() * 30 | 0},138,${.55 + .4 * k})`;
            x.fillRect(a + L * (.22 + g * .36), b + U * (.08 + e * .17), L * .15, U * .075);
          }
          u += l;
        }
      });
    }
    if (f.oiseaux) {
      const noir = `rgba(${entre([26, 20, 48], m, .15).map(Math.round)},.92)`;
      const n = 17;
      for (let k = 0; k < n; k++) {
        // un vol en pointe, un peu défait
        const c = k % 2 ? 1 : -1;
        const d = Math.ceil(k / 2) * .115;
        const u = (.42 - d * 1.05 + (q() - .5) * .07) * f.sens;
        const v = -.22 + c * d * .52 + d * .34 + (q() - .5) * .07;
        const a = X0 + u * U;
        const b = Y0 + v * U;
        const l = U * (.05 + q() * .035);
        x.strokeStyle = noir;
        x.lineWidth = U * .017;
        x.beginPath();
        x.moveTo(a - l, b - l * (.2 + q() * .5));
        x.quadraticCurveTo(a - l * .35, b - l * .45, a, b);
        x.quadraticCurveTo(a + l * .35, b - l * .45, a + l, b - l * (.2 + q() * .5));
        x.stroke();
      }
    }
    if (f.neige) {
      const n = grand ? 360 : 60;
      for (let k = 0; k < n; k++) {
        x.fillStyle = `rgba(255,253,248,${.5 + q() * .5})`;
        x.beginPath();
        const t = (grand ? 1.1 : .8) + Math.pow(q(), 3) * (grand ? 4.4 : 1.7);
        x.ellipse(q() * w, q() * h, t, t * .85, 0, 0, 7);
        x.fill();
      }
    }
    x.restore();
  }

  // ====================================================================
  // 2. Le grand ciel derrière
  // ====================================================================
  const racine = boite();
  const loin = boite();
  loin.pivot.set(0, 500);
  loin.position.set(0, 500);
  racine.addChild(loin);
  const LB = V < 1000 ? 70 : 0; // sur un téléphone, la lune descend un peu : la date se lit au-dessus d'elle
  const fond = await A.part('fond', () => cielPeintG({ w: V * 1.1 + 560, h: 1060, hor: 1000, haut: 0x0a0a1a, mil: 0x201a44, bas: 0x74405a, voiles: [[0x5a3a86, .75, -.12], [0xb0644e, .5, .05], [0x1c3f63, .6, .02]], lune: [V * .5 + 230, 215 + LB], graine: 5 }));
  const ciel = image(fond);
  loin.addChild(ciel);
  await A.souffle(.3);
  const lune = sprite(P.Texture.from(lunePeinte(92).c), 0, 0, 92, 92);
  const halo = sprite(HALO, 0, 0, 420, 420, 0xffe2ac, .4, true);
  loin.addChild(halo, lune);
  // de vraies étoiles qui scintillent, chacune à son rythme
  const vives = [];
  { const q = hasard(77);
    for (let i = 0; i < 16; i++) {
      const k = 9 + q() * 13;
      const s = sprite(HALO, 0, 0, k, k, q() > .6 ? 0xffd9a0 : 0xe4e6ff, 0, true);
      s.o = [(q() - .5) * (V * 1.1 + 480), 60 + q() * 600, q() * 6.3, .5 + q() * 1.1];
      vives.push(s);
      loin.addChild(s);
    } }
  // l'étoile filante : une traîne et une tête
  const traine = sprite(HALO, 0, 0, 190, 5, 0xfff0d0, 0, true);
  const tete = sprite(HALO, 0, 0, 20, 20, 0xffffff, 0, true);
  loin.addChild(traine, tete);
  const filante = { t: -5, x: 0, y: 0, a: 0 };

  const pous = [];
  const poussiere = boite();
  racine.addChild(poussiere);
  for (let i = 0; i < 150; i++) {
    const k = .3 + r() * 1.1;
    const s = sprite(HALO, 0, 0, 9 * k, 9 * k, r() > .5 ? 0xffdca0 : 0xd6a4c4, .3 + r() * .5, true);
    s.o = [r() * (V + 200), r() * 960, k, r() * 6.3];
    pous.push(s);
    poussiere.addChild(s);
  }

  // ====================================================================
  // 3. Les notes : leur place sur le fil, leurs anneaux
  // ====================================================================
  const pas = 175;
  const large = N * pas;
  let fin = -1;      // le dernier soir vécu : le fil d'or s'arrête là
  let dernier = 0;   // jusqu'où l'on peut voyager : ce soir, ou le dernier soir vécu
  const notes = donnees.map((d, i) => {
    const q = hasard(i * 41 + 7);
    return { i, d, vecu: false, an: [], e: 0, flash: 0, sx: 0, sy: 0, k: 1, taille: .74 + q() * .5, x: i * pas + (q() - .5) * 60, y: 430, jy: (q() - .5) * 46,
      plis: [], formes: [[150, .34, .5, .2], [206, .3, -.36, -.5], [272, .26, .24, .75]].map(([l, e, vit, inc]) => ({ d: l, vit, ecrase: e + q() * .14, inc: inc + (q() - .5) * .7 })) };
  });
  // la mélodie se voit : une note plus haute est plus haut sur le fil
  function place() {
    const v = notes.filter(n => n.d.etat === 'vecu');
    fin = v.length ? v[v.length - 1].i : -1;
    const soir = notes.findIndex(n => n.d.etat === 'soir');
    dernier = Math.max(0, fin, soir);
    const bas = Math.min(...v.map(n => n.d.hauteur));
    const haut = Math.max(...v.map(n => n.d.hauteur));
    const k = 330 / Math.max(haut - bas, 8);
    v.forEach(n => { n.y = 430 - (n.d.hauteur - (haut + bas) / 2) * k + n.jy; });
    notes.forEach(n => {
      if (n.d.etat === 'vecu') return;
      const a = v.filter(m => m.i < n.i).pop();
      const b = v.find(m => m.i > n.i);
      n.y = a && b ? mele(a.y, b.y, (n.i - a.i) / (b.i - a.i)) + n.jy : mele(a && n.i < a.i + 3 ? a.y : 430, 430 + Math.sin(n.i * .62) * 120, .6) + n.jy;
    });
  }
  place();

  // une planche de carrés et une planche de ronds : le rond est le même ciel, découpé, donc passer de l'un à l'autre fait juste naître les coins
  const D = 138;
  const case_ = D + 6;
  const rangs = Math.ceil((N + 1) / 7);
  const planche = toile(7 * case_, rangs * case_);
  const coin = i => [i % 7 * case_ + 3, (i / 7 | 0) * case_ + 3];
  const nuit = N; // une place de nuit pour les soirs sans note : une seule, partagée
  function petitSoir(x, i, a, b) {
    x.save();
    x.translate(a, b);
    x.beginPath();
    x.rect(0, 0, D, D);
    x.clip();
    for (const _ of peintSoir(x, i, D, D, .5, false)) { /* un petit ciel se peint d'une traite */ }
    x.restore();
  }
  function petiteNuit(x, a0, b0) {
    x.save();
    x.translate(a0, b0);
    x.beginPath();
    for (let k = 0; k < 60; k++) {
      const a = k / 60 * 4;
      const c = a | 0;
      const t = a - c;
      const e = 3 + bruit(a * 5, 4) * 3;
      x.lineTo(...[[t * D, e], [D - e, t * D], [D - t * D, D - e], [e, D - t * D]][c]);
    }
    x.closePath();
    x.clip();
    touches(x, { sous: 6, z: [0, 0, D, D], couv: 2, l: [14, 40], e: [3, 8], ang: (a, b) => fbm(a * .012, b * .02, 2) * 2, coul: (a, b) => [...entre([15, 13, 36], [48, 40, 88], borne(.3 + b / D * .4 + fbm(a * .02, b * .03, 2))), .8], r: hasard(8), j: 7 });
    x.restore();
  }
  // les ciels sont gardés rangée par rangée : un nouveau soir n'en fait repeindre qu'une
  await Promise.all(Array.from({ length: rangs }, async (_, l) => {
    const ici = [];
    for (let i = l * 7; i < l * 7 + 7; i++) if (i === nuit || (notes[i] && notes[i].d.etat === 'vecu')) ici.push(i);
    if (!ici.length) return;
    const nom = `rang${l}-`;
    const t = await A.part(nom + ici.map(i => i === nuit ? 'nuit' : `${i}.${soirs[i].temps}.${soirs[i].mode}`).join('_'), function* () {
      const t = toile(7 * case_, case_);
      for (const i of ici) {
        const [a] = coin(i);
        if (i === nuit) petiteNuit(t.x, a, 3);
        else petitSoir(t.x, i, a, 3);
        yield;
      }
      return t;
    }, false, nom);
    planche.x.drawImage(t.c, 0, l * case_, 7 * case_, case_);
  }));
  const ronds = toile(7 * case_, rangs * case_);
  function arrondis(liste) {
    const x = ronds.x;
    liste.forEach(i => { const [a, b] = coin(i); x.clearRect(a - 3, b - 3, case_, case_); });
    x.save();
    x.beginPath();
    liste.forEach(i => {
      const [a0, b0] = coin(i).map(v => v + D / 2);
      for (let a = 0; a <= 64; a++) {
        const an = a / 64 * 6.283;
        const d = D * (.452 + bruit(Math.cos(an) * 1.2 + i * 3, Math.sin(an) * 1.2) * .04);
        x[a ? 'lineTo' : 'moveTo'](a0 + Math.cos(an) * d, b0 + Math.sin(an) * d);
      }
    });
    x.clip();
    x.drawImage(planche.c, 0, 0, planche.w, planche.h);
    x.restore();
  }
  arrondis(notes.filter(n => n.d.etat === 'vecu').map(n => n.i));
  await A.souffle(.88);
  const source = t => P.Texture.from({ resource: t.c, autoGenerateMipmaps: gpu, scaleMode: 'linear' }).source;
  const srcCarres = source(planche);
  const srcRonds = source(ronds);
  const decoupe = (src, i) => {
    const s = planche.c.width / planche.w;
    const [a, b] = coin(i);
    return new P.Texture({ source: src, frame: new P.Rectangle(a * s, b * s, D * s, D * s) });
  };
  const texNuit = decoupe(srcCarres, nuit);
  // la carte graphique reçoit les planches tout de suite : sinon la première mosaïque aurait un accroc
  if (gpu && A.R.texture && A.R.texture.initSource) { A.R.texture.initSource(srcCarres); A.R.texture.initSource(srcRonds); }
  // un ciel change : on repeint sa case, une par image, et la carte graphique ne reçoit les planches qu'une fois tout fini
  const aRepeindre = [];
  function repeinsUn() {
    const i = aRepeindre.shift();
    const [a, b] = coin(i);
    planche.x.clearRect(a - 3, b - 3, case_, case_);
    petitSoir(planche.x, i, a, b);
    arrondis([i]);
    if (!aRepeindre.length) { srcCarres.update(); srcRonds.update(); }
  }

  // les couches : tout ce qui brille d'un côté, tout ce qui est peint de l'autre, pour dessiner par grands paquets
  const fil = new P.Graphics();
  const cLueurs = boite();
  const cTraits = boite();
  const cDerriere = boite();
  const cPeints = boite();
  const cDevant = boite();
  const ombre = sprite(HALO, 0, 500, 100, 100, 0x05040c, 0);
  racine.addChild(ombre, fil, cLueurs, cTraits, cDerriere, cPeints, cDevant);
  function monte(n) {
    (n.sprites || []).forEach(o => { if (o.parent) o.parent.removeChild(o); o.destroy({ children: true }); });
    const c = num(MODES[n.d.mode] || MODES[6]);
    const soir = n.d.etat === 'soir';
    n.vecu = n.d.etat === 'vecu';
    n.k = n.vecu ? n.taille : .4;
    n.p = undefined;
    n.halo = sprite(HALO, 0, 0, 100, 100, n.vecu ? c : soir ? 0xffb347 : 0xbfc4ff, .4, true);
    cLueurs.addChild(n.halo);
    n.carre = sprite(n.vecu ? decoupe(srcCarres, n.i) : texNuit, 0, 0, 100, 100);
    cPeints.addChild(n.carre);
    n.sprites = [n.halo, n.carre];
    n.plis = n.vecu ? n.formes : [];
    if (!n.vecu) {
      n.point = sprite(HALO, 0, 0, soir ? 34 : 13, soir ? 34 : 13, soir ? 0xffd98a : 0xffffff, .5, true);
      cDevant.addChild(n.point);
      n.sprites.push(n.point);
      return;
    }
    n.rond = sprite(decoupe(srcRonds, n.i), 0, 0, 100, 100);
    cPeints.addChildAt(n.rond, cPeints.getChildIndex(n.carre));
    n.trait = sprite(HALO, 0, 0, 100, 10, c, 0, true);
    cTraits.addChild(n.trait);
    n.sprites.push(n.rond, n.trait);
    n.plis.forEach((p, j) => {
      const s = sprite(ANNEAU, 0, 0, p.d * 1.22, p.d * 1.22, j === 1 ? 0xffdf9e : c, .72 - j * .14, true);
      p.b = boite(s);
      p.s = s;
      p.b.rotation = p.inc;
      (j ? cDerriere : cDevant).addChild(p.b);
      n.sprites.push(p.b);
    });
  }
  notes.forEach(monte);

  // le fil d'or, et la lueur qui le parcourt
  const milieu = (a, b) => [(a.x + b.x) / 2, (a.y + b.y) / 2 + 46];
  const trace = () => { for (let i = 0; i < fin; i++) { const a = notes[i]; const b = notes[i + 1]; fil.moveTo(a.x, a.y).quadraticCurveTo(...milieu(a, b), b.x, b.y); } };
  function tend() {
    fil.clear();
    if (fin < 1) return;
    trace();
    fil.stroke({ width: 7, color: 0xe6b866, alpha: .07 });
    trace();
    fil.stroke({ width: 1.8, color: 0xe6b866, alpha: .38 });
  }
  tend();
  const surFil = s => {
    const i = borne(Math.floor(s), 0, fin - 1);
    const t = borne(s - i);
    const a = notes[i];
    const b = notes[i + 1];
    const [mx, my] = milieu(a, b);
    return [(1 - t) * (1 - t) * a.x + 2 * t * (1 - t) * mx + t * t * b.x, (1 - t) * (1 - t) * a.y + 2 * t * (1 - t) * my + t * t * b.y];
  };
  const rangDe = x => {
    let i = 0;
    while (i < N - 2 && notes[i + 1].x < x) i++;
    return borne(i + (x - notes[i].x) / (notes[i + 1].x - notes[i].x), 0, N - 1);
  };
  const hauteurA = s => {
    if (s <= fin && fin > 0) return surFil(s)[1];
    const i = Math.min(N - 2, Math.floor(s));
    return mele(notes[i].y, notes[i + 1].y, s - i);
  };
  const perles = [];
  for (let j = 0; j < 18; j++) {
    const k = 20 - j * .7;
    const s = sprite(HALO, 0, 0, k, k, j < 3 ? 0xfff4d8 : 0xffcf7e, 0, true);
    perles.push(s);
    cLueurs.addChild(s);
  }

  // ====================================================================
  // 4. Le premier plan
  // ====================================================================
  const wc = V * 1.1 + large * .16;
  const col = image(await A.part('col', () => massifG({ w: wc, h: 230, Y: a => 96 - 62 * fbm(a * .0032, 3, 3) * 1.6 - 10 * fbm(a * .03, 9, 2), ombre: 0x120d1c, lumiere: 0x3a2742, brume: 0x1a1222, voile: .5, k: .012, graine: 14, l: [12, 30], e: [2, 6] })), 0);
  racine.addChild(col);
  await A.souffle(.96);
  const herbe = image(await A.part('herbe', function* () { return herbes(wc, 130, wc * .5, 6, (a, k) => entre([12, 8, 16], [58, 36, 52], k * .8)); }), 0);
  racine.addChild(herbe);

  // ce qui sert quand on entre dans un soir : un voile, puis la note choisie, puis son grand tableau
  const voile = new P.Sprite(P.Texture.WHITE);
  voile.anchor.set(.5);
  voile.tint = 0x06050e;
  voile.alpha = 0;
  const scene2 = boite();
  racine.addChild(voile, scene2);
  const vie = [];
  for (let j = 0; j < 34; j++) {
    const s = sprite(HALO, 0, 0, 10, 10, 0xfff4dc, 0, true);
    s.g = [Math.random(), Math.random(), Math.random(), Math.random()];
    vie.push(s);
  }

  // ====================================================================
  // 5. Où tout se range
  // ====================================================================
  const grille = {};
  const tab = { i: -1, a: 0, pret: false, minuterie: 0 };
  function mesure() {
    const v = A.V;
    grille.haut = v < 1000 ? 236 : 122;
    const bas = v < 1000 ? Math.min(802, 1000 - 150000 / A.H) : 802; // au-dessus des boutons, même sur un petit écran
    grille.c = Math.min((v - 34) / 7, (bas - grille.haut) / LIGNES);
    grille.y = grille.haut + (bas - grille.haut - grille.c * LIGNES) / 2 + grille.c / 2;
    // la lune se met au-dessus de la mosaïque, ou à côté quand il y a la place
    grille.ciel = v < 1000 ? borne(v * .3, 0, 215) : -262;
    ombre.position.set(0, grille.y + grille.c * (LIGNES - 1) / 2);
    ombre.setSize(grille.c * 15, grille.c * 16);
    const w = Math.min(v - 34, 1080);
    const h = 730;
    if (w !== tab.w) { tab.w = w; tab.h = h; tab.cy = Math.min(.57, 1 - Math.min(w, h) / 2 / h); tab.i = -1; tab.neuf = true; }
    voile.setSize(v + 20, 1020);
    voile.position.set(0, 500);
  }
  mesure();

  // le grand tableau se peint par tranches de quelques millisecondes pendant que le petit ciel grandit
  function peintTableau(i) {
    clearTimeout(tab.minuterie);
    if (tab.neuf) {
      const t = toile(tab.w, tab.h);
      if (tab.s) { scene2.removeChild(tab.s); tab.s.destroy({ texture: true, textureSource: true }); }
      tab.t = t;
      tab.s = image(t, .5, tab.cy);
      tab.s.visible = false;
      tab.neuf = false;
    }
    tab.a = 0;
    tab.pret = tab.i === i;
    if (tab.pret) return;
    tab.i = i;
    tab.cout = 0;
    tab.t.x.clearRect(0, 0, tab.w, tab.h);
    const g = peintSoir(tab.t.x, i, tab.w, tab.h, tab.cy, true);
    const tranche = () => {
      const d = performance.now();
      let fini = false;
      while (!fini && performance.now() - d < 9) fini = g.next().done;
      tab.cout += performance.now() - d;
      if (!fini) { tab.minuterie = setTimeout(tranche, 5); return; }
      tab.s.texture.source.update();
      tab.pret = true;
    };
    tab.minuterie = setTimeout(tranche, 0);
  }

  // ====================================================================
  // 6. Les gestes
  // ====================================================================
  let but = fin < 0 ? dernier : fin; // la note où l'on va : d'abord le dernier soir vécu
  let entendu = -1;         // la dernière qui a sonné ou qui s'est allumée
  let cx = notes[Math.max(0, but - 3)].x;
  let joue = null;          // tout le chemin, écouté d'une traite
  let vx = 0;
  let avantX = cx;
  let cy = 0;
  let zoom = 1.02;
  let tenu = false;
  let bouge = 0;
  let mosaique = false;     // ce qu'on veut ; T suit doucement
  let T = 0;
  let dedans = false;       // idem ; E suit
  let E = 0;
  let actif = -1;           // la note portée au premier plan
  let elan = 0;             // la lueur du fil quand on voyage
  let courant = -3;         // la lueur qui passe toute seule
  let reveil = false;
  let arrete = false;       // ce toucher vient d'arrêter l'écoute : il ne fait rien d'autre
  const bornes = () => [notes[0].x, notes[dernier].x];

  function entrer(i) {
    actif = i;
    dedans = true;
    const n = notes[i];
    peintTableau(i);
    scene2.addChild(n.halo, n.plis[2].b, n.plis[1].b, n.rond, n.carre, tab.s, ...vie, n.plis[0].b);
    n.e = Math.max(n.e, .6);
    abri.sonne(n.d.id, .9);
  }
  function range(i) {
    // la note retrouve ses couches
    const n = notes[i];
    cLueurs.addChildAt(n.halo, 0);
    cDerriere.addChild(n.plis[2].b, n.plis[1].b);
    cPeints.addChild(n.rond, n.carre);
    cDevant.addChild(n.plis[0].b);
    tab.s.visible = false;
    vie.forEach(s => { s.alpha = 0; });
    actif = -1;
  }
  function basculer(oui) {
    mosaique = oui;
    vx = 0;
  }
  // d'un soir au suivant, chaque note à son tour ; le fil suit
  function chemin(oui) {
    if (!oui) { joue = null; if (abri.baisse) abri.baisse(0); return; }
    const suite = notes.filter(n => n.vecu).map(n => n.i);
    if (!suite.length) return;
    joue = { suite, k: 0, t: 1.7 };
    but = entendu = suite[0];
    if (abri.baisse) abri.baisse(1.7 + suite.length * 1.05 + 2);
  }
  // la note sonne sous le doigt, au moment où on la touche, pas quand elle arrive au centre
  function sonner(i, force) {
    entendu = i;
    if (!notes[i].vecu) return;
    notes[i].e = 1;
    abri.sonne(notes[i].d.id, force || 1);
  }
  // ce que l'app change pendant qu'on est là : un soir posé, un ciel choisi
  let su = abri.version();
  function accorde() {
    if (su === abri.version()) return;
    const L = abri.liste();
    if (L.length !== N) return; // le voyage lui-même a changé : l'app fera repeindre le lieu
    let reste = false;
    let change = false;
    L.forEach((d, i) => {
      const n = notes[i];
      const v = n.d;
      const autre = d.etat !== v.etat || d.mode !== v.mode || d.hauteur !== v.hauteur;
      if (autre && (E > 0 || actif >= 0 || joue)) { reste = true; return; }
      n.d = d;
      if (autre) { change = true; monte(n); }
      if (d.etat !== 'vecu' || (!autre && tempsDe(d) === soirs[i].temps)) return;
      soirs[i] = facon(d);
      if (!aRepeindre.includes(i)) aRepeindre.push(i);
      if (tab.i === i) tab.i = -1;
      if (etoilesDuSoir === i) etoilesDuSoir = -1;
      if (actif === i) peintTableau(i);
    });
    if (change) { place(); tend(); but = Math.min(but, dernier); }
    if (!reste) su = abri.version();
  }
  // au clavier : d'un soir à l'autre, puis dedans
  function pasDe(s) {
    if (E > 0 || T > 0 || tenu) return;
    chemin(false);
    but = borne(but + s, 0, dernier);
    sonner(but);
  }
  function ouvreIci() {
    if (E > 0) { dedans = !dedans; return; }
    if (T > 0) return;
    if (notes[but].vecu) entrer(but);
    else if (abri.ouvre) abri.ouvre(notes[but].d.id);
  }
  function toucher(px, py) {
    if (E > 0) { dedans = !dedans; if (!dedans) abri.sonne(notes[actif].d.id, .3); return; }
    if (T > 0) {
      if (T < .97 || !mosaique) return;
      const a = Math.round(px / grille.c + 3);
      const b = Math.round((py - grille.y) / grille.c);
      const n = notes.find(m => m.d.c === a && m.d.l === b);
      if (!n || n.i > dernier) return;
      const i = n.i;
      // on revient sur le fil, juste à cet endroit
      T = 1;
      but = i;
      cx = notes[i].x;
      sonner(i);
      mosaique = false;
      return;
    }
    let mieux = -1;
    let m = 120;
    notes.forEach(n => {
      if (n.i > dernier) return;
      const d = Math.hypot(n.sx - px, n.sy - py) / Math.max(.8, n.k);
      if (d < m) { m = d; mieux = n.i; }
    });
    if (mieux === but && Math.abs(notes[but].x - cx) < 60) { ouvreIci(); return; }
    // dans le vide : la note d'à côté, de ce côté-là
    if (mieux < 0) mieux = borne(but + (px < 0 ? -1 : 1), 0, dernier);
    but = mieux;
    sonner(but);
  }

  // ce qui vit dans le tableau ouvert
  const ETOILES = [];
  let etoilesDuSoir = -1;
  function anime(t, f, ech, x0, y0, a) {
    const demi = Math.min(tab.w, tab.h) / 2 * ech;
    const L = tab.w / 2 * ech;
    const hautT = y0 - tab.h * tab.cy * ech;
    const basT = y0 + tab.h * (1 - tab.cy) * ech;
    if (etoilesDuSoir !== actif) {
      etoilesDuSoir = actif;
      ETOILES.length = 0;
      ETOILES.push(...etoilesDe(actif).filter(e => Math.abs(e[0]) * demi < L * .95 && e[1] * demi > hautT - y0 + 12).sort((p, q) => q[2] - p[2]));
    }
    vie.forEach((s, j) => {
      const [p, q, o, z] = s.g;
      let sx = 0;
      let sy = 0;
      let l = 8;
      let e = 8;
      let al = 0;
      let rot = 0;
      if (f.pluie) {
        const k = (t * (.75 + o * .5) + q) % 1;
        sx = mele(-L, L, p) - k * 130 * f.sens * ech;
        sy = mele(hautT + 190 * ech, basT - 30 * ech, k);
        l = 52;
        e = 3;
        rot = Math.atan2(1, -.28 * f.sens);
        al = .5 * Math.sin(k * 3.14);
      } else if (f.neige) {
        const k = (t * (.05 + o * .05) + q) % 1;
        sx = mele(-L, L, p) + Math.sin(t * .7 + z * 6.3) * 16;
        sy = mele(hautT + 10, basT - 10, k);
        l = e = 7 + z * 9;
        al = .95 * Math.min(1, Math.sin(k * 3.14) * 3);
      } else if (f.eau) {
        const k = q * q;
        const c = (f.soleil || f.lune)[0] * f.sens;
        sx = (c + (p - .5) * (.4 + k * .9)) * demi;
        sy = y0 + (f.hz + .06 + k * .95) * demi;
        l = 24 + k * 34;
        e = 4;
        al = .75 * Math.max(0, Math.sin(t * (.7 + o) + z * 6.3));
      } else if (f.etoiles && j < ETOILES.length) {
        sx = ETOILES[j][0] * demi;
        sy = y0 + ETOILES[j][1] * demi;
        l = e = 9 + ETOILES[j][2] * 6;
        al = .12 + .75 * Math.pow(.5 + .5 * Math.sin(t * (.6 + o * 1.3) + z * 6.3), 3);
      } else if (!f.etoiles) {
        sx = mele(-L, L, p) + Math.sin(t * .23 + z * 6.3) * 34;
        sy = mele(hautT, basT, q) + Math.cos(t * .19 + o * 6.3) * 26;
        l = e = 6 + o * 7;
        al = .42 * Math.max(0, Math.sin(t * (.3 + z * .4) + o * 6.3));
      }
      // rien ne sort du cadre
      if (Math.abs(sx) > L - 12 || sy < hautT + 10 || sy > basT - 10) al = 0;
      if (f.eclair && j === 0) {
        // l'orage est loin : une lueur sourde, de temps en temps
        const c = t % 7;
        sx = .1 * f.sens * demi;
        sy = y0 - .15 * demi;
        l = 700;
        e = 520;
        al = c < .9 ? .3 * Math.sin(c / .9 * 3.14) * (.6 + .4 * Math.sin(c * 21)) : 0;
      }
      s.position.set(sx + x0, sy);
      s.rotation = rot;
      s.setSize(l, e);
      s.alpha = al * a;
    });
  }

  return {
    racine,
    lecon: () => joue ? '' : 'ciel',
    astuce: () => E > .3 && dedans ? 'Touche pour ressortir.' : joue ? 'Touche pour arrêter.' : mosaique ? 'Touche un ciel pour y revenir.' : 'Touche un soir. Encore une fois, et tu y entres.',
    etat: () => {
      const e = abri.etat && abri.etat();
      if (e) return e;
      if (mosaique) return 'Un ciel par soir.';
      const n = notes[but];
      const l = abri.titre(n.d.id);
      return dedans ? `${l} · ${soirs[but].nom}` : n.d.etat === 'silence' ? `${l} · Un silence` : n.d.etat === 'soir' ? `${l} · Ce soir` : l;
    },
    boutons: () => {
      const B = [];
      const n = notes[but];
      if (dedans || E > .5) {
        if (dedans && E > .5 && abri.ouvre) B.push({ nom: 'Relire ce soir', fait: () => abri.ouvre(n.d.id) }, { nom: 'Changer de ciel', fait: () => abri.change(n.d.id) });
        return B;
      }
      if (joue) return [{ nom: 'Arrêter', fait: () => chemin(false) }];
      if (mosaique) {
        B.push({ nom: 'Revenir', fait: () => basculer(false) });
        if (abri.demande && abri.demande()) B.push({ nom: 'Claude propose', fait: () => abri.propose() });
        if (abri.constellations) B.push({ nom: 'Constellations', fait: () => abri.constellations() });
        return B;
      }
      if (n.d.etat === 'soir' && abri.ouvre) B.push({ nom: 'Raconter', fait: () => abri.ouvre(n.d.id) });
      B.push({ nom: 'Tous les soirs', fait: () => basculer(true) });
      if (fin > 0) B.push({ nom: 'Écouter', fait: () => chemin(true) });
      return B;
    },
    pasDe,
    ouvreIci,
    // les vingt ciels, dans la couleur de ce soir : l'app en fait une petite planche où choisir
    async vignettes(id, pose) {
      const n = notes.find(m => m.d.id === id);
      for (const k of TOUS) {
        const t = toile(D, D);
        for (const _ of peintSoir(t.x, n.i, D, D, .5, false, facon(n.d, k))) { /* d'une traite */ }
        if (pose(k, TEMPS[k].nom, t.c, soirs[n.i].temps === k) === false) return;
        await new Promise(o => setTimeout(o, 0));
      }
    },
    taille: mesure,
    arrive() {
      tenu = false;
      vx = 0;
      joue = null;
      const v = abri.vise();
      const i = v === null || v === undefined ? -1 : notes.findIndex(n => n.d.id === v);
      if (i >= 0 && actif >= 0) { dedans = false; E = 0; range(actif); }
      accorde();
      if (i < 0) return;
      T = 0;
      mosaique = false;
      but = Math.min(i, dernier);
      entendu = -1;
      cx = notes[Math.max(0, but - 3)].x;
    },
    ferme() { clearTimeout(tab.minuterie); aRepeindre.length = 0; if (tab.s && !tab.s.parent) scene2.addChild(tab.s); if (!vie[0].parent) scene2.addChild(...vie); },

    touche() { tenu = true; bouge = 0; arrete = !!joue; if (joue) chemin(false); if (!reveil) { reveil = true; son(0, .002); } },
    glisse(dx, dy) {
      if (!tenu) return;
      bouge += Math.abs(dx) + Math.abs(dy);
      if (E > 0 || T > 0 || bouge < 10) return;
      const [a, b] = bornes();
      // on peut regarder un peu plus loin que le dernier soir ; le fil se fait plus lourd, puis ramène
      const dehors = Math.max(0, a - cx, cx - b);
      cx -= dx / zoom / (1 + dehors / 120);
    },
    relache(x, y) {
      if (!tenu) return;
      tenu = false;
      if (bouge < 14 && arrete) return;
      if (bouge < 14) { toucher(x * A.V / 2, (1 - y) * 500); return; }
      if (E > 0 || T > 0) return;
      const vise = cx + vx * .5;
      let m = 1e9;
      for (let i = 0; i <= dernier; i++) { const d = Math.abs(notes[i].x - vise); if (d < m) { m = d; but = i; } }
      if (but !== entendu) return;
      // un petit élan suffit pour passer à la voisine
      if (Math.abs(vx) > 160) but = borne(but + Math.sign(vx), 0, dernier);
    },

    image(t, dt, ici) {
      const demiV = A.V / 2;
      const T0 = T;
      accorde();
      if (aRepeindre.length && !tenu) repeinsUn();
      if (joue && (joue.t -= dt) <= 0) {
        const i = joue.suite[joue.k];
        if (i === undefined) chemin(false);
        else {
          const suivant = joue.suite[++joue.k];
          but = i;
          sonner(i, suivant === undefined ? 1 : .85);
          joue.t = suivant === undefined ? 2.4 : notes[suivant].d.l !== notes[i].d.l ? 1.5 : .95;
        }
      }
      T = borne(T + (mosaique ? dt / 3 : -dt / 2.5));
      E = borne(E + (dedans ? dt / 1.35 : -dt / 1.05));
      if (T === 1 && T0 < 1) son(4, .12);
      if (E === 0 && actif >= 0 && !dedans) range(actif);
      const eT = lisse(T);
      const eE = lisse(E);

      // le voyage : le doigt tient le fil, puis un ressort doux l'amène jusqu'à la note
      const n0 = notes[but];
      if (tenu && bouge >= 10 && E === 0 && T === 0) vx = mele(vx, (cx - avantX) / Math.max(dt, .004), .4);
      else {
        const w = joue ? 3.6 : 2.7;
        vx += (w * w * (n0.x - cx) - 2 * w * vx) * dt;
        cx += vx * dt;
      }
      avantX = cx;
      const vite = borne(Math.abs(vx) / 420);
      if (!tenu && !joue && T < .06 && E === 0 && but !== entendu && Math.abs(n0.x - cx) < 26) {
        entendu = but;
        n0.e = 1; // en glissant, elle s'allume sans bruit
      }
      zoom = mele(zoom, (A.V < 700 ? 1.12 : 1.2) - vite * .1, 1 - Math.exp(-dt * 1.6));
      const X = cx + ici.x * 14;
      const s0 = rangDe(cx);
      const yFil = hauteurA(s0);
      cy = mele(cy, (470 - yFil) * .55 * zoom + 430 * (1 - zoom), 1 - Math.exp(-dt * 2.2));
      const yc = n0.y * zoom + cy;
      const plus = 1 + 1.3 * eE;
      const Z = zoom * plus;

      // le décor
      const u = X / large;
      loin.scale.set(1 + .1 * eE);
      ciel.x = mele(260 - u * 520, grille.ciel, eT);
      ciel.y = -30 - LB * eT - ici.y * 8;
      lune.position.set(ciel.x + V * .5 + 230 - (V * 1.1 + 560) / 2, 215 + LB + ciel.y);
      halo.position.copyFrom(lune.position);
      halo.alpha = .38 + .04 * Math.sin(t * .5);
      vives.forEach(s => {
        const c = Math.pow(.5 + .5 * Math.sin(t * s.o[3] + s.o[2]), 6);
        s.position.set(ciel.x + s.o[0], s.o[1] + ciel.y + 30);
        s.alpha = .1 + .85 * c;
      });
      // de temps en temps, une étoile filante
      filante.t += dt;
      if (filante.t > 0 && filante.t - dt <= 0) {
        filante.x = (Math.random() - .3) * demiV * 1.4;
        filante.y = 110 + Math.random() * 190;
        filante.a = Math.PI - .35 - Math.random() * .35;
      }
      const ft = filante.t / 1.15;
      if (ft > 0 && ft < 1) {
        const d = 460 * (1 - Math.pow(1 - ft, 1.6));
        const a = Math.sin(ft * 3.14);
        tete.position.set(filante.x + Math.cos(filante.a) * d, filante.y + Math.sin(filante.a) * d);
        traine.position.set(tete.x - Math.cos(filante.a) * 72, tete.y - Math.sin(filante.a) * 72);
        traine.rotation = filante.a;
        traine.alpha = a * .8;
        tete.alpha = a;
      } else {
        traine.alpha = tete.alpha = 0;
        if (ft >= 1) filante.t = -8 - Math.random() * 11;
      }
      col.x = -V * .55 - u * large * .1;
      col.y = 800 + eE * 70;
      herbe.x = -V * .55 - u * large * .155;
      herbe.y = 884 + eE * 60;
      pous.forEach(s => {
        const w = V + 200;
        s.position.set(((s.o[0] - X * .5 * s.o[2] + t * 4 * s.o[2]) % w + w) % w - w / 2, s.o[1] + Math.sin(t * .4 + s.o[3]) * 9);
      });

      // le fil et sa lueur
      const hautFil = (cy - yc) * plus + yc;
      fil.scale.set(Z);
      fil.position.set(-X * Z, hautFil);
      fil.alpha = Math.max(0, 1 - T * 4) * (1 - eE * .7);
      fil.visible = fil.alpha > .01;
      elan = mele(elan, vite > .12 ? 1 : 0, 1 - Math.exp(-dt * (vite > .12 ? 7 : 1.6)));
      courant += dt * .95;
      if (courant > fin + 5 || courant > s0 + 7) courant = s0 - 5 - Math.random() * 6;
      perles.forEach((s, j) => {
        // quand on voyage, la lueur va avec nous ; sinon elle passe toute seule
        const sens = vx < 0 ? 1 : -1;
        const p = elan > .06 ? s0 + sens * j * .055 * (.4 + vite) : courant - j * .03;
        const f = 1 - j / perles.length;
        if (p <= 0 || p >= fin || !fil.visible) { s.alpha = 0; return; }
        const [a, b] = surFil(p);
        s.position.set((a - X) * Z, b * Z + hautFil);
        s.alpha = fil.alpha * f * f * Math.max(elan * .8, .5);
      });

      // les notes, sur le fil, en vol ou rangées
      ombre.alpha = eT * .62;
      const portee = Math.max(but, N - 1 - but);
      notes.forEach(n => {
        const act = n.i === actif;
        const bord = demiV + 230;
        const fx = borne((n.x - X) * Z, -bord, bord);
        // celles qui viennent de loin arrivent en éventail, pas en paquet
        const loinDuBord = borne((Math.abs(n.x - X) * Z - bord) / 2600);
        const fy = (n.y * zoom + cy - yc) * plus + yc + (n.i * 53 % 17 / 17 - .5) * 620 * loinDuBord;
        const retard = Math.min(1, Math.abs(n.i - but) / portee * .93 + (n.i * 37 % 11) / 11 * .07);
        const p = T === 0 ? 0 : T === 1 ? 1 : lisse(borne(T * 2.25 - 1.25 * retard));
        const vol = Math.sin(p * Math.PI);
        const gx = (n.d.c - 3) * grille.c + ici.x * 5;
        const gy = grille.y + n.d.l * grille.c + ici.y * 3;
        const dx = gx - fx;
        const dy = gy - fy;
        // tout le monde tourne dans le même sens en venant se ranger
        let x = fx + dx * p + dy * .3 * vol;
        let y = fy + dy * p - dx * .2 * vol;
        n.e = Math.max(0, n.e - dt * .55);
        const e = Math.sin(n.e * Math.PI) * .4;
        const cote0 = 92 * n.k * Z * (1 + e * .5);
        let cote = n.vecu ? mele(cote0, grille.c * .93, p) * (1 + .3 * vol) : grille.c * .93;
        if (act) {
          x = mele(x, 0, eE);
          y = mele(y, 512 + (tab.cy - .5) * tab.h, eE);
          cote = mele(92 * n.k * zoom, Math.min(tab.w, tab.h), eE);
        }
        n.sx = x;
        n.sy = y;
        const vis = Math.abs(x) < demiV + 60 + 150 * n.k * Z * (1 - p);
        n.halo.visible = n.carre.visible = vis;
        if (!n.vecu) {
          n.point.visible = vis;
          n.point.position.set(x, y);
          const soir = n.d.etat === 'soir';
          n.point.alpha = mele(soir ? .95 : .5, soir ? .7 : .26, p) * (1 - eE);
          n.halo.position.set(x, y);
          n.halo.setSize(soir ? 230 + 24 * Math.sin(t * 1.1) : 60);
          n.halo.alpha = (soir ? .72 + .16 * Math.sin(t * 1.1) : .42) * (1 - p) * (1 - eE);
          n.carre.visible = vis && p > .3;
          n.carre.position.set(x, y);
          n.carre.setSize(cote);
          n.carre.alpha = .5 * doux(.4, 1, p);
          return;
        }
        n.rond.visible = n.trait.visible = vis;
        const garde = n.i === but ? p : 0;
        const aAn = Math.max((1 - doux(.25, .8, p)) * (1 + e), garde * .85) * (act ? 1 : 1 - eE);
        n.plis.forEach((q, j) => {
          q.b.visible = vis && aAn > .01;
          if (!q.b.visible) return;
          q.s.rotation += dt * q.vit * (1 + n.e * 4 + vol * 5);
          let taille = cote / 92 * (garde ? mele(1, .82, p) : 1);
          let ecrase = q.ecrase;
          let alpha = aAn;
          if (act) {
            // les anneaux s'ouvrent autour du tableau
            taille = mele(taille, (tab.h + 120) / 272 * (.9 + j * .16), eE);
            ecrase = mele(ecrase, .62, eE);
            alpha *= mele(1, j ? .5 : .0, eE);
          }
          q.b.position.set(x, act ? mele(y, 512, eE) : y);
          q.b.scale.set(taille, taille * ecrase);
          q.b.rotation = q.inc + vol * 1.2;
          q.b.alpha = alpha;
        });
        // une lueur quand la note vient de trouver sa place
        if (p === 1 && n.p < 1 && T0 < 1) n.flash = 1;
        n.p = p;
        n.flash = Math.max(0, n.flash - dt * 1.1);
        n.halo.position.set(x, y);
        n.halo.setSize(cote * mele(3.6, 2.1, p) * (act ? mele(1, .62, eE) : 1));
        n.halo.alpha = mele(.4 + .06 * Math.sin(t * .9 + n.i) + e, .1 + n.flash * .5, p);
        const incline = vol * .7 * (n.i % 2 ? 1 : -1) + p * ((n.i * 29 % 13) / 13 - .5) * .035;
        const aC = act ? doux(.05, .5, E) : doux(.35, .85, p);
        n.rond.position.set(x, y);
        n.rond.setSize(cote);
        n.rond.rotation = incline;
        n.rond.visible = vis && aC < 1;
        n.carre.position.set(x, y);
        n.carre.setSize(cote);
        n.carre.rotation = incline;
        n.carre.alpha = aC;
        // le grand tableau est là : le petit ciel étiré n'a plus à se montrer dessous
        n.carre.visible = vis && aC > .01 && !(act && tab.a === 1 && E > .65);
        const autres = act ? 1 : 1 - eE * .85;
        n.rond.alpha = autres;
        // la traînée du vol
        const mx = x - (n.ax === undefined ? x : n.ax);
        const my = y - (n.ay === undefined ? y : n.ay);
        n.ax = x;
        n.ay = y;
        const v = p > 0 && p < 1 ? borne(Math.hypot(mx, my) / Math.max(dt, .004) / 900) : 0;
        n.trait.visible = vis && v > .02;
        if (n.trait.visible) {
          const a = Math.atan2(my, mx);
          const l = 60 + v * 210;
          n.trait.rotation = a;
          n.trait.position.set(x - Math.cos(a) * l * .4, y - Math.sin(a) * l * .4);
          n.trait.setSize(l, cote * .55);
          n.trait.alpha = v * .6;
        }
      });

      // le soir où l'on est entré
      voile.visible = E > 0;
      voile.alpha = eE * .66;
      if (actif >= 0 && tab.s) {
        const n = notes[actif];
        const ech = (Math.min(tab.w, tab.h) * eE + 92 * n.k * zoom * (1 - eE)) / Math.min(tab.w, tab.h);
        if (tab.pret) tab.a = Math.min(1, tab.a + dt * 2.4);
        const respire = 1 + .004 * Math.sin(t * .5) * eE;
        tab.s.visible = tab.a > 0;
        tab.s.alpha = tab.a * doux(.12, .62, E);
        tab.s.position.set(n.sx - ici.x * 4 * eE, n.sy);
        tab.s.scale.set(tab.s.k0 * ech * respire);
        anime(t, soirs[actif], ech, tab.s.x, n.sy, doux(.75, 1, E) * tab.a);
      }
    },
    // pour les essais seulement
    essai: { soirs, notes, tab, get T() { return T; }, get E() { return E; }, get but() { return but; }, set but(i) { but = i; cx = notes[i].x; } }
  };
};
