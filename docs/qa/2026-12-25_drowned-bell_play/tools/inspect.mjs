// Every thing in the bag examined and read: node inspect.mjs <snaps dir> <n,n,..> : a right click on its slot, and its Read/Look tab; prints the words or the document.
import { launch, open, settle, said, snap, NODRAW } from './lib.mjs';
const [dir, list] = process.argv.slice(2), b = await launch(), done = new Set();
for (const n of list.split(',')) { const p = await open(b, { save: snap(dir, n).state, query: '?life=0', init: NODRAW }); await settle(p, { other: 'stop' });
  for (const id of await p.evaluate(() => Game.state.inv.slice())) { const ch = await p.evaluate(() => Game.flags.ch); if (done.has(id + ch)) continue; done.add(id + ch); await said(p);
    const nm = await p.evaluate(id => { const s = document.querySelector(`#inventory .slot[data-id="${id}"]`); s.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); return s.title; }, id); await p.waitForTimeout(250); await settle(p); const a = await said(p);
    await p.evaluate(id => { const s = document.querySelector(`#inventory .slot[data-id="${id}"] .read`); s && s.click(); }, id); await p.waitForTimeout(250); await settle(p); const c = await said(p);
    console.log(n, 'ch' + ch, id.padEnd(20), nm, '| examine:', a.said.join(' ') || (a.closeups ? 'document' : 'NOTHING'), '| tab:', c.said.join(' ') || (c.closeups ? 'document' : '-')); }
  await p.context().close(); }
await b.close();
