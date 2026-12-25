// Le lac : être présent.
// Un seul nombre mène tout : le calme de l'eau, de 0 à 1. Il monte seul, plus vite quand on respire ; toucher le trouble.
// Repère du lieu : la ligne de l'eau est à zéro, le ciel au-dessus (y négatif), la profondeur du reflet en dessous.
{
// L'eau : le reflet, cassé par les rides quand elle bouge, intact quand elle est calme. uMes = taille du reflet en unités de 450.
const EAU = `in vec2 vTextureCoord;
out vec4 finalColor;
uniform sampler2D uTexture, uBruit;
uniform highp vec4 uInputSize;
uniform highp vec4 uInputClamp;
uniform vec2 uTaille, uMes;
uniform float uT, uCalme;
uniform vec4 uRonds[6];
vec3 lis(vec2 u) { return texture(uTexture, clamp(u, uInputClamp.xy, uInputClamp.zw)).rgb; }
void main() {
  vec2 e = uTaille / uInputSize.xy, m = vTextureCoord / e * uMes;
  float d = 1. / (.1 + m.y), ag = mix(6.5, .05, sqrt(uCalme));
  vec2 q = vec2((m.x - uMes.x * .5) * d * .34, d * .62);
  vec4 a = texture(uBruit, q * vec2(.22, .5) + uT * vec2(.004, .012));
  vec4 b = texture(uBruit, q * vec2(.5, 1.3) - uT * vec2(.009, .007));
  vec2 n = (a.rg - .5) + (b.gb - .5) * .7, o = n * vec2(.075, .085) * (.3 + min(m.y, 1.1)) * ag;
  float cr = 0.;
  for (int i = 0; i < 6; i++) {
    vec4 r = uRonds[i];
    float k = .14 + r.y;
    vec2 v = (m - r.xy) * vec2(1., 2.7) / k;
    float l = length(v) + .001, f = r.z * .62;
    float w = sin(l * 26. - r.z * 15.) * smoothstep(f, f - .34, l) * exp(-l * 1.1 - r.z * .55) * r.w;
    o += v / l * w * vec2(.035, .05);
    cr += max(w, 0.);
  }
  vec2 u = vTextureCoord + o / uMes * e, f = vec2(.5, 1.) * ag * .0085 * (.3 + m.y) / uMes * e;
  // l'eau agitée étale la lumière : les étoiles s'y perdent
  vec3 c = lis(u) * .34 + lis(u + vec2(0., f.y)) * .24 + lis(u - vec2(0., f.y * 1.5)) * .22 + lis(u + vec2(f.x, f.y * 2.4)) * .2;
  float fond = mix(.2 + .3 * min(m.y * m.y, 1.), .05 + .05 * m.y, uCalme);
  c = mix(c, vec3(.03, .1, .13), fond);
  c += vec3(.5, .66, .62) * smoothstep(.5, .72, b.r * .6 + a.b * .45) * .085 * (1. - uCalme) * (1. - .4 * min(m.y, 1.));
  c += vec3(1., .86, .6) * cr * .17;
  c = mix(c, vec3(.02, .07, .09), .55 * exp(-m.y * 130.)); // l'ombre mince au pied de la rive
  finalColor = vec4(c, 1.);
}`;

Peint.lieux.lac = async A => {
  const { P, V, gpu, entre, toile, image, touches, touchesG, cielPeintG, massifG, lunePeinte, sprite, boite, sapin, hasard, borne, mele, doux, bruit, fbm, crete, son, MODES, num, HALO, TOUCHE, BRUME, ANNEAU } = A;
  const REPOS = 480, VERS_EAU = 205, VERS_CIEL = 620; // où se trouve la ligne de l'eau à l'écran, selon le regard
  const HC = 830, HE = 810; // hauteur du ciel peint, hauteur du reflet
  const grand = V > 700, lx = Math.min(V * .17, 190), ly = 285, DL = 142; // la lune
  const r = hasard(77), sc = boite(), monde = boite(), ciel = boite(), secret = boite(), terre = boite();

  // ---------- le ciel ----------
  const wf = V * 1.1 + 80;
  const fond = image(await A.part('fond', () => cielPeintG({ w: wf, h: HC, hor: HC, haut: 0x060b1a, mil: 0x0c2942, bas: 0x4d8284, voiles: [[0x1c5866, .72, -.08], [0xa88a68, .22, .16], [0x1f3d78, .55, .02]], lune: [wf / 2 + lx, HC - ly], graine: 14, etoiles: 1 })));
  fond.y = -HC;
  const lune = sprite(P.Texture.from(lunePeinte(DL).c), lx, -ly, DL, DL), halo = sprite(HALO, lx, -ly, 470, 470, 0xfff0c8, .26, true);
  const eclat = sprite(HALO, 0, 0, 60, 60, 0xffe9c0, 0, true); // l'étoile qu'on touche
  // la part de la lune que le soleil n'éclaire pas : un disque de cendre bleue, pour que le croissant tienne sur une vraie lune
  const ct = toile(DL, DL, 1.2);
  ct.x.beginPath();
  ct.x.arc(DL / 2, DL / 2, DL * .462, 0, 7);
  ct.x.clip();
  touches(ct.x, { sous: 8, z: [0, 0, DL, DL], couv: 2.5, l: [12, 30], e: [3, 8], r, j: 7, ang: (x, y) => Math.atan2(y - DL / 2, x - DL / 2) + 1.57, coul: (x, y) => entre([30, 66, 80], [70, 104, 110], borne(.4 + fbm(x * .025, y * .025, 3) * 1.6)) });
  const cendre = image(ct, .5, .5);
  cendre.y = -ly;
  ciel.addChild(fond, halo, cendre, lune, eclat);
  await A.souffle(.3);

  // ---------- les montagnes ----------
  const pic = (c, w, h) => x => Math.pow(Math.max(0, 1 - Math.abs(x - c) / w), 1.25) * h, wm = V + 200, m = wm / 2;
  const chaines = [
    { h: 330, d: .25, ps: [pic(m - 260, 420, 175), pic(m + 330, 460, 215), pic(m + 40, 300, 92), pic(m - 780, 420, 190), pic(m + 960, 420, 180)], c: [0x2e5266, 0xa4bdb8, 0x86aaa4, 0xf2ead8], g: 5, f: .004, v: .8, alt: 90 },
    { h: 250, d: .5, ps: [pic(m - 420, 330, 165), pic(m + 520, 330, 150), pic(m + 130, 240, 58), pic(m - 1000, 320, 140)], c: [0x17353f, 0x55807c, 0x5f8d88, 0], g: 6, f: .006, v: .75, alt: 0 }];
  const couches = [];
  for (const { h, d, ps, c, g, f, v, alt } of chaines) {
    const haut = x => Math.max(...ps.map(p => p(x)));
    const Y = x => h - 14 - Math.max(haut(x), 12) - 34 * fbm(x * f + g, g, 4) - 26 * crete(x * f * 2.4, g, 3) * borne(haut(x) / 90);
    const s = image(await A.part('chaine' + g, () => massifG({ w: wm, h, Y, ombre: c[0], lumiere: c[1], brume: c[2], neige: c[3] || undefined, voile: v, k: .013, graine: g, sommet: h - 235, alt: alt + 60, l: [10, 30], e: [2, 6], gain: 3.4 })));
    s.y = 6 - h;
    s.d = d;
    terre.addChild(s);
    couches.push(s);
  }
  // la brume passe derrière les arbres, jamais devant leurs pieds
  const brumes = [[-60, -62, 1.2, 74, .34, .5], [150, -96, .9, 80, .26, -.4]].map(([x, y, k, h, a, v]) => {
    const s = sprite(BRUME, x, y, V * k + 200, h, 0xb4d2ca, a);
    s.o = x;
    s.v = v;
    s.a = a;
    terre.addChild(s);
    return s;
  });
  await A.souffle(.5);

  // ---------- la rive : la terre, les arbres qui y plantent leurs pieds, la grève et ses galets ----------
  // un galet posé : le dessous est coupé par le sol, le dessus prend la lune
  const galet = (x, px, py, w, h) => {
    x.save();
    x.beginPath();
    x.rect(px - w, py - h * 2, w * 2, h * 2);
    x.clip();
    x.fillStyle = '#0d1b20';
    x.beginPath();
    x.ellipse(px, py - h * .28, w / 2, h * .72, 0, 0, 7);
    x.fill();
    x.clip();
    for (let i = 0; i < 9; i++) {
      const v = r();
      x.strokeStyle = `rgba(${entre([40, 66, 72], [168, 184, 168], (1 - v) * (1 - v)).map(Math.round)},.7)`;
      x.lineWidth = 1 + r() * h * .16;
      x.beginPath();
      const a = px + (r() - .4) * w * .8, b = py - h * (.98 - v * .8);
      x.moveTo(a - w * .22, b + 1);
      x.quadraticCurveTo(a, b - 1.5, a + w * .22, b + 1);
      x.stroke();
    }
    x.restore();
  };
  const herbe = (x, px, py, h, c) => {
    x.strokeStyle = `rgb(${c.map(Math.round)})`;
    x.lineWidth = .9 + r() * 1.2;
    x.beginPath();
    x.moveTo(px, py + 2);
    x.quadraticCurveTo(px + 1, py - h * .6, px + (r() - .4) * h * .8, py - h);
    x.stroke();
  };
  // une langue de terre : sol(x) donne sa hauteur au-dessus de l'eau, base est la ligne de l'eau dans la toile
  const peinsTerre = function* (x, w, base, sol, arbres, greve) {
    x.save();
    x.beginPath();
    x.moveTo(-4, base);
    for (let a = -4; a <= w + 4; a += 4) x.lineTo(a, base - sol(a));
    x.lineTo(w + 4, base);
    x.closePath();
    x.clip();
    const haut = 95;
    yield* touchesG(x, { sous: 8, z: [0, base - haut, w, base], couv: 2.2, l: [9, 24], e: [2, 5], r, j: 7, ang: a => -.12 + bruit(a * .02, 4) * .9, coul: (a, b) => {
      const s = sol(a), e = base - b;
      if (e > s + 5) return 0;
      const g = greve * (.75 + bruit(a * .035, 9) * .7); // la grève pâle, d'épaisseur inégale
      if (e < g) return entre([52, 66, 66], [128, 138, 124], borne(.45 + bruit(a * .08, b * .3) * .9 + (g - e) / g * .2));
      return entre([11, 28, 32], [44, 80, 74], borne(1.15 - (s - e) / 13) * .8 + bruit(a * .05, b * .1) * .25);
    } });
    x.restore();
    for (const [px, py, h] of arbres.sort((p, q) => p[1] - q[1])) {
      yield;
      x.strokeStyle = '#0d1a1c';
      x.lineWidth = Math.max(1.4, h * .045);
      x.beginPath();
      x.moveTo(px, py + 2);
      x.lineTo(px, py - h * .2);
      x.stroke();
      sapin(x, px, py, h, [11, 32, 37], [40, 80, 78], r);
      for (let i = 0; i < 4; i++) herbe(x, px + (r() - .5) * h * .22, py + 2, 3 + h * .06, [22, 50, 48]);
    }
    for (let a = 0; a < w; a += 2.4) {
      const s = sol(a), g = greve * .8;
      if (s < g + 3) continue;
      const v = r();
      herbe(x, a, base - mele(g, s, r()), 3 + r() * 6, entre([14, 36, 38], [74, 112, 96], v * v));
    }
    for (let a = 4; a < w; a += 7 + r() * 34) {
      if (sol(a) < 3) continue;
      const g = 4 + Math.pow(r(), 2.4) * 17;
      galet(x, a, base + .5, g * (1.4 + r() * .6), g * .8);
    }
  };
  const fw = V + 160, fb = 205;
  const sol = x => 13 + 58 * Math.pow(Math.abs(x - fw / 2) / (fw / 2), 1.7) + 5 * bruit(x * .02, 1);
  const foule = [];
  for (let i = 0; i < fw * .2; i++) {
    const q = r() * fw, c = Math.abs(q - fw / 2) / (fw / 2);
    if (r() < .62 - c) continue;
    const e = mele(11, sol(q) - 1, Math.sqrt(r()));
    foule.push([q, fb - e, (22 + 74 * c * (.45 + r() * .8) + r() * 12) * (.8 + .4 * (1 - e / 80))]);
  }
  const foret = image(await A.part('foret', function* () {
    const ft = toile(fw, 210, 1.15);
    yield* peinsTerre(ft.x, fw, fb, sol, foule, 9);
    return ft;
  }));
  foret.y = -fb;
  terre.addChild(foret);

  // deux pointes de terre avancent dans l'eau : la rive n'est plus une ligne droite
  const pointe = async (l, prof, cote, hauts) => {
    const b = 175;
    const s = x => 2 + 34 * Math.pow(borne(1 - x / (l - 6)), .8) * (1 + .3 * bruit(x * .04, prof)) - (x > l - 8 ? 3 : 0);
    const t = await A.part('pointe' + prof, function* () {
      const t = toile(l, 180, 1.15);
      yield* peinsTerre(t.x, l, b, s, hauts.map(([k, h]) => [k * l, b - s(k * l) + 5, h]), 6);
      return t;
    });
    const faire = () => {
      const i = image(t, 0, b / 180);
      i.kx = i.scale.x * cote;
      i.ky = i.scale.y;
      i.scale.x = i.kx;
      i.x = -cote * (V / 2 + 24);
      i.y = prof;
      i.o = i.x;
      return i;
    };
    const vrai = faire(), reflet = faire();
    reflet.scale.y = -reflet.ky;
    return { vrai, reflet };
  };
  const pointes = [await pointe(Math.min(V * .46, 380), 30, 1, [[.1, 118], [.24, 142], [.37, 88], [.52, 54]]), await pointe(Math.min(V * .31, 300), 15, -1, [[.16, 96], [.33, 70], [.47, 40]])];
  await A.souffle(.7);

  // ---------- ce qui ne se voit que dans l'eau : une rivière d'étoiles, et une constellation de sept étoiles ----------
  const pente = grand ? .2 : .62;
  const axe = x => 520 - (x - V / 2) * pente + 60 * bruit(x * .006, 3); // le milieu de la rivière
  const dans = (x, y) => doux(95, 190, Math.hypot(x - V / 2 - lx, y - ly)) * Math.exp(-Math.pow((y - axe(x)) / (grand ? 105 : 92), 2)) * (.45 + 1.3 * borne(.45 + fbm(x * .008, y * .011 + 7, 3)));
  const riviere = image(await A.part('riviere', function* () {
  const vt = toile(V, HE, .8);
  yield* touchesG(vt.x, { z: [0, 150, V, HE], couv: 1.6, l: [14, 40], e: [6, 20], r, j: 8, ang: x => -Math.atan(pente) + bruit(x * .01, 2) * .5, coul: (x, y) => {
    const k = dans(x, y);
    return k < .1 ? 0 : [...entre([48, 84, 150], [214, 190, 170], borne(k * .7 - .15)), .085 * k];
  } });
  for (let i = 0; i < 420 + V * .9; i++) {
    const x = r() * V, y = 120 + r() * (HE - 130), k = dans(x, y);
    if (r() > .16 + k) continue;
    const g = Math.pow(r(), 5) * 1.9 + .7;
    vt.x.fillStyle = `rgba(${r() > .7 ? '255,222,170' : r() > .5 ? '190,214,255' : '255,250,236'},${.45 + r() * .55})`;
    vt.x.beginPath();
    vt.x.arc(x, y, g, 0, 7);
    vt.x.fill();
  }
  return vt;
  })); // peinte comme on la voit dans l'eau, donc déjà retournée
  const riviereTexture = riviere.texture;
  riviere.blendMode = 'add';
  secret.addChild(riviere);
  const vives = Array.from({ length: 16 }, () => {
    const y = 330 + r() * 440, s = sprite(HALO, (r() - .5) * V, y, 14 + r() * 12, 14 + r() * 12, r() > .5 ? 0xffe2b0 : 0xcfe0ff, 0, true);
    s.p = r() * 6.3;
    secret.addChild(s);
    return s;
  });
  // sept étoiles, aux couleurs des sept modes, reliées trait par trait
  const cx = grand ? Math.max(lx - 330, 260 - V / 2) : -30, ce = [[-168, 388], [-118, 436], [-58, 412], [0, 456], [66, 438], [112, 484], [176, 452]].map(([x, y]) => [cx + x * (grand ? 1.35 : 1.05), y]);
  const traits = ce.slice(1).map((p, i) => {
    const o = ce[i], l = Math.hypot(p[0] - o[0], p[1] - o[1]), s = new P.Sprite(TOUCHE);
    s.anchor.set(0, .5);
    s.position.set(...o);
    s.rotation = Math.atan2(p[1] - o[1], p[0] - o[0]);
    s.setSize(l, 7);
    s.tint = 0xf0cf96;
    s.blendMode = 'add';
    s.kx = s.scale.x;
    secret.addChild(s);
    return s;
  });
  const astres = ce.map((p, i) => {
    const c = num(entre(MODES[i], [255, 236, 200], .45)), a = sprite(HALO, ...p, 58, 58, c, 0, true), b = sprite(HALO, ...p, 15, 15, 0xffffff, 0, true);
    secret.addChild(a, b);
    return [a, b];
  });
  const dore = sprite(HALO, lx, ly, 420, 420, 0xfff0c8, 0, true); // la lune de l'eau, un peu plus douce que l'autre
  secret.addChild(dore);

  // ---------- la barque : quelqu'un d'assis, une lanterne à la proue ----------
  const bt = toile(210, 124, 1.5), bx = bt.x;
  bx.save();
  bx.beginPath();
  bx.moveTo(4, 60);
  bx.quadraticCurveTo(28, 100, 72, 105);
  bx.lineTo(144, 105);
  bx.quadraticCurveTo(188, 99, 206, 54);
  bx.quadraticCurveTo(160, 83, 106, 83);
  bx.quadraticCurveTo(50, 83, 4, 60);
  bx.closePath();
  bx.clip();
  bx.fillStyle = '#1a100e';
  bx.fillRect(0, 0, 210, 124);
  touches(bx, { z: [0, 48, 210, 110], couv: 3, l: [18, 46], e: [1.6, 4], r, ang: a => (a - 104) * -.004, j: 9, coul: (a, b) => {
    const q = Math.exp(-Math.pow((a - 172) / 40, 2)), k = borne(1 - (b - 60) / 46);
    return [40 + 34 * k + 170 * q * k, 27 + 26 * k + 92 * q * k, 26 + 24 * k + 26 * q * k, .85];
  } });
  bx.restore();
  // la silhouette : un manteau, les genoux ramenés, la tête un peu penchée vers l'eau
  const manteau = () => {
    bx.beginPath();
    bx.moveTo(80, 88);
    bx.bezierCurveTo(82, 70, 87, 55, 97, 47);
    bx.bezierCurveTo(101, 43, 107, 43, 110, 47);
    bx.bezierCurveTo(116, 54, 118, 62, 127, 67);
    bx.bezierCurveTo(134, 71, 135, 80, 135, 88);
    bx.closePath();
  };
  bx.save();
  manteau();
  bx.fillStyle = '#17151d';
  bx.fill();
  bx.clip();
  touches(bx, { z: [78, 42, 136, 90], couv: 3, l: [10, 24], e: [2, 4.5], r, j: 6, ang: a => a > 112 ? .5 : 1.75, coul: (a, b) => {
    const k = borne((a - 96) / 34) * borne(1.25 - (b - 50) / 50);
    return [26 + 140 * k * k, 24 + 78 * k * k, 34 + 26 * k * k, .8];
  } });
  bx.restore();
  bx.fillStyle = '#17131a';
  bx.beginPath();
  bx.ellipse(106, 36.5, 7.4, 8.6, .22, 0, 7);
  bx.fill();
  bx.beginPath();
  bx.ellipse(99, 30, 4.6, 4, -.5, 0, 7); // le chignon
  bx.fill();
  bx.lineWidth = 1.6;
  bx.strokeStyle = 'rgba(232,160,96,.85)'; // la lanterne sur la joue et le genou
  bx.beginPath();
  bx.arc(105.5, 36.5, 7.6, -.75, .95);
  bx.stroke();
  bx.strokeStyle = 'rgba(170,196,196,.55)'; // la lune dans le dos
  bx.beginPath();
  bx.moveTo(81, 80);
  bx.bezierCurveTo(83, 68, 88, 55, 97, 47.5);
  bx.stroke();
  bx.strokeStyle = '#2a1a14';
  bx.lineWidth = 2.6;
  bx.beginPath();
  bx.moveTo(186, 74);
  bx.bezierCurveTo(190, 50, 186, 32, 170, 31);
  bx.stroke();
  bx.lineWidth = 1;
  bx.beginPath();
  bx.moveTo(170, 31);
  bx.lineTo(170, 38);
  bx.stroke();
  for (let i = 0; i < 6; i++) {
    bx.fillStyle = `rgb(${[255, 190 + i * 11, 96 + i * 24]})`;
    bx.beginPath();
    bx.ellipse(170, 47, 7.5 - i * 1.1, 9.5 - i * 1.3, 0, 0, 7);
    bx.fill();
  }
  bx.fillStyle = '#3a2216';
  bx.fillRect(166, 36.5, 8, 2.4);
  bx.fillRect(166, 55, 8, 2.4);
  const barque = () => {
    const b = boite(), l = sprite(HALO, 65, -55, 170, 170, 0xffa850, .7, true), f = sprite(HALO, 65, -55, 30, 34, 0xfff0c4, .8, true);
    b.addChild(image(bt, .5, 102 / 124), l, f);
    b.l = l;
    return b;
  };
  const b1 = barque(), b2 = barque(), reflets = boite(...pointes.map(p => p.reflet), b2), ombre = sprite(HALO, 0, 0, 230, 17, 0x02090c, .75);

  // ---------- le héron, rare et lent ----------
  const heron = boite(), ht = toile(180, 60, 1.3), hx = ht.x, at = toile(90, 120, 1.3), ax = at.x;
  hx.strokeStyle = '#7f8f90';
  hx.lineWidth = 1.8;
  for (const e of [0, 3]) {
    hx.beginPath();
    hx.moveTo(62, 33);
    hx.quadraticCurveTo(34, 36 + e, 6, 37 + e * 1.6);
    hx.stroke();
  }
  hx.fillStyle = '#dfe4d8';
  hx.beginPath();
  hx.moveTo(48, 33);
  hx.bezierCurveTo(66, 20, 100, 16, 120, 25);
  hx.bezierCurveTo(128, 34, 134, 34, 137, 26);
  hx.bezierCurveTo(139, 18, 148, 17, 154, 21);
  hx.lineTo(176, 26);
  hx.lineTo(153, 28);
  hx.bezierCurveTo(147, 28, 146, 33, 140, 38);
  hx.bezierCurveTo(130, 46, 112, 43, 98, 43);
  hx.bezierCurveTo(78, 44, 62, 39, 48, 33);
  hx.fill();
  hx.save();
  hx.clip();
  touches(hx, { z: [44, 14, 158, 48], couv: 2.4, l: [9, 22], e: [1.4, 3.4], r, j: 8, ang: () => .06, coul: (a, b) => entre([250, 246, 228], [112, 138, 150], borne((b - 20) / 24)) });
  hx.restore();
  hx.strokeStyle = '#1b2830';
  hx.lineWidth = 2;
  hx.beginPath();
  hx.moveTo(152, 20.5);
  hx.quadraticCurveTo(142, 17, 130, 21); // la plume de nuque
  hx.stroke();
  // l'aile levée : le bras devant, les longues plumes derrière, sombres au bout
  const bord = [[60, 118], [70, 92], [74, 66], [62, 36], [40, 5]];
  for (let i = 0; i < 74; i++) {
    const k = i / 73, q = (1 - k) * 3.999, n = Math.floor(q), [x0, y0] = entre([...bord[n], 0], [...bord[n + 1], 0], q - n);
    const l = mele(46, 30, 1 - k) * (.94 + r() * .08), g = mele(2.75, 4.12, 1 - k), x1 = x0 + Math.cos(g) * l, y1 = y0 - Math.sin(g) * l * -1;
    const c = entre([246, 243, 228], [150, 172, 180], r() * .7);
    ax.strokeStyle = `rgb(${c.map(Math.round)})`;
    ax.lineWidth = 4.6;
    ax.beginPath();
    ax.moveTo(x0, y0);
    ax.quadraticCurveTo(mele(x0, x1, .5) + 2, mele(y0, y1, .5) - 3, x1, y1);
    ax.stroke();
    ax.strokeStyle = `rgba(38,54,68,${mele(.75, .1, k)})`;
    ax.lineWidth = 3;
    ax.beginPath();
    ax.moveTo(mele(x0, x1, .72), mele(y0, y1, .72));
    ax.lineTo(x1, y1);
    ax.stroke();
  }
  const aile = (x, c) => {
    const s = image(at, .52, .98);
    s.position.set(x, -4);
    s.tint = c;
    s.ky = s.scale.y;
    return s;
  };
  const loin = aile(8, 0x8ea4b2), pres = aile(0, 0xffffff);
  heron.addChild(loin, image(ht, .5, .5), pres);
  heron.visible = false;
  terre.addChild(heron);
  await A.souffle(.85);

  // ---------- l'eau ----------
  const rides = new Float32Array(24);
  for (let i = 0; i < 6; i++) rides[i * 4 + 2] = 99;
  let u = null, rt = null;
  const eau = boite(), bandes = [];
  monde.addChild(ciel, terre, eau);
  if (gpu) {
    const n = 256, bc = document.createElement('canvas'), brut = A.texBruit(n);
    bc.width = bc.height = n;
    const q = bc.getContext('2d'), d = q.createImageData(n, n);
    d.data.set(brut);
    for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255;
    q.putImageData(d, 0, 0);
    const bs = P.Texture.from(bc).source;
    bs.addressMode = 'repeat';
    bs.scaleMode = 'linear';
    u = new P.UniformGroup({ uTaille: { value: new Float32Array([1, 1]), type: 'vec2<f32>' }, uMes: { value: new Float32Array([V / 450, HE / 450]), type: 'vec2<f32>' }, uT: { value: 0, type: 'f32' }, uCalme: { value: 0, type: 'f32' }, uRonds: { value: rides, type: 'vec4<f32>', size: 6 } });
    const F = P.Filter.from({ gl: { vertex: P.defaultFilterVert, fragment: EAU }, resources: { u, uBruit: bs } });
    F.resolution = 'inherit';
    const s = new P.Sprite();
    s.filters = [F];
    s.f = F;
    s.b = bs;
    bandes.push(s);
  } else for (let y = -1; y < HE;) { // sans carte graphique : un reflet entier dessous, et des bandes que l'eau agitée fait glisser
    const s = new P.Sprite();
    s.entier = y < 0;
    s.y0 = Math.max(0, y);
    s.h = s.entier ? HE : Math.min(HE - y, 4 + y * .014);
    y = s.entier ? 0 : y + s.h;
    bandes.push(s);
  }
  eau.addChild(...bandes);
  if (!gpu) { // l'eau est un peu plus sombre que le ciel : un simple voile peint
    const t = toile(16, HE), g = t.x.createLinearGradient(0, 0, 0, HE);
    g.addColorStop(0, 'rgba(6,24,32,.5)');
    g.addColorStop(.02, 'rgba(6,24,32,.16)');
    g.addColorStop(1, 'rgba(6,24,32,.4)');
    t.x.fillStyle = g;
    t.x.fillRect(0, 0, 16, HE);
    const s = image(t);
    s.setSize(V + 8, HE);
    eau.addChild(s);
  }
  pointes.forEach(p => monde.addChild(p.vrai));
  // les éclats de lune, tant que l'eau bouge
  const eclats = Array.from({ length: 34 }, () => {
    const y = Math.pow(r(), .8), s = sprite(TOUCHE, 0, 0, 20 + 60 * y * r() + 14, 5 + 6 * y, 0xffe2ac, 0, true);
    s.o = [(r() - .5) * (24 + 110 * y), 14 + y * 400, r() * 6.3, .8 + r() * 1.8];
    monde.addChild(s);
    return s;
  });
  // la respiration : des touches de lumière posées sur l'eau autour de la barque, qui s'ouvrent et se referment
  const nappe = sprite(HALO, 0, 0, 100, 100, 0xffc27a, 0, true), petales = [];
  monde.addChild(nappe);
  for (let a = 0; a < 3; a++) for (let i = 0; i < 13 + a * 5; i++) {
    const s = sprite(TOUCHE, 0, 0, 34 + r() * 26, 5 + r() * 4, a > 1 ? 0xffd79a : 0xffb468, 0, true);
    s.o = [(i + r() * .5) / (13 + a * 5) * 6.283, .48 + a * .27 + r() * .06, r() * 6.3, a];
    petales.push(s);
    monde.addChild(s);
  }
  const sousDoigt = sprite(HALO, 0, 0, 170, 90, 0xffe0ac, 0, true);
  const anneaux = Array.from({ length: 9 }, () => {
    const s = sprite(ANNEAU, 0, 0, 100, 34, 0xffe9bc, 0, true);
    s.n = 99;
    s.z = 1;
    s.f = .5;
    monde.addChild(s);
    return s;
  });
  monde.addChild(sousDoigt, ombre, b1);
  // les lucioles : elles volent près des rives, et se posent quand l'eau est lisse
  const lucioles = Array.from({ length: 13 }, (_, i) => {
    const c = i % 2 ? 1 : -1, k = .55 + r() * .6, col = [0xffc46a, 0xff9d5c, 0xffe3b0][i % 3];
    const s = sprite(HALO, 0, 0, 17 * k, 17 * k, col, 0, true), q = sprite(HALO, 0, 0, 22 * k, 9 * k, col, 0, true);
    s.q = q;
    s.vol = [c * V * (.2 + r() * .28), 90 + r() * 300, r() * 6.3, .3 + r() * .5];
    const a = i / 13 * 6.283 + r() * .3, d = .75 + r() * .6;
    s.pose = [Math.cos(a) * Math.min(V * .33, 300) * d, 300 + Math.sin(a) * 130 * d];
    if (Math.hypot(s.pose[0] - lx, s.pose[1] - ly) < 115) s.pose[0] = lx - 125 - r() * 60; // aucune ne se pose sur la barque
    s.j = r() * .5;
    s.sur = false;
    monde.addChild(q, s);
    return s;
  });

  // ---------- les roseaux du bord ----------
  const rw = V + 160;
  const roseaux = image(await A.part('roseaux', function* () {
  const rs = toile(rw, 330);
  for (let i = 0; i < 120 + rw * .1; i++) {
    const c = r() > .5 ? 1 : -1, k = Math.pow(r(), 1.6), px = rw / 2 + c * (rw / 2 - k * Math.min(rw * .24, 330)), l = (70 + 210 * r()) * (1 - k * .75), p = (r() - .5) * 60, v = r(), x = rs.x;
    x.strokeStyle = `rgb(${entre([8, 22, 26], [44, 78, 74], v * v).map(Math.round)})`;
    x.lineWidth = 2 + r() * 3;
    x.beginPath();
    x.moveTo(px, 334);
    x.quadraticCurveTo(px + p * .1, 334 - l * .6, px + p, 334 - l);
    x.stroke();
    if (v < .72) continue;
    x.strokeStyle = '#4a3222';
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(px + p, 334 - l);
    x.lineTo(px + p * 1.08, 334 - l - 24);
    x.stroke();
    if (!(i & 15)) yield;
  }
  return rs;
  }), .5, 1);
  sc.addChild(monde, roseaux);

  // ---------- l'état du moment ----------
  let calme, vu, miroir, dessin, note, regard, vise, libre; // vu = le calme montré, qui suit l'autre en douceur
  let guide, sens, phase, pause, inspire, expire, depuis, tour; // la respiration : phase va de 0 à 1 (inspire) puis revient (expire)
  let doigt = null, ri = 0, ra = 0, vol, attend, bat = 0, tic = 0, temps = 0, peintA = -1;
  const place = { x: 0, y: 235, v: 0 }; // la barque
  function depart() {
    calme = vu = .3;
    miroir = dessin = note = phase = pause = depuis = tour = attend = 0;
    regard = vise = REPOS;
    libre = true;
    guide = false;
    sens = 0;
    inspire = 4;
    expire = 6;
    doigt = null;
    vol = -1;
    heron.visible = false;
    place.x = -V * .2;
    place.v = 0;
    eclat.n = 9;
  }
  depart();

  // un rond dans l'eau : la ride dans le reflet, et deux ou trois cercles peints
  function rond(x, y, force, cercles = 3) {
    rides.set([(x + V / 2) / 450, y / 450, 0, force], ri * 4);
    ri = (ri + 1) % 6;
    for (let j = 0; j < cercles; j++) {
      const s = anneaux[ra];
      ra = (ra + 1) % 9;
      s.position.set(x, y);
      s.n = -j * .4;
      s.z = (.3 + y / 520) * (cercles > 1 ? 1 : .55);
      s.f = .5 * force;
    }
  }
  function souffleVers(s) {
    if (sens === s) return;
    sens = s;
    depuis = 0;
    pause = 0;
    if (s > 0) son([-7, -5, -3][tour++ % 3], .42);
    else son([-12, -14, -10][tour % 3], .5);
  }
  function respire(dt) {
    depuis += dt;
    if (doigt && !doigt.long && !doigt.glisse && doigt.t > .35) { // le doigt reste posé : c'est une inspiration
      doigt.long = true;
      sens = 0;
      souffleVers(1);
    }
    if (sens > 0) phase = Math.min(1, phase + dt / inspire);
    if (sens < 0) phase = Math.max(0, phase - dt / expire);
    if (doigt && doigt.long) return;
    if (sens > 0 && phase >= 1 && (pause += dt) > .5) {
      souffleVers(-1);
      rond(place.x, place.y, .16, 0);
    } else if (sens < 0 && phase <= 0) {
      if (!guide) sens = 0;
      else if ((pause += dt) > .7) souffleVers(1);
    }
  }
  // la barque dérive ; quand l'eau est lisse, elle vient se poser au milieu de la lune
  function barqueAvance(t, dt, but) {
    const appelle = vu > .8, vit = appelle ? borne((but - place.x) * .35, -24, 24) : V < 900 ? borne((Math.sin(t * .045 - .9) * V * .24 - place.x) * .3, -9, 9) : (V + 260) * .014; // sur un écran étroit, elle va et vient sans sortir de l'image
    place.v += (vit - place.v) * (1 - Math.exp(-dt * .9));
    place.x += place.v * dt;
    if (place.x > V / 2 + 130) place.x = -V / 2 - 130;
    const fond2 = appelle ? ly + 1 : 228 + Math.sin(place.x * .008) * 14;
    place.y += (fond2 - place.y) * (1 - Math.exp(-dt * .28));
  }
  function heronVole(t, dt) {
    attend = miroir >= 1 ? attend + dt : 0;
    if (vol < 0 && attend > 24) {
      vol = 0;
      attend = -200; // et puis plus rien pendant longtemps
    }
    if (vol < 0) return;
    vol += dt / 42;
    if (vol >= 1) {
      vol = -1;
      heron.visible = false;
      return;
    }
    heron.visible = true;
    const e = vol, plane = doux(-.2, .5, Math.sin(vol * 42 * .42)); // il bat trois ou quatre fois, puis il plane
    bat += dt * 2.5 * plane;
    const b = mele(.42, Math.cos(bat), plane);
    heron.position.set(mele(-V / 2 - 130, V / 2 + 130, e), -(mele(430, 345, e) + Math.sin(e * 3.14) * 28 + Math.sin(bat) * 3 * plane));
    heron.scale.set(grand ? .95 : .8);
    heron.rotation = .05;
    pres.scale.y = pres.ky * (b > 0 ? b : b * .7);
    loin.scale.y = loin.ky * (b > 0 ? b * .9 : b * .55);
  }

  return {
    racine: sc,
    lecon: () => guide ? '' : 'lac',
    astuce() {
      if (guide) return 'Suis la lumière autour de la barque, ou ton propre doigt.';
      if (doigt && doigt.long) return 'Relâche quand tu veux expirer.';
      if (miroir > .3 && vu > .88) return regard > 400 ? 'Glisse vers le haut pour regarder l’eau.' : '';
      return 'Garde le doigt posé pour inspirer, relâche pour expirer.';
    },
    etat() {
      if (sens > 0) return 'Inspire.';
      if (sens < 0) return 'Expire.';
      if (miroir > .3 && vu > .88) return 'L’eau est un miroir.';
      if (vu > .66) return 'L’eau est presque lisse.';
      return vu > .25 ? 'L’eau s’apaise.' : 'L’eau bouge.';
    },
    boutons() {
      return guide ? [{ nom: 'Rester là', fait() {
        guide = false;
        if (sens > 0) souffleVers(-1);
      } }] : [{ nom: 'Respirer avec le lac', fait() {
        guide = true;
        libre = true;
        if (!sens) souffleVers(1);
      } }];
    },
    arrive: depart,
    taille() {
      tic = 0;
      if (rt) {
        bandes.forEach(s => { s.texture = P.Texture.EMPTY; });
        rt.destroy(true);
      }
      const L = Math.ceil(A.V), re = gpu ? Math.max(.5, A.S * .8) : Math.max(.4, A.S * .6);
      rt = P.RenderTexture.create({ width: L, height: HE, resolution: re });
      bandes.forEach(s => {
        if (gpu) s.texture = rt;
        else s.texture = new P.Texture({ source: rt.source, frame: new P.Rectangle(0, s.y0, L, s.h) });
        s.setSize(L, gpu ? HE : s.h + .6);
        s.position.set(-A.V / 2, gpu ? 0 : s.y0 - 1);
      });
      if (gpu) u.uniforms.uTaille.set([L * A.H / 1000, HE * A.H / 1000]);
    },
    image(t, dt, i) {
      temps = t;
      if (doigt) doigt.t += dt;
      respire(dt);
      // le calme : seul, il vient en une minute ; en respirant, en deux ou trois souffles
      calme = Math.min(1, calme + dt * (sens ? 1 / 27 : 1 / 60));
      vu += (calme - vu) * (1 - Math.exp(-dt * 1.6));
      miroir = borne(miroir + (vu > .95 ? dt / 7 : vu < .88 ? -dt / 2.5 : 0));
      const lisse = doux(.45, 1, vu), souffle = phase * phase * (3 - 2 * phase);
      // le regard : la main d'abord ; sinon il descend de lui-même vers l'eau quand elle devient miroir
      if (libre) vise += ((miroir > .3 ? VERS_EAU : REPOS) - vise) * (1 - Math.exp(-dt * .3));
      regard += (vise - regard) * (1 - Math.exp(-dt * (libre ? 1.2 : 9)));
      monde.y = regard;
      const px = -i.x * 22;
      fond.x = px * .1;
      lune.x = halo.x = cendre.x = dore.x = lx + px * .15;
      couches.forEach(c => { c.x = px * c.d; });
      foret.x = px * .8;
      pointes.forEach(p => { p.vrai.x = p.reflet.x = p.vrai.o + px; });
      roseaux.x = px * 1.7;
      roseaux.y = 1012 + (REPOS - regard) * .2;
      roseaux.skew.x = Math.sin(t * .6) * .02;
      brumes.forEach(s => {
        s.x = s.o + Math.sin(t * .06 + s.v * 9) * 120 * Math.sign(s.v);
        s.alpha = s.a * (.8 + .45 * souffle);
      });
      if (eclat.n < 5) {
        eclat.n += dt;
        eclat.alpha = Math.max(0, Math.min(1, eclat.n * 3) * (1 - eclat.n / 5)) * (.8 + .2 * Math.sin(eclat.n * 9));
      } else eclat.alpha = 0;

      // ce que seule l'eau montre
      riviere.x = px * .1;
      riviere.alpha = lisse * lisse * .95;
      vives.forEach(s => { s.alpha = lisse * (.35 + .6 * Math.max(0, Math.sin(t * .9 + s.p))); });
      dore.alpha = .1 * miroir + .1 * souffle;
      if (miroir > .6) dessin = Math.min(8, dessin + dt * .42);
      else if (lisse < .05) dessin = note = 0;
      if (dessin > note && note < 7 && miroir > .6) son([-7, -5, -3, 0, -3, 2, 0][note++], .2);
      const parait = doux(.6, .95, vu);
      traits.forEach((s, j) => {
        const k = doux(0, 1, dessin - j - .35);
        s.scale.x = s.kx * Math.max(.001, k);
        s.alpha = parait * .62 * Math.min(1, k * 3);
      });
      astres.forEach(([a, b], j) => {
        const k = doux(0, .6, dessin - j) * parait;
        a.alpha = k * (.62 + .22 * Math.sin(t * 1.1 + j * 1.7));
        b.alpha = k;
      });

      // la barque et sa lumière
      barqueAvance(t, dt, lune.x);
      const k = (grand ? 1.02 : .84) * (.7 + .3 * place.y / ly), bouge = 1 - .75 * vu, roulis = Math.sin(t * .6) * .035 * bouge, by = place.y + Math.sin(t * .8) * 2.4 * bouge - 2.5 * souffle;
      b1.position.set(place.x, by);
      b1.rotation = roulis;
      b1.scale.set(k);
      b2.position.set(place.x, by + 1);
      b2.scale.set(k, -k);
      b2.rotation = -roulis;
      ombre.position.set(place.x, by + 2);
      ombre.scale.set(ombre.kx * k, ombre.ky * k);
      b1.l.alpha = b2.l.alpha = .5 - .24 * miroir + .32 * souffle + .05 * Math.sin(t * 4.1) + .03 * Math.sin(t * 9.3);
      const ray = (40 + 165 * souffle) * (grand ? 1.25 : 1);
      nappe.position.set(place.x, by + 6);
      nappe.scale.set(ray * 2.5 / 128, ray * .8 / 128);
      nappe.alpha = .46 * souffle;
      petales.forEach(s => {
        const [a, d, p, c] = s.o, q = ray * d, e = doux(c * .2, .5 + c * .22, souffle);
        s.position.set(place.x + Math.cos(a) * q * 1.12, by + 8 + Math.sin(a) * q * .34);
        s.rotation = Math.atan2(.34 * Math.cos(a), -1.12 * Math.sin(a));
        s.scale.set(s.kx * (.35 + .85 * souffle) * Math.hypot(.34 * Math.cos(a), Math.sin(a)), s.ky * .8);
        s.alpha = e * (.3 + .14 * Math.sin(t * 1.3 + p)) * (.75 + .25 * Math.sin(a));
      });
      if (doigt && doigt.long) sousDoigt.position.set(doigt.x, doigt.y);
      sousDoigt.alpha += ((doigt && doigt.long ? .22 + .3 * souffle : 0) - sousDoigt.alpha) * (1 - Math.exp(-dt * 3));

      // la surface
      eclats.forEach(s => {
        s.position.set(lune.x * .96 + s.o[0] + Math.sin(t * .7 + s.o[2]) * 7, s.o[1]);
        s.alpha = Math.max(0, Math.sin(t * s.o[3] + s.o[2])) * .5 * (1 - doux(.15, .9, vu));
      });
      for (let j = 0; j < 6; j++) rides[j * 4 + 2] += dt;
      anneaux.forEach(s => {
        s.n += dt;
        if (s.n < 0 || s.n > 4) {
          s.alpha = 0;
          return;
        }
        const e = 1 - Math.exp(-s.n * .7);
        s.scale.set(s.kx * (.3 + e * 4.4) * s.z, s.ky * (.3 + e * 4.4) * s.z);
        s.alpha = s.f * (1 - s.n / 4);
      });
      lucioles.forEach(s => {
        const [x, y, p, v] = s.vol, k = doux(s.j, s.j + .5, miroir), a = 1 - k;
        s.position.set(mele(x + Math.sin(t * v + p) * 16, s.pose[0], k), mele(y + Math.cos(t * v * .8 + p * 2) * 10, s.pose[1], k) - Math.sin(k * 3.14) * 46);
        s.alpha = mele(.25 + .6 * Math.max(0, Math.sin(t * v * 1.7 + p * 3)), .7 + .25 * Math.sin(t * .9 + p), k);
        s.q.position.set(s.x, mele(s.y + 60, s.pose[1] + 7, k));
        s.q.alpha = s.alpha * k * .55 * (1 - a * .5);
        if (k > .98 && !s.sur) {
          s.sur = true;
          if (s.j > .1) rond(s.x, s.pose[1], .22, 1);
        }
        if (k < .5) s.sur = false;
      });
      heronVole(t, dt);
      if (gpu) {
        u.uniforms.uT = t;
        u.uniforms.uCalme = vu;
      } else bandes.forEach(s => {
        if (s.entier) return;
        const g = 1 - doux(0, 1, vu), q = s.y0;
        s.x = -A.V / 2 + (Math.sin(q * .11 - t * 1.6) + .7 * Math.sin(q * .043 + t * .9)) * (2 + q * .035) * g;
        s.alpha = 1 - g * .5 * (.5 + .5 * Math.sin(q * .19 + t * 1.3));
      });
    },
    // le reflet : le monde retourné, avec entre le ciel et les montagnes ce que seule l'eau montre
    // une image sur deux suffit (le reflet bouge lentement, les rides, elles, avancent à chaque image)
    avant() {
      if (tic++ % 2 && Math.abs(temps - peintA) < .05) return;
      peintA = temps;
      const L = A.V / 2, haut = new P.Matrix(1, 0, 0, -1, L, 0), bas = new P.Matrix(1, 0, 0, 1, L, 0);
      A.R.render({ container: ciel, target: rt, transform: haut, clear: true });
      A.R.render({ container: secret, target: rt, transform: bas, clear: false });
      A.R.render({ container: terre, target: rt, transform: haut, clear: false });
      A.R.render({ container: reflets, target: rt, transform: bas, clear: false });
    },
    touche(x, y) {
      const X = x * V / 2, Y = (1 - y) * 500 - regard;
      doigt = { x: X, y: Y, t: 0, bouge: 0, long: false, glisse: false };
      if (Y > 6) rond(X, Math.max(Y, 20), .3, 1);
    },
    glisse(dx, dy) {
      if (!doigt || doigt.long) return;
      doigt.bouge += Math.abs(dy) + Math.abs(dx) * .5;
      if (doigt.bouge < 14) return;
      doigt.glisse = true;
      libre = false;
      vise = borne(vise + dy, 1002 - HE, VERS_CIEL);
    },
    relache() {
      const d = doigt;
      doigt = null;
      if (!d || d.glisse) return;
      if (d.long) { // on garde son rythme pour la suite
        inspire = borne(mele(inspire, d.t, .5), 2.5, 7);
        expire = inspire * 1.5;
        souffleVers(-1);
        return;
      }
      if (d.y > 6) {
        rond(d.x, Math.max(d.y, 20), 1);
        calme = Math.max(0, calme - .24);
        son(Math.round((d.x / V + .5) * 7) - 5, .5);
      } else { // une étoile s'allume, et l'eau la rend
        eclat.position.set(d.x, d.y);
        eclat.n = 0;
        son(7, .22);
      }
    },
    // ce qui n'est pas posé sur la scène ne se libère pas seul
    ferme() {
      for (const c of [secret, reflets]) c.destroy({ children: true });
      riviereTexture.destroy(true);
      if (rt) rt.destroy(true);
      if (gpu) {
        bandes[0].texture = P.Texture.EMPTY;
        bandes[0].b.destroy();
      }
    }
  };
};
}
