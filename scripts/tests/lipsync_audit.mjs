// Does every spoken line move a mouth? Reads what lip_probe.js recorded (AUDIT=<file> on smoke.mjs and play.mjs), js/lines.js,
// js/lipsync.js and js/faces.js:  node scripts/tests/lipsync_audit.mjs <file>
// Lists, per speaker, the paintings a line was spoken in that have no mouth shapes, lines with no timing, and lines never heard.
import fs from 'fs';
import vm from 'vm';
const root = new URL('../../', import.meta.url).pathname, w = { window: {} }; w.window.window = w.window; vm.createContext(w);
for (const f of ['js/lines.js', 'js/lipsync.js', 'js/faces.js']) vm.runInContext(fs.readFileSync(root + f, 'utf8'), w);
const W = w.window, LINES = W.LINES || vm.runInContext('LINES', w), LIP = W.LIPSYNC || W.LIPS || {}, FACES = W.FACES;
const seen = {};
for (const row of fs.readFileSync(process.argv[2], 'utf8').trim().split('\n')) for (const [id, r] of Object.entries(JSON.parse(row))) {
  const s = seen[id] || (seen[id] = { off: false, keys: {} }); s.off ||= r.off; for (const k in r.keys) s.keys[k] = (s.keys[k] || 0) + r.keys[k];
}
const ok = (k, who) => { const f = FACES[k + '__' + who] || FACES[k]; return !!(f && f.ok && f.mouths && f.mouths.length); };
const bad = {}, never = {}, noCue = []; let good = 0, total = 0;
for (const [id, [who]] of Object.entries(LINES)) {
  if (who === 'narr') continue; total++;
  if (!(LIP[who] || {})[id]) noCue.push(id);
  const s = seen[id]; if (!s) { (never[who] ||= []).push(id); continue; }
  const miss = Object.keys(s.keys).filter(k => k[0] !== '(' && !ok(k, who)); if (!miss.length) good++;
  for (const k of miss) ((bad[who] ||= {})[k] ||= []).push(id);
}
console.log(`${total} spoken lines; ${Object.keys(seen).length} heard; ${good} with a mouth on every painting; no timing: ${noCue.length} ${noCue.slice(0, 12).join(' ')}`);
for (const [who, B] of Object.entries(bad)) { console.log('\n' + who); for (const [k, l] of Object.entries(B).sort((a, b) => b[1].length - a[1].length)) console.log(`  ${k}  ${l.length}: ${l.slice(0, 5).join(' ')}`); }
console.log('\nnever heard: ' + Object.entries(never).map(([w, l]) => w + ' ' + l.length).join(', ')); if (process.argv[3]) console.log(JSON.stringify(never));
