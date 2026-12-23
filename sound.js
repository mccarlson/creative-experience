// The river, the clock, the rain, and the tune they used to play before the tides.
window.QSOUND = (function () {
  let A, out, river, rain, on = false, next = 0, step = 0, timer, get;
  const f = n => 220 * Math.pow(2, n / 12);
  const TUNE = [0, 7, 9, 7, 4, null, 2, 4, 0, null, null, 7, 12, 11, 7, 9, null, 4, 7, 2, null, null, 0, 4, 2, -3, 0, null, null, null, null, null];
  function noise(cut, q) { const b = A.createBuffer(1, A.sampleRate * 4, A.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; d[i] = l * 9; } const s = A.createBufferSource(), k = A.createBiquadFilter(), g = A.createGain(); s.buffer = b; s.loop = true; k.type = 'bandpass'; k.frequency.value = cut; k.Q.value = q; g.gain.value = 0; s.connect(k).connect(g).connect(out); s.start(); return g; }
  function tone(hz, t, len, vol, type = 'sine') { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .05); }
  function pluck(n, t, v) { tone(f(n), t, 2.6, v); tone(f(n) * 2.001, t, 1.3, v * .3, 'triangle'); tone(f(n - 12), t, 3.2, v * .35); }
  function bell(k) { if (!on) return; const t0 = A.currentTime + .05; for (let i = 0; i < Math.min(k, 12); i++) for (const [m, v, l] of [[1, .13, 4], [2, .07, 3], [2.4, .06, 2.4], [3, .035, 1.6], [4.5, .02, .9]]) tone(147 * m, t0 + i * 1.5, l, v); }
  function run() {
    if (!on) return; const s = get(); river.gain.setTargetAtTime(.10 + .10 * Math.abs(s.flow), A.currentTime, 1); rain.gain.setTargetAtTime(s.rain ? .28 : 0, A.currentTime, 1.5);
    while (next < A.currentTime + .6) { const n = TUNE[step % TUNE.length], pass = Math.floor(step / TUNE.length); if (n !== null && (s.spare || pass % 2 === 0)) pluck(n + (s.night ? 0 : 5), next, s.spare ? .11 : .07); if (s.stopped !== true && step % 1 === 0) tone(step % 2 ? 1900 : 1500, next, .03, .006, 'square'); next += s.night ? .74 : .62; step++; }
  }
  return {
    bell, toggle(state) {
      if (!A) { A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createGain(); out.gain.value = 0; const c = A.createDynamicsCompressor(); out.connect(c).connect(A.destination); river = noise(420, .5); rain = noise(2600, .4); }
      get = state; on = !on; if (on) { A.resume(); next = A.currentTime + .3; step = 0; timer = setInterval(run, 200); run(); } else clearInterval(timer);
      out.gain.setTargetAtTime(on ? .9 : 0, A.currentTime, .3); return on;
    }
  };
})();
