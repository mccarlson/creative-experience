// Reads minutes/*.txt, checks that the town holds together, and writes day.js.
// Format of a line:  MM WHO[+WHO].PLACE[!] text      ("!" marks a gift given, or found)
const fs = require('fs'), path = require('path');
const { PEOPLE, OTHERS, PLACES, RING } = require('./town.js');
const errs = [], warn = [], rows = [], at = {}, gave = {}, found = {}, seen = new Map();
const files = ['00', '01', '1b', ...Array.from({ length: 22 }, (_, i) => String(i + 2).padStart(2, '0'))];

files.forEach((f, h) => {
  const L = fs.readFileSync(path.join(__dirname, 'minutes', f + '.txt'), 'utf8').trim().split('\n');
  if (L.length !== 60) errs.push(`${f}: ${L.length} minutes`);
  L.forEach((s, i) => {
    const m = s.match(/^(\d\d) ([A-Z+]+)\.([A-Z0-9]+)(!?) (.+)$/), id = `${f}:${String(i).padStart(2, '0')}`;
    if (!m || +m[1] !== i) return errs.push(`${id} malformed: ${s.slice(0, 50)}`);
    const [, , who, place, flag, text] = m, e = h * 60 + i;
    if (!PLACES[place]) errs.push(`${id} no such place ${place}`);
    const W = who.split('+');
    for (const w of W) {
      if (!PEOPLE[w] && !OTHERS[w]) errs.push(`${id} no such soul ${w}`);
      // nobody can be in two places in consecutive minutes unless the places are neighbours
      if (PEOPLE[w]) {
        const p = at[w];
        if (p && p.place !== place && e - p.e < 2 && !near(p.place, place)) warn.push(`${id} ${w} ${p.place} -> ${place} in ${e - p.e} min`);
        if (p && (p.place === 'FL') !== (place === 'FL') && p.place !== 'FE' && place !== 'FE' ) {
          const c = e >= 120 ? e - 60 : e;
          if (c < 420 || c > 1053) errs.push(`${id} ${w} crossed the river with no ferry running`);
        }
        at[w] = { place, e };
      }
    }
    if (flag) {
      const book = f === '1b' ? gave : found;
      if (book[W[0]] !== undefined) errs.push(`${id} ${W[0]} flagged twice`);
      book[W[0]] = e;
    }
    if (seen.has(text)) errs.push(`${id} repeats ${seen.get(text)}`);
    seen.set(text, id);
    if (/ {2}|—|"[^"]*$/.test(text.replace(/"[^"]*"/g, 'x'))) warn.push(`${id} punctuation: ${text.slice(0, 60)}`);
    rows.push([place, who, curl(text)]);
  });
});
// straight quotes in the manuscript, proper ones on the page
function curl(s) { return s.replace(/(^|[\s(\u2018])"/g, '$1\u201c').replace(/"/g, '\u201d').replace(/(^|[\s(\u201c])'/g, '$1\u2018').replace(/'/g, '\u2019').replace(/\.\.\./g, '\u2026'); }
function near(a, b) {
  const g = [['T1','T2','T3','T4','TR'],['HW','RS'],['AL','LN'],['QC','QY','FE'],['QY','BY'],['CH','VI'],['LA','CF','BK','SQ','BS','HW'],['FL','FE'],['RS','BS'],['CF','QY'],['SQ','LB'],['HW','QY']];
  return g.some(s => s.includes(a) && s.includes(b));
}
// The kindnesses must form one closed loop through everybody.
for (const p of Object.keys(PEOPLE)) {
  if (gave[p] === undefined) errs.push(`${p} never gave`);
  if (found[p] === undefined) errs.push(`${p} never received`);
}
let p = 'NK', n = 0; do { p = RING[p]; n++; } while (p && p !== 'NK' && n < 99);
if (n !== Object.keys(PEOPLE).length) errs.push(`ring closes after ${n}`);
for (const g in RING) if (found[RING[g]] <= gave[g]) errs.push(`${RING[g]} found it before ${g} did it`);

warn.forEach(w => console.log('  note ', w));
if (errs.length) { errs.forEach(x => console.error('  ERROR', x)); process.exit(1); }
fs.writeFileSync(path.join(__dirname, 'day.js'),
  '// Built from minutes/*.txt by build.js. [place, who, text], one row per minute, 1,500 of them.\n' +
  'window.DAY=[\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n];\n' +
  'window.GAVE=' + JSON.stringify(gave) + ';\nwindow.FOUND=' + JSON.stringify(found) + ';\n');

// ---- lives/: the years, the people, the rooms, and what comes through the door
const read = f => fs.readFileSync(path.join(__dirname, 'lives', f), 'utf8'), bad = m => { console.error('  ERROR', m); process.exitCode = 1; };
const chunks = t => ('\n' + t.trim()).split(/\n# /).slice(1).map(c => { const i = c.indexOf('\n'); return [c.slice(0, i).split('|').map(x => x.trim()), curl(c.slice(i + 1).trim())]; });
const years = chunks([1, 2, 3, 4].map(n => read(`years-${n}.txt`)).join('\n')).map(([[y, m, at, place, cast, flags = '', extra = ''], t]) => { const [h, mi] = at.split(':'); return { y: +y, m: +m, c: +h * 60 + +mi, place, cast: cast ? cast.split(/\s+/) : [], flags: flags.split(/\s+/).filter(Boolean), extra, t }; });
years.slice(0, 91).forEach((r, i) => { if (r.y !== 1935 + i) bad(`expected ${1935 + i}, found ${r.y}`); });
if (years.length !== 94) bad(`${years.length} years`);
for (const r of years) if (r.place !== 'none' && !PLACES[r.place]) bad(`${r.y} no such place ${r.place}`);
const people = {}; for (const [[w], t] of chunks(read('people.txt'))) { const m = t.match(/^Life\n([\s\S]+)\nMine\n([\s\S]+)\nVoice\n([\s\S]+)$/); if (!PEOPLE[w] || !m) bad(`people.txt: ${w}`); else people[w] = { life: m[1].trim(), mine: m[2].trim(), voice: m[3].trim() }; }
if (Object.keys(people).length !== 16) bad('somebody has no life');
const rooms = {}; for (const [[w, name], t] of chunks(read('rooms.txt'))) rooms[w] = { name: curl(name), things: t.split('\n').filter(Boolean).map(l => { const [key, label, y, ...x] = l.split(' | '), [id, before] = key.split('@'); const [yy, second] = y.split('-'); const at = y === '-' ? -1 : years.findIndex(r => r.y === +yy) + (second ? 1 : 0); if (at < 0 && y !== '-') bad(`rooms.txt: ${id} ${y}`); return { id, label, at, t: x.join(' | '), ...(before ? { before: +before } : {}) }; }) };
const mat = {}; for (const [[k, from], t] of chunks(read('mat.txt'))) mat[k] = { from, t };
const ruth = chunks([1, 2, 3].map(n => read(`ruth-${n}.txt`)).join('\n')).map(([[h], t]) => { const [d, at, ...flags] = h.split(' '), L = t.split('\n'), g = L.filter(x => x.startsWith('> ')).map(x => x.slice(2)).join('\n'); if (!/^\d{4}-\d\d-\d\d$/.test(d) || !/^\d\d:\d\d$/.test(at)) bad(`letter: ${h}`); return { d, c: +at.slice(0, 2) * 60 + +at.slice(3), flags, t: L.filter(x => !x.startsWith('> ')).join('\n').trim(), g }; });
if (ruth.length !== 191) bad(`${ruth.length} letters`); ruth.forEach((r, i) => { if (i && ruth[i - 1].d >= r.d) bad(`letter out of order: ${r.d}`); });
const minute = s => { const [h, m] = s.split(':'); return h === '1b' ? 120 + +m : +h * 60 + +m + (+h > 1 ? 60 : 0); }, six = {}, sx = read('six.txt').trim().split('\n'); for (const l of sx) { const e = minute(l.slice(0, 5)); if (six[e] || !(e >= 0 && e < 1500)) bad(`six.txt: ${l.slice(0, 20)}`); six[e] = curl(l.slice(6)); }
const did = chunks(read('did.txt')).map(([[k, at, ask], t]) => ({ k, e: minute(at), ask: curl(ask), t }));
fs.writeFileSync(path.join(__dirname, 'more.js'), '// Built from lives/*.txt by build.js.\nLIVES.ruth=[\n' + ruth.map(r => JSON.stringify(r)).join(',\n') + '\n];\nLIVES.six=' + JSON.stringify(six) + ';\nLIVES.did=' + JSON.stringify(did) + ';\n');
fs.writeFileSync(path.join(__dirname, 'lives.js'), '// Built from lives/*.txt by build.js.\nwindow.LIVES={\n"years":[\n' + years.map(r => JSON.stringify(r)).join(',\n') + '\n],\n"people":{\n' + Object.entries(people).map(([k, v]) => `"${k}":${JSON.stringify(v)}`).join(',\n') + '\n},\n"rooms":' + JSON.stringify(rooms) + ',\n"mat":{\n' + Object.entries(mat).map(([k, v]) => `"${k}":${JSON.stringify(v)}`).join(',\n') + '\n}};\n');
const lw = fs.readdirSync(path.join(__dirname, 'lives')).reduce((n, f) => n + read(f).split(/\s+/).length, 0);
console.log(`${years.length} years, ${Object.keys(people).length} lives, ${ruth.length} letters, ${sx.length} minutes at number six, ${lw} words.`);
const words = rows.reduce((a, r) => a + r[2].split(/\s+/).length, 0);
console.log(`${rows.length} minutes, ${words} words, ring of ${n}. The town holds together.`);
