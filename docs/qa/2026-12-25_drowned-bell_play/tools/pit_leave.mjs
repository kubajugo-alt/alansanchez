// Leaving the pit by the museum door: node pit_leave.mjs : follows Alan's height from room to room
import { launch, open, settle, act, st, snap, said } from './lib.mjs';
const b = await launch(), p = await open(b, { save: snap('snaps', 36).state, fast: false, base: process.env.BASE }); await settle(p, { other: 'stop' });
const box = await p.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
const click = (x, y) => p.mouse.click(box[0] + x * box[2] / 1280, box[1] + y * box[3] / 720);
const seq = async (n, k, ms) => { for (let i = 0; i < k; i++) { await p.screenshot({ path: `out/pp_${n}${i}.jpg`, type: 'jpeg', quality: 75 }); console.log(n, i, JSON.stringify(await p.evaluate(() => [Game.room.id, Math.round(Game.player.x), Math.round(Game.player.y), Game.player.h, Game.flags.in_pit, Engine.busy]))); await p.waitForTimeout(ms); } };
await click(1195, 330); await seq('a', 6, 700);
await p.waitForFunction(() => Game.room.id === 'se_museum' && !Engine.busy, null, { timeout: 30000 });
await p.evaluate(() => Game.act('Cloister', 'exit')).catch(() => {}); await settle(p, { other: 'stop' }); await seq('b', 1, 200);
await click(876, 520); await seq('c', 8, 700); await b.close();
