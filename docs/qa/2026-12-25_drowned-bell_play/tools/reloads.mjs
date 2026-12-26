// Reload in the middle of scenes: node reloads.mjs <snaps dir> : every autosave the game wrote while a scene was running, loaded again as Continue does; prints where the player stands, Inês's hint and what is open.
import fs from 'fs'; import { launch, open, settle, targets, said } from './lib.mjs';
const dir = process.argv[2], b = await launch();
for (const f of fs.readdirSync(dir).filter(f => /^\d+\.json$/.test(f)).sort()) {
  const s = JSON.parse(fs.readFileSync(dir + '/' + f)); let i = -1;
  for (const w of s.writes) { i++; const last = i === s.writes.length - 1 && !w.busy && !w.cut; if (last) continue; if (!w.busy && !w.cut && JSON.parse(w.v).room === s.room) continue;
    const p = await open(b, { save: w.v }), r = await settle(p, { other: 'stop', timeout: 25000 }), v = JSON.parse(w.v), l = await said(p), t = await targets(p);
    const pins = await p.evaluate(() => S.PINS.filter(q => q.open()).map(q => q.id)), h = await p.evaluate(() => { try { const h = F_().ch >= 5 ? S.ch5Hint() : S.hint(); return h; } catch (e) { try { return Game.flags.ch >= 5 ? S.ch5Hint() : S.hint(); } catch (x) { return 'x ' + x.message; } } });
    console.log(`${f.slice(0, 3)} w${i} "${s.step}" written busy${w.busy} cut${w.cut} in ${w.room} -> room ${r.room} ch${r.ch} busy${r.busy} ${r.timeout ? 'TIMEOUT' : ''} dlg ${r.dlg} said ${l.said} hint ${h} pins ${pins} inv ${r.inv} errs ${p.errs.concat(l.errs)}`); fs.writeFileSync(`${dir}/${f.slice(0, 3)}_w${i}.save`, w.v); await p.context().close(); }
}
await b.close();
