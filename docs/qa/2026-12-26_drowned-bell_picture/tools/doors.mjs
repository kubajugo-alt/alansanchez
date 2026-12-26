// every door of the given room states shut, half open and open, cropped round the doorway. usage: node doors.mjs <base> <states.json> <outDir> <names>
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire('/opt/node22/lib/node_modules/'); const { chromium } = require('playwright');
const [,, base, sf, out, only] = process.argv; fs.mkdirSync(out, { recursive: true });
const ST = JSON.parse(fs.readFileSync(sf)).filter(s => only.split(',').includes(s[0]));
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--mute-audio', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' })).newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.addInitScript(() => { localStorage.setItem('drowned-bell-effects', 'full'); localStorage.setItem('drowned-bell-content', 'full'); localStorage.setItem('drowned-bell-tips', 'off'); });
await p.goto(base + '?rs=1&scene=shopjobs'); await p.waitForSelector('#title.ready', { timeout: 120000 }); p.evaluate(() => { Game.begin(true); }); await p.waitForTimeout(4000);
for (const [name, room, flags] of ST) {
  await p.evaluate(async ([room, flags]) => { const F = Game.flags; for (const k of Object.keys(F)) delete F[k]; Object.assign(F, flags); try { Game.skipLine(); } catch (e) {} await Promise.race([Game.goRoom(room, null, { instant: true, noEnter: true, noSave: true }), new Promise(r => setTimeout(r, 15000))]); }, [room, flags]);
  await p.waitForTimeout(2600);
  const D = await p.evaluate(r => (S.DOORS[r] || []).filter(d => !d.arch).map((d, i) => ({ i, id: d.id, box: [Math.min(...d.clip.map(q => q[0])), Math.min(...d.clip.map(q => q[1])), Math.max(...d.clip.map(q => q[0])), Math.max(...d.clip.map(q => q[1]))] })), room);
  await p.evaluate(() => { Engine.player.visible = false; });
  for (const d of D) for (const k of [0, .5, 1]) {
    await p.evaluate(([r, i, k]) => { S.DOORS[r].filter(d => !d.arch)[i].k = k; }, [room, d.i, k]); await p.waitForTimeout(500);
    const m = 60, x = Math.max(0, d.box[0] - m), y = Math.max(0, d.box[1] - m), clip = { x, y, width: Math.min(1280, d.box[2] + m) - x, height: Math.min(720, d.box[3] + m) - y };
    await p.screenshot({ path: `${out}/${name}__${d.id}_${k * 10}.jpg`, type: 'jpeg', quality: 90, clip }); if (k === 1) await p.evaluate(([r, i]) => { S.DOORS[r].filter(d => !d.arch)[i].k = 0; }, [room, d.i]);
  }
  console.log(name, room, D.map(d => d.id).join(' '));
}
await b.close();
