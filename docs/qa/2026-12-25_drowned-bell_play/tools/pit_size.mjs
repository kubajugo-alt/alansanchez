// Alan's height in the pit after clicks on the museum side: node pit_size.mjs
import { launch, open, settle, act, st, snap, NODRAW } from './lib.mjs';
const b = await launch(), p = await open(b, { save: snap('snaps', 37).state, fast: false, base: process.env.BASE }); await settle(p, { other: 'stop' });
let i = 0; const go = async (n, img) => { await act(p, n, 'exit', null, { other: 'last', timeout: 60000, skip: true }); await p.waitForTimeout(400); console.log(n, JSON.stringify(await p.evaluate(() => [Game.room.id, Game.player.h, Math.round(Game.player.x), Math.round(Game.player.y), Game.flags.in_pit]))); if (img) await p.screenshot({ path: `out/dw_${i++}.jpg`, type: 'jpeg', quality: 80 }); };
await go('Museum', 1); await go('Way out', 1); await go('Back to the map'); await go('Alfama · Livraria Sanches', 1); await go('Livraria Sanches', 1); await b.close();
