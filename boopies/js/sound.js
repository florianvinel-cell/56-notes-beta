/* WebAudio synth only; the context is created at the first gesture. */
(function () {
  'use strict';
  var B = window.B = window.B || {};
  var ac = null, out = null, noiseBuf = null;
  var S = B.sound = { muted: !!B.store.get('muted', false) };

  S.unlock = function () {
    try {
      if (!ac) {
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        ac = new AC();
        var lim = ac.createDynamicsCompressor();
        lim.threshold.value = -12; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .2;
        out = ac.createGain(); out.gain.value = S.muted ? 0 : .55;
        out.connect(lim); lim.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate);
        var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
  };
  S.setMuted = function (m) { S.muted = m; B.store.set('muted', m); if (out) out.gain.value = m ? 0 : .55; };

  function env(g, t, peak, a, d) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  function tone(type, f0, f1, at, a, d, peak) {
    if (!ac || S.muted) return;
    var t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + a + d);
    env(g, t, peak, a, d); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + .02);
  }
  function noise(at, d, peak, freq, q) {
    if (!ac || S.muted) return;
    var t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    env(g, t, peak, .001, d); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + d + .03);
  }
  var PENTA = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
  S.clac = function (far) {
    [0, .018].forEach(function (at, i) { noise(at, .022, i ? .6 : .9, i ? 2300 : 3200, 1.4); tone('triangle', i ? 900 : 1250, 500, at, .001, .03, .35); });
    var f = PENTA[Math.min(PENTA.length - 1, Math.floor((far || 0) * PENTA.length))];
    tone('sine', f, f, .025, .008, .7, .32); tone('sine', f * 3.9, f * 3.9, .025, .002, .12, .05);
    if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) { try { navigator.vibrate(12); } catch (e) { /* ignore */ } }
  };
  S.pop = function () { tone('sine', 190, 520, 0, .004, .08, .4); noise(0, .02, .25, 1500, 1); };
  S.squeak = function () { tone('sine', 880, 1500, 0, .01, .09, .14); tone('sine', 1100, 900, .09, .01, .08, .1); };
  S.boing = function () { tone('sine', 240, 120, 0, .005, .18, .3); tone('triangle', 360, 190, .01, .005, .14, .1); };
  S.munch = function () { [0, .09, .19].forEach(function (at) { noise(at, .05, .4, 900 + Math.random() * 500, 1.2); }); tone('sine', 330, 392, .22, .01, .15, .14); };
  S.beurk = function () { tone('triangle', 230, 160, 0, .02, .16, .2); tone('triangle', 215, 140, .12, .02, .14, .14); };
  S.tick = function () { noise(0, .018, .35, 4200, 3); };
  S.win = function () { [523.3, 659.3, 784, 1046.5].forEach(function (f, i) { tone('sine', f, f, i * .11, .01, .5, .22); }); };
})();
