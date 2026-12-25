// Les refuges de la montagne : huit intérieurs, chacun avec une petite chose à faire du doigt.
// Rien n'y est compté, chronométré ni gardé ; on ne peut pas rater ; on ressort quand on veut.
// D'où viennent les gestes (des exercices connus, pas des soins) :
//   l'anxiété   — suivre un labyrinthe du doigt ; « 5, 4, 3, 2, 1 » avec les sens ; rester immobile ;
//   la colère   — serrer puis relâcher (la relaxation musculaire progressive) ; rebâtir. On n'y tape sur rien : défouler sa colère ne la calme pas ;
//   la tristesse — regarder tomber la pluie ; une lumière pour ce qui manque ; se parler comme à un ami (l'autocompassion).
// Un refuge : { titre, dehors (ce qu'on lit à la porte), hutte (0 maison, 1 borie, 2 tour), teinte du mur, peint { nom: function* → toile }, monte(o, T) }.
// monte rend { image(t, dt, doigt), dit(), touche, glisse, relache, montre(t) → [x, y, posé] : le geste, pour la leçon }. Repère : zéro au sol, au milieu ; y monte vers le négatif ; environ 500 de large.
Peint.lieux.montagne.annexe = A => {
  const { P, entre, toile, image, touchesG, pierrePeinte, sprite, boite, hasard, borne, mele, doux, bruit, fbm, crete, son, HALO, TOUCHE, ANNEAU } = A;
  const TAU = Math.PI * 2;
  const pose = (g, x, y, k = 1) => { const s = new P.Sprite(g.t); s.anchor.set(.5); s.position.set(x, y); s.setSize(g.w * k, g.h * k); s.kx = s.scale.x; s.ky = s.scale.y; return s; };
  const lueur = (x, y, w, h, c, a) => sprite(HALO, x, y, w, h, c, a, true);
  const accord = (n, f = .7, e = 190) => n.forEach((d, i) => setTimeout(() => son(d, f), i * e));
  const vers = (a, b, dt, v = 3) => mele(a, b, 1 - Math.exp(-dt * v));
  const loin = (a, b, c, d) => Math.hypot(a - c, b - d);
  const petite = (graine, w, h, o) => function* () { const t = toile(w + 24, h + 24, 1.2); pierrePeinte(t.x, w / 2 + 12, h / 2 + 12, w, h, graine, o); return t; };
  const flamme = (x, y, k = 1) => { // une flamme de bougie, trois touches et sa lueur
    const b = boite(lueur(0, 0, 120 * k, 120 * k, 0xffa850, .7), lueur(0, 0, 34 * k, 40 * k, 0xffd890, .9)), f = [[0, 24, 11, 0xff9a40], [1, 17, 7, 0xffe0a0]].map(([dy, h, e, c]) => { const s = sprite(TOUCHE, 0, dy * k, h * k, e * k, c, .95, true); s.rotation = Math.PI / 2; b.addChild(s); return s; });
    b.position.set(x, y); b.a = 0; b.p = Math.random() * 9;
    b.vit = t => { b.alpha = b.a * (.88 + .12 * Math.sin(t * 7 + b.p)); f[0].scale.x = f[0].kx * (.9 + .16 * Math.sin(t * 9 + b.p)); f[1].x = Math.sin(t * 5 + b.p) * .8; };
    return b; };
  const etincelles = (o, n, c) => { const L = []; for (let i = 0; i < n; i++) { const s = lueur(0, 0, 8, 8, c, 0); s.v = 0; o.addChild(s); L.push(s); } return { jet(x, y, f = 1) { L.forEach(s => { s.position.set(x + (Math.random() - .5) * 90, y + (Math.random() - .5) * 50); s.dx = (Math.random() - .5) * 190 * f; s.dy = -(60 + Math.random() * 260) * f; s.v = 1; }); }, vit(dt) { L.forEach(s => { if (s.v <= 0) { s.alpha = 0; return; } s.v -= dt / 1.7; s.dy += 130 * dt; s.x += s.dx * dt; s.y += s.dy * dt; s.alpha = Math.max(0, s.v); }); } }; };
  // un encadrement de pierres rond, pour les fenêtres
  const cadreRond = (R, n, g, o) => function* () { const D = R * 2 + 100, t = toile(D, D); for (let i = 0; i < n; i++) { const a = i * TAU / n; pierrePeinte(t.x, D / 2 + Math.cos(a) * (R + 17), D / 2 + Math.sin(a) * (R + 17), TAU * (R + 17) / n * 1.26, 48, g + i, { rot: a + Math.PI / 2, carre: .55, lumX: Math.cos(a) > 0 ? -1 : 1, ...o }); yield; } return t; };
  const disque = function* (d, o) { const t = toile(d, d), x = t.x; x.beginPath(); x.arc(d / 2, d / 2, d / 2 - 2, 0, 7); x.clip(); yield* touchesG(x, { z: [0, 0, d, d], ...o }); return t; };

  return {
    // ========== l'anxiété ==========
    labyrinthe: {
      titre: 'Le refuge du labyrinthe', dehors: 'Un refuge. Dedans, un chemin de pierres à suivre du doigt.', hutte: 1, teinte: 0xffe4dc,
      peint: { a: petite(81, 66, 40, { carre: .7, ombre: [52, 38, 58], clair: [226, 184, 166] }), b: petite(86, 66, 40, { carre: .7, ombre: [52, 38, 58], clair: [240, 198, 176] }), c: petite(92, 66, 40, { carre: .7, ombre: [58, 42, 62], clair: [214, 172, 160] }) },
      monte(o, T) {
        const G = [T.a, T.b, T.c], L = []; let n = 0, sens = 1, tours = 0, attente = 0, dernier = 9, rapide = 0;
        o.addChild(lueur(0, -250, 640, 640, 0xff9a70, .28));
        for (let i = 0, a = 0, d = 218; d > 26; i++) { // des tours assez écartés pour un doigt
          const v = 1 - (d - 26) / 192, l = mele(52, 26, v), s = pose(G[i % 3], Math.cos(a) * d, -262 + Math.sin(a) * d, l / 66); s.rotation = a + Math.PI / 2 - .08;
          const q = lueur(s.x, s.y, l * 1.7, l * 1.5, 0xffa858, 0); o.addChild(s, q); L.push({ x: s.x, y: s.y, q, a: 0 }); const pas = l * .95 / d; a += pas; d -= pas * 12.6;
        }
        const coeur = lueur(0, -262, 150, 150, 0xffe0a0, .3), ici = lueur(L[0].x, L[0].y, 90, 90, 0xfff0c0, .8); o.addChild(coeur, ici, lueur(0, 24, 560, 110, 0xe08858, .3));
        const but = () => sens > 0 ? n : n - 1;
        return {
          image(t, dt, d) {
            attente += dt; dernier += dt; const i = but(), c = L[borne(i, 0, L.length - 1)];
            if (d.tenu && i >= 0 && i < L.length) { // la lumière avance au pas : si le doigt court, elle l'attend sans rien dire
              let pres = false; for (let j = 0; j < 7; j++) { const p = L[i + j * sens]; if (p && loin(d.x, d.y, p.x, p.y) < 44) { pres = true; rapide = vers(rapide, j > 3 ? 1 : 0, dt, 4); } }
              if (pres && attente > .24) { attente = 0; dernier = 0; n += sens; if (n % 5 === 0) son([0, 2, 4, 5, 7, 9, 11, 9, 7, 5][(n / 5 | 0) % 10], .4);
                if (sens > 0 && n >= L.length) { sens = -1; accord([4, 7, 9, 11]); } else if (sens < 0 && n <= 0) { sens = 1; tours++; accord([11, 9, 7, 4], .6); } }
            }
            L.forEach((p, j) => { p.a = vers(p.a, j < n ? 1 : 0, dt, 5); p.q.alpha = p.a * (.62 + .1 * Math.sin(t * 1.6 - j * .3)); });
            ici.position.set(vers(ici.x, c.x, dt, 9), vers(ici.y, c.y, dt, 9)); ici.alpha = .5 + .35 * Math.sin(t * 2.6); coeur.alpha = vers(coeur.alpha, sens < 0 ? .95 : .3, dt, 2);
          },
          montre: t => [ici.x, ici.y, t > 1],
          dit: () => rapide > .6 ? 'Plus lentement. La lumière a tout son temps.' : sens < 0 ? (n > L.length - 3 ? 'Te voilà au centre. Souffle, puis reviens par le même chemin.' : 'Reviens doucement, pierre après pierre.') : tours && !n ? 'Te revoilà au bord. Encore un tour, si tu veux.' : n ? 'Pierre après pierre. Rien d’autre à faire.' : 'Pose le doigt sur la lumière, et suis les pierres jusqu’au centre.'
        };
      }
    },

    bougies: {
      titre: 'Le refuge des cinq sens', dehors: 'Un refuge. Dedans, quinze bougies, pour revenir ici et maintenant.', hutte: 0, teinte: 0xffffff,
      peint: {
        marches: function* () { // cinq rangs de pierre, de plus en plus étroits : une petite montagne
          const t = toile(520, 440); for (let k = 0; k < 5; k++) { const w = 472 - k * 88, n = 5 - k, y = 414 - k * 84; for (let i = 0; i < n; i++) { pierrePeinte(t.x, 260 + (i - (n - 1) / 2) * w / n, y, w / n * 1.12, 44, 300 + k * 7 + i, { carre: .5, ombre: [46, 30, 40], clair: [204, 154, 128], lumX: i < n / 2 ? -1 : 1 }); yield; } } return t; },
        cire: function* () { const t = toile(34, 48, 1.4), x = t.x, g = x.createLinearGradient(6, 0, 28, 0); g.addColorStop(0, '#f4dcb4'); g.addColorStop(.6, '#d8a878'); g.addColorStop(1, '#8c5a4c'); x.fillStyle = g; x.beginPath(); x.moveTo(8, 12); x.quadraticCurveTo(17, 7, 26, 13); x.lineTo(27, 46); x.lineTo(7, 46); x.fill(); x.strokeStyle = 'rgba(255,240,214,.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(11, 15); x.quadraticCurveTo(12, 24, 10, 32); x.stroke(); x.strokeStyle = '#2a1a20'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(17, 11); x.lineTo(17.5, 3); x.stroke(); return t; }
      },
      monte(o, T) {
        const R = [], m = pose(T.marches, 0, -204), chaleur = lueur(0, -190, 760, 700, 0xff9a48, .12); o.addChild(chaleur, m); let k = 0, fini = false;
        for (let r = 0; r < 5; r++) { const n = 5 - r, w = 472 - r * 88, y = -32 - r * 84; R.push(Array.from({ length: n }, (_, i) => { const x = (i - (n - 1) / 2) * w / n, c = pose(T.cire, x, y - 20), f = flamme(x, y - 50, .8), appel = lueur(x, y - 26, 70, 80, 0xffd8a0, 0); o.addChild(c, appel, f); return { x, y: y - 30, f, appel, on: false }; })); }
        let vise = null, tour = -1;
        const D = ['Cherche cinq choses que tu vois, là où tu es. Une bougie pour chacune.', 'Quatre choses que tu peux toucher. Prends le temps de les sentir.', 'Trois choses que tu entends, même très loin.', 'Deux odeurs, ou deux odeurs que tu aimes.', 'Un goût. Ou une gorgée d’eau.'];
        return {
          image(t, dt) { let n = 0; R.forEach((l, r) => l.forEach((b, i) => { if (b.on) n++; b.f.a = vers(b.f.a, b.on ? 1 : 0, dt, 4); b.f.vit(t); b.appel.alpha = vers(b.appel.alpha, r === k && !b.on ? .26 + .14 * Math.sin(t * 2 + i) : 0, dt, 4); })); chaleur.alpha = vers(chaleur.alpha, .12 + n * .035, dt, 1.5); },
          touche(x, y) { if (fini) return; let b = null, d = 78; R[k].forEach(q => { const e = loin(x, y, q.x, q.y); if (!q.on && e < d) { d = e; b = q; } }); if (!b) return; b.on = true; son([0, 2, 4, 5, 7][k] + R[k].filter(q => q.on).length - 1, .6); if (R[k].every(q => q.on)) { k++; if (k > 4) { fini = true; accord([0, 4, 7, 9, 11, 14]); } } },
          montre(t) { const c = Math.floor(t / 1.5), q = t % 1.5; if (c !== tour) { tour = c; vise = fini ? null : R[k].find(b => !b.on); } return vise ? [vise.x, vise.y, q > .85 && q < 1.15] : [0, 40, false]; },
          dit: () => fini ? 'Tu es là. C’est ici, et c’est maintenant.' : D[k]
        };
      }
    },

    lucioles: {
      titre: 'Le refuge aux étoiles', dehors: 'Un refuge. Dedans, des lucioles un peu farouches.', hutte: 2, teinte: 0xa8b0e8,
      peint: {
        ciel: () => disque(330, { sous: 12, couv: 2, l: [22, 60], e: [4, 12], r: hasard(90), j: 8, ang: (a, b) => Math.atan2(b - 165, a - 165) + 1.57, coul: (a, b) => { const v = Math.exp(-Math.pow(((a - 165) * .6 + (b - 165) * .8 + 26 * fbm(a * .012, b * .012, 3)) / 52, 2)); return entre(entre([10, 14, 46], [34, 44, 110], borne(.5 + fbm(a * .01, b * .01, 3))), [138, 130, 196], v * .7); } }),
        etoiles: function* () { const t = toile(330, 330), r = hasard(91); for (let i = 0; i < 150; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 158; t.x.fillStyle = r() > .7 ? 'rgba(255,220,160,.95)' : 'rgba(236,240,255,.9)'; t.x.beginPath(); t.x.arc(165 + Math.cos(a) * d, 165 + Math.sin(a) * d, r() > .92 ? 2.6 : .7 + r(), 0, 7); t.x.fill(); } return t; },
        cadre: cadreRond(165, 22, 170, { ombre: [40, 32, 52], clair: [176, 160, 186] })
      },
      monte(o, T) {
        const ciel = pose(T.ciel, 0, -270), et = pose(T.etoiles, 0, -270), neuves = boite(), L = []; let n = 0, calme = 0, parties = 0, envol = 0;
        neuves.position.set(0, -270); o.addChild(lueur(0, -270, 640, 640, 0x7c94ff, .3), ciel, et, neuves, pose(T.cadre, 0, -270), lueur(20, 40, 420, 120, 0x9cb0ff, .5));
        for (let i = 0; i < 11; i++) { const b = boite(lueur(0, 0, 58, 58, 0xffc060, .8), lueur(0, 0, 13, 13, 0xfff4c8, 1)); Object.assign(b, { p: Math.random() * 9, ox: (Math.random() - .5) * 440, oy: -40 - Math.random() * 440, vient: 0, e: 0 }); b.position.set(b.ox, b.oy); o.addChild(b); L.push(b); }
        const ici = b => b.vient > .9 && !b.e;
        return {
          image(t, dt, d) {
            if (d.tenu) { calme = d.vite > 16 ? 0 : calme + dt; if (d.vite > 60) L.forEach(b => { if (!b.e) b.vient *= Math.exp(-dt * 6); }); } else calme = 0;
            et.rotation = ciel.rotation = neuves.rotation = t * .01; n = 0;
            L.forEach((b, i) => {
              if (b.e) { b.e += dt / 2.4; const e = doux(0, 1, borne(b.e)); b.position.set(mele(b.dx, b.bx, e), mele(b.dy, -270 + b.by, e) - Math.sin(Math.PI * e) * 30); b.scale.set(mele(1, .34, e)); b.alpha = 1; if (b.e >= 1) { const s = lueur(b.bx, b.by, 15, 15, 0xffe0a0, 1), g = neuves.rotation; s.position.set(b.bx * Math.cos(-g) - b.by * Math.sin(-g), b.bx * Math.sin(-g) + b.by * Math.cos(-g)); neuves.addChild(s); parties++; b.e = 0; b.vient = 0; b.scale.set(1); b.ox = (Math.random() - .5) * 460; b.oy = -20 - Math.random() * 60; b.position.set(b.ox * 1.6, b.oy); } return; }
              const veut = d.tenu && calme > .8 + i * .75; b.vient = vers(b.vient, veut ? 1 : 0, dt, veut ? .9 : .7);
              const a = i * 2.4 + t * .35, r = 40 + (i % 3) * 17, lx = b.ox + Math.sin(t * .5 + b.p) * 46, ly = b.oy + Math.cos(t * .42 + b.p * 2) * 34, v = doux(0, 1, b.vient);
              b.x = vers(b.x, mele(lx, d.x + Math.cos(a) * r, v), dt, 2.4); b.y = vers(b.y, mele(ly, d.y + Math.sin(a) * r, v), dt, 2.4); b.alpha = mele(.45 + .4 * Math.sin(t * 1.4 + b.p * 3), 1, v); if (ici(b)) { n++; if (!b.la) { b.la = true; son(4 + i % 7, .35); } } else if (b.vient < .4) b.la = false;
            });
          },
          relache() { const q = L.filter(ici); if (q.length < 2) return; q.forEach((b, i) => { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 140; Object.assign(b, { e: .001 - i * .02, dx: b.x, dy: b.y, bx: Math.cos(a) * r, by: Math.sin(a) * r }); if (b.e <= 0) b.e = .001; }); envol++; accord([4, 7, 9, 11, 14], .5, 150); },
          montre: t => [-20, -190, t % 10 > 1 && t % 10 < 7.4],
          dit: () => n > 6 ? 'Elles sont là. Relève le doigt : elles iront rejoindre les étoiles.' : n > 1 ? 'Reste comme ça. Une autre arrive.' : calme > .8 ? 'Ne bouge plus. Elles viennent quand c’est calme.' : envol ? 'De nouvelles étoiles sont là-haut. Il en vient d’autres, si tu veux.' : 'Pose ton doigt quelque part, et ne bouge plus.'
        };
      }
    },

    // ========== la colère ==========
    braise: {
      titre: 'Le refuge de la braise', dehors: 'Un refuge. Dedans, une pierre brûlante, qui sait redevenir froide.', hutte: 1, teinte: 0xffc8b4,
      peint: {
        pierre: petite(47, 300, 236, { carre: .72, ombre: [44, 32, 44], clair: [176, 150, 160] }),
        veines: function* () { // les fissures d'où sort la chaleur
          const t = toile(324, 260, 1.2), r = hasard(12), x = t.x, V = [], dedans = (a, b) => Math.hypot((a - 162) / 132, (b - 130) / 98) < 1;
          const court = (a, b, g, n) => { const l = [[a, b]]; for (let j = 0; j < n; j++) { g += (r() - .5) * 1.25; a += Math.cos(g) * 17; b += Math.sin(g) * 14; if (!dedans(a, b)) break; l.push([a, b]); } V.push(l); return l; };
          [[34, 118, .15, 18], [84, 52, 1.0, 14], [262, 66, 2.5, 13], [212, 218, -1.7, 12]].forEach(([a, b, g, n]) => { const l = court(a, b, g, n); for (let k = 3; k < l.length; k += 4) court(l[k][0], l[k][1], g + (r() < .5 ? 1.2 : -1.2), 3 + r() * 3 | 0); });
          for (const [w, c] of [[17, 'rgba(255,90,30,.2)'], [8, 'rgba(255,140,50,.5)'], [3, '#ffe0a0']]) V.forEach(l => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); l.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); }); return t; },
        socle: function* () { const t = toile(420, 96); for (let i = 0; i < 6; i++) { pierrePeinte(t.x, 40 + i * 68, 54 + (i % 2) * 8, 84, 54, 220 + i, { carre: .6, ombre: [40, 28, 36], clair: [168, 122, 108] }); yield; } return t; }
      },
      monte(o, T) {
        const C = ['Les poings. Serre-les tant que ton doigt est posé, sans te faire mal.', 'Les épaules. Monte-les jusqu’aux oreilles, doigt posé.', 'Le visage. Plisse tout, les yeux, le front, la mâchoire.', 'Tout le corps, une dernière fois. Serre.'];
        const y = -166, fond = lueur(0, y, 780, 680, 0xff5a28, .5), b = boite(), p = pose(T.pierre, 0, 0), v = pose(T.veines, 0, 0), rouge = lueur(0, 0, 420, 340, 0xff6a2c, .5), anneau = sprite(ANNEAU, 0, y, 400, 400, 0xffc080, 0, true), E = etincelles(o, 26, 0xffa040);
        v.blendMode = 'add'; b.position.set(0, y); b.addChild(p, v, rouge); o.addChild(fond, b, pose(T.socle, 0, -26), anneau, lueur(0, 26, 600, 110, 0xff8040, .3)); let k = 0, tenu = 0, serre = 0, chaud = 1, repos = 0, pret = false;
        return {
          image(t, dt, d) {
            repos -= dt; const oui = d.tenu && k < 4 && repos <= 0; if (oui) { tenu += dt; if (tenu > 5 && !pret) { pret = true; son(7, .7); } } serre = vers(serre, oui ? borne(.25 + tenu / 5) : 0, dt, oui ? 2.4 : 5);
            chaud = vers(chaud, 1 - k * .25, dt, .8); const f = chaud * (.55 + .1 * Math.sin(t * 1.5)) + serre * .75;
            b.scale.set(1 - .07 * serre); b.x = serre > .3 ? (Math.random() - .5) * 5 * serre : 0; v.alpha = borne(f); rouge.alpha = f * .55; fond.alpha = .1 + f * .42; p.tint = k > 3 ? 0xd8e0ff : 0xffffff; anneau.alpha = vers(anneau.alpha, oui ? .6 : 0, dt, 5); const g = 400 - 190 * borne(tenu / 5); anneau.setSize(g, g); anneau.rotation = t * .2; E.vit(dt);
          },
          touche() { if (k < 4 && repos <= 0) { tenu = 0; pret = false; son(-5, .7); } },
          relache() { if (k > 3 || repos > 0) return; if (tenu < 2.5) { tenu = 0; return; } k++; repos = 3.4; tenu = 0; pret = false; E.jet(0, y, .7 + serre * .5); accord(k > 3 ? [4, 2, 0, -3] : [4 - k, 0], .7, 260); },
          montre: t => [20, -150, k < 4 && t % 9.6 > 1 && t % 9.6 < 6.4],
          dit: () => k > 3 ? (repos > 0 ? 'Relâche tout.' : 'La pierre est froide, et elle est toujours entière. Toi aussi.') : repos > 0 ? 'Relâche tout. Sens la différence.' : pret ? 'Maintenant, relâche d’un coup.' : tenu ? 'Serre… encore…' : C[k]
        };
      }
    },

    arche: {
      titre: 'Le refuge de l’arche', dehors: 'Un refuge. Dedans, une arche tombée, et des pierres à remettre.', hutte: 0, teinte: 0xfff0e4,
      peint: (() => {
        const n = 15, cx = 230, cy = 262, R = 158, pl = i => { const a = Math.PI + (i + .5) * Math.PI / n; return [cx + Math.cos(a) * R, cy + 4 + Math.sin(a) * R * 1.12, a]; }, voussoir = (x, i, px, py, a, rot, feu) => pierrePeinte(x, px, py, 76, 44, 140 + i, { rot, carre: .5, ombre: [44, 28, 36], clair: [206, 156, 128], lumX: Math.cos(a) > 0 ? 1 : -1, feu });
        const o = { arche: function* () {
          const t = toile(460, 440), x = t.x; x.save(); x.beginPath(); x.moveTo(cx - R, 430); x.lineTo(cx - R, cy); x.ellipse(cx, cy + 4, R, R * 1.12, 0, Math.PI, 0); x.lineTo(cx + R, 430); x.clip(); // dans l'arche, le soir sur la vallée
          const dos = (a, k) => 330 - k * 40 - 46 * crete(a * .011 + k * 3, k, 3) - 10 * bruit(a * .06, k);
          yield* touchesG(x, { sous: 9, z: [60, 80, 400, 432], couv: 3, l: [14, 46], e: [3, 9], r: hasard(7), j: 9, ang: (a, b) => b > dos(a, 0) ? .5 * bruit(a * .02, 3) : -.12 + .5 * bruit(a * .008, b * .01), coul: (a, b) => { if (b > dos(a, 0) + 46) return entre([108, 60, 62], [230, 150, 92], borne(1.1 - Math.abs(a - cx - 24 * Math.sin(b * .05)) / (10 + (b - 330) * .5))); if (b > dos(a, 0)) return entre([96, 56, 92], [184, 104, 104], borne((b - dos(a, 0)) / 60)); if (b > dos(a, 1)) return [186, 110, 124]; return entre([112, 66, 120], [255, 206, 134], doux(110, 290, b)); } });
          x.restore(); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { pierrePeinte(x, cx + s * (R + 4 - i * 2), 412 - i * 44, 84 - i * 4, 58, 120 + i * 2 + s, { carre: .55, ombre: [44, 28, 36], clair: [196, 146, 122], lumX: s, feu: [cx, 330, 210] }); yield; }
          for (let i = 0; i < n; i++) if (i < 5 || i > 9) { const [px, py, a] = pl(i); voussoir(x, i, px, py, a, a, [cx, 310, 210]); yield; } return t; } };
        for (let i = 5; i < 10; i++) o['v' + i] = function* () { const t = toile(110, 80); voussoir(t.x, i, 55, 40, pl(i)[2], 0, [-105, 40, 205]); return t; };
        return o;
      })(),
      monte(o, T) {
        const pl = i => { const a = Math.PI + (i + .5) * Math.PI / 15; return [Math.cos(a) * 158, -164 + Math.sin(a) * 177, a]; }, libres = [5, 6, 7, 8, 9].map(i => { const [x, y, a] = pl(i); return { x, y, a, s: null, h: lueur(x, y, 90, 80, 0xffd090, 0) }; });
        const halo = lueur(0, -170, 620, 620, 0xff9a48, .25), dehors = lueur(0, -150, 280, 260, 0xffc070, .3); o.addChild(halo, pose(T.arche, 0, -210), dehors, ...libres.map(q => q.h));
        const S = [7, 5, 9, 6, 8].map((i, j) => { const s = pose(T['v' + i], [-196, 172, -84, 214, 62][j], [6, 24, 40, -8, 14][j]); s.rotation = [.2, -.35, .1, .5, -.12][j]; Object.assign(s, { x0: s.x, y0: s.y, r0: s.rotation, dans: null }); o.addChild(s); return s; }); let main = null, onde = -1, fini = false; const E = etincelles(o, 14, 0xffd890);
        const lum = [...[3, 2, 1, 0].map(i => [-158, -18 - (3 - i) * 44]), ...Array.from({ length: 15 }, (_, i) => pl(i)), ...[0, 1, 2, 3].map(i => [158, -150 + i * 44])].map(([x, y]) => { const q = lueur(x, y, 100, 96, 0xffb060, 0); o.addChild(q); return q; });
        const lache = () => { const s = main; main = null; if (!s) return; let m = null, e = 92; libres.forEach(q => { const f = loin(s.x, s.y, q.x, q.y); if (!q.s && f < e) { e = f; m = q; } }); if (!m) { son(-7, .4); return; } m.s = s; s.dans = m; E.jet(m.x, m.y, .35); const k = libres.filter(q => q.s).length; son([0, 2, 4, 5, 7][k - 1], .9); if (k === 5) { fini = true; onde = -.6; accord([0, 4, 7, 9, 11, 14], .8, 220); } };
        return {
          image(t, dt, d) {
            S.forEach(s => { const c = s === main ? [d.x, d.y - 26, 0, 14] : s.dans ? [s.dans.x, s.dans.y, s.dans.a > 4.712 ? s.dans.a - TAU + Math.PI : s.dans.a, 9] : [s.x0, s.y0, s.r0, 7]; let a = c[2]; if (s.dans) a = s.dans.a; while (a - s.rotation > Math.PI) a -= TAU; while (a - s.rotation < -Math.PI) a += TAU; s.x = vers(s.x, c[0], dt, c[3]); s.y = vers(s.y, c[1], dt, c[3]); s.rotation = vers(s.rotation, a, dt, 8); });
            libres.forEach((q, i) => { q.h.alpha = vers(q.h.alpha, q.s ? 0 : main ? .5 + .2 * Math.sin(t * 4 + i) : .2, dt, 6); }); halo.alpha = vers(halo.alpha, fini ? .6 : .25, dt, 1); dehors.alpha = vers(dehors.alpha, fini ? .6 : .3, dt, 1);
            if (fini) { onde = onde > 1.9 ? -.4 : onde + dt * .3; } lum.forEach((q, i) => { const e = onde - i / 22; q.alpha = fini ? (e > 0 ? .14 + .62 * Math.exp(-e * 5) : .1) : 0; }); E.vit(dt);
          },
          touche(x, y) { if (fini) { onde = 0; son(7, .5); return; } let e = 74; S.forEach(s => { const f = loin(x, y, s.x, s.y); if (!s.dans && f < e) { e = f; main = s; } }); if (main) { o.addChild(main); son(-3, .4); } },
          relache: lache,
          montre(t) { const c = Math.floor(t / 4), q = t % 4, s = S[c], m = [libres[2], libres[0], libres[4], libres[1], libres[3]][c]; if (!s || !m) return [0, 40, false]; const e = doux(1.2, 2.9, q); return [mele(s.x0, m.x, e), mele(s.y0, m.y + 26, e), q > .9 && q < 3.3]; },
          dit: () => fini ? 'Elle tient. La force était là ; maintenant, elle porte quelque chose.' : main ? 'Elle est lourde. Porte-la jusqu’à une lumière, là-haut.' : S.some(s => s.dans) ? 'Encore une.' : 'L’arche est tombée. Prends une pierre, et remets-la à sa place.'
        };
      }
    },

    // ========== la tristesse ==========
    pluie: {
      titre: 'Le refuge de la pluie', dehors: 'Un refuge. Dedans, une fenêtre, et la pluie qui tombe.', hutte: 0, teinte: 0xb4bcd8,
      peint: {
        dehors: () => disque(360, { sous: 9, couv: 2.4, l: [16, 50], e: [3, 9], r: hasard(33), j: 7, ang: (a, b) => b > 236 - 30 * crete(a * .009, 4, 3) ? .4 * bruit(a * .02, 1) : 1.35 + .3 * bruit(a * .01, b * .01), coul: (a, b) => { const m = 262 - 62 * crete(a * .009, 4, 3), l = 300 - 40 * crete(a * .014, 9, 3); if (b > l) return entre([40, 48, 66], [70, 80, 98], borne((360 - b) / 90)); if (b > m) return entre([62, 74, 100], [94, 108, 134], borne((b - m) / 60)); return entre([66, 78, 112], [142, 156, 180], borne(b / 250 + .5 * fbm(a * .008, b * .012, 3))); } }),
        aube: () => disque(360, { couv: 4.5, l: [30, 80], e: [6, 16], r: hasard(34), j: 6, ang: (a, b) => .3 * bruit(a * .01, b * .02), coul: (a, b) => [...entre([120, 100, 150], [255, 206, 146], doux(20, 220, b)), .62 * doux(262, 190, b)] }),
        cadre: cadreRond(180, 24, 400, { ombre: [38, 36, 50], clair: [164, 164, 186] })
      },
      monte(o, T) {
        const Y = -262, aube = pose(T.aube, 0, Y), G = []; let temps = 0, notes = 0; aube.alpha = 0; o.addChild(lueur(0, Y, 700, 700, 0x8fa4d8, .28), pose(T.dehors, 0, Y), aube);
        const bord = x => Math.sqrt(Math.max(0, 172 * 172 - x * x)), fil = (x, y) => { const b = boite(sprite(TOUCHE, 0, -26, 54, 4, 0xdce8ff, .3, true), lueur(0, 0, 13, 17, 0xeaf2ff, .95)); b.children[0].rotation = Math.PI / 2; b.x = x; b.y = y; b.v = 20 + Math.random() * 40; b.p = Math.random() * 9; return b; };
        for (let i = 0; i < 46; i++) { const x = (Math.random() - .5) * 336, g = fil(x, Y + (Math.random() * 2 - 1) * bord(x)); g.i = i; o.addChild(g); G.push(g); }
        const F = []; for (let i = 0; i < 26; i++) { const s = sprite(TOUCHE, 0, 0, 46, 2.4, 0xc8d8f4, .28, true); s.rotation = Math.PI / 2 - .1; s.p = i / 26; s.x0 = (i * 61 % 330) - 165; o.addChild(s); F.push(s); }
        o.addChild(pose(T.cadre, 0, Y), lueur(0, 40, 520, 120, 0xa8bce8, .4));
        return {
          image(t, dt, d) {
            temps += dt * (d.tenu ? 1.6 : 1); const c = doux(26, 80, temps), h = d.tenu && loin(d.x, d.y, 0, Y) < 190; aube.alpha = c * .85;
            F.forEach(s => { const x = s.x0, b = bord(x), q = (t * 1.5 + s.p * 3.7) % 1; s.position.set(x + 14 * q, Y - b + 24 + (2 * b - 48) * q); s.alpha = .3 * (1 - c) * Math.sin(Math.PI * q); });
            G.forEach(g => { // les gouttes glissent sur la vitre ; celles qui passent près du doigt le suivent
              const b = bord(g.x), e = loin(g.x, g.y, d.x, d.y); if (h && e < 88) { g.x = vers(g.x, d.x + Math.sin(g.p) * 12, dt, 2.2); g.v = vers(g.v, 26, dt, 3); if (e < 40 && t - notes > .55) { notes = t; son([0, 4, 2, 7, 5, 9][g.i % 6] + 2, .3); } } else g.v = vers(g.v, (Math.sin(t * .7 + g.p * 5) > .55 ? 110 : 14) * mele(1, .5, c), dt, 2);
              g.y += g.v * dt; g.x += Math.sin(g.y * .06 + g.p) * g.v * dt * .1; g.children[0].alpha = borne(g.v / 90) * .5; g.alpha = doux(0, 14, b - Math.abs(g.y - Y)) * (g.i / 46 < c * .8 ? vers(g.alpha, 0, dt, .8) : 1); if (g.y > Y + b) { g.x = (Math.random() - .5) * 330; g.y = Y - bord(g.x) + 2; g.v = 10; } });
          },
          montre(t) { const q = t % 7; return [-46 + 34 * Math.sin(q * .9), Y - 120 + 236 * doux(1, 6, q), q > 1 && q < 6.2]; },
          dit: () => temps < 14 ? 'Il pleut. Tu n’as rien à réparer.' : temps < 36 ? 'Si tu veux, suis une goutte du doigt, jusqu’en bas.' : temps < 72 ? 'Ça peut durer. Tu as le droit de rester là.' : 'La pluie passe à son rythme. Une lumière revient, derrière.'
        };
      }
    },

    bateaux: {
      titre: 'Le refuge de l’eau', dehors: 'Un refuge. Dedans, une eau calme, et des lumières à y poser.', hutte: 1, teinte: 0xb8c4e0,
      peint: {
        bassin: function* () { const t = toile(580, 470), x = t.x; x.translate(10, 0); x.save(); x.beginPath(); x.ellipse(280, 176, 236, 118, 0, 0, 7); x.clip(); yield* touchesG(x, { sous: 8, z: [30, 40, 530, 310], couv: 2.6, l: [24, 70], e: [3, 9], r: hasard(55), j: 6, courbe: .08, ang: () => 0, coul: (a, b) => entre(entre([12, 18, 40], [40, 62, 96], borne(.5 + fbm(a * .006, b * .03, 3) * 1.4)), [96, 118, 150], .35 * doux(150, 60, b)) }); x.restore();
          const n = 26, pierre = (a, k, dy, g) => pierrePeinte(x, 280 + Math.cos(a) * 246, 176 + dy + Math.sin(a) * 126, 72 * k, 46 * k, g, { carre: .55, ombre: [36, 34, 48], clair: [150, 152, 176], lumX: -Math.cos(a) || 1 });
          for (let i = 0; i < n; i++) { const a = i * TAU / n; if (Math.sin(a) < 0) { pierre(a, .72 + .1 * (1 + Math.sin(a)), 0, 500 + i); yield; } } // le bord du fond
          for (let k = 3; k >= 0; k--) for (let i = 0; i <= 13; i++) { const a = borne((i + (k % 2 ? .5 : 0)) / 13) * Math.PI; pierre(a, .9 + .12 * Math.sin(a), k * 38, 540 + k * 17 + i); yield; } // le devant, jusqu'au sol
          return t; },
        bateau: function* () { const t = toile(64, 34, 1.5), x = t.x; x.fillStyle = '#4a2c30'; x.beginPath(); x.moveTo(5, 13); x.quadraticCurveTo(32, 21, 59, 13); x.quadraticCurveTo(50, 31, 32, 31); x.quadraticCurveTo(14, 31, 5, 13); x.fill(); x.strokeStyle = '#d8945c'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(6, 13); x.quadraticCurveTo(32, 21, 58, 13); x.stroke(); x.strokeStyle = 'rgba(224,150,110,.5)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(12, 21); x.quadraticCurveTo(32, 28, 50, 21); x.stroke(); x.fillStyle = '#f0d4a8'; x.fillRect(28, 6, 8, 12); return t; }
      },
      monte(o, T) {
        const cy = -196, L = [], fond = lueur(0, cy, 760, 520, 0x90a8e0, .24), eau = boite(), ronds = Array.from({ length: 5 }, () => { const s = sprite(ANNEAU, 0, 0, 10, 10, 0xc8d8ff, 0, true); s.v = 0; return s; }); eau.sortableChildren = true; o.addChild(fond, pose(T.bassin, 0, cy + 59), ...ronds, eau, lueur(0, 50, 520, 110, 0xa8bce8, .3)); let r = 0;
        const dansEau = (x, y, m = 1) => Math.hypot(x / (206 * m), (y - cy) / (88 * m));
        return {
          image(t, dt) {
            ronds.forEach(s => { if (s.v > 0) { s.v -= dt / 2.6; const g = 1 - s.v; s.setSize(30 + 200 * g, 14 + 92 * g); s.alpha = .5 * Math.max(0, s.v); } });
            L.forEach((b, i) => { b.age += dt; b.vx += (Math.sin(t * .13 + b.p) * 5 - b.vx) * dt; b.vy += (Math.cos(t * .11 + b.p * 2) * 2.4 - b.vy) * dt; L.forEach(c => { if (c === b) return; const e = loin(b.x, b.y * 2, c.x, c.y * 2); if (e < 74 && e > 1) { b.vx += (b.x - c.x) / e * 16 * dt; b.vy += (b.y - c.y) / e * 9 * dt; } }); const h = dansEau(b.x, b.y); if (h > .92) { b.vx -= b.x * .12 * dt; b.vy -= (b.y - cy) * .14 * dt; } b.x += b.vx * dt; b.y += b.vy * dt; b.zIndex = b.y; b.k.y = Math.sin(t * .9 + b.p) * 1.6; b.k.rotation = Math.sin(t * .7 + b.p) * .04; const e = doux(0, 1.6, b.age); b.alpha = e; b.f.a = e; b.f.vit(t); b.reflet.alpha = e * (.5 + .1 * Math.sin(t * 2.2 + b.p)); });
            fond.alpha = vers(fond.alpha, .24 + Math.min(.3, L.length * .035), dt, 1);
          },
          touche(x, y) {
            const h = dansEau(x, y); if (h > 1.45) return; if (h > .9) { x *= .9 / h; y = cy + (y - cy) * .9 / h; } const s = ronds[r++ % 5]; s.position.set(x, y + 8); s.v = 1; son([4, 7, 9, 11, 9, 14, 12][L.length % 7], .5); if (L.length > 11) return;
            const b = boite(), k = boite(pose(T.bateau, 0, 0)), f = flamme(0, -18, .7), q = lueur(0, 30, 30, 74, 0xffa850, 0); k.addChild(f); b.addChild(q, k); Object.assign(b, { k, f, reflet: q, vx: (Math.random() - .5) * 10, vy: -5, p: Math.random() * 9, age: 0 }); b.position.set(x, y); eau.addChild(b); L.push(b);
          },
          montre: t => [...[[-90, cy - 20], [84, cy + 18], [10, cy - 44], [-30, cy + 44], [130, cy - 26]][Math.floor(t / 2.8) % 5], t < 14 && t % 2.8 > 1.1 && t % 2.8 < 1.5],
          dit: () => !L.length ? 'Touche l’eau, pour poser une lumière. Pour quelqu’un, ou pour quelque chose qui te manque.' : L.length < 3 ? 'Tu peux dire son nom, tout bas. Rien n’est écrit.' : L.length < 7 ? 'Une autre, si quelque chose d’autre te manque.' : 'Elles restent ensemble, sur l’eau. Regarde-les un moment.'
        };
      }
    },

    main: {
      titre: 'Le refuge de la main', dehors: 'Un refuge. Dedans, une main peinte sur la pierre, il y a longtemps.', hutte: 2, teinte: 0xffd8c0,
      peint: {
        pierre: petite(63, 380, 400, { carre: .66, ombre: [70, 46, 46], clair: [214, 164, 134] }),
        // une main négative, comme dans les grottes : l'ocre soufflé autour, la pierre nue à la place de la main
        ocre: function* () {
          const t = toile(380, 400), x = t.x, r = hasard(8), D = [[-46, 44, -122, -6, 15], [-34, -22, -62, -128, 14], [-9, -34, -13, -154, 14.5], [17, -28, 38, -136, 14], [38, -6, 80, -92, 12]];
          const dans = (a, b) => { let d = (Math.hypot(a / 50, (b - 26) / 62) - 1) * 50; d = Math.min(d, (Math.hypot(a / 34, (b - 104) / 60) - 1) * 34); D.forEach(([p, q, u, v, l]) => { const k = borne(((a - p) * (u - p) + (b - q) * (v - q)) / ((u - p) ** 2 + (v - q) ** 2)); d = Math.min(d, Math.hypot(a - mele(p, u, k), b - mele(q, v, k)) - l * mele(1.08, .86, k)); }); return d; };
          for (let i = 0; i < 26000; i++) { const g = r() * TAU, e = Math.sqrt(r()), a = Math.cos(g) * e * 172, b = Math.sin(g) * e * 180 - 14, d = dans(a, b); if (!(i & 127)) yield; if (d < 1.5) { if (d > -60 && r() < .1) { x.fillStyle = 'rgba(255,226,196,.08)'; x.beginPath(); x.arc(190 + a, 200 + b, 3 + r() * 5, 0, 7); x.fill(); } continue; }
            const q = Math.exp(-d / 58) * doux(1, .72, e) * (.8 + .5 * bruit(a * .03, b * .03)); if (r() > q) continue; const l = Math.min(d, .8 + r() * r() * 6.5); x.fillStyle = `rgba(${132 + r() * 46 | 0},${38 + r() * 26 | 0},${26 + r() * 16 | 0},${.35 + .5 * r()})`; x.beginPath(); x.arc(190 + a, 200 + b, l, 0, 7); x.fill(); }
          return t; }
      },
      monte(o, T) {
        const Y = -236, chaleur = lueur(0, Y, 720, 720, 0xff9850, .14), coeur = lueur(0, Y + 14, 300, 320, 0xffb878, .1), an = [0, 1].map(() => sprite(ANNEAU, 0, Y + 10, 100, 100, 0xffc898, 0, true)); o.addChild(chaleur, pose(T.pierre, 0, Y), pose(T.ocre, 0, Y), coeur, ...an, lueur(0, 30, 560, 110, 0xff9a60, .3)); let temps = 0, ph = 0, tenu = 0, la = 0, bat = 0;
        return {
          image(t, dt, d) {
            const oui = d.tenu && loin(d.x, d.y, 0, Y) < 210; tenu = oui ? tenu + dt : 0; la = vers(la, oui ? 1 : 0, dt, oui ? .9 : .5); if (oui) temps += dt; const f = mele(1.15, .85, doux(0, 40, temps)), av = ph; ph += dt * f; // un cœur qui ralentit un peu
            if (Math.floor(ph) !== Math.floor(av)) { bat++; if (oui) son(bat % 4 ? -7 : -3, .34); } const p = ph % 1, b = Math.exp(-p * 7) + .6 * Math.exp(-Math.pow((p - .26) * 9, 2));
            coeur.alpha = .1 + la * (.34 + .28 * b); chaleur.alpha = .14 + la * (.34 + .08 * b); coeur.scale.set(coeur.kx * (1 + .08 * b * la), coeur.ky * (1 + .08 * b * la)); an.forEach((s, i) => { const q = (ph / 2 + i / 2) % 1; s.setSize(210 + 340 * q, 210 + 340 * q); s.alpha = la * .34 * Math.sin(Math.PI * q); });
          },
          montre: t => [6, Y + 24, t % 11 > 1 && t % 11 < 9.6],
          dit: () => !temps ? 'Pose ta main sur cette main. Et l’autre sur ton cœur.' : !tenu && temps < 30 ? 'Tu peux revenir y poser la main, quand tu veux.' : temps < 9 ? 'Laisse-la là. Elle bat doucement.' : temps < 19 ? 'C’est dur, en ce moment. Tu peux le dire comme ça.' : temps < 30 ? 'D’autres mains sont passées ici, avec la même peine.' : temps < 42 ? 'Qu’est-ce que tu dirais à un ami ? Dis-le-toi.' : 'Tu as le droit de te traiter avec douceur.'
        };
      }
    }
  };
};
