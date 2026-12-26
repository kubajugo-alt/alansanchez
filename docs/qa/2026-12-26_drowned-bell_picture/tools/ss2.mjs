// a painted scene on a slow line in real time: when each painting comes, and any moment with a black or missing one between two. usage: node slowstill.mjs <base> <scene> <Mbit/s> <seconds>
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,, base, scene, mb, sec] = process.argv; const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 844, height: 390 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.addInitScript(() => { localStorage.setItem('drowned-bell-content', 'full'); localStorage.setItem('drowned-bell-effects', 'light'); localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); });
const hold = process.argv[6]; if (hold) await p.route('**/' + hold + '*', async r => { await new Promise(q => setTimeout(q, +process.argv[7])); r.continue(); });
const c = await p.context().newCDPSession(p); await c.send('Network.enable');
await p.goto(base + '/?rs=1&scene=' + scene); await p.waitForSelector('#title.ready', { timeout: 120000 });
await c.send('Network.setCacheDisabled', { cacheDisabled: true });
await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: mb * 1e6 / 8, uploadThroughput: 1e6 / 8 });
await p.evaluate(() => { const t0 = performance.now(), L = window.__L = [], q = document.createElement('canvas'); q.width = 32; q.height = 18; const g = q.getContext('2d', { willReadFrequently: true }); let last = '';
  setInterval(() => { const E = window.Engine, s = E.still, n = s ? (s.name || s.key || s.id || 'still') + (s.out ? '(out)' : '') : '-', on = document.querySelector('#fade').classList.contains('on'); g.drawImage(document.querySelector('#scene'), 0, 0, 32, 18); const d = g.getImageData(0, 0, 32, 18).data; let m = 0; for (let i = 0; i < d.length; i += 4) m += d[i] + d[i + 1] + d[i + 2]; m = Math.round(m / 576 / 3); const k = n + '|' + on + '|' + (m < 4); if (k !== last) { L.push([Math.round(performance.now() - t0), n, on ? 'fade' : '', m]); last = k; } }, 50); });
p.evaluate(() => { Game.begin(true); }).catch(() => {}); await p.waitForTimeout(+sec * 1000);
for (const l of await p.evaluate(() => __L)) console.log(l.join(' ')); await b.close();
