// every room in every state: a full picture, then Alan (or the light on him) at 8 places of the floor as crops.
// usage: node rooms.mjs <base> <states.json> <outDir> [full|light] [WxH] [only,names]
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire('/opt/node22/lib/node_modules/'); const { chromium } = require('playwright');
const [,, base, sf, out, fx = 'full', size = '1280x720', only] = process.argv; const [W, H] = size.split('x').map(Number);
fs.mkdirSync(out, { recursive: true }); const ST = JSON.parse(fs.readFileSync(sf)).filter(s => !only || only.split(',').includes(s[0]));
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio', ...(fx === 'full' ? ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] : [])] });
const p = await (await b.newContext({ viewport: { width: W, height: H }, serviceWorkers: 'block' })).newPage(); let errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
await p.addInitScript(fx => { localStorage.setItem('drowned-bell-effects', fx); localStorage.setItem('drowned-bell-content', 'full'); localStorage.setItem('drowned-bell-tips', 'off'); }, fx);
await p.goto(base + '?rs=1&scene=shopjobs'); await p.waitForSelector('#title.ready', { timeout: 120000 }); p.evaluate(() => { Game.begin(true); }); await p.waitForTimeout(4000);
const log = fs.createWriteStream(out + '/log.txt', { flags: 'a' });
for (const [name, room, flags] of ST) {
  if (fs.existsSync(`${out}/${name}.jpg`)) continue; errs = []; const t0 = Date.now();
  try {
    await p.evaluate(async ([room, flags]) => { const F = Game.flags; for (const k of Object.keys(F)) delete F[k]; Object.assign(F, flags); try { Game.skipLine(); } catch (e) {} window.__r = Promise.race([Game.goRoom(room, null, { instant: true, noEnter: true, noSave: true }), new Promise(r => setTimeout(r, 15000))]); await window.__r; }, [room, flags]);
    await p.waitForTimeout(fx === 'full' ? 2600 : 1500);
    const info = await p.evaluate(() => { const E = window.Engine; return { r: E.room.id, bg: (E.bgKey && E.bgKey()) || E.room.bg, npcs: E.npcs.filter(n => n.visible).map(n => n.id + ':' + n.cur + '@' + Math.round(n.x) + ',' + Math.round(n.y)), pl: E.player.visible ? E.player.cur + '@' + Math.round(E.player.x) + ',' + Math.round(E.player.y) : 0, busy: !!Game.isBusy }; });
    await p.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 88 });
    const pts = await p.evaluate(() => { const E = window.Engine, W = E.room.walk; if (!W || !E.player.visible) return []; const inside = (x, y) => { let c = false; for (let i = 0, j = W.length - 1; i < W.length; j = i++) if ((W[i][1] > y) !== (W[j][1] > y) && x < (W[j][0] - W[i][0]) * (y - W[i][1]) / (W[j][1] - W[i][1]) + W[i][0]) c = !c; return c; };
      const G = []; for (let y = 404; y < 716; y += 12) for (let x = 30; x < 1260; x += 30) if (inside(x, y)) G.push([x, y]); if (!G.length) return []; const o = [G[0]]; while (o.length < 8) { let b = null, bd = -1; for (const g of G) { const d = Math.min(...o.map(q => Math.hypot((g[0] - q[0]), (g[1] - q[1]) * 2.2))); if (d > bd) { bd = d; b = g; } } o.push(b); } return o; });
    let i = 0; for (const [x, y] of pts) { await p.evaluate(([x, y]) => { const P = window.Engine.player; P.walking = false; P.x = x; P.y = y; P.dir = x > 640 ? 'w' : 'e'; }, [x, y]); await p.waitForTimeout(fx === 'full' ? 420 : 250); const k = W / 1280, h = 480 * k, w = 300 * k; const cx = Math.max(0, Math.min(W - w, x * k - w / 2)), cy = Math.max(0, Math.min(H - h, y * k - h + 26 * k)); await p.screenshot({ path: `${out}/${name}_p${i++}.jpg`, type: 'jpeg', quality: 80, clip: { x: cx, y: cy, width: w, height: h } }); }
    log.write(JSON.stringify({ name, room, info, pts, errs, ms: Date.now() - t0 }) + '\n'); console.log(name, info.r, info.bg, info.npcs.join(' '), errs.slice(0, 2).join('|'));
  } catch (e) { log.write(JSON.stringify({ name, room, fail: String(e).slice(0, 200) }) + '\n'); console.log(name, 'FAIL', String(e).slice(0, 160)); }
}
await b.close();
