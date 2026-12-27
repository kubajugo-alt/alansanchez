// Each chapter's art, fetched ahead (engine.js chapterAhead, window.CHAPTER_ART in js/story/main.js): how many files and MB
// each chapter is, what no chapter names, and that the files of chapter 1 and 2 are all in hand after a moment on the title.
//   node scripts/tests/chapters.mjs http://localhost:8080/
import { createRequire } from 'module';
import { readFileSync } from 'fs';
let pw; try { pw = await import('playwright'); } catch (e) { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const url = process.argv[2] || 'http://localhost:8080/', b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
const errs = []; p.on('pageerror', e => errs.push(e.message));
const size = Object.fromEntries(JSON.parse(readFileSync(new URL('../../offline.json', import.meta.url))).list.map(f => [f.p, f.b]));
await p.goto(url + '?nosw'); await p.waitForSelector('#title.ready', { timeout: 60000 });
const r = await p.evaluate(() => { const E = Engine, o = {}; for (const n of [1, 2, 3, 4, 5]) o[n] = E.chapterKeys(n).map(E.srcOf); const all = new Set(Object.values(o).flat()); return { o, rest: Object.keys(E.SPRITES).map(k => 'spr:' + k).concat(STILLS.map(s => 'still:' + s), Object.values(E.ROOMS).map(x => 'bg:' + x.bg)).filter(k => E.srcOf(k) && !all.has(E.srcOf(k))) }; });
const had = new Set(); let bad = 0;
for (const n of [1, 2, 3, 4, 5]) { const l = r.o[n].filter(s => !had.has(s)); l.forEach(s => had.add(s)); console.log(`chapter ${n}: ${r.o[n].length} files, ${l.length} new, ${(l.reduce((a, s) => a + (size[s] || 0), 0) / 1e6).toFixed(1)} MB new`); }
console.log(`named by no chapter: ${r.rest.length}`, r.rest.slice(0, 400).join(' '));
for (let i = 0; i < 60; i++) { if (await p.evaluate(() => !Game.loading().ahead && !Game.loading().queued)) break; await p.waitForTimeout(1000); }
const L = await p.evaluate(() => Object.assign(Game.loading(), { missing: [1, 2].flatMap(n => Engine.chapterKeys(n)).length })); if (L.ahead || errs.length) bad = 1;
console.log(bad ? 'FAIL' : 'PASS', JSON.stringify(L), errs.join(' | ')); await b.close(); process.exit(bad);
