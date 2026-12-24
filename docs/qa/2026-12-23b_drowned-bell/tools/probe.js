// Usage: node probe.js <base url> <scene|-> <out dir> <script.js> [WxH=1280x720] [light|full|default] [full|discreet] [extra query]
// Phase B/C only (reads the page): opens ?scene=<scene> (or a new game stub with "-") in a fresh browser, then runs the script body with
// page, sleep, shot(name), click(x,y), idle() (waits until the game is free, clicking through nothing), log(...).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [,, base, scene, out, script, size = '1280x720', fx = 'default', content = 'full', extra = ''] = process.argv;
(async () => {
  fs.mkdirSync(out, { recursive: true }); const [width, height] = size.split('x').map(Number);
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: /touch/.test(extra), isMobile: /mobile/.test(extra), reducedMotion: /reduce/.test(extra) ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push('pageerror ' + e.message)); page.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 200)); });
  page.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await page.addInitScript(([fx, content]) => { try { localStorage.setItem('drowned-bell-content', content); localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); if (fx !== 'default') localStorage.setItem('drowned-bell-effects', fx); } catch (e) {} }, [fx, content]);
  // STATE=<storageState.json>: a save made in play; the game goes on from it with Continue
  const ST = process.env.STATE ? JSON.parse(fs.readFileSync(process.env.STATE)).origins[0].localStorage.map(x => [x.name, x.value]) : null;
  if (ST) await page.addInitScript(l => { if (!sessionStorage.__st) { sessionStorage.__st = 1; for (const [k, v] of l) localStorage.setItem(k, v); } }, ST);
  await page.goto(base + (scene === '-' ? '' : '?scene=' + scene), { waitUntil: 'load' });
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const shot = async n => { const p = path.join(out, n + '.jpg'); await page.screenshot({ path: p, type: 'jpeg', quality: 80 }); return p; };
  const click = async (x, y) => { await page.mouse.move(x, y, { steps: 5 }); await sleep(100); await page.mouse.click(x, y, { delay: 50 }); };
  const idle = async (max = 60000, skip = false) => { const t = Date.now(); await sleep(1200); while (Date.now() - t < max) { const s = await page.evaluate(() => ({ b: Engine.busy, d: !!Engine.dialogResolve, c: Engine.cutscene, r: Engine.room && Engine.room.id })); if (!s.b && s.r) return s; if (s.d) return s; if (skip) await page.keyboard.press('Space'); await sleep(150); } return 'timeout'; };
  await page.waitForSelector('#title.ready', { timeout: 120000 }); if (!/title/.test(extra)) { await page.evaluate(c => document.querySelector(c ? '#btn-continue' : '#btn-new').click(), !!ST); }
  try { const AF = Object.getPrototypeOf(async function () {}).constructor;
    await new AF('page', 'ctx', 'sleep', 'shot', 'click', 'idle', 'log', 'require', 'OUT', fs.readFileSync(script, 'utf8'))(page, ctx, sleep, shot, click, idle, console.log, require, out);
  } catch (e) { console.log('SCRIPT ERROR', e.stack); }
  console.log('errors:', JSON.stringify([...new Set(errs)].slice(0, 10))); await b.close();
})();
