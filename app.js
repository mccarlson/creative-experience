{
  const { PEOPLE, OTHERS, PLACES, RING } = TOWN, { Scene, lightAt, clock, asleep, dark, css } = QUILLET, $ = id => document.getElementById(id), N = 1500;
  const ids = Object.keys(PEOPLE), GIVER = {}; for (const g in RING) GIVER[RING[g]] = g;
  const GIFT = {}, FIND = {}; for (const w of ids) { GIFT[GAVE[w]] = w; FIND[FOUND[w]] = w; }
  const isSpare = e => e >= 120 && e < 180;

  // Where everyone is at every minute: wherever they were last seen.
  const POS = [], MINE = {}; { const cur = {}; for (const [p, who] of DAY) for (const w of who.split('+')) if (!(w in cur)) cur[w] = p; DAY.forEach(([p, who], e) => { for (const w of who.split('+')) { cur[w] = p; (MINE[w] = MINE[w] || []).push(e); } POS.push({ ...cur }); }); }

  // Memory, for this reader only, and only if the browser allows it.
  let mem = { seen: {}, hint: 0 }; try { mem = { ...mem, ...JSON.parse(localStorage.getItem('spare-hour') || '{}') }; } catch (_) {}
  const save = () => { try { localStorage.setItem('spare-hour', JSON.stringify(mem)); } catch (_) {} };

  let e = 0, live = true, play = false, who = null, playAt = 0, readAt = 0, sinceMove = 0;
  const cur12 = !/^(en-GB|de|fr|es|it|nl|sv|da|nb|fi|pl|pt|cs|hu|ru|uk|ja|zh|ko)/.test(navigator.language || 'en-US');
  const fmt = (e, html) => { const c = clock(e), h = Math.floor(c / 60), m = String(c % 60).padStart(2, '0'); if (!cur12) return `${String(h).padStart(2, '0')}:${m}`; const t = `${h % 12 || 12}:${m}`, a = h < 12 ? 'am' : 'pm'; return html ? `${t}<small>${a}</small>` : `${t} ${a}`; };
  const nowE = () => { const d = new Date(), c = d.getHours() * 60 + d.getMinutes(); return c < 120 ? c : c + 60; };
  const slug = e => (isSpare(e) ? 'spare-' : 't-') + fmtHash(e), fmtHash = e => { const c = clock(e); return String(Math.floor(c / 60)).padStart(2, '0') + String(c % 60).padStart(2, '0'); };
  const fromHash = () => { const m = location.hash.match(/^#(t|spare)-(\d\d)(\d\d)$/); if (!m) return null; const c = +m[2] * 60 + +m[3]; return c > 1439 || +m[3] > 59 ? null : m[1] === 'spare' ? (c >= 60 && c < 120 ? c + 60 : null) : c < 120 ? c : c + 60; };

  // ---- the scene
  const scene = new Scene($('scene'));
  const cache = {}; function state(x) {
    const k = Math.floor(x); if (cache.k === k) return cache.v; const pos = POS[k], c = clock(k), [place, w] = DAY[k], at = {}; let sig = k;
    for (const p of ids) if (!asleep(p, k)) at[pos[p]] = (at[pos[p]] || 0) + 1;
    let fox = null; if (c < 287 || c >= 1072) { const f = MINE.FX.filter(m => m <= k).pop(); if (f !== undefined && k - f < 9 || w === 'FX') fox = DAY[f ?? k][0]; }
    const eve = i => 985 + 50 * r(i), bed = i => 1262 + 150 * r(i + 50), up = i => 372 + 80 * r(i + 9), r = n => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
    cache.k = k; cache.v = { pos, place, beast: w === 'HR' ? 'HR' : 0, fox, sig: 0, steady: c === 1359, flood: Math.sin((k - 60) / 745 * 2 * Math.PI) < 0,
      home: (p, i = 0) => (at[p] || 0) > i || i > 0 && (at[p] || 0) > 0 && c > 1000 && c < 1290, up: (p, q) => pos[p] === q && !asleep(p, k),
      town: (i, care) => care ? c > 1000 && c < 1215 + 60 * r(i) || c > 340 && c < 480 : c > eve(i) && c < bed(i) || c > up(i) && c < 470 || i % 17 === 5 && c < 70 };
    return cache.v;
  }

  // ---- the page
  const NAMES = {}; for (const w of ids) NAMES[PEOPLE[w].n] = w; NAMES.Ines = 'IN'; const NRE = new RegExp(`\\b(${Object.keys(NAMES).join('|')})\\b`, 'g');
  const btn = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; return b; };
  function show(how) {
    const [place, w, text] = DAY[e], line = $('line'), after = $('after'), said = new Set(); line.textContent = ''; after.textContent = '';
    let i = 0; for (const m of text.matchAll(NRE)) { line.append(text.slice(i, m.index)); i = m.index + m[0].length; const id = NAMES[m[0]]; if (said.has(id)) line.append(m[0]); else { said.add(id); const b = btn(m[0], () => follow(id)); b.title = 'Follow ' + m[0]; line.append(b); } } line.append(text.slice(i));
    line.className = text.length > 175 ? 'long' : '';
    $('time').innerHTML = fmt(e, 1); document.body.classList.toggle('spare', isSpare(e));
    const un = w.split('+').filter(x => PEOPLE[x] && !said.has(x)).map(x => PEOPLE[x].n); $('place').textContent = PLACES[place] + (un.length ? ', with ' + un.join(' and ') : '') + (isSpare(e) ? ', for the second time' : '');
    // the loop: from a thing found, to who did it, to what they found in turn
    if (FIND[e]) { const g = GIVER[FIND[e]]; after.append(btn('Who did this?', () => go(GAVE[g], 'jump'))); }
    else if (GIFT[e]) { const g = GIFT[e], to = RING[g]; after.append(btn(`When ${PEOPLE[to].n === 'Fitz' ? 'Fitz didn\u2019t find out' : PEOPLE[to].n + ' finds it'}`, () => go(FOUND[to], 'jump')), btn(`And who looked after ${PEOPLE[g].n}?`, () => go(FOUND[g], 'jump'))); }
    else if (!mem.hint && live) after.textContent = 'This is what\u2019s happening in Quillet right now. There\u2019s a line for every minute of the day.';
    if (how) for (const x of [line, after]) { x.classList.remove('in'); void x.offsetWidth; x.classList.add('in'); }
    $('text').scrollTop = 0; $('scrub').value = e; $('scrub').setAttribute('aria-valuetext', fmt(e) + (isSpare(e) ? ', the second time' : ''));
    $('now').setAttribute('aria-pressed', live); $('play').setAttribute('aria-pressed', play); $('play').textContent = play ? 'Pause' : 'Play'; ruler();
    readAt = performance.now();
  }
  function mark() { if (!mem.seen[e]) { mem.seen[e] = 1; save(); } }
  function go(x, how) {
    x = (x + N) % N; const was = e; live = how === 'live'; if (how !== 'play') play = play && how === 'live' ? false : how === 'step' ? play : false; if (!live) mem.hint = 1; e = x;
    if (how !== 'drag' && clock(e) % 60 === 0 && Math.abs(was - e) === 1 && !(e === 120)) QSOUND.bell((clock(e) / 60) % 12 || 12);
    show(how !== 'drag'); sinceMove = performance.now(); if (how === 'jump') mark();
  }
  const step = d => { const L = who ? MINE[who] : null; if (!L) return go(e + d, play ? 'play' : 'step'); const x = d > 0 ? L.find(m => m > e) ?? L[0] : L.filter(m => m < e).pop() ?? L[L.length - 1]; go(x, play ? 'play' : 'step'); };
  function follow(w) {
    who = w; const f = $('follow'); f.hidden = !w; f.textContent = ''; if (!w) { ruler(); return; }
    const p = PEOPLE[w] || OTHERS[w]; const s = document.createElement('span'); s.textContent = `Following ${p.n}. ${MINE[w].length} minutes today.`; f.append(s, btn('Stop', () => follow(null)));
    if (!MINE[w].includes(e)) step(1); else { live = false; mem.hint = 1; show(); }
  }

  // ---- the strip: twenty-five hours of sky
  function ruler() {
    const cv = $('day'), r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; const W = r.width, Hh = r.height; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(Hh * d)) { cv.width = Math.round(W * d); cv.height = Math.round(Hh * d); }
    const g = cv.getContext('2d'), X = m => m / (N - 1) * (W - 6) + 3, y = 6, h = Hh - 26; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, Hh);
    for (let m = 0; m < N; m += 5) { const L = lightAt(clock(m)); g.fillStyle = isSpare(m) ? '#ff8a2b' : css(L.foot.map((v, i) => (v + L.top[i]) / 2)); g.fillRect(X(m), y, X(5) - X(0) + .7, h); }
    g.fillStyle = 'rgba(255,248,230,.95)'; if (who) for (const m of MINE[who]) g.fillRect(X(m) - .5, y + h * .3, 1.3, h * .7);
    g.font = '700 13px Alegreya, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const wide = W > 620;
    for (let k = 0; k < 25; k++) { const hr = k < 2 ? k : k - 1, m = k * 60; g.fillStyle = 'rgba(14,30,34,.4)'; g.fillRect(X(m), y + h - 4, 1, 4); const t = cur12 ? hr % 12 || 12 : hr; if (wide || [0, 4, 7, 10, 13, 16, 19, 22].includes(k) || k === 2) { g.fillStyle = k === 2 ? '#ff9a45' : 'rgba(248,238,219,.78)'; g.fillText(t, Math.max(7, X(m + (k === 2 ? 30 : 0))), Hh - 5); } }
    const x = X(e); g.fillStyle = 'rgba(10,24,28,.85)'; g.fillRect(x - 3.5, 0, 7, y + h + 5); g.fillStyle = '#fff8e8'; g.fillRect(x - 1.5, 1, 3, y + h + 3);
  }

  // ---- the panels
  const list = $('people'); for (const w of [...ids, 'IN', 'FX', 'HR']) { const p = PEOPLE[w] || OTHERS[w], li = document.createElement('li'), b = btn('', () => { $('d-people').close(); follow(w); }), i = document.createElement('i'), n = document.createElement('b'), s = document.createElement('span'); i.style.background = p.c || { IN: '#f6b7a0', FX: '#d2622b', HR: '#8fa3ab' }[w]; n.textContent = p.full || { FX: 'The fox', HR: 'The heron' }[w]; s.textContent = p.bio || { FX: 'Nights only. Has seen everything and is not saying.', HR: 'I watched it all day. Judge for yourself.' }[w]; b.append(i, n, s); li.append(b); list.append(li); }
  const linked = g => mem.seen[GAVE[g]] && mem.seen[FOUND[RING[g]]];
  function ring() {
    const order = ['NK']; while (RING[order[order.length - 1]] !== 'NK') order.push(RING[order[order.length - 1]]); const P = i => { const a = i / 16 * 2 * Math.PI - Math.PI / 2; return [200 + 138 * Math.cos(a), 200 + 138 * Math.sin(a), a]; }, n = order.filter(linked).length; let h = '';
    order.forEach((w, i) => { const [x, y] = P(i), [x2, y2] = P(i + 1), l = linked(w); h += `<path d="M${x} ${y}A138 138 0 0 1 ${x2} ${y2}" fill="none" stroke="${l ? '#e8691a' : '#1d2f31'}" stroke-width="${l ? 7 : 1.5}" ${l ? '' : 'stroke-dasharray="2 6"'} stroke-linecap="round"/>`; });
    order.forEach((w, i) => { const [x, y, a] = P(i), k = linked(w) || linked(GIVER[w]), c = Math.cos(a); h += `<circle cx="${x}" cy="${y}" r="10" fill="${k ? PEOPLE[w].c : '#f6ecd6'}" stroke="#1d2f31" stroke-width="2"/><text x="${200 + 156 * c}" y="${205 + 160 * Math.sin(a)}" text-anchor="${c > .2 ? 'start' : c < -.2 ? 'end' : 'middle'}">${k ? PEOPLE[w].n : '?'}</text>`; });
    h += `<text x="200" y="212" text-anchor="middle" style="font-size:58px;font-weight:800">${n}</text><text x="200" y="236" text-anchor="middle">of 16</text>`; $('ring').innerHTML = h;
    $('ring-say').textContent = n === 0 ? 'All through Sunday, people in Quillet find that something has been done for them in the night. When you come across one, ask who did it. This is where you\u2019ll keep track.' : n < 16 ? 'You know who did these. Nobody else in Quillet has the whole picture.' : 'That\u2019s all of them.';
    const end = $('ring-end'); end.textContent = n < 16 ? '' : 'It goes all the way round. Every one of them was looked after by somebody who\u2019d been looked after, and not one of them did it for that reason, and Fitz still thinks he turned his lights off. I looked for whoever went first. I don\u2019t think it works like that.';
    if (n < 16) { const nx = order.find(w => !linked(w)), b = btn(n ? 'Take me to the next one' : 'Take me to one', () => { $('d-ring').close(); go(FOUND[RING[nx]], 'jump'); }); b.style.cssText = 'color:#a13f1d;font-weight:700;padding:0;text-decoration:underline;text-underline-offset:4px'; end.append(b); }
  }
  for (const [b, d, f] of [['b-people', 'd-people'], ['b-ring', 'd-ring', ring], ['b-about', 'd-about', () => { const n = Object.keys(mem.seen).length; $('tally').textContent = `You\u2019ve been there for ${n === 1 ? 'one' : n.toLocaleString()} of its 1,500 minutes.`; }]]) $(b).onclick = () => { if (play) { play = false; show(); } f && f(); $(d).showModal(); $(d).scrollTop = 0; };
  for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', ev => { if (ev.target === d) { const r = d.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) d.close(); } });

  // ---- controls
  $('prev').onclick = () => step(-1); $('next').onclick = () => step(1); $('now').onclick = () => { follow(null); go(nowE(), 'live'); };
  $('play').onclick = () => { play = !play; live = false; mem.hint = 1; show(); };
  $('scrub').oninput = ev => go(+ev.target.value, 'drag');
  $('b-sound').onclick = () => { let on = false; try { on = QSOUND.toggle(() => { const c = clock(e); return { night: dark(c) > .5, spare: isSpare(e), stopped: isSpare(e), rain: c >= 850 && c < 890, flow: Math.sin((e - 60) / 745 * 2 * Math.PI) }; }); } catch (_) {} $('b-sound').setAttribute('aria-pressed', on); };
  $('scene').onclick = ev => { const r = ev.currentTarget.getBoundingClientRect(), p = scene.hit(ev.clientX - r.left, ev.clientY - r.top); if (!p) return; for (let i = 1; i <= N; i++) if (DAY[(e + i) % N][0] === p) { if (who) follow(null); return go(e + i, 'step'); } };
  addEventListener('keydown', ev => { if (document.querySelector('dialog[open]') || ev.target === $('scrub')) return; if (ev.key === 'ArrowRight') step(1); else if (ev.key === 'ArrowLeft') step(-1); else return; ev.preventDefault(); });
  addEventListener('hashchange', () => { const h = fromHash(); if (h !== null && h !== e) go(h, 'jump'); });
  const fit = () => { scene.fit(); ruler(); }; const ro = new ResizeObserver(fit); ro.observe($('view')); ro.observe($('ruler'));
  document.fonts && document.fonts.ready.then(() => { scene.key = ''; ruler(); });

  // ---- time passing
  let shown = null, last = 0;
  function frame(t) {
    requestAnimationFrame(frame); if (document.hidden) return;
    if (live && nowE() !== e) go(nowE(), 'live');
    if (play && t - readAt > 1500 + DAY[e][2].length * 52) step(1);
    if (t - readAt > 1400) mark();
    if (sinceMove && t - sinceMove > 700) { sinceMove = 0; if (!live) try { history.replaceState(null, '', '#' + slug(e)); } catch (_) {} else if (location.hash) try { history.replaceState(null, '', '#'); } catch (_) {} }
    // the picture catches up with the page, walking if it's near and hurrying if it's not
    const target = e + (live ? new Date().getSeconds() / 60 : .5); if (shown === null || scene.still) shown = target; const gap = target - shown; shown = Math.abs(gap) < .02 ? target : shown + gap * .13;
    if (t - last < 30) return; last = t; const x = Math.max(0, Math.min(N - .01, shown)), st = state(x); scene.draw(x, st, t);
    const pg = css(lightAt(clock(x)).page); if (pg !== frame.pg) { frame.pg = pg; document.documentElement.style.setProperty('--page', pg); }
  }
  const h0 = fromHash(); if (h0 !== null) { live = false; e = h0; } else e = nowE(); show(); requestAnimationFrame(frame);
}
