// first load to a clickable title: node first_load.mjs <url> <kbit/s> <latency ms> : bytes really transferred, time to the title being ready, then to the first room after New game
import { createRequire } from 'module'; import fs from 'fs'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [url, k, lat] = process.argv.slice(2); const px = process.env.HTTPS_PROXY && /^https/.test(url) ? { proxy: { server: process.env.HTTPS_PROXY } } : {};
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', ...px, args: ['--autoplay-policy=no-user-gesture-required'] }), ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' }), p = await ctx.newPage();
const c = await ctx.newCDPSession(p); await c.send('Network.enable'); if (+k) await c.send('Network.emulateNetworkConditions', { offline: false, latency: +lat, downloadThroughput: k * 125, uploadThroughput: k * 125 });
let bytes = 0, n = 0; const url_ = {}; const big = []; c.on('Network.responseReceived', e => url_[e.requestId] = e.response.url); c.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; n++; big.push([Math.round(e.encodedDataLength / 1024), (url_[e.requestId] || '').split('/').slice(-2).join('/').slice(0, 50)]); });
const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(1), ld = () => fs.readFileSync('/proc/loadavg', 'utf8').split(' ')[0];
p.goto(url, { timeout: 280000 }).catch(() => {}); let painted = 0;
await p.waitForSelector('#title', { state: 'attached', timeout: 280000 }); console.log('page there', T(), 's');
await p.waitForSelector('#title.ready', { timeout: 280000 }); console.log('title ready', T(), 's', (bytes / 1e6).toFixed(1), 'MB', n, 'files, load', ld());
if (process.env.PLAY) { await p.click('#btn-new'); const t1 = Date.now(); const full = p.locator('button:has-text("Full")').first(); await full.click({ timeout: 20000 }).catch(() => {}); await p.waitForFunction(() => window.Game && Game.room, null, { timeout: 280000 }); console.log('first room set', ((Date.now() - t1) / 1000).toFixed(1), 's after New game', (bytes / 1e6).toFixed(1), 'MB'); }
console.log('largest', big.sort((a, z) => z[0] - a[0]).slice(0, 8).map(x => x.join(' KB ')).join(' | ')); await b.close();
