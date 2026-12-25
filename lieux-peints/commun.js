// Ce que les deux styles partagent : le hasard, le bruit, la lune du soir, les sons, l'arbre.
const Commun = (() => {
  const hasard = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const borne = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mele = (a, b, t) => a + (b - a) * t;
  const doux = (a, b, v) => { const t = borne((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  // bruit de Perlin en 2D, répétable tous les « per »
  const P = new Uint8Array(512), GX = new Float32Array(256), GY = new Float32Array(256);
  { const r = hasard(56), p = [...Array(256).keys()];
    for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) P[i] = p[i & 255];
    for (let i = 0; i < 256; i++) { const a = r() * 6.2832; GX[i] = Math.cos(a); GY[i] = Math.sin(a); } }
  const bruit = (x, y, per = 256) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, m = v => ((v % per) + per) % per & 255;
    const x0 = m(xi), x1 = m(xi + 1), y0 = m(yi), y1 = m(yi + 1);
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    const g = (a, b, dx, dy) => { const h = P[P[a] + b]; return GX[h] * dx + GY[h] * dy; };
    return mele(mele(g(x0, y0, xf, yf), g(x1, y0, xf - 1, yf), u), mele(g(x0, y1, xf, yf - 1), g(x1, y1, xf - 1, yf - 1), u), v) * 1.41;
  };
  const fbm = (x, y, o = 4, per = 256) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * bruit(x * f, y * f, per * f); a *= .5; f *= 2; } return s; };
  const crete = (x, y, o = 4) => { let s = 0, a = .55, f = 1; for (let i = 0; i < o; i++) { s += a * (1 - Math.abs(bruit(x * f + i * 7.3, y * f)) * 1.9); a *= .47; f *= 2.05; } return s; };

  // une texture de bruit qui se répète : quatre bruits différents, un par couleur
  const texBruit = (n = 256) => { const d = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let c = 0; c < 4; c++)
      d[(y * n + x) * 4 + c] = 255 * borne(.5 + .85 * fbm(x / n * 8 + c * 0, y / n * 8 + c * 64, 4, 8));
    return d; };

  // la vraie lune : 0 nouvelle, 0,5 pleine
  const phaseLune = (d = new Date()) => { const j = (d.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588; return j - Math.floor(j); };

  // le son : la voix douce de l'app (sinus et triangle un peu désaccordé, filtre, écho)
  let ac = null, bus = null, muet = false, voix = null; // voix : dans l'app, c'est elle qui joue les notes
  const son = (degre = 0, force = 1) => {
    if (muet) return;
    if (voix) { try { voix(degre, force); } catch (e) { /* le son n'est jamais indispensable */ } return; }
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); bus = ac.createGain(); bus.gain.value = .5;
        const e = ac.createDelay(1), f = ac.createGain(), l = ac.createBiquadFilter(); e.delayTime.value = .3; f.gain.value = .36; l.type = 'lowpass'; l.frequency.value = 1700;
        bus.connect(ac.destination); bus.connect(e); e.connect(l); l.connect(f); f.connect(e); l.connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume();
      const g = [0, 2, 3, 5, 7, 9, 10], n = 62 + g[((degre % 7) + 7) % 7] + 12 * Math.floor(degre / 7), hz = 440 * 2 ** ((n - 69) / 12), t = ac.currentTime + .01;
      const v = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(2200, t); f.frequency.exponentialRampToValueAtTime(500, t + 1.8);
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.2 * force, t + .025); v.gain.exponentialRampToValueAtTime(.0004, t + 2.4); f.connect(v); v.connect(bus);
      [['sine', 1, 1], ['triangle', 1.004, .3]].forEach(([type, k, a]) => { const o = ac.createOscillator(), og = ac.createGain(); o.type = type; o.frequency.value = hz * k; og.gain.value = a; o.connect(og); og.connect(f); o.start(t); o.stop(t + 2.5); });
    } catch (e) { /* le son n'est jamais indispensable */ }
  };

  // un arbre seul, en silhouette
  const arbre = (c, x, y, h, graine, coul) => { const r = hasard(graine); c.strokeStyle = coul; c.lineCap = 'round';
    const br = (x, y, a, l, w, n) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; c.lineWidth = w; c.beginPath(); c.moveTo(x, y);
      c.quadraticCurveTo(x + Math.cos(a - .25) * l * .5, y + Math.sin(a - .25) * l * .5, x2, y2); c.stroke();
      if (n > 0) { const k = n > 3 ? 2 : 2 + (r() > .55 ? 1 : 0); for (let i = 0; i < k; i++) br(x2, y2, a + (i - (k - 1) / 2) * (.55 + r() * .35) + (r() - .5) * .35 + .05, l * (.68 + r() * .16), w * .66, n - 1); } };
    br(x, y, -Math.PI / 2 - .08, h * .27, h * .042, 7); };

  const MODES = [[79, 176, 168], [184, 66, 66], [148, 104, 204], [92, 112, 206], [226, 160, 78], [92, 190, 214], [238, 200, 122]]; // les couleurs des modes de l'app
  return { hasard, borne, mele, doux, bruit, fbm, crete, texBruit, phaseLune, son, arbre, MODES, coupe: m => { muet = m; }, branche: f => { voix = f; } };
})();
