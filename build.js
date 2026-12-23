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
const words = rows.reduce((a, r) => a + r[2].split(/\s+/).length, 0);
console.log(`${rows.length} minutes, ${words} words, ring of ${n}. The town holds together.`);
