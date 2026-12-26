// The end of Chapter III left in the middle: BASE=<url> node ch3end.mjs <snaps dir> <out dir> <words of the answer to Duarte> [fast]: into the shop, Duarte's visit, the page closed after his visit, Continue, then the map.
import { launch, open, settle, snap, act, st, said, shot, reload } from './lib.mjs';
const [dir, out, ans, fast] = process.argv.slice(2), b = await launch(), p = await open(b, { save: snap(dir, 153).auto, fast: !!fast, query: process.env.Q || '' });
console.log('start', JSON.stringify(await st(p))); const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s';
if (process.env.DISCREET) await p.evaluate(() => { const b = document.querySelector('#opt-heat, #opt-discreet, #opt-content'); console.log(b && b.textContent); });
await p.evaluate(() => { Game.act('Livraria Sanches', 'exit'); });
let done = false, answered = false; while (Date.now() - t0 < 560000) { await p.waitForTimeout(150); const s = await st(p);
  if (s.dlg && !answered) { console.log(T(), 'choice', s.dlg); answered = true; await shot(p, out + '/choice.jpg'); await p.evaluate(a => [...document.querySelectorAll('#dialog.open button')].find(b => b.textContent.includes(a)).click(), ans); }
  if (s.closeup) await p.evaluate(() => document.querySelector('#closeup .x').click()); await p.mouse.click(640, 200);
  const w = await p.evaluate(() => __P.writes.filter(w => /v3$/.test(w.k) && w.busy > 0).map(w => { const v = JSON.parse(w.v); return [v.flags.ch, !!v.flags.ch3_done, v.room, w.busy]; }));
  if (w.length && answered) { console.log(T(), 'autosave in the scene', JSON.stringify(w)); break; } }
await shot(p, out + '/before_close.jpg'); console.log(T(), 'page closed at', JSON.stringify(await st(p)));
await p.reload({ waitUntil: 'load' }); await p.waitForSelector('#title.ready', { timeout: 90000 }); await p.click('#btn-continue'); await p.waitForFunction(() => window.Game && Game.room && !Game.isBusy, null, { timeout: 60000 }); await p.waitForTimeout(4000);
console.log(T(), 'after Continue', JSON.stringify(await st(p))); await shot(p, out + '/after_continue.jpg');
await act(p, 'ines', 'talk', null, { answers: ['What now'], other: 'last', timeout: 90000, skip: true }).catch(e => console.log(e.message)); console.log('Inês', JSON.stringify((await said(p)).said));
await act(p, 'Door to the street', 'exit', null, { timeout: 40000 }); console.log('->', (await st(p)).room); await act(p, 'Tram 28 stop', 'exit', null, { timeout: 60000 }); console.log('->', (await st(p)).room); await p.waitForTimeout(1500); await shot(p, out + '/map.jpg');
console.log('pins', await p.evaluate(() => Game.room.hotspots.filter(h => !h.when || h.when()).map(h => typeof h.name === 'function' ? h.name() : h.name)));
await p.evaluate(() => { Game.act('Alfama · Livraria Sanches', 'exit'); }); await settle(p, { timeout: 60000 }); await act(p, 'Livraria Sanches', 'exit', null, { timeout: 60000 }); await p.waitForTimeout(3000); console.log('back in the shop', JSON.stringify(await st(p)), JSON.stringify((await said(p)).said)); console.log('errs', p.errs); await b.close();
