// real-time run of a scene on a throttled line: which painting the game wanted, which it showed, and for how long a wanted one was missing.
// usage: node slow.mjs <base> <out.json> <scene> <mbit/s> <seconds> [latencyMs]
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
import fs from 'node:fs';
const [,, base, out, scene, mb = '4', sec = '60', lat = '150'] = process.argv;
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.addInitScript(() => { localStorage.setItem('drowned-bell-content', 'full'); localStorage.setItem('drowned-bell-effects', 'light'); localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); });
const c = await p.context().newCDPSession(p); await c.send('Network.enable');
await p.goto(base + '/?rs=1&scene=' + scene); await p.waitForSelector('#title.ready', { timeout: 120000 });
await c.send('Network.setCacheDisabled', { cacheDisabled: true });
await c.send('Network.emulateNetworkConditions', { offline: false, latency: +lat, downloadThroughput: mb * 1e6 / 8, uploadThroughput: 1e6 / 8 });
await p.evaluate(() => {
  const L = window.__sl = [], t0 = performance.now(), last = {}; let lf = 0; window.__gap = [];
  (function f() { const n = performance.now(), E = window.Engine; if (lf && n - lf > 120) __gap.push([Math.round(n - t0), Math.round(n - lf)]); lf = n;
    const on = document.querySelector('#fade').classList.contains('on');
    for (const a of [E.player, ...(E.npcs || [])]) { if (!a || !a.visible) continue; let k = null; try { k = a.rawKey(); } catch (e) {} const id = a === E.player ? 'ALAN' : a.id;
      const miss = k && E.SPRITES[k] && !E.IMG['spr:' + k] ? k : 0, s = a.cur + '|' + miss + '|' + on; if (last[id] !== s) { last[id] = s; L.push([Math.round(n - t0), id, a.cur, miss, on, Math.round(a.x), Math.round(a.y)]); } }
    requestAnimationFrame(f); })();
});
await p.evaluate(() => { Game.begin(true); }).catch(() => {});
const shots = []; for (let i = 0; i < +sec; i++) { await p.waitForTimeout(1000); }
const r = await p.evaluate(() => ({ L: __sl, gap: __gap })); fs.writeFileSync(out, JSON.stringify(r)); await b.close();
let m = 0, ex = []; const open = {}; for (const [t, id, cur, miss, on] of r.L) { if (open[id] && open[id][1] !== miss) { const d = t - open[id][0]; if (!open[id][3] && d > 60) { m++; ex.push([id, open[id][1], 'shown', open[id][2], d + 'ms', 'at', open[id][0]].join(' ')); } delete open[id]; } if (miss && !open[id]) open[id] = [t, miss, cur, on]; }
console.log(scene, mb + ' Mbit/s', r.L.length, 'changes,', m, 'waits with the old painting held;', 'frame gaps >120ms:', r.gap.length); for (const e of ex.slice(0, 40)) console.log('  ', e);
