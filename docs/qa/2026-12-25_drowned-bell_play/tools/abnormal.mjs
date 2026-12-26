// Exits that stay open while Alan isn't his normal self: node abnormal.mjs <snaps dir> [n,n..] : replays the last action of each snapshot? no: loads each snapshot, then leaves by every exit and prints Alan's size, pose, clothes, sinking and held pair before and after, where they differ from normal.
import fs from 'fs'; import { launch, open, settle, targets, act, snap, NODRAW } from './lib.mjs';
const [dir, list] = process.argv.slice(2), b = await launch(); const nums = list ? list.split(',') : fs.readdirSync(dir).filter(f => /^\d+\.json$/.test(f)).map(f => f.slice(0, 3));
const me = p => p.evaluate(() => { const a = Game.player, o = {}; for (const k of ['h', 'pose', 'sink', 'clipY', 'pairKey', 'pairWho', 'pairNpc', 'held', '_pit', '_climb', 'wear', 'dress', 'alpha', 'perform', 'sings']) if (a[k]) o[k] = String(a[k]).slice(0, 40); if (a.visible === false) o.visible = false; if (a.c !== Engine.CHARS.alan) o.c = 'other'; return o; });
const seen = new Set();
for (const n of nums) {
  const s = snap(dir, n), p = await open(b, { save: s.state, query: '?life=0', init: NODRAW }); await settle(p, { other: 'stop' });
  const before = await me(p), room = await p.evaluate(() => Game.room.id), exits = (await targets(p)).hot.filter(h => h.exit).map(h => h.n);
  const sig = room + JSON.stringify(before); if (!Object.keys(before).length || seen.has(sig)) { await p.context().close(); continue; } seen.add(sig);
  console.log(n, room, 'before', JSON.stringify(before), 'exits', exits.join(', '));
  for (const e of exits.slice(0, 1)) { await act(p, e, 'exit', null, { other: 'last', timeout: 30000, skip: true }); console.log('   after', e, await p.evaluate(() => Game.room.id), JSON.stringify(await me(p))); }
  await p.context().close();
}
await b.close();
