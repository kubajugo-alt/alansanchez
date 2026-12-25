// Lacerda's case, tongue first and twin second, pictures at normal speed: node lac.mjs
import { launch, open, settle, act, st, snap, said } from './lib.mjs';
const b = await launch(), p = await open(b, { save: snap('snaps', 150).state, fast: false }); await settle(p, { other: 'stop' }); console.log(await p.evaluate(() => { const l = Game.npc('lacerda'); return l && [l.visible, l.x]; }));
// Continue has put him back behind the counter: send him away again (a player's route), take the tongue, then lay the twin
await act(p, 'lacerda', 'talk', null, { answers: ['box'], other: 'last', timeout: 90000, skip: true }); console.log(JSON.stringify((await said(p)).said), await p.evaluate(() => [Game.npc('lacerda').visible, JSON.stringify(Game.flags.case_open)]));
await act(p, 'Display case', 'take', null, { timeout: 40000, skip: true }); console.log(JSON.stringify((await said(p)).said), (await st(p)).inv.slice(-3)); await p.screenshot({ path: 'out/lac_taken.jpg', type: 'jpeg', quality: 80 });
await p.evaluate(() => { Game.act('Display case', undefined, 'twin'); });
for (let i = 0; i < 9; i++) { await p.waitForTimeout(900); if (i === 5) await p.screenshot({ path: 'out/lac_swapped.jpg', type: 'jpeg', quality: 80 }); }
console.log(JSON.stringify(await st(p)), await p.evaluate(() => [Game.flags.grabbed, Game.flags.twin_swapped]), JSON.stringify((await said(p)).said)); await b.close();
