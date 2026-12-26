// Every place that is open at a moment of the story: node detours.mjs <snaps dir> <out dir> <first number> <n,n,..> : from each snapshot, breadth first through every exit; a snapshot of each room reached (same shape as snap_play's), for table.mjs.
import fs from 'fs'; import { launch, open, settle, targets, said, act, st, snap, NODRAW, turn } from './lib.mjs';
const [dir, out, first, list] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); let n = +first; const b = await launch();
const state = p => p.evaluate(() => localStorage.getItem('drowned-bell-save-v3'));
for (const s of list.split(',')) {
  const src = snap(dir, s), seen = new Set(), q = [{ path: [], sv: src.state }]; let ch0 = JSON.parse(src.state).flags.ch;
  while (q.length) {
    await turn(); const { path, sv } = q.shift();
    const p = await open(b, { save: sv, query: '?life=0', init: NODRAW }); await settle(p, { other: 'last' });
    // the map isn't saved: walk the path from the last saved room
    let bad = null; for (const e of path.slice(-1)) { for (const step of e) { const r = await act(p, step, 'exit', null, { other: 'last', timeout: 60000, skip: true }); if (r.missing || r.timeout) { bad = step + ' ' + JSON.stringify(r).slice(0, 80); break; } } }
    const x = await st(p), l = await said(p), t = await targets(p);
    if (bad) console.log(s, path.flat().join(' > '), 'BAD', bad);
    if (x.ch !== ch0) { console.log(s, path.flat().join(' > '), 'chapter changed', x.ch); await p.context().close(); continue; }
    if (!seen.has(x.room)) {
      seen.add(x.room); const cur = x.room === 'map' ? sv : await state(p); const f = String(n++).padStart(3, '0');
      console.log(f, 'from', s, 'ch' + x.ch, x.room, '|', path.flat().join(' > '), '| said', l.said.join(' '), '| npc', t.npc.map(q => q.id || q).join(','), p.errs.length ? 'ERR ' + p.errs : '');
      if (x.room !== 'map') fs.writeFileSync(`${out}/${f}.json`, JSON.stringify({ step: `${s} ${path.flat().join(' > ')}`, state: cur, room: x.room, writes: [] }));
      for (const h of t.hot.filter(h => h.exit)) q.push({ path: x.room === 'map' ? [...path.slice(0, -1), [...(path.at(-1) || []), h.n]] : [...path, [h.n]], sv: x.room === 'map' ? sv : cur });
    }
    await p.context().close();
  }
}
await b.close();
