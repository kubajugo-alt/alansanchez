// Usage: node driver.js <url> <profileDir> <shotDir> [port=8900] [WxH=1280x720] ; then: curl -s localhost:8900 --data-binary '<js body using page, shot(name), click(x,y), sleep(ms), transcript()>'
// Holds one real browser page open. Phase A rule: commands use only mouse/keyboard/touch and screenshots.
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const [,, url, profile, dir, port='8900', size='1280x720'] = process.argv;
const [width, height] = size.split('x').map(Number);
(async () => {
  const ctx = await chromium.launchPersistentContext(profile, { headless: true, viewport: { width, height }, args: ['--autoplay-policy=user-gesture-required'] });
  const page = ctx.pages()[0] || await ctx.newPage();
  const log = (k, m) => fs.appendFileSync(path.join(dir, 'net.log'), `${new Date().toISOString()} ${k} ${m}\n`);
  page.on('console', m => log('console.' + m.type(), m.text().slice(0, 400)));
  page.on('pageerror', e => log('pageerror', String(e.stack || e).slice(0, 800)));
  page.on('requestfailed', r => log('reqfailed', r.url() + ' ' + (r.failure() || {}).errorText));
  page.on('response', r => { if (r.status() >= 400) log('http' + r.status(), r.url()); });
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const shot = async n => { const p = path.join(dir, n + '.jpg'); await page.screenshot({ path: p, type: 'jpeg', quality: 80 }); return p; };
  const click = async (x, y) => { await page.mouse.move(x, y, { steps: 6 }); await sleep(120); await page.mouse.click(x, y, { delay: 60 }); };
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  const AF = Object.getPrototypeOf(async function () {}).constructor;
  http.createServer((q, s) => { let b = ''; q.on('data', d => b += d); q.on('end', async () => {
    const t = Date.now();
    try { const r = await new AF('page', 'ctx', 'sleep', 'shot', 'click', b)(page, ctx, sleep, shot, click); s.end(JSON.stringify({ ms: Date.now() - t, r }) + '\n'); }
    catch (e) { s.end('ERR ' + (e.stack || e) + '\n'); } }); }).listen(+port, '127.0.0.1');
  console.log('ready');
})();
