// Draws Quillet, at any minute, as a lino print. No images: it is all cut here.
(function () {
  const VW = 1000, VH = 1000, { PEOPLE } = TOWN;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (c, a) => a === undefined ? `rgb(${c.map(Math.round)})` : `rgba(${c.map(Math.round)},${a})`;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ramp = (x, a, b) => clamp((x - a) / (b - a));
  const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

  // The light, by clock minute: sky top, sky foot, what it does to colours, water, page ground.
  const NIGHT = ['#0d2229', '#1f4447', [.27, .4, .43], '#17383d', '#0e2428'];
  const LIGHT = [
    [0, ...NIGHT], [330, ...NIGHT],
    [385, '#31474f', '#8d8580', [.48, .52, .55], '#4c6266', '#152d31'],
    [410, '#6f8d96', '#f2b896', [.8, .73, .72], '#a08f8b', '#203a3d'],
    [480, '#96c0bd', '#f6dfbd', [1, .94, .86], '#84aaa2', '#1b4442'],
    [720, '#85bdbb', '#e4e8cf', [1, 1, .98], '#5d9a96', '#174341'],
    [810, '#85b6b4', '#e4e2c6', [1, .98, .94], '#5d9692', '#174341'],
    [845, '#6d878b', '#b3bdb6', [.72, .77, .78], '#54767a', '#1a3a3d'],
    [885, '#7c9599', '#d9cfb2', [.82, .82, .8], '#628688', '#1b3d3f'],
    [900, '#84b7ba', '#f3dcae', [1, .94, .82], '#6c9a98', '#1d4343'],
    [965, '#7fa0a8', '#f6c287', [1, .85, .67], '#8b9a94', '#26393f'],
    [1010, '#66648a', '#f38b66', [.86, .62, .56], '#b0736e', '#3a2539'],
    [1035, '#3f416a', '#b5637a', [.56, .47, .57], '#7a5a78', '#302139'],
    [1080, '#152c3f', '#3f4d66', [.35, .42, .5], '#26425a', '#152638'],
    [1160, ...NIGHT], [1440, ...NIGHT]];
  const K = LIGHT.map(k => k.map(v => typeof v === 'string' ? hex(v) : v));
  function lightAt(c) {
    let i = 0; while (i < K.length - 2 && c >= K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], t = clamp((c - a[0]) / (b[0] - a[0]));
    return { top: mix(a[1], b[1], t), foot: mix(a[2], b[2], t), tint: mix(a[3], b[3], t), water: mix(a[4], b[4], t), page: mix(a[5], b[5], t) };
  }
  const clock = e => e < 120 ? e : e - 60;              // the spare hour is minutes 120 to 179
  const tide = e => .5 + .5 * Math.cos((e - 60) / 745 * 2 * Math.PI); // 1 at high water
  const dark = c => clamp(Math.max(1 - ramp(c, 385, 425), ramp(c, 985, 1035), .75 * ramp(c, 835, 850) * (1 - ramp(c, 880, 893))));
  const fog = c => ramp(c, 270, 300) * (1 - ramp(c, 515, 536));

  // When each of them is asleep, in clock minutes (never during the spare hour, except June).
  const H = s => { const [h, m] = s.split(':'); return +h * 60 + +m; };
  const SLEEP = {
    IM: '0:00-1:30 14:02-17:29 19:30-24:00', OD: '2:10-5:20 22:02-24:00', NK: '3:01-7:35 22:30-24:00', FI: '2:58-5:46 22:06-24:00',
    HA: '2:58-3:07 3:40-4:20 22:06-23:22 23:24-24:00', MA: '2:15-4:14 4:15-6:00 22:16-23:21 23:23-23:57', WA: '2:09-3:50 3:51-4:28 4:29-4:52 20:58-24:00', JU: '7:30-15:26',
    LE: '2:34-10:50 23:41-24:00', BE: '2:00-7:04 21:50-24:00', RO: '2:25-9:28 21:56-23:58', GI: '4:36-12:20', PE: '2:26-5:14 5:16-6:20',
    CO: '2:47-6:19', TO: '2:25-7:30 23:09-24:00', SU: '2:56-5:36 5:59-7:17'
  };
  for (const k in SLEEP) SLEEP[k] = SLEEP[k].split(' ').map(r => r.split('-').map(H));
  const asleep = (w, e) => (e < 120 || e >= 180) && !!SLEEP[w] && SLEEP[w].some(([a, b]) => clock(e) >= a && clock(e) < b);

  // Where people are drawn when they are out, and whether a place has a roof.
  const SPOT = {
    CH: [508, 296], VI: [668, 330], FH: [838, 432], AL: [300, 436], LN: [206, 468], PI: [120, 540], T1: [272, 561], T2: [330, 561], T3: [388, 561], T4: [446, 561], TR: [540, 566],
    LB: [742, 566], HL: [872, 576], HW: [206, 668], RS: [206, 600], BK: [334, 668], SQ: [452, 684], LA: [608, 668], CF: [724, 668], BS: [560, 694],
    BY: [150, 762], QY: [388, 764], QC: [856, 764], FE: [620, 800], RV: [300, 850], FL: [700, 930]
  };
  const OUT = new Set(['AL', 'LN', 'PI', 'TR', 'SQ', 'BS', 'QY', 'FE', 'RV', 'FL']);

  // Ferry: 0 at the quay, 1 at the far landing. Crosses on the hour and half hour, with its own ideas in the afternoon.
  function ferry(c) {
    const leg = (a, b, t0) => a + (b - a) * ramp(c, t0, t0 + 4);
    if (c < 420 || c > 1056) return 0;
    if (c >= 600 && c < 660 || c >= 750 && c < 780) return 0;
    if (c >= 900 && c < 940) return c < 916 ? leg(0, 1, 910) : leg(1, 0, 916);
    if (c >= 940 && c < 1020) return c < 960 ? leg(0, 1, 942) : c < 1000 ? leg(1, 0, 988) : leg(0, 0, 0);
    if (c >= 1050) return c < 1053 ? ramp(c, 1050, 1052) * .5 : .5 * (1 - ramp(c, 1053, 1056));
    const m = c % 30; return m < 15 ? ramp(m, 0, 4) : 1 - ramp(m, 15, 19);
  }
  function bus(c, e) {
    const on = e < 185 || c >= 720 && c < 1136; if (!on) return null;
    const p = (c * 7 + 130) % 1500; return p < 750 ? { x: 110 + p, d: 1 } : { x: 110 + 1500 - p, d: -1 };
  }

  class Scene {
    constructor(cv) {
      this.cv = cv; this.g = cv.getContext('2d'); this.base = document.createElement('canvas'); this.bg = this.base.getContext('2d');
      this.fig = {}; this.key = ''; this.still = matchMedia('(prefers-reduced-motion: reduce)').matches; this.fit();
    }
    fit() {
      const r = this.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
      this.w = r.width; this.h = r.height; this.d = d;
      for (const c of [this.cv, this.base]) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); }
      this.s = Math.min(this.w / 940, this.h / 940); this.ox = (this.w - VW * this.s) / 2; this.oy = this.h - 990 * this.s;
      this.L = -this.ox / this.s - 5; this.R = (this.w - this.ox) / this.s + 5; this.T = -this.oy / this.s - 5; this.key = '';
    }
    at(px, py) { return [(px - this.ox) / this.s, (py - this.oy) / this.s]; }
    use(g) { g.setTransform(this.d * this.s, 0, 0, this.d * this.s, this.d * this.ox, this.d * this.oy); }
    col(h, a) { const c = hex(h), t = this.li.tint; return css([c[0] * t[0], c[1] * t[1], c[2] * t[2]], a); }

    // shapes
    poly(g, p, f) { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = f; g.fill(); }
    rect(g, x, y, w, h, f) { g.fillStyle = f; g.fillRect(x, y, w, h); }
    cuts(g, x, y, w, h, n, f, seed = 1) { // gouge marks: short strokes, a bit uneven
      g.fillStyle = f; for (let i = 0; i < n; i++) { const a = rnd(seed + i), b = rnd(seed * 3 + i * 7), l = 6 + 18 * rnd(seed + i * 5); g.fillRect(x + a * Math.max(0, w - l), y + b * h, Math.min(l, w), 1.5); }
    }
    hill(g, pts, f) { // smooth line through points, filled down
      g.beginPath(); g.moveTo(this.L, 1100); g.lineTo(this.L, pts[0][1]);
      pts.forEach((p, i) => { const q = pts[i + 1]; if (!q) return g.lineTo(p[0], p[1]); g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); });
      g.lineTo(this.R, pts[pts.length - 1][1]); g.lineTo(this.R, 1100); g.closePath(); g.fillStyle = f; g.fill();
    }
    win(g, x, y, w, h, on, warm = 1) {
      if (on && this.dk > .15) {
        const a = clamp(this.dk * 1.3); g.fillStyle = css(mix([255, 214, 122], [255, 178, 84], warm - 1), a); g.fillRect(x, y, w, h);
        this.lamps.push([x + w / 2, y + h / 2, Math.max(w, h)]);
      } else { g.fillStyle = this.col('#41595a'); g.fillRect(x, y, w, h); if (this.dk < .5) this.rect(g, x, y, w * .4, h * .45, this.col('#cfe3da', .55)); }
      g.fillStyle = this.col('#2a2a2c', .75); g.fillRect(x + w / 2 - .7, y, 1.4, h); g.fillRect(x, y + h * .45, w, 1.3);
    }
    house(g, o) { // light falls from the left; the right third is shade
      const { x, b, w, h, wall, roof, r = 26, gable, chim, door } = o, y = b - h;
      this.rect(g, x, y, w, h, this.col(wall)); this.rect(g, x + w * .72, y, w * .28, h, this.col('#2b2a35', .2));
      this.cuts(g, x + 3, y + 4, w - 6, h - 8, Math.round(w * h / 420), this.col('#fff4dc', .28), x);
      if (chim) { this.rect(g, x + w * chim, y - r - 12, 11, 24, this.col('#8a4a38')); this.rect(g, x + w * chim - 1.5, y - r - 14, 14, 4, this.col('#5b3029')); }
      if (gable) { this.poly(g, [[x, y], [x + w / 2, y - r * 1.5], [x + w, y]], this.col(wall)); this.poly(g, [[x + w / 2, y - r * 1.5], [x + w, y], [x + w * .72, y]], this.col('#2b2a35', .2));
        g.strokeStyle = this.col(roof); g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 5, y + 3); g.lineTo(x + w / 2, y - r * 1.5 - 1); g.lineTo(x + w + 5, y + 3); g.stroke(); }
      else { this.poly(g, [[x - 5, y + 2], [x + 7, y - r], [x + w - 7, y - r], [x + w + 5, y + 2]], this.col(roof));
        for (let i = 1; i < 4; i++) this.rect(g, x + 6 - i * 2, y - r + i * r / 4, w - 12 + i * 4, 1.4, this.col('#fff0d8', .22));
        this.rect(g, x - 5, y + 2, w + 10, 2.5, this.col('#231f27', .45)); }
      if (door) { this.rect(g, x + w * door[0] - 6, b - 24, 13, 24, this.col(door[1])); this.rect(g, x + w * door[0] + 3, b - 13, 2, 2, this.col('#ffe7a8')); }
    }
    sign(g, x, y, w, t, bg, fg, lit) {
      this.rect(g, x, y, w, 13, lit ? '#ffcf72' : this.col(bg)); g.fillStyle = lit ? '#3b1f1c' : this.col(fg); g.font = '700 9.5px Alegreya, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + w / 2, y + 7, w - 6);
      if (lit) this.lamps.push([x + w / 2, y + 6, 26]);
    }
    tree(g, x, y, s, f) { this.rect(g, x - 1.5 * s, y - 8 * s, 3 * s, 9 * s, this.col('#4a3a30')); g.fillStyle = this.col(f); g.beginPath(); g.ellipse(x, y - 18 * s, 9 * s, 13 * s, 0, 0, 7); g.fill(); g.fillStyle = this.col('#fff0c8', .3); for (let i = 0; i < 4; i++) g.fillRect(x - 6 * s + i * 2 * s, y - 26 * s + i * 5 * s, 5 * s, 1.4); }

    // everything that only changes with the minute
    paint(e, st) {
      const c = clock(e), g = this.bg, L = this.L, R = this.R, W = R - L; this.li = lightAt(c); this.dk = dark(c); this.lamps = [];
      const col = (h, a) => this.col(h, a), li = this.li, dk = this.dk, T = this.T;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); this.use(g);
      const sky = g.createLinearGradient(0, T, 0, 560); sky.addColorStop(0, css(li.top)); sky.addColorStop(1, css(li.foot)); this.rect(g, L, T, W, 1200 - T, sky);
      const cloud = ramp(c, 815, 850) * (1 - ramp(c, 895, 925));
      // stars
      const sa = clamp(dk * 1.6 - .6) * (1 - cloud); if (sa > 0) for (let i = 0; i < 90; i++) { const x = L + rnd(i) * W, y = T + rnd(i + 500) * (430 - T); g.fillStyle = `rgba(246,237,218,${sa * (.25 + .6 * rnd(i + 90))})`; g.fillRect(x, y, 2 + rnd(i + 7) * 1.4, 2); }
      // moon: high at midnight, down by dawn, up again after sunset. Sun likewise.
      const arc = (t, r, f, ring) => { if (t <= 0 || t >= 1) return; const x = R - 40 - t * (W - 80), y = 470 - Math.sin(t * Math.PI) * Math.min(400, 430 - T); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); return [x, y]; };
      const mt = e < 480 ? .5 + e / 480 * .5 * 1.02 : (c - 1036) / 810;
      const low = c > 1030 && c < 1110 ? 1 - ramp(c, 1036, 1110) : 0;
      const m = arc(mt, 30 + low * 12, css(mix([248, 238, 208], [255, 176, 104], low)));
      if (m) { g.fillStyle = 'rgba(120,120,100,.2)'; for (const [a, b, r] of [[-8, -6, 7], [9, 4, 5], [-3, 11, 4], [6, -12, 3]]) { g.beginPath(); g.arc(m[0] + a, m[1] + b, r, 0, 7); g.fill(); } }
      this.moon = m;
      const s = arc((c - 404) / 612, 34, css(mix([255, 243, 205], [255, 128, 82], clamp(ramp(c, 930, 1000) + 1 - ramp(c, 408, 450))), 1 - cloud * .95));
      if (s && cloud < .5) { g.strokeStyle = 'rgba(255,246,215,.35)'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + .1; g.beginPath(); g.moveTo(s[0] + Math.cos(a) * 44, s[1] + Math.sin(a) * 44); g.lineTo(s[0] + Math.cos(a) * (56 + 10 * (i % 2)), s[1] + Math.sin(a) * (56 + 10 * (i % 2))); g.stroke(); } }
      // sky cut in long strokes
      for (let i = 0; i < 46; i++) { const y = T + (440 - T) * (i / 46), x = L + rnd(i + 40) * W; g.fillStyle = `rgba(255,248,228,${.05 + .07 * (1 - dk)})`; g.fillRect(x, y, 60 + 180 * rnd(i + 80), 1.8); g.fillRect(x - 300 * rnd(i), y + 5, 40 + 60 * rnd(i + 3), 1.5); }
      if (cloud > 0) for (let i = 0; i < 9; i++) { const x = L + (i + rnd(i)) * W / 8, y = Math.max(T, 20) + 40 + 90 * rnd(i + 30); g.fillStyle = css(mix(li.top, [70, 84, 92], .55), cloud * .85); for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(x + j * 34 - 50, y + 12 * rnd(i + j), 48, 24 + 14 * rnd(j + i * 3), 0, 0, 7); g.fill(); } g.fillStyle = css(mix(li.foot, [255, 255, 255], .2), cloud * .4); g.fillRect(x - 70, y + 18, 120, 2); }
      if (!cloud || c > 890) if (dk < .6) for (let i = 0; i < 4; i++) { const x = L + ((i * 277 + c * .5) % (W + 240)) - 120, y = Math.max(T + 50, 60) + i * 38; g.fillStyle = css(mix(li.foot, [255, 250, 236], .6), .8 * (1 - dk)); for (let j = 0; j < 3; j++) { g.beginPath(); g.ellipse(x + j * 26, y - (j % 2) * 8, 30, 11, 0, 0, 7); g.fill(); } }
      const rb = ramp(c, 891, 893) * (1 - ramp(c, 896, 899)); if (rb > 0) ['#d9583b', '#f0923b', '#f3cf5e', '#6fa36a', '#4d86b8', '#7a62a0'].forEach((k, i) => { g.strokeStyle = css(hex(k), .75 * rb); g.lineWidth = 9; g.beginPath(); g.arc(440, 800, 560 - i * 9, Math.PI * 1.22, Math.PI * 1.98); g.stroke(); });

      // far country, then the hill in tiers
      this.hill(g, [[L, 470], [100, 430], [330, 452], [700, 440], [900, 400], [R, 430]], css(mix(li.foot, mix([80, 110, 100], [20, 40, 44], dk), .45)));
      this.hill(g, [[L, 540], [60, 500], [250, 380], [420, 300], [560, 292], [720, 316], [880, 400], [R, 470]], col('#7d8a4a'));
      this.cuts(g, 220, 330, 520, 190, 90, col('#e8dc9a', .4), 5);
      for (const [x, y, z, f] of [[404, 306, 1.5, '#b06a2f'], [430, 304, 1.1, '#c98a35'], [598, 300, 1.3, '#a5542f'], [742, 338, 1.4, '#8f7a34'], [765, 350, 1, '#bd7330'], [220, 428, 1.2, '#a5542f']]) this.tree(g, x, y, z, f);
      this.church(g, c, e);
      this.house(g, { x: 632, b: 332, w: 72, h: 44, wall: '#cdb58d', roof: '#5a5f66', r: 22, chim: .2, door: [.5, '#4f6f8a'] });
      const inn = (p, f) => st.home(p, f);
      this.win(g, 642, 298, 13, 15, inn('VI') || e >= 226 || e < 180); this.win(g, 681, 298, 13, 15, inn('VI', 1));
      // allotments
      this.poly(g, [[190, 452], [262, 374], [416, 380], [398, 456]], col('#6d6a3a'));
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const nine = r === 2 && k === 1, x = 254 - r * 17 + k * 38 + r * k * 1.5, y = 384 + r * 18; this.rect(g, x, y, 32, 12, col(nine ? (e >= 169 ? '#3a281f' : '#7f7748') : '#5a4430')); if (!nine) for (let i = 0; i < 5; i++) { g.fillStyle = col(['#7fa050', '#a4b45c', '#55763f'][(r + k) % 3]); g.beginPath(); g.arc(x + 4 + i * 6, y + 3, 3, 0, 7); g.fill(); } else if (e >= 169) for (let i = 0; i < 3; i++) this.rect(g, x + 2, y + 2 + i * 4, 28, 1.2, col('#8a6a50', .7)); }
      this.house(g, { x: 372, b: 436, w: 26, h: 20, wall: '#8a6a48', roof: '#4a4f45', r: 9 });
      g.strokeStyle = col('#4a3426'); g.lineWidth = 2.5; g.beginPath(); g.moveTo(232, 420); g.lineTo(232, 392); g.moveTo(222, 400); g.lineTo(242, 400); g.stroke(); this.rect(g, 226, 400, 12, 13, col('#35506e')); g.fillStyle = col('#d8b888'); g.beginPath(); g.arc(232, 390, 5, 0, 7); g.fill();
      // Fennel House
      this.house(g, { x: 770, b: 434, w: 150, h: 72, wall: '#d9c6a0', roof: '#9c4a35', r: 26, chim: .15, door: [.5, '#3f6a55'] });
      for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) { if (r === 1 && (k === 2 || k === 3)) continue; const id = r * 6 + k; this.win(g, 781 + k * 23, 370 + r * 29, 12, 16, id === 0 ? true : id === 7 ? inn('FH') : st.town(id + 200, 'care')); }
      // pitch (it is more of a kite)
      this.hill(g, [[L, 610], [80, 500], [190, 470], [330, 482], [520, 500], [700, 492], [860, 500], [R, 550]], col('#8b9450')); this.cuts(g, L, 520, W, 60, 60, col('#eee3a4', .35), 9);
      this.poly(g, [[58, 556], [92, 510], [204, 504], [196, 560]], col('#7da552')); g.strokeStyle = col('#fff8e4', .9); g.lineWidth = 2; g.beginPath(); g.moveTo(63, 553); g.lineTo(94, 513); g.lineTo(200, 507); g.lineTo(192, 557); g.closePath(); g.moveTo(147, 510); g.lineTo(128, 555); g.stroke();
      for (const [x, y] of [[64, 540], [186, 538]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 18); g.lineTo(x + 24, y - 18); g.lineTo(x + 24, y); g.stroke(); }
      // Tanner's Row: numbers one to eight
      this.rect(g, 236, 556, 480, 9, col('#a89a82'));
      ['#c9825c', '#d8b27c', '#b86a52', '#c7b59a', '#cf9a63', '#b87a68', '#d3bd90', '#c4785a'].forEach((w, i) => { const x = 246 + i * 58; this.house(g, { x, b: 558, w: 56, h: 56, wall: w, roof: i % 2 ? '#5b5a60' : '#7a3f34', r: 20, chim: .75, door: [.28, ['#3f7f7a', '#d9a13b', '#3f5a86', '#6f7a80', '#8a3f3f', '#4f7a4a', '#d2693c', '#53466f'][i]] });
        const p = 'T' + (i + 1), h = i < 4; this.win(g, x + 30, 510 - 2, 14, 15, h ? inn(p) : st.town(i * 3)); this.win(g, x + 9, 508, 12, 15, h ? inn(p, 1) : st.town(i * 3 + 1)); this.win(g, x + 32, 534, 15, 15, h ? inn(p, 2) : st.town(i * 3 + 2)); if (c >= 673) this.dot(g, x + 27, 555, 4, '#ef7f2c'); });
      this.lampAt(g, 722, 558, false); this.flick = [722, 526];
      // library and hall
      this.house(g, { x: 740 - 4, b: 562, w: 84, h: 56, wall: '#d4cbb4', roof: '#54666a', r: 24, gable: 1 }); for (let i = 0; i < 4; i++) this.rect(g, 744 + i * 20, 512, 6, 50, col('#f1ead6')); this.rect(g, 771, 538, 14, 24, col('#49604f'));
      this.win(g, 754, 520, 9, 18, inn('LB')); this.win(g, 794, 520, 9, 18, inn('LB')); this.win(g, 772, 488, 12, 11, st.up('JU', 'LB'), 2);
      this.house(g, { x: 838, b: 574, w: 76, h: 42, wall: '#b9785a', roof: '#4e5a50', r: 20, door: [.5, '#d2a23f'] }); this.win(g, 848, 544, 12, 16, inn('HL')); this.win(g, 892, 544, 12, 16, inn('HL'));
      // the square's shops
      this.hill(g, [[L, 640], [180, 604], [500, 600], [800, 604], [R, 640]], col('#94875f')); this.cuts(g, L, 610, W, 50, 60, col('#f0e2b0', .35), 14);
      const S = 670;
      this.house(g, { x: 156, b: S, w: 104, h: 74, wall: '#6f8f86', roof: '#6b3a33', r: 26, chim: .1 }); this.rect(g, 166, S - 34, 62, 34, col('#2f4a48')); this.win(g, 170, S - 30, 24, 26, inn('HW')); this.win(g, 200, S - 30, 24, 26, inn('HW')); this.rect(g, 236, S - 28, 15, 28, col('#d9a13b')); this.sign(g, 160, S - 50, 96, 'VANE HARDWARE', '#2c3d3c', '#f3e3b8'); this.win(g, 172, S - 69, 14, 14, st.up('PE', 'HW')); this.win(g, 226, S - 69, 14, 14, st.up('GI', 'RS') && 0);
      this.rect(g, 190, S - 96, 34, 20, col('#6f8f86')); this.poly(g, [[186, S - 95], [207, S - 112], [228, S - 95]], col('#6b3a33')); this.win(g, 199, S - 93, 16, 14, st.up('GI', 'RS'), 2);
      g.strokeStyle = col('#2b2a30'); g.lineWidth = 2; g.beginPath(); g.moveTo(207, S - 110); g.lineTo(207, S - 158); for (let i = 0; i < 4; i++) { g.moveTo(207 - 9 + i * 2, S - 126 - i * 9); g.lineTo(207 + 9 - i * 2, S - 126 - i * 9); } g.stroke(); const air = c < 240 || c >= 1435; if (air) { g.fillStyle = '#ff6a4d'; g.beginPath(); g.arc(207, S - 160, 4, 0, 7); g.fill(); this.lamps.push([207, S - 160, 14]); }
      this.house(g, { x: 284, b: S, w: 100, h: 62, wall: '#ecd3a0', roof: '#a14f35', r: 24, chim: .8, door: [.84, '#7a3f34'] }); this.rect(g, 291, S - 36, 62, 34, col('#7a4a32')); this.win(g, 295, S - 33, 54, 28, inn('BK') || e < 180 && e >= 100, 2); this.sign(g, 291, S - 51, 62, 'HALASZ', '#8a3f2c', '#ffe9c0'); this.win(g, 330, S - 62 - 1, 12, 11, false);
      this.house(g, { x: 554, b: S, w: 104, h: 62, wall: '#a9c6c2', roof: '#4d5a68', r: 22, door: [.88, '#c2506a'] }); this.rect(g, 560, S - 38, 78, 36, col('#e9eee4')); this.win(g, 563, S - 35, 72, 30, true); for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(40,60,66,.75)'; g.lineWidth = 2.4; g.beginPath(); g.arc(573 + i * 17.4, S - 17, 6, 0, 7); g.stroke(); } this.sign(g, 560, S - 53, 78, 'LAUNDRETTE', '#c2506a', '#fff3e0'); 
      this.house(g, { x: 676, b: S, w: 92, h: 58, wall: '#e6b56a', roof: '#6c4436', r: 22, chim: .15, door: [.86, '#2f6a80'] }); this.win(g, 684, S - 32, 52, 27, inn('CF')); this.sign(g, 682, S - 49, 62, 'FISH & HIPS', '#2f6a80', '#fff3d6', c >= 1020 && c < 1381 || c < 3);
      for (let i = 0; i < 5; i++) { const x = [30, 92, 792, 860, 930][i]; this.house(g, { x, b: S + 2, w: 52, h: 44 + 10 * (i % 3), wall: ['#c69a72', '#b7ab8c', '#cf8a62', '#a8b092', '#d8c08c'][i], roof: ['#6b3a33', '#5b5a60'][i % 2], r: 20, chim: .7, door: [.3, '#40504f'] }); this.win(g, x + 28, S - 34, 13, 15, st.town(40 + i)); this.win(g, x + 9, S - 34 - 10 * (i % 3), 12, 13, st.town(60 + i)); }
      this.rect(g, L, S, W, 34, col('#8d8271')); this.cuts(g, L, S + 2, W, 28, 110, col('#e9dcc0', .3), 21);
      this.statue(g, c); this.lampAt(g, 404, S + 4, true); this.lampAt(g, 530, S + 4, true);
      if (c >= 540 && c < 690) for (const x of [416, 500]) { this.rect(g, x - 13, S - 6, 26, 14, col('#7a5a40')); this.poly(g, [[x - 17, S - 20], [x + 17, S - 20], [x + 20, S - 10], [x - 20, S - 10]], col(x < 450 ? '#c93f4a' : '#4d86a8')); for (let i = 0; i < 4; i++) this.dot(g, x - 9 + i * 6, S - 7, 3, ['#ef7f2c', '#b7c24f'][i % 2]); }
      // quay
      this.rect(g, L, 704, W, 66, col('#b3a587')); this.cuts(g, L, 706, W, 56, 80, col('#fff3d4', .32), 33);
      this.house(g, { x: 66, b: 766, w: 140, h: 40, wall: '#5e7466', roof: '#4d7a58', r: 30 }); this.rect(g, 84, 734, 52, 32, col('#2c3532')); this.win(g, 160, 734, 14, 14, false); this.poly(g, [[150, 722], [172, 698], [194, 722]], col('#5e7466')); this.win(g, 164, 709, 16, 13, st.up('NK', 'BY'), 2);
      if (e < 160 && e >= 0) this.cat(g, 112, 697);
      this.house(g, { x: 818, b: 766, w: 78, h: 38, wall: '#efe3c8', roof: '#54666a', r: 22, chim: .8, door: [.5, '#d9583b'] }); this.win(g, 828, 738, 13, 13, inn('QC')); this.win(g, 872, 738, 13, 13, inn('QC', 1));
      for (const [x, f] of [[232, '#8a4a38'], [262, '#4f7a86']]) { g.fillStyle = col(f); g.beginPath(); g.ellipse(x, 768, 22, 13, 0, Math.PI, 0); g.fill(); this.rect(g, x - 22, 767, 44, 2, col('#2a2525')); }
      this.rect(g, 368, 750, 42, 4, col('#6a4630')); this.rect(g, 368, 742, 42, 4, col('#7d5438')); for (const x of [372, 402]) this.rect(g, x, 752, 3, 15, col('#40302a'));
      for (const x of [330, 470, 560, 760]) { this.rect(g, x, 757, 8, 11, col('#38383c')); this.rect(g, x - 2, 755, 12, 4, col('#4a4a4e')); }
      // wall, mud and river
      const t = tide(e), wl = 790 + (1 - t) * 34, near = 912 - (1 - t) * 24; this.wl = wl; this.near = near;
      this.rect(g, L, 768, W, 70, col('#7b7365')); for (let r = 0; r < 4; r++) for (let x = L + (r % 2) * 14; x < R; x += 28) this.rect(g, x, 770 + r * 14, 26, 12, col(['#8d8574', '#857c6b', '#978d79'][Math.floor(rnd(x + r * 9) * 3)])); this.rect(g, L, 790, W, 48, col('#3f4a35', .5));
      this.poly(g, [[592, 768], [648, 768], [660, 846], [580, 846]], col('#9b917f')); for (let i = 0; i < 5; i++) this.rect(g, 590 - i * 2, 776 + i * 13, 60 + i * 4, 2, col('#5f584b'));
      this.rect(g, L, 822, W, 90, col('#6f6248')); const wg = g.createLinearGradient(0, wl, 0, near); wg.addColorStop(0, css(mix(li.water, li.foot, .3))); wg.addColorStop(1, css(li.water)); this.rect(g, L, wl, W, near - wl, wg);
      if (t < .13) { g.fillStyle = col('#b9a67c'); g.beginPath(); g.ellipse(230, 856, 90, 7, 0, 0, 7); g.fill(); if (t < .1) for (const x of [196, 250]) { g.fillStyle = col('#5b6066'); g.beginPath(); g.ellipse(x, 850, 22, 6, -.06, 0, 7); g.fill(); this.dot(g, x + 22, 847, 5, '#5b6066'); } }
      // the near bank
      this.hill2(g, near);
      this.key = '';
    }
    hill2(g, near) {
      const L = this.L, R = this.R, col = (h, a) => this.col(h, a);
      this.rect(g, L, near, R - L, 130, col('#5d5138')); g.beginPath(); g.moveTo(L, 1100); g.lineTo(L, 905); g.quadraticCurveTo(200, 912, 420, 930); g.quadraticCurveTo(620, 944, 760, 926); g.quadraticCurveTo(900, 908, R, 896); g.lineTo(R, 1100); g.closePath(); g.fillStyle = col('#4a5a35'); g.fill();
      this.cuts(g, L, 940, R - L, 60, 90, col('#c9c97a', .35), 44); this.poly(g, [[590, 893], [652, 893], [668, 946], [576, 946]], col('#7a5d42')); for (let i = 0; i < 6; i++) this.rect(g, 588 - i * 2, 898 + i * 8, 66 + i * 4, 2, col('#3f2e24'));
      g.strokeStyle = col('#8f9a4e'); g.lineWidth = 2.2; for (let i = 0; i < 46; i++) { const x = i < 32 ? L + rnd(i + 3) * (480 - L) : 780 + rnd(i) * (R - 780), y = 960 + rnd(i + 60) * 20, h = 46 + 40 * rnd(i + 9); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y - h * .6, x + 8, y - h); g.stroke(); if (i % 3 === 0) { g.fillStyle = col('#6a4028'); g.beginPath(); g.ellipse(x + 7, y - h + 4, 3, 9, .15, 0, 7); g.fill(); } }
      this.rect(g, 820, 888, 4, 60, col('#3a3a3e')); this.dot(g, 822, 886, 6, '#ffe3a0'); if (this.dk > .3) this.lamps.push([822, 886, 18]);
    }
    church(g, c) {
      const col = (h, a) => this.col(h, a), st = '#b9b09a';
      this.house(g, { x: 498, b: 302, w: 96, h: 42, wall: st, roof: '#6d5a4c', r: 30 }); for (let i = 0; i < 3; i++) { const x = 512 + i * 27; g.fillStyle = this.dk > .15 && this.chLit ? '#ffd58a' : col('#3f5a66'); g.beginPath(); g.moveTo(x, 292); g.lineTo(x, 276); g.quadraticCurveTo(x + 6, 266, x + 12, 276); g.lineTo(x + 12, 292); g.fill(); }
      this.rect(g, 456, 176, 46, 126, col(st)); this.rect(g, 489, 176, 13, 126, col('#2b2a35', .22)); this.cuts(g, 459, 180, 40, 118, 26, col('#fff4dc', .4), 71); this.poly(g, [[451, 178], [479, 118], [507, 178]], col('#5f6a6e')); this.poly(g, [[479, 118], [507, 178], [489, 178]], col('#2b2a35', .3)); g.strokeStyle = col('#d9b45a'); g.lineWidth = 2; g.beginPath(); g.moveTo(479, 118); g.lineTo(479, 104); g.moveTo(474, 109); g.lineTo(484, 109); g.stroke();
      this.rect(g, 471, 278, 16, 24, col('#5a4032'));
      g.fillStyle = this.dk > .3 ? '#f3e3b4' : col('#fbf3dc'); g.beginPath(); g.arc(479, 208, 17, 0, 7); g.fill(); if (this.dk > .3) this.lamps.push([479, 208, 20]); g.strokeStyle = '#2b2a30'; g.lineWidth = 1.6; g.beginPath(); g.arc(479, 208, 17, 0, 7); g.stroke();
      const hand = (a, l, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(479, 208); g.lineTo(479 + Math.sin(a) * l, 208 - Math.cos(a) * l); g.stroke(); }, k = this.stopped ? 120 : c; hand(k / 60 * Math.PI * 2, 13.5, 1.8); hand(k / 720 * Math.PI * 2, 8.5, 2.6);
    }
    statue(g, c) {
      const col = h => this.col(h); this.rect(g, 446, 664, 38, 22, col('#a79d88')); this.rect(g, 451, 640, 28, 25, col('#bdb39c')); const f = '#6b8a7c';
      this.poly(g, [[456, 640], [459, 606], [471, 606], [475, 640]], col(f)); this.dot(g, 465, 599, 6.5, f); this.rect(g, 457, 591, 16, 3.5, col(f)); this.rect(g, 460, 584, 10, 8, col(f)); g.strokeStyle = col(f); g.lineWidth = 4; g.beginPath(); g.moveTo(470, 611); g.lineTo(484, 616); g.moveTo(460, 611); g.lineTo(446, 617); g.stroke();
      const n = c < 531 ? 0 : c < 583 ? 1 : c < 616 ? 2 : c < 645 ? 3 : c < 725 ? 2 : c < 806 ? 2 : c < 1130 ? 1 : 0; for (let i = 0; i < n; i++) this.dot(g, i % 2 ? 445 : 485, 612 - (i > 1 ? 6 : 0), 3.4, '#ff8a2b');
    }
    dot(g, x, y, r, f) { g.fillStyle = this.col(f); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    cat(g, x, y) { g.fillStyle = this.col('#e0903c'); g.beginPath(); g.ellipse(x, y, 8, 5, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + 8, y - 5, 4, 0, 7); g.fill(); this.poly(g, [[x + 5, y - 7], [x + 5, y - 12], [x + 8, y - 8]], this.col('#e0903c')); this.poly(g, [[x + 9, y - 8], [x + 12, y - 12], [x + 12, y - 6]], this.col('#e0903c')); }
    lampAt(g, x, y, on) { this.rect(g, x - 1.5, y - 34, 3, 36, this.col('#33363a')); this.rect(g, x - 4, y - 40, 8, 8, on && this.dk > .3 ? '#ffe3a0' : this.col('#d6d0bc')); if (on && this.dk > .3) this.lamps.push([x, y - 36, 34]); }

    // everything that moves
    draw(e, st, now) {
      if (!this.w) return; const c = clock(e), k = Math.floor(e * 4) + st.sig; this.stopped = e >= 120 && e < 180; this.chLit = st.home('CH');
      if (k !== this.key) { this.paint(Math.floor(e * 4) / 4, st); this.key = k; }
      const g = this.g, L = this.L, R = this.R, W = R - L, col = (h, a) => this.col(h, a), tt = this.still ? 0 : now / 1000, dk = this.dk;
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.base, 0, 0); this.use(g);
      // glints on the river; lamps let down into it
      const wl = this.wl, near = this.near, H = near - wl;
      if (dk > .2) for (const [x, y, r] of this.lamps) if (y > 590 && y < 770) for (let i = 0; i < 5; i++) { const w = (r * .5 + 4) * (1 - i * .13); g.fillStyle = `rgba(255,205,120,${.34 * dk * (1 - i / 6)})`; g.fillRect(x - w / 2 + Math.sin(tt * 1.3 + i * 1.7 + x) * 3, wl + 5 + i * H * .13, w, 2.6); }
      if (this.moon) for (let i = 0; i < 12; i++) { const w = 12 + i * 5 * rnd(i + 2); g.fillStyle = `rgba(250,238,205,${.5 * dk})`; g.fillRect(this.moon[0] - w / 2 + Math.sin(tt + i * 2) * 7, wl + 4 + i * H / 12.5, w, 2.4); }
      for (let i = 0; i < 70; i++) { const y = wl + 3 + rnd(i + 5) * (H - 6), sp = (st.flood ? -1 : 1) * (6 + 5 * rnd(i)), x = L + (((rnd(i + 20) * W + tt * sp) % W) + W) % W; g.fillStyle = `rgba(255,250,232,${(.14 + .3 * (1 - dk)) * (.4 + .6 * Math.abs(Math.sin(tt * .7 + i)))})`; g.fillRect(x, y, 10 + 26 * rnd(i + 8), 1.8); }
      // chimney smoke
      g.fillStyle = css(mix(this.li.foot, [255, 255, 255], .3), .5); for (const [x, y, on] of [[370, 560, c < 760 || c > 1430], [258 + 34, 470, c > 400 && c < 1300], [880, 690, c > 335 && c < 1320], [696, 578, c > 1010 && c < 1385], [795, 326, 1], [651, 252, c > 400 || c < 170]]) if (on) for (let i = 0; i < 5; i++) { const p = ((tt * .12 + i / 5 + x * .013) % 1); g.globalAlpha = (1 - p) * .6; g.beginPath(); g.arc(x + p * 26 + Math.sin(p * 7 + x) * 4, y - p * 46, 3 + p * 8, 0, 7); g.fill(); } g.globalAlpha = 1;
      // Tanner's Row light: intermittent
      const f = dk > .3 && (this.still || st.steady || Math.sin(tt * 7) + Math.sin(tt * 3.1) + Math.sin(tt * 17) > -.4); this.rect(g, 718, 518, 8, 8, f ? '#ffe3a0' : col('#8d897a')); if (f) this.glow(g, 722, 522, 34, .5);
      for (const [x, y, r] of this.lamps) this.glow(g, x, y, r * 1.5, .3 * dk);
      this.van(g, e, c); this.boat(g, c, e, wl, near); const b = bus(c, e); if (b) this.busAt(g, b, dk); this.b = b;
      this.people(g, e, st); this.beasts(g, c, e, tt, st, near);
      // weather
      const fo = fog(c); if (fo > 0) { const top = c < 390 ? 90 - 0 * c : 90 + 230 * ramp(c, 390, 440) + 90 * ramp(c, 440, 480) + 380 * ramp(c, 480, 536), up = 800 - 710 * ramp(c, 270, 290), y0 = Math.max(top, up), F = mix(this.li.foot, mix([246, 243, 232], [104, 128, 132], dk), .86);
        const gr = g.createLinearGradient(0, y0 - 70, 0, y0 + 70); gr.addColorStop(0, css(F, 0)); gr.addColorStop(1, css(F, .58 * fo)); g.fillStyle = gr; g.fillRect(L, y0 - 70, W, 1200);
        for (let i = 0; i < 16; i++) { const y = y0 + 20 + rnd(i + 11) * (960 - y0), x = L + ((rnd(i) * W * 1.4 + tt * (5 + 6 * rnd(i + 4))) % (W * 1.4)) - W * .2; g.fillStyle = css(F, .3 * fo); g.beginPath(); g.ellipse(x, y, 150 + 150 * rnd(i + 2), 10 + 13 * rnd(i + 3), 0, 0, 7); g.fill(); } }
      const ra = ramp(c, 849, 853) * (1 - ramp(c, 886, 891)); if (ra > 0) { g.strokeStyle = `rgba(240,246,240,${.42 * ra})`; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 170; i++) { const y = this.T + ((rnd(i + 70) + tt * (1 + .3 * rnd(i))) % 1) * (1000 - this.T), x = L + rnd(i + 170) * (W + 100); g.moveTo(x, y); g.lineTo(x - 7, y + 24); } g.stroke(); }
      this.mark(g, st, tt);
    }
    glow(g, x, y, r, a) { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, `rgba(255,206,120,${a})`); k.addColorStop(1, 'rgba(255,206,120,0)'); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); }
    van(g, e, c) {
      const lane = e >= 111 && e < 173, fh = c >= 518 && c < 612 && e > 200, [x, y] = lane ? [176, 466] : fh ? [936, 440] : [690, 574], on = e >= 125 && e < 149;
      if (on) { g.fillStyle = 'rgba(255,232,160,.4)'; g.beginPath(); g.moveTo(x + 18, y - 9); g.lineTo(x + 120, y - 52); g.lineTo(x + 130, y - 4); g.closePath(); g.fill(); this.glow(g, x + 20, y - 8, 26, .8); }
      this.rect(g, x - 18, y - 20, 26, 17, this.col('#ece6d4')); this.poly(g, [[x + 8, y - 20], [x + 14, y - 20], [x + 19, y - 11], [x + 19, y - 3], [x + 8, y - 3]], this.col('#ece6d4')); this.poly(g, [[x + 9, y - 18], [x + 13, y - 18], [x + 17, y - 11], [x + 9, y - 11]], this.col('#3f5a66')); this.dot(g, x - 10, y - 3, 4, '#22252a'); this.dot(g, x + 11, y - 3, 4, '#22252a');
    }
    boat(g, c, e, wl, near) {
      const p = ferry(c), y = (wl + 12) + p * (near - wl - 14), x = 620, s = .94 + p * .16; this.fy = y; g.strokeStyle = this.col('#2c2f33', .75); g.lineWidth = 1.5; g.beginPath(); g.moveTo(664, 758); g.quadraticCurveTo(672, (758 + near) / 2 + 20, 668, near + 18); g.stroke();
      this.rect(g, 661, 748, 6, 20, this.col('#4a3a30')); g.save(); g.translate(x, y); g.scale(s, s);
      g.fillStyle = this.col('#17282c', .35); g.beginPath(); g.ellipse(0, 9, 58, 7, 0, 0, 7); g.fill();
      this.poly(g, [[-54, -8], [54, -8], [46, 10], [-46, 10]], this.col('#a8382c')); this.rect(g, -54, -11, 108, 4, this.col('#f1e6cc')); this.poly(g, [[54, -8], [46, 10], [30, 10], [34, -8]], this.col('#2b2a35', .25));
      this.rect(g, 24, -40, 24, 29, this.col('#efe3c8')); this.rect(g, 22, -43, 28, 4, this.col('#2f5a62')); this.rect(g, 28, -35, 16, 11, dark(c) > .4 && (c > 370 && c < 1060) ? '#ffd98a' : this.col('#41595a')); g.strokeStyle = this.col('#f1e6cc'); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-50, -22); g.lineTo(20, -22); for (let i = -50; i <= 20; i += 14) { g.moveTo(i, -22); g.lineTo(i, -10); } g.stroke();
      g.fillStyle = this.col('#fff8e6'); g.font = '800 11.5px Alegreya, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const N = 'PATIENCE', k = e < 172; for (let i = 0; i < 8; i++) { if (k && (i === 3 || i === 6) && !(i === 3 && e >= 153)) continue; g.fillText(N[i], -31 + i * 8.8, 1.5); }
      if (e >= 124 && e < 172) this.glow(g, -20, -4, 30, .55); g.restore();
    }
    busAt(g, b, dk) { const x = b.x, y = 700; this.rect(g, x - 34, y - 30, 68, 25, this.col('#c8433a')); this.rect(g, x - 34, y - 14, 68, 3, this.col('#f3e6cf')); for (let i = 0; i < 5; i++) this.rect(g, x - 30 + i * 12.6, y - 26, 10, 9, dk > .3 ? '#ffdf9a' : this.col('#4b6668')); for (const w of [-20, 20]) this.dot(g, x + w, y - 5, 5, '#22252a'); if (dk > .3) { this.glow(g, x, y - 18, 44, .28); g.fillStyle = 'rgba(255,232,160,.32)'; g.beginPath(); g.moveTo(x + 34 * b.d, y - 11); g.lineTo(x + 92 * b.d, y - 18); g.lineTo(x + 92 * b.d, y + 2); g.fill(); } }
    where(p, i = 0) { if (p === 'FE') return [600 - 18 * i, (this.fy || 800) - 9]; if (p === 'BS' && this.b) return [this.b.x, 676]; const s = SPOT[p] || SPOT.SQ; return [s[0] + i * 17, s[1]]; }
    people(g, e, st) {
      const n = {}; for (const w in PEOPLE) {
        const p = st.pos[w]; if (!p) continue; const o = OUT.has(p) && p !== 'BS', i = o ? (n[p] = (n[p] || 0) + 1) - 1 : 0, [x, y] = this.where(p, i), f = this.fig[w] || (this.fig[w] = { x, y, a: 0 }), snap = this.still || p === 'FE' && Math.abs(f.x - x) < 6;
        const k = snap ? 1 : .09; f.x += (x - f.x) * k; f.y += (y - f.y) * k; const go = Math.hypot(x - f.x, y - f.y) > 5; f.a += ((o || go ? 1 : 0) - f.a) * (this.still ? 1 : .14); if (f.a > .04) this.person(g, f.x, f.y - (go ? Math.abs(Math.sin(performance.now() / 90 + x)) * 3 : 0), PEOPLE[w].c, f.a, w);
      }
    }
    person(g, x, y, c, a, w) {
      const k = w === 'BE' ? .76 : 1, li = this.li.tint, m = mix(hex(c), hex(c).map((v, i) => v * li[i]), .55); g.save(); g.globalAlpha = clamp(a); g.translate(x, y); g.scale(k * 1.12, k * 1.12); g.fillStyle = 'rgba(20,24,28,.3)'; g.beginPath(); g.ellipse(2, 0, 9, 2.4, 0, 0, 7); g.fill();
      g.fillStyle = '#23262b'; g.fillRect(-4, -8, 3, 8); g.fillRect(1, -8, 3, 8); g.fillStyle = css(m); g.beginPath(); g.moveTo(-6.5, -7); g.lineTo(-4.5, -21); g.quadraticCurveTo(0, -24, 4.5, -21); g.lineTo(6.5, -7); g.closePath(); g.fill(); g.fillStyle = 'rgba(20,20,34,.22)'; g.fillRect(2, -21, 3.6, 14);
      g.fillStyle = this.col({ NK: '#5f3d2c', JU: '#6a4430', CO: '#5a3a2a', SU: '#9a6844', OD: '#e0b08c', WA: '#e8bfa0', MA: '#e8bfa0', PE: '#e2b494', IM: '#dfb08a', TO: '#efc9ac', LE: '#c08a62' }[w] || '#d9a681'); g.beginPath(); g.arc(0, -26, 4.6, 0, 7); g.fill();
      g.fillStyle = this.col({ OD: '#35506e', NK: '#1f1a1a', IM: '#f3ead6', HA: '#4a2f22', SU: '#1f1c1f', TO: '#d8d2c4', CO: '#1f1a1a', PE: '#e8e4d8', GI: '#8a5a30', RO: '#3a2420', BE: '#3a2420', LE: '#241c1a', JU: '#1f1a1a', WA: '#2f4260', MA: '#ece8dc', FI: '#a5542f' }[w]); g.beginPath(); g.arc(0, -27.5, 4.8, Math.PI, 0); g.fill(); if (w === 'WA' || w === 'OD') g.fillRect(-6.5, -28.5, 13, 2); g.restore();
    }
    beasts(g, c, e, tt, st, near) {
      // the heron
      const x = 486, y = near + 10 + (c < 720 ? -4 : 0), b = this.col('#8fa3ab'); g.strokeStyle = this.col('#3c3630'); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x, y); g.stroke(); g.fillStyle = b; g.beginPath(); g.ellipse(x - 3, y - 27, 13, 6.5, -.35, 0, 7); g.fill(); g.strokeStyle = this.col('#c5d0d0'); g.lineWidth = 3.4; g.beginPath(); g.moveTo(x + 7, y - 31); g.quadraticCurveTo(x + 15, y - 41, x + 8, y - 49); g.stroke(); this.dot(g, x + 8, y - 50, 3.6, '#c5d0d0'); this.poly(g, [[x + 10, y - 52], [x + 26, y - 47], [x + 10, y - 48]], this.col('#d9a13b')); this.heron = [x, y - 24];
      if (st.fox) { const [a, d] = this.where(st.fox, 2), X = a + 6, Y = d + 2, k = this.col('#d2622b'); g.fillStyle = k; g.beginPath(); g.ellipse(X, Y - 8, 10, 4.6, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(X - 15, Y - 9, 8, 3, .4, 0, 7); g.fill(); this.dot(g, X - 21, Y - 12, 2.4, '#fff3dc'); this.poly(g, [[X + 7, Y - 14], [X + 19, Y - 9], [X + 9, Y - 6]], k); this.poly(g, [[X + 8, Y - 12], [X + 8, Y - 18], [X + 12, Y - 12]], k); g.fillStyle = this.col('#2c2320'); for (const l of [-7, -3, 4, 7]) g.fillRect(X + l, Y - 5, 1.8, 6); }
    }
    mark(g, st, tt) { // a satsuma-coloured pointer over where the sentence is happening
      let [x, y] = st.beast === 'HR' ? this.heron : this.where(st.place, 0); if (st.place === 'CH') x = 479; const up = { CH: 199, VI: 88, FH: 118, LB: 108, HL: 80, HW: 108, RS: 72, BK: 104, LA: 100, CF: 98, BY: 84, QC: 78, BS: 36, FE: 48, RV: 16, SQ: 112 }[st.place] || (st.place[0] === 'T' && st.place !== 'TR' ? 96 : 46);
      const m = this.m || (this.m = [x, y - up]), k = this.still ? 1 : .16; m[0] += (x - m[0]) * k; m[1] += (y - (st.beast === 'HR' ? 40 : up) - m[1]) * k; const X = m[0], Y = m[1] + Math.sin(tt * 2.4) * 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 6, Y - 9); g.lineTo(X + 6, Y - 9); g.closePath(); g.moveTo(X + 13, Y - 22); g.ellipse(X, Y - 22, 13, 12, 0, 0, 7); g.lineWidth = 6; g.strokeStyle = 'rgba(14,30,34,.85)'; g.stroke(); g.fillStyle = '#ff8a2b'; g.fill(); g.fillStyle = 'rgba(255,240,205,.75)'; g.fillRect(X - 7, Y - 29, 7, 2); g.fillRect(X - 9, Y - 25, 4, 1.8); g.fillStyle = '#86b04c'; g.beginPath(); g.ellipse(X + 6, Y - 35, 8, 3.6, -.45, 0, 7); g.fill(); g.fillStyle = '#4a3a30'; g.fillRect(X - 1, Y - 37, 2.4, 5);
    }
    hit(px, py) { const [x, y] = this.at(px, py); let best = null, d = 80; for (const p in SPOT) { const [a, b] = this.where(p, 0), q = Math.hypot(x - a, (y - b + (OUT.has(p) ? 12 : 30)) * .9); if (q < d) { d = q; best = p; } } return best; }
  }
  window.QUILLET = { Scene, lightAt, clock, asleep, tide, dark, css };
})();
