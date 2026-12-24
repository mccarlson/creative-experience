{
  const { PEOPLE, OTHERS, PLACES, RING } = TOWN, { Scene, lightAt, clock, asleep, dark, css } = QUILLET, YEARS = LIVES.years, ROOMS = LIVES.rooms, NY = YEARS.length, $ = id => document.getElementById(id), N = 1500;
  const ids = Object.keys(PEOPLE), GIVER = {}; for (const g in RING) GIVER[RING[g]] = g;
  const GIFT = {}, FIND = {}; for (const w of ids) { GIFT[GAVE[w]] = w; FIND[FOUND[w]] = w; }
  const RUTH = LIVES.ruth, SIX = LIVES.six, DID = LIVES.did, NL = RUTH.length; PLACES.T6 = 'Number six'; OTHERS.YOU = { n: 'you' };
  const isSpare = e => e >= 120 && e < 180;

  // Where everyone is at every minute: wherever they were last seen.
  const POS = [], MINE = {}; { const cur = {}; for (const [p, who] of DAY) for (const w of who.split('+')) if (!(w in cur)) cur[w] = p; DAY.forEach(([p, who], e) => { for (const w of who.split('+')) { cur[w] = p; (MINE[w] = MINE[w] || []).push(e); } POS.push({ ...cur }); }); }

  MINE.YOU = Object.keys(SIX).map(Number).sort((a, b) => a - b);

  // Memory, for this reader only, and only if the browser allows it.
  let mem = { seen: {}, hint: 0, years: {}, cards: {}, mat: {}, post: {}, draft: {}, last: 0, home: null, gifts: {}, tin: 0, read: {}, did: null }; try { mem = { ...mem, ...JSON.parse(localStorage.getItem('spare-hour') || '{}') }; } catch (_) {}
  const save = () => { try { localStorage.setItem('spare-hour', JSON.stringify(mem)); } catch (_) {} };

  const lastVisit = mem.last; let mode = 'day', yi = 0, room = 'T3', ti = 0, li = 0;
  let e = 0, live = true, play = false, who = null, playAt = 0, readAt = 0, sinceMove = 0;
  const cur12 = !/^(en-GB|de|fr|es|it|nl|sv|da|nb|fi|pl|pt|cs|hu|ru|uk|ja|zh|ko)/.test(navigator.language || 'en-US');
  const fmt = (e, html) => { const c = clock(e), h = Math.floor(c / 60), m = String(c % 60).padStart(2, '0'); if (!cur12) return `${String(h).padStart(2, '0')}:${m}`; const t = `${h % 12 || 12}:${m}`, a = h < 12 ? 'am' : 'pm'; return html ? `${t}<small>${a}</small>` : `${t} ${a}`; };
  const nowE = () => { const d = new Date(), c = d.getHours() * 60 + d.getMinutes(); return c < 120 ? c : c + 60; };
  const slug = e => (isSpare(e) ? 'spare-' : 't-') + fmtHash(e), fmtHash = e => { const c = clock(e); return String(Math.floor(c / 60)).padStart(2, '0') + String(c % 60).padStart(2, '0'); };
  const yearSlug = i => { const r = YEARS[i]; return 'y-' + (r.flags.includes('monday') ? 'monday' : r.y + (r.flags.includes('second') ? 'b' : '')); };
  const otherHash = () => { const h = location.hash.slice(1), y = YEARS.findIndex((_, i) => yearSlug(i) === h); if (y >= 0) return () => openYears(y); const n = h.match(/^letter-(\d+)$/); if (n && mem.tin) return () => openTin(n[1] - 1); const m = h.match(/^in-(T3|FH|T6|FL)(?:-([\w-]+))?$/); return m && (m[1] !== 'T6' || mem.home) && (() => openRoom(m[1], m[2])); };
  const fromHash = () => { const m = location.hash.match(/^#(t|spare)-(\d\d)(\d\d)$/); if (!m) return null; const c = +m[2] * 60 + +m[3]; return c > 1439 || +m[3] > 59 ? null : m[1] === 'spare' ? (c >= 60 && c < 120 ? c + 60 : null) : c < 120 ? c : c + 60; };

  // ---- the scene
  const scene = new Scene($('scene'));
  const cache = {}; function state(x) {
    const k = Math.floor(x); if (cache.k === k) return cache.v; const pos = POS[k], c = clock(k), [place, w] = DAY[k], at = {}; let sig = k;
    for (const p of ids) if (!asleep(p, k)) at[pos[p]] = (at[pos[p]] || 0) + 1;
    let fox = null; if (c < 287 || c >= 1072) { const f = MINE.FX.filter(m => m <= k).pop(); if (f !== undefined && k - f < 9 || w === 'FX') fox = DAY[f ?? k][0]; }
    const eve = i => 985 + 50 * r(i), bed = i => 1262 + 150 * r(i + 50), up = i => 372 + 80 * r(i + 9), r = n => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
    cache.k = k; cache.v = { pos, place, beast: w === 'HR' ? 'HR' : 0, six: !!mem.home, fox, sig: 0, steady: c === 1359, flood: Math.sin((k - 60) / 745 * 2 * Math.PI) < 0,
      home: (p, i = 0) => (at[p] || 0) > i || i > 0 && (at[p] || 0) > 0 && c > 1000 && c < 1290, up: (p, q) => pos[p] === q && !asleep(p, k),
      town: (i, care) => care ? c > 1000 && c < 1215 + 60 * r(i) || c > 340 && c < 480 : c > eve(i) && c < bed(i) || c > up(i) && c < 470 || i % 17 === 5 && c < 70 };
    return cache.v;
  }

  // ---- the page
  const NAMES = {}; for (const w of ids) NAMES[PEOPLE[w].n] = w; NAMES.Ines = 'IN'; const NRE = new RegExp(`\\b(${Object.keys(NAMES).join('|')})\\b`, 'g');
  const btn = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; return b; };
  const paras = (el, t) => { el.textContent = ''; for (const s of t.split(/\n+/)) { const p = document.createElement('p'); p.textContent = s; el.append(p); } };
  const have = id => id.startsWith('g-') ? !!mem.gifts[id.slice(2)] : id === 'tin' ? !!mem.tin && !mem.back : id === 'pear' ? !!mem.back && Date.now() - mem.back < 2592e5 : id === 'ripe' ? !!mem.back && Date.now() - mem.back >= 2592e5 : true;
  const things = () => { const out = [], by = {}; for (const t of ROOMS[room].things) if (room !== 'T6' || have(t.id)) (by[t.id] = by[t.id] || []).push(t); for (const id in by) out.push(by[id].filter(t => t.before > e).sort((a, b) => a.before - b.before)[0] || by[id].find(t => !t.before)); return out; };
  const age = (r, y, m) => r.y - y - (r.m < m ? 1 : 0), MONTHS = 'January February March April May June July August September October November December'.split(' ');
  const about = r => { if (r.flags.includes('monday')) return 'One minute of it'; if (r.y === 2026) return r.flags.includes('second') ? 'The same Sunday, just after four' : 'The hour that happened twice'; const w = age(r, 1935, 3), m = age(r, 1943, 6); return `${MONTHS[r.m - 1]}. ${r.y === 1935 ? '' : 'Walter\u2019s ' + w}${m < 0 ? '.' : m === 0 && r.y === 1943 ? ', and here\u2019s Mabel.' : `, Mabel\u2019s ${m || 'nought'}.`}`.replace('. .', '.'); };
  function show(how) {
    const tin = mode === 'tin'; document.body.classList.toggle('years', mode === 'years' || tin); document.body.classList.toggle('tin', tin); document.body.classList.toggle('room', mode === 'room'); $('room').hidden = mode !== 'room' && !tin; $('mine').textContent = ''; $('b-years').setAttribute('aria-pressed', mode === 'years'); $('prev').disabled = mode === 'years' && yi === 0 || tin && li === 0; $('next').disabled = mode === 'years' && yi === NY - 1 || tin && li === NL - 1; $('ruler').hidden = mode === 'room'; $('play').hidden = mode === 'room'; $('now').textContent = mode === 'day' ? 'Now' : mode === 'years' ? 'Sunday' : tin ? 'Home' : room === 'FL' ? 'Turn back' : 'Go out'; $('follow').hidden = mode !== 'day' || !who;
    const lab = { day: ['Previous minute', 'Next minute'], years: ['Previous year', 'Next year'], room: ['Previous thing', 'Next thing'], tin: ['Previous letter', 'Next letter'] }[mode]; $('prev').setAttribute('aria-label', lab[0]); $('next').setAttribute('aria-label', lab[1]); $('scrub').max = mode === 'years' ? 99 : tin ? 999 : N - 1; $('scrub').setAttribute('aria-label', mode === 'years' ? 'Year' : tin ? 'Letter' : 'Minute of the day');
    if (mode === 'day') showDay(how); else { document.body.classList.remove('spare'); mode === 'years' ? showYear() : tin ? showLetter() : showRoom(); $('now').setAttribute('aria-pressed', false); $('play').setAttribute('aria-pressed', play); $('play').textContent = play ? 'Pause' : 'Play'; ruler(); }
    if (how) for (const x of [$('line'), $('mine'), $('after')]) { x.classList.remove('in'); void x.offsetWidth; x.classList.add('in'); }
    $('text').scrollTop = 0; more(); readAt = performance.now();
  }
  const more = () => { const t = $('text'); t.classList.toggle('more', t.scrollHeight - t.scrollTop - t.clientHeight > 6); }; $('text').onscroll = more;
  function showYear() {
    const r = YEARS[yi], after = $('after'); $('time').textContent = r.flags.includes('monday') ? 'Monday' : r.y; $('place').textContent = about(r); $('line').className = 'passage'; paras($('line'), r.t); after.textContent = '';
    if (yi === 0) { const s = document.createElement('span'); s.textContent = 'The strip\u2019s in years now. The blue line is Walter\u2019s life. The green one is Mabel\u2019s, and it starts in 1943.'; after.append(s); }
    for (const k in ROOMS) for (const t of ROOMS[k].things) if (t.at === yi && !t.before && ![2026].includes(r.y)) after.append(btn(`Still there: ${t.label[0].toLowerCase() + t.label.slice(1)}`, () => openRoom(k, t.id)));
    if (r.flags.includes('monday')) after.append(btn('Write to somebody', () => openPost()));
    $('scrub').value = yi; $('scrub').setAttribute('aria-valuetext', $('time').textContent); mem.years[yi] = 1; save();
  }
  // ---- the tin: a hundred and ninety letters, and what was pressed into the pad underneath
  const day0 = Date.parse('1972-09-01'), span = Date.parse('1988-09-01') - day0, when = i => (Date.parse(RUTH[i].d) - day0) / span;
  function showLetter() {
    const L = RUTH[li], other = li === NL - 1, [y, m, d] = L.d.split('-').map(Number), after = $('after'); $('time').textContent = y; $('place').textContent = `${d} ${MONTHS[m - 1]}. ${other ? 'In somebody else\u2019s writing' : `Number ${li + 1} of 190`}`; $('line').className = 'passage'; paras($('line'), L.t); after.textContent = '';
    if (L.g) { const g = document.createElement('div'); g.className = 'ghost'; const s = document.createElement('small'); s.textContent = li < 3 ? 'Pressed into the pad, in Mabel\u2019s hand' : 'In the pad'; paras(g, L.g); g.prepend(s); after.append(g); }
    if (other) { const p = document.createElement('p'); p.textContent = 'There isn\u2019t anything in the pad under that one. It\u2019s got forty-nine sheets in it.'; after.append(p); if (!mem.back) after.append(btn('Take the tin back', () => { mem.back = Date.now(); delete mem.mat.tinback; save(); openRoom('T6', 'pear'); setTimeout(() => drop('tinback'), 6000); })); }
    rm.id = 'NZ'; rm.letter = L; rm.pick = null; mem.read[li] = 1; mem.li = li; save(); $('scrub').value = Math.round(when(li) * 999); $('scrub').setAttribute('aria-valuetext', `${d} ${MONTHS[m - 1]} ${y}`);
  }
  function openTin(i) { mode = 'tin'; live = false; play = false; li = Math.max(0, Math.min(NL - 1, i ?? mem.li ?? 0)); if (mem.mat.tin) mem.mat.tin.read = 1; sinceMove = performance.now(); show(1); rm.fit(); flap(); }

  // ---- number six
  const own = () => mem.home && mem.home.name ? mem.home.name : '';
  function moveIn() { mem.home = { since: Date.now(), name: '' }; if (mem.mat.six) mem.mat.six.read = 1; scene.key = ''; save(); flap(); for (const d of document.querySelectorAll('dialog[open]')) d.close(); openRoom('T6', 'door'); }
  function plate() { $('n-text').value = own(); open('d-name'); }
  function hour() { const U = $('did'); U.textContent = ''; for (const x of DID) { const li = document.createElement('li'); li.append(btn(x.ask, () => { mem.did = { k: x.k, t: Date.now() }; save(); $('d-did').close(); show(1); })); U.append(li); } if (play) { play = false; show(); } open('d-did'); }
  function sixLine() { // what's going on at yours, on top of whatever else the minute's got in it
    const M = $('mine'); M.textContent = ''; if (!mem.home) return; const d = mem.did && DID.find(x => x.k === mem.did.k); const say = (h, t) => { const p = document.createElement('p'), b = document.createElement('b'); b.textContent = h && h + ' '; p.append(b, t); M.append(p); };
    if (d && d.e === e) say('', d.t); if (SIX[e]) say('Number six.', SIX[e]);
  }
  function showRoom() {
    const L = things(), t = L[ti = (ti + L.length) % L.length], after = $('after'), me = room === 'T3' ? 'MA' : 'WA', r = YEARS[t.at]; $('time').textContent = ROOMS[room].name; const p = POS[e][me], g = room === 'T3' ? 'WA' : 'MA'; const wait = 16 - Object.keys(mem.gifts).length; $('place').textContent = room === 'FL' ? `${fmt(e)}, with your back to the river` : room === 'T6' ? (own() ? `${own()}\u2019s house` : 'Yours') + `, ${fmt(e)}` : asleep(me, e) && p === room ? `${PEOPLE[me].n}\u2019s asleep. Mind the floor.` : p === room ? `${PEOPLE[me].n}\u2019s here${POS[e][g] === room && clock(e) > 720 ? ', and so is ' + PEOPLE[g].n : ''}.` : `${PEOPLE[me].n}\u2019s out.`;
    const h = document.createElement('p'), b = document.createElement('b'); b.textContent = t.label + '. '; h.append(b, t.t); $('line').className = 'thing'; $('line').textContent = ''; $('line').append(h); after.textContent = ''; if (r) after.append(btn(`Go to ${r.y}`, () => openYears(t.at))); if (room === 'T6') { if (t.id === 'door') after.append(btn(own() ? 'Change the name on the door' : 'Put a name on the door', plate)); if (t.id === 'tin') after.append(btn(mem.li ? 'Go on with the letters' : 'Open the tin', () => openTin())); if (t.id === 'door' && wait) { const s = document.createElement('p'); s.textContent = wait === 16 ? 'It\u2019s a bit bare. It won\u2019t last. People will call round, once they know you.' : `${wait === 1 ? 'There\u2019s one of them who hasn\u2019t' : wait + ' of them haven\u2019t'} been round yet. They\u2019re shy. You could go and find out who they are.`; after.append(s, btn('See who\u2019s about', () => open('d-people'))); } if (t.id.startsWith('g-')) after.append(btn(`Write to ${PEOPLE[t.id.slice(2)].n}`, () => write(t.id.slice(2)))); }
    if (room === 'T3' && t.id === 'drawer' && mem.tin && !mem.back) after.append(btn('The tin\u2019s at yours', () => openTin())); rm.pick = t.id; rm.id = room; rm.has = room === 'T6' ? Object.fromEntries(L.map(x => [x.id, 1])) : null;
  }
  function openYears(i) { mode = 'years'; live = false; play = false; scene.jump = 1; yi = Math.max(0, Math.min(NY - 1, i)); sinceMove = performance.now(); show(1); }
  function openRoom(k, id) { if (mode !== 'room') back = mode === 'tin' ? 'day' : mode; mode = 'room'; live = false; play = false; room = k; const i = things().findIndex(t => t.id === id); ti = i < 0 ? 0 : i; sinceMove = performance.now(); show(1); rm.fit(); }
  let back = 'day'; const rm = new QROOM.Room($('room'));
  function leave() { if (mode === 'tin') return openRoom('T6', mem.back ? 'pear' : 'tin'); if (mode === 'room' && back === 'years') return openYears(yi); mode = 'day'; back = 'day'; scene.jump = 1; go(e, 'step'); }
  function showDay(how) {
    const [place, w, text] = DAY[e], line = $('line'), after = $('after'), said = new Set(); line.textContent = ''; after.textContent = '';
    let i = 0; for (const m of text.matchAll(NRE)) { line.append(text.slice(i, m.index)); i = m.index + m[0].length; const id = NAMES[m[0]]; if (said.has(id)) line.append(m[0]); else { said.add(id); const b = btn(m[0], () => PEOPLE[id] ? card(id) : follow(id)); b.title = 'About ' + m[0]; line.append(b); } } line.append(text.slice(i));
    line.className = text.length > 175 ? 'long' : '';
    $('time').innerHTML = fmt(e, 1); document.body.classList.toggle('spare', isSpare(e));
    const un = w.split('+').filter(x => PEOPLE[x] && !said.has(x)).map(x => PEOPLE[x].n); $('place').textContent = PLACES[place] + (un.length ? ', with ' + un.join(' and ') : '') + (isSpare(e) ? ', for the second time' : '');
    // the loop: from a thing found, to who did it, to what they found in turn
    if (FIND[e]) { const g = GIVER[FIND[e]]; after.append(btn('Who did this?', () => go(GAVE[g], 'jump'))); }
    else if (GIFT[e]) { const g = GIFT[e], to = RING[g]; after.append(btn(`When ${PEOPLE[to].n === 'Fitz' ? 'Fitz didn\u2019t find out' : PEOPLE[to].n + ' finds it'}`, () => go(FOUND[to], 'jump')), btn(`And who looked after ${PEOPLE[g].n}?`, () => go(FOUND[g], 'jump'))); }
    else if (hello) after.textContent = hello;
    else if (!mem.hint && live) after.textContent = 'This is what\u2019s happening in Quillet right now. There\u2019s a line for every minute of the day.';
    if (place === 'FL') after.append(btn('Turn round', () => openRoom('FL')));
    if (mem.home && isSpare(e) && !mem.did) after.append(btn('You\u2019ve got an hour as well', hour)); else if (mem.home && isSpare(e) && mem.did && Date.now() - mem.did.t < 6e4) { const s = document.createElement('span'); s.textContent = 'Right. Nobody saw. '; after.append(s, btn('See what came of it', () => go(DID.find(x => x.k === mem.did.k).e, 'jump'))); }
    sixLine();
    if (place === 'T3' || place === 'FH' && w.includes('WA')) after.append(btn('Go in', () => openRoom(place)));
    $('scrub').value = e; $('scrub').setAttribute('aria-valuetext', fmt(e) + (isSpare(e) ? ', the second time' : ''));
    $('now').setAttribute('aria-pressed', live); $('play').setAttribute('aria-pressed', play); $('play').textContent = play ? 'Pause' : 'Play'; ruler();
  }
  function mark() { if (mode !== 'day') return; if (!mem.seen[e]) { mem.seen[e] = 1; save(); } }
  function go(x, how) {
    if (mode !== 'day') { mode = 'day'; back = 'day'; scene.jump = 1; } if (how !== 'live') hello = '';
    x = (x + N) % N; const was = e; live = how === 'live'; if (how !== 'play') play = play && how === 'live' ? false : how === 'step' ? play : false; if (!live) mem.hint = 1; e = x;
    if (how !== 'drag' && clock(e) % 60 === 0 && Math.abs(was - e) === 1 && !(e === 120)) QSOUND.bell((clock(e) / 60) % 12 || 12);
    show(how !== 'drag'); sinceMove = performance.now(); if (how === 'jump') mark();
  }
  const step = d => { if (mode === 'years') { const j = yi + d; if (j < 0 || j >= NY) { play = false; return show(); } yi = j; scene.jump = 1; sinceMove = performance.now(); return show(1); } if (mode === 'tin') { const j = li + d; if (j < 0 || j >= NL) { play = false; return show(); } li = j; sinceMove = performance.now(); return show(1); } if (mode === 'room') { ti += d; sinceMove = performance.now(); return show(1); }
    const L = who ? MINE[who] : null; if (!L) return go(e + d, play ? 'play' : 'step'); const x = d > 0 ? L.find(m => m > e) ?? L[0] : L.filter(m => m < e).pop() ?? L[L.length - 1]; go(x, play ? 'play' : 'step'); };
  function follow(w) {
    if (mode !== 'day') { mode = 'day'; scene.jump = 1; show(); }
    who = w; const f = $('follow'); f.hidden = !w; f.textContent = ''; if (!w) { ruler(); return; }
    const p = PEOPLE[w] || OTHERS[w]; const s = document.createElement('span'); s.textContent = `Following ${p.n}. ${MINE[w].length} minutes today.`; f.append(s, btn('Stop', () => follow(null)));
    if (!MINE[w].includes(e)) step(1); else { live = false; mem.hint = 1; show(); }
  }

  // ---- the other strip: a life's worth of sky, and the lives along it
  function yearStrip(g, W, Hh) {
    const X = i => 3 + i / 99 * (W - 6), y = 4, h = Hh - 42, cw = X(1) - X(0); g.clearRect(0, 0, W, Hh);
    YEARS.forEach((r, i) => { const L = lightAt(r.c); g.globalAlpha = mem.years[i] ? 1 : .55; g.fillStyle = r.flags.includes('monday') ? '#ff8a2b' : r.flags.includes('snow') ? '#dfe8ea' : css(L.foot.map((v, k) => (v + L.top[k]) / 2)); g.fillRect(X(i) - cw / 2, y, cw + .4, h); }); g.globalAlpha = 1;
    const lane = (a, b, k, c, w = 3) => { g.fillStyle = c; g.fillRect(X(a - 1935) - cw / 2, y + h + 4 + k * 4.4, X(b - 1935) - X(a - 1935) + cw, w); }; lane(1935, 2028, 0, '#6f9bd0'); lane(1943, 2028, 1, '#86b866'); lane(1959, 2011, 2, '#e0a83c', 2); lane(1966, 1972, 3, '#c98a5a', 2);
    g.font = '700 13px Alegreya, Georgia, serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(248,238,219,.78)'; for (let q = 1940; q <= 2020; q += 10) g.fillText(q % 20 && W < 340 ? '' : q, X(q - 1935), Hh - 3);
    const x = X(yi); g.fillStyle = 'rgba(10,24,28,.85)'; g.fillRect(x - 3.5, 0, 7, y + h + 4); g.fillStyle = '#fff8e8'; g.fillRect(x - 1.5, 1, 3, y + h + 2);
  }
  function tinStrip(g, W, Hh) { // one blue stroke for each letter. You can see it thin out
    const X = f => 4 + f * (W - 8), h = Hh - 24; g.clearRect(0, 0, W, Hh); g.fillStyle = 'rgba(248,238,219,.1)'; g.fillRect(0, 5, W, h - 5); RUTH.forEach((L, i) => { g.fillStyle = i === NL - 1 ? '#f6ecd6' : mem.read[i] ? '#8fc1ee' : '#4f7ba6'; g.fillRect(X(when(i)) - .9, i === NL - 1 ? 5 : 11, 1.8, i === NL - 1 ? h - 5 : h - 17); });
    g.font = '700 13px Alegreya, Georgia, serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(248,238,219,.78)'; for (let y = 1974; y <= 1988; y += 2) g.fillText(y, Math.min(W - 15, X((Date.parse(y + '-01-01') - day0) / span)), Hh - 5); const x = X(when(li)); g.fillStyle = 'rgba(10,24,28,.85)'; g.fillRect(x - 3.5, 0, 7, h + 4); g.fillStyle = '#fff8e8'; g.fillRect(x - 1.5, 1, 3, h + 2);
  }
  // ---- the strip: twenty-five hours of sky
  function ruler() {
    const cv = $('day'), r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; const W = r.width, Hh = r.height; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(Hh * d)) { cv.width = Math.round(W * d); cv.height = Math.round(Hh * d); }
    const g = cv.getContext('2d'), X = m => m / (N - 1) * (W - 6) + 3, y = 6, h = Hh - 26; g.setTransform(d, 0, 0, d, 0, 0); if (mode === 'years') return yearStrip(g, W, Hh); if (mode === 'tin') return tinStrip(g, W, Hh); g.clearRect(0, 0, W, Hh);
    for (let m = 0; m < N; m += 5) { const L = lightAt(clock(m)); g.fillStyle = isSpare(m) ? '#ff8a2b' : css(L.foot.map((v, i) => (v + L.top[i]) / 2)); g.fillRect(X(m), y, X(5) - X(0) + .7, h); }
    g.fillStyle = 'rgba(255,248,230,.95)'; if (who) for (const m of MINE[who]) g.fillRect(X(m) - .5, y + h * .3, 1.3, h * .7);
    g.font = '700 13px Alegreya, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const wide = W > 620;
    for (let k = 0; k < 25; k++) { const hr = k < 2 ? k : k - 1, m = k * 60; g.fillStyle = 'rgba(14,30,34,.4)'; g.fillRect(X(m), y + h - 4, 1, 4); const t = cur12 ? hr % 12 || 12 : hr; if (wide || [0, 4, 7, 10, 13, 16, 19, 22].includes(k) || k === 2) { g.fillStyle = k === 2 ? '#ff9a45' : 'rgba(248,238,219,.78)'; g.fillText(t, Math.max(7, X(m + (k === 2 ? 30 : 0))), Hh - 5); } }
    const x = X(e); g.fillStyle = 'rgba(10,24,28,.85)'; g.fillRect(x - 3.5, 0, 7, y + h + 5); g.fillStyle = '#fff8e8'; g.fillRect(x - 1.5, 1, 3, y + h + 3);
  }

  // ---- the panels
  const youRow = () => { const L = $('people'), o = $('p-you'); if (o) o.remove(); if (!mem.home) return; const li = document.createElement('li'), b = btn('', () => { $('d-people').close(); openRoom('T6'); }), i = document.createElement('i'), n = document.createElement('b'), s = document.createElement('span'); li.id = 'p-you'; i.style.background = '#ff9a3d'; n.textContent = own() || 'You'; s.textContent = 'Number six, Tanner\u2019s Row. Go in.'; b.append(i, n, s); li.append(b, btn('Follow yourself through the day', () => { $('d-people').close(); follow('YOU'); })); L.prepend(li); };
  const list = $('people'); for (const w of [...ids, 'IN', 'FX', 'HR']) { const p = PEOPLE[w] || OTHERS[w], li = document.createElement('li'), b = btn('', () => { $('d-people').close(); PEOPLE[w] ? card(w) : follow(w); }), i = document.createElement('i'), n = document.createElement('b'), s = document.createElement('span'); i.style.background = p.c || { IN: '#f6b7a0', FX: '#d2622b', HR: '#8fa3ab' }[w]; n.textContent = p.full || { FX: 'The fox', HR: 'The heron' }[w]; s.textContent = p.bio || { FX: 'Nights only. Has seen everything and is not saying.', HR: 'I watched it all day. Judge for yourself.' }[w]; b.append(i, n, s); li.append(b); list.append(li); }
  // ---- somebody's page
  const open = id => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); $(id).showModal(); $(id).scrollTop = 0; };
  function card(w) {
    const p = PEOPLE[w], L = LIVES.people[w], line = DAY[MINE[w].filter(m => m <= e).pop() ?? MINE[w][0]]; $('h-person').textContent = p.full; $('p-bio').textContent = p.bio; $('p-now').textContent = asleep(w, e) ? `${p.n}\u2019s asleep at the moment.` : `${mode === 'day' ? 'Now' : 'On Sunday'}: ${PLACES[line[0]]}.`; $('d-person').style.setProperty('--who', p.c);
    const D = $('p-do'); D.textContent = ''; const shut = f => () => { $('d-person').close(); f(); }; if (w === 'MA' || w === 'WA') D.append(btn('The years', shut(() => openYears(w === 'MA' ? 8 : 0))), btn(w === 'MA' ? 'Go into the kitchen' : 'Go into the room', shut(() => openRoom(w === 'MA' ? 'T3' : 'FH')))); D.append(btn(`Write to ${p.n}`, () => write(w)), btn(`Follow through the day`, shut(() => follow(w))));
    paras($('p-life'), L.life); paras($('p-mine'), L.mine); mem.cards[w] = 1; save(); if (play) { play = false; show(); } open('d-person');
  }

  // ---- the post
  const nameOf = w => w === 'CL' ? 'Claude' : PEOPLE[w].full, first = w => w === 'CL' ? 'Claude' : PEOPLE[w].n; let to = null; const busy = {}, WHY = { none: 'There\u2019s no post from here. Letters only go when this is open in Claude.', not_granted: 'The post can\u2019t go without your say-so. If you change your mind, press it again.', rate_limited: 'The sack\u2019s full for now. Your letter\u2019s safe; try it again later.' };
  function letters() { if ((mem.post[to] || []).length || busy[to]) $('w-label').textContent = 'Write back'; const P = $('w-post'); P.textContent = ''; for (const x of mem.post[to] || []) for (const k of ['me', 'them']) { if (!x[k]) continue; const a = document.createElement('article'); a.className = 'letter ' + k; paras(a, x[k]); P.append(a); } if (busy[to]) { for (const k of ['me', 'them']) { if (k === 'me' && !busy[to].me) continue; const a = document.createElement('article'); a.className = 'letter ' + k; paras(a, busy[to][k] || `${first(to)}\u2019s looking for a pen.`); if (k === 'them') a.id = 'w-coming'; P.append(a); } } $('w-send').disabled = $('w-news').disabled = !!busy[to]; }
  // word gets about: somebody who's heard from you tells somebody else, in a day or so
  const heard = w => { if (w === 'CL') return []; const out = []; for (const o in mem.post) if (o !== w && QPOST.TALKS[o]) for (const x of mem.post[o].slice(-3)) if (x.me && Date.now() - (x.at || 0) > 72e6) out.push({ from: o, me: x.me.slice(0, 500), at: x.at }); return out.sort((a, b) => b.at - a.at).slice(0, 4); };
  const rumour = w => mem.gossip && mem.gossip.w === w && !mem.gossip.done && heard(w).length > 0;
  const knows = w => ({ home: mem.home, gave: !!mem.gifts[w], heard: heard(w), did: mem.did && DID.find(x => x.k === mem.did.k) });
  function write(w) { to = w; $('h-write').textContent = nameOf(w); $('w-label').textContent = (mem.post[w] || []).length ? 'Write back' : { MA: 'She\u2019ll want to know what you\u2019re after.', WA: 'You could ask him who the statue is. Nobody ever has.', BE: 'She\u2019ll file it.', CL: 'This one comes to me, as myself.', OD: 'Keep it short.' }[w] || 'Say whatever you like.'; $('w-text').value = mem.draft[w] || ''; $('w-say').textContent = ''; $('w-talk').textContent = w === 'CL' ? 'What you say to me stays with me.' : QPOST.TALKS[w] ? `${first(w)} talks. ${QPOST.TALKS[w]}` : `${first(w)} won\u2019t repeat it.`; const news = rumour(w); $('w-news').hidden = !news; $('w-news').textContent = `${first(w)} wants a word. What is it?`; letters(); if (play) { play = false; show(); } open('d-write'); if ((mem.post[w] || []).length) requestAnimationFrame(() => $('w-label').scrollIntoView({ block: 'center' })); QPOST.sample().then(s => { if (!s && to === w && !window.claude) $('w-say').textContent = WHY.none; }); }
  $('w-text').oninput = () => { mem.draft[to] = $('w-text').value; save(); };
  $('w-news').onclick = () => send('', true); $('w-send').onclick = () => send($('w-text').value.trim());
  async function send(text, first) {
    const w = to; if (!text && !first || busy[w]) return; busy[w] = { me: text, them: '' }; $('w-say').textContent = ''; if (!first) $('w-text').value = ''; else $('w-news').hidden = true; letters(); $('w-coming').scrollIntoView({ block: 'nearest' });
    try {
      const t = await QPOST.reply(w, e, mem.post[w] || [], text, knows(w), t => { if (/^Thinking/.test(t)) return; busy[w].them = t; if (to === w && $('w-coming')) paras($('w-coming'), t); });
      (mem.post[w] = mem.post[w] || []).push({ me: text, them: t, at: Date.now() }); mem.post[w] = mem.post[w].slice(-20); if (first) { mem.gossip.done = Date.now(); if (mem.mat['r-' + w]) mem.mat['r-' + w].read = 1; } else delete mem.draft[w]; delete busy[w]; save(); if (to === w && $('d-write').open) letters(); else { mem.mat['p-' + w] = { t: Date.now(), read: 0 }; save(); flap(); }
    } catch (x) { delete busy[w]; if (!first) mem.draft[w] = text; save(); if (to === w) { if (!first) $('w-text').value = text; else $('w-news').hidden = false; $('w-say').textContent = WHY[x && x.code] || 'It came back. Your letter\u2019s still here, so you can post it again.'; letters(); } }
  }
  // things that come through the door without being asked for
  const settled = m => mem.home && Date.now() - mem.home.since > m * 6e4;
  const KNOCK = [['six', () => !mem.home], ['back', () => lastVisit && Date.now() - lastVisit > 72e6 && !hereOnce], ['tin', () => settled(1)], ['turn', () => settled(3)], ['seventeen', () => mem.did && Date.now() - mem.did.t > 12e4], ['rack', () => settled(6)], ['monday', () => mem.years[NY - 1]], ['loop', () => ids.every(linked)], ['everyone', () => ids.every(w => mem.cards[w])], ['years', () => Object.keys(mem.years).length > 30], ['late', () => new Date().getHours() < 4], ['cat', () => Object.keys(mem.seen).length > 100], ['whole', () => Object.keys(mem.seen).length > 500]];
  let calls = false, hereOnce = 0, dropped = 0, hello = ''; const t0 = performance.now(), unread = () => Object.keys(mem.mat).find(k => !mem.mat[k].read);
  function flap() { const k = unread(), f = $('flap'); f.hidden = !k; if (k) f.textContent = k.startsWith('p-') ? `${first(k.slice(2))} has written back` : k.startsWith('r-') ? `${first(k.slice(2))} wants a word` : k.startsWith('g-') ? 'Somebody\u2019s been round to yours' : k === 'tin' ? 'Mabel\u2019s been across the road' : k === 'six' ? 'There\u2019s a letter for you' : 'Something\u2019s come through the door'; }
  function drop(k) { mem.mat[k] = { t: Date.now(), read: 0 }; dropped = performance.now(); save(); flap(); }
  function door() {
    const t = performance.now(); if (unread() || document.querySelector('dialog[open]') || t - t0 < (mem.home ? 2e4 : 4e3) || dropped && t - dropped < 45e3) return;
    if (mem.home && (calls = !calls)) { // the neighbours, one at a time, once they know who you are
      const w = ['PE', 'NK', 'WA', 'CO', 'MA', ...ids].find(w => !mem.gifts[w] && (mem.cards[w] || (mem.post[w] || []).length)); if (w && settled(.5)) { mem.gifts[w] = Date.now(); return drop('g-' + w); }
      if (!mem.gossip || mem.gossip.done && Date.now() - mem.gossip.done > 72e6) { const L = ids.filter(w => heard(w).length && !(mem.post[w] || []).some(x => Date.now() - x.at < 72e6)), v = L[Math.floor(Math.random() * L.length)]; if (v) { mem.gossip = { w: v }; return drop('r-' + v); } } } const n = KNOCK.find(([k, f]) => (!mem.mat[k] || k === 'back' && Date.now() - mem.mat[k].t > 72e6) && f()); if (!n) return; if (n[0] === 'back') hereOnce = 1; drop(n[0]);
  }
  function read(k) { if (mem.mat[k]) mem.mat[k].read = 1; save(); flap(); if (/^[pr]-/.test(k)) return write(k.slice(2)); if (k.startsWith('g-')) return openRoom('T6', k); const m = LIVES.mat[k]; $('h-letter').textContent = m.from === 'CL' ? 'From me' : `From ${PEOPLE[m.from].n}`; paras($('l-text'), m.t); $('l-do').textContent = ''; if (k === 'six' && !mem.home) $('l-do').append(btn('Take the key', moveIn)); if (k === 'tin') { mem.tin = mem.tin || Date.now(); save(); if (!mem.back) $('l-do').append(btn('Open the tin', () => { $('d-letter').close(); openTin(); })); } if (k === 'turn') $('l-do').append(btn('Turn round', () => { $('d-letter').close(); openRoom('FL'); })); $('l-do').append(btn('Write back', () => write(m.from))); open('d-letter'); }
  $('flap').onclick = () => read(unread());
  function openPost() {
    const U = $('post'); U.textContent = ''; const row = (a, b, f) => { const li = document.createElement('li'), x = btn('', f), n = document.createElement('b'), s = document.createElement('span'); n.textContent = a; s.textContent = b; x.append(n, s); li.append(x); U.append(li); };
    const got = Object.keys(mem.mat).filter(k => LIVES.mat[k]), sent = Object.keys(mem.post); $('post-say').textContent = got.length || sent.length ? 'You can write to anybody here. They\u2019ll answer.' : 'Nothing yet. You can write to anybody here, and they\u2019ll answer.';
    for (const k of got) row(first(LIVES.mat[k].from), LIVES.mat[k].t.split('\n')[1].slice(0, 70) + '\u2026', () => read(k)); for (const w of [...ids, 'CL']) row(first(w), sent.includes(w) ? mem.post[w].slice(-1)[0].them.replace(/\s+/g, ' ').slice(0, 70) + '\u2026' : 'Write', () => write(w)); open('d-post');
  }
  $('n-form').onsubmit = ev => { ev.preventDefault(); mem.home.name = $('n-text').value.trim().slice(0, 40); save(); $('d-name').close(); show(1); };
  $('b-post').onclick = openPost; $('b-six').onclick = () => { $('d-about').close(); mem.home ? openRoom('T6') : (mem.mat.six = mem.mat.six || { t: Date.now(), read: 0 }, read('six')); }; $('b-me').onclick = () => write('CL');
  if (lastVisit) { const d = Math.floor((Date.now() - lastVisit) / 864e5); if (d > 0) hello = `You were last here ${d === 1 ? 'yesterday' : d + ' days ago'}. It\u2019s still Sunday.`; }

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
  for (const [b, d, f] of [['b-people', 'd-people', youRow], ['b-ring', 'd-ring', ring], ['b-about', 'd-about', () => { const n = Object.keys(mem.seen).length; $('tally').textContent = `You\u2019ve been there for ${n === 1 ? 'one' : n.toLocaleString()} of its 1,500 minutes, and ${Object.keys(mem.years).length} of its ${NY - 2} years.`.replace(/(\d+) of its 92/, (_, q) => `${Math.min(92, q)} of its 92`); }]]) $(b).onclick = () => { if (play) { play = false; show(); } f && f(); $(d).showModal(); $(d).scrollTop = 0; };
  for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', ev => { if (ev.target === d) { const r = d.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) d.close(); } });

  // ---- controls
  $('prev').onclick = () => step(-1); $('next').onclick = () => step(1); $('b-years').onclick = () => mode === 'years' ? leave() : openYears(yi); $('now').onclick = () => { if (mode !== 'day') return leave(); follow(null); go(nowE(), 'live'); };
  $('play').onclick = () => { play = !play; live = false; mem.hint = 1; show(); };
  $('room').onclick = ev => { if (mode !== 'room') return; const r = ev.currentTarget.getBoundingClientRect(), id = rm.hit(ev.clientX - r.left, ev.clientY - r.top); if (id) { ti = things().findIndex(t => t.id === id); sinceMove = performance.now(); show(1); } };
  $('scrub').oninput = ev => { if (mode === 'tin') { const f = ev.target.value / 999; let j = 0; for (let i = 1; i < NL; i++) if (Math.abs(when(i) - f) < Math.abs(when(j) - f)) j = i; if (j !== li) { li = j; play = false; sinceMove = performance.now(); show(); } return; } if (mode !== 'years') return go(+ev.target.value, 'drag'); const v = Math.min(NY - 1, +ev.target.value); if (v !== yi) { yi = v; play = false; scene.jump = 1; sinceMove = performance.now(); show(); } };
  $('b-sound').onclick = () => { let on = false; try { on = QSOUND.toggle(() => { if (mode === 'years' || mode === 'tin') { const r = mode === 'tin' ? RUTH[li] : YEARS[yi], f = r.flags; return { night: dark(r.c) > .5, spare: 0, stopped: 0, rain: f.includes('rain') || f.includes('storm') || f.includes('flood'), flow: 1 }; } const c = clock(e); return { night: dark(c) > .5, spare: isSpare(e), stopped: isSpare(e), rain: c >= 850 && c < 890, flow: Math.sin((e - 60) / 745 * 2 * Math.PI) }; }); } catch (_) {} $('b-sound').setAttribute('aria-pressed', on); };
  $('scene').onclick = ev => { const r = ev.currentTarget.getBoundingClientRect(), q = scene.hit(ev.clientX - r.left, ev.clientY - r.top); let p = q; if (!p || mode !== 'day') return; if (p === 'T6') { if (mem.home) return openRoom('T6'); p = 'TR'; } for (let i = 1; i <= N; i++) if (DAY[(e + i) % N][0] === p) { if (who) follow(null); return go(e + i, 'step'); } };
  addEventListener('keydown', ev => { if (document.querySelector('dialog[open]') || ev.target === $('scrub')) return; if (ev.key === 'ArrowRight') step(1); else if (ev.key === 'ArrowLeft') step(-1); else return; ev.preventDefault(); });
  addEventListener('hashchange', () => { const o = otherHash(); if (o) return o(); const h = fromHash(); if (h !== null && (h !== e || mode !== 'day')) go(h, 'jump'); });
  const fit = () => { scene.fit(); rm.fit(); ruler(); more(); }; const ro = new ResizeObserver(fit); ro.observe($('view')); ro.observe($('ruler'));
  document.fonts && document.fonts.ready.then(() => { scene.key = ''; ruler(); });

  // ---- what the town looked like, that year
  const YV = {}, yearView = i => { if (YV[i]) return YV[i]; const r = YEARS[i], cow = r.flags.map(f => f.match(/^cow(\d+)/)).find(Boolean); return YV[i] = { ...r, cow: cow ? +cow[1] : r.y > 1951 && r.y < 1979 ? Math.min(14, 1 + Math.floor((r.y - 1951) / 1.9)) : 0 }; };
  const yst = (r, mon) => { const c = r.c, q = n => { const s = Math.sin(n * 91.7 + r.y) * 43758.5; return s - Math.floor(s); }, late = r.flags.includes('bunting') || r.flags.includes('eclipse') || r.place === 'PI' && r.y === 1969; return { pos: {}, place: r.place, beast: 0, fox: null, sig: 0, steady: 0, flood: 1, quiet: 1, home: p => mon ? ['T3', 'FH', 'VI', 'QC', 'T1', 'LA'].includes(p) : p === r.place && r.cast.length > 0, up: (w, p) => mon && p === 'RS', town: i => mon ? q(i) > .22 : late ? q(i) > .1 : c > 985 + 60 * q(i) && c < 1290 + 110 * q(i + 50) || c > 330 + 90 * q(i + 9) && c < 480 }; };

  // ---- time passing
  let shown = null, last = 0;
  function frame(t) {
    requestAnimationFrame(frame); if (document.hidden) return;
    if (live && nowE() !== e) go(nowE(), 'live'); if (t - (frame.door || 0) > 4000) { frame.door = t; door(); mem.last = Date.now(); save(); }
    if (play && t - readAt > 1500 + (mode === 'years' ? YEARS[yi].t.length : mode === 'tin' ? (RUTH[li].t + RUTH[li].g).length : DAY[e][2].length + (mem.home && SIX[e] || '').length) * 52) step(1);
    if (t - readAt > 1400) mark();
    if (sinceMove && t - sinceMove > 700) { sinceMove = 0; if (mode !== 'day') { try { history.replaceState(null, '', '#' + (mode === 'years' ? yearSlug(yi) : mode === 'tin' ? 'letter-' + (li + 1) : `in-${room}-${rm.pick}`)); } catch (_) {} } else if (!live) try { history.replaceState(null, '', '#' + slug(e)); } catch (_) {} else if (location.hash) try { history.replaceState(null, '', '#'); } catch (_) {} }
    // the picture catches up with the page, walking if it's near and hurrying if it's not
    const target = e + (live ? new Date().getSeconds() / 60 : .5); if (shown === null || scene.still) shown = target; const gap = target - shown; shown = Math.abs(gap) < .02 ? target : shown + gap * .13;
    if (t - last < 30) return; last = t; const x = Math.max(0, Math.min(N - .01, shown)), st = state(x); let lx = clock(x);
    if (mode === 'years') { const r = YEARS[yi], ye = r.c < 120 ? r.c : r.c + 60, mon = r.flags.includes('monday'); if (scene.Y !== yearView(yi)) scene.key = ''; scene.Y = yearView(yi); scene.focus = mon || r.place === 'none' || r.flags.includes('eclipse') ? null : { place: r.place, z: innerWidth < 860 ? 2.5 : 2.1 }; scene.draw(ye, yst(r, mon), t); lx = r.c; }
    else if (mode !== 'day') { rm.draw(e, st, t, scene.still); if (mode === 'tin') lx = RUTH[li].c; }
    else { if (scene.Y) scene.key = ''; scene.Y = null; scene.focus = who && POS[e][who] ? { place: POS[e][who], z: 1.7 } : null; scene.draw(x, st, t); }
    const pg = css(lightAt(lx).page); if (pg !== frame.pg) { frame.pg = pg; document.documentElement.style.setProperty('--page', pg); }
  }
  const h0 = fromHash(); if (h0 !== null) { live = false; e = h0; } else e = nowE(); const o0 = otherHash(); if (o0) { e = nowE(); o0(); } else show(); flap(); requestAnimationFrame(frame);
}
