// usage (26 Dec: also logs the full-screen painting, and when voice and caption start and stop): node rt.mjs <baseUrl> <scene> <out.json> [seconds] [shots: "1.5,3,..." after first line] [storage JSON]  one ?scene= preview at real speed with sound: every line, sound, cue, and every change of Alan's painting, with times; captions' boxes; answers menus with the first choice (PICK="a|b|c" texts in order); SNAP=<save json> continues from that save instead, SKIP=<ms> clicks on the picture that often (a player skipping), EVAL=<page script> run AT seconds after the first line or the start
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,, base, scene, out, secs = '60', shots = '', store = ''] = process.argv;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +process.env.W || 1280, height: +process.env.H || 720 } }); const errs = [];
p.on('pageerror', e => errs.push(e.message));
await p.addInitScript({ path: new URL('./probe.js', import.meta.url).pathname });
if (store) await p.addInitScript(s => { for (const [k, v] of Object.entries(JSON.parse(s))) localStorage.setItem(k, v); }, store);
await p.addInitScript(() => {
  const F = window.__FR = [], C = window.__CAP = [], M = window.__MT = []; let last = {}, lc = ''; const V = window.__VO = []; let vp = null, sid = null, st = null;
  const tick = () => { const E = window.Engine; try {
    const sn = E.still ? E.still.name : ''; if (sn !== st) { st = sn; F.push([Math.round(performance.now()), 'still', sn || '-']); } const v1 = !!(Sound.voicePlaying && Sound.voicePlaying()); if (v1 !== vp) { vp = v1; V.push([Math.round(performance.now()), 'voice', v1]); } const s1 = E.speaking ? E.speaking.id : null; if (s1 !== sid) { sid = s1; V.push([Math.round(performance.now()), 'cap', s1]); }
    const act = [E.player].concat(E.npcs || []);
    for (const a of act) { if (!a) continue; const id = a.id || (a.def && a.def.id) || a.ch, k = a.visible === false ? '-' : (a.cur || ''); if (last[id] !== k) { last[id] = k; F.push([Math.round(performance.now()), id, k]); } }
    const boxes = ['#speech', '#narration', '#dialog.open'].flatMap(s => [...document.querySelectorAll(s)]).filter(e => getComputedStyle(e).display !== 'none' && e.textContent.trim());
    const key = boxes.map(e => e.textContent).join('/'); if (key !== lc) { lc = key; if (boxes.length) setTimeout(() => { try { const g = document.querySelector('#game').getBoundingClientRect(), k = g.width / 1280; for (const e of boxes) { const r = e.getBoundingClientRect(), q = [(r.x - g.x) / k, (r.y - g.y) / k, r.width / k, r.height / k]; for (const a of [E.player].concat(E.npcs || [])) { if (!a || !a.visible || !a.bbox) continue; const b = a.bbox(), h = [b.x + b.w * .3, b.y, b.w * .4, b.h * .13], ox = Math.min(q[0] + q[2], h[0] + h[2]) - Math.max(q[0], h[0]), oy = Math.min(q[1] + q[3], h[1] + h[3]) - Math.max(q[1], h[1]); if (ox > 0 && oy > 0 && ox * oy > .25 * h[2] * h[3]) (window.__OV = window.__OV || []).push([Math.round(performance.now()), E.speaking && E.speaking.id, a.id || (a === E.player ? 'player' : '?'), a.cur || '', +(ox * oy / (h[2] * h[3])).toFixed(2), Math.round(r.height)]); } } } catch (e) {} }, 250); C.push([Math.round(performance.now()), ...boxes.map(e => { const r = e.getBoundingClientRect(); return [e.id || e.className, e.textContent.trim().slice(0, 60), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; })]); }
    if (window.Sound && Sound.meter && M.length < 6000 && (!M.length || performance.now() - M[M.length - 1][0] > 250)) M.push([Math.round(performance.now()), Sound.nowPlaying, Sound.voicePlaying && Sound.voicePlaying(), Sound.meter()]);
  } catch (e) {} requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
});
const snap = process.env.SNAP ? JSON.parse(fs.readFileSync(process.env.SNAP, 'utf8')).state : null; if (snap) await p.addInitScript(s => localStorage.setItem('drowned-bell-save-v3', s), snap);
await p.goto(base + (scene && !snap ? '?scene=' + scene : ''), { waitUntil: 'load' }); await p.waitForSelector('#title.ready', { timeout: 180000 });
await p.evaluate(snap => { window.__t0 = performance.now(); window.__done = false; if (snap) { document.querySelector('#btn-continue').click(); return; } Game.begin(true).then(() => { window.__done = true; }); }, !!snap); if (snap) await p.waitForFunction(() => window.Game && Game.room, null, { timeout: 60000 });
const pick = (process.env.PICK || '').split('|').filter(Boolean), T0 = Date.now(), want = shots.split(',').filter(Boolean).map(Number); let first = null, n = 0;
while (Date.now() - T0 < +secs * 1000) {
  await p.waitForTimeout(120);
  const s = await p.evaluate(() => ({ cl: (() => { const e = document.querySelector('#closeup'); return !!e && !e.classList.contains('hidden'); })(), l: window.__LIPS.lines.length, d: [...document.querySelectorAll('#dialog.open button')].map(b => b.textContent), done: window.__done, busy: Game.isBusy }));
  if (process.env.SKIP && first && Date.now() - (globalThis.sk || 0) > +process.env.SKIP) { globalThis.sk = Date.now(); await p.mouse.click(640, 90); }
  if (s.cl) { globalThis.cl = (globalThis.cl || 0) + 1; if (globalThis.cl > 25) { globalThis.cl = 0; await p.evaluate(() => { const x = document.querySelector('#closeup .x'); x && x.click(); }); } } else globalThis.cl = 0;
  if ((s.l || snap) && first == null) first = Date.now();
  if (s.d.length && !process.env.NOPICK) { const w = pick.shift(); let k = w ? s.d.findIndex(t => t.includes(w)) : 0; if (k < 0) k = 0; await p.waitForTimeout(400); await p.evaluate(k => { const b = document.querySelectorAll('#dialog.open button')[k]; b && b.click(); }, k); }
  if (first && want.length && Date.now() - first > want[0] * 1000) { want.shift(); await p.screenshot({ path: out.replace(/\.json$/, `_${++n}.jpg`), type: 'jpeg', quality: 78 }); }
  if (process.env.EVAL && first && Date.now() - first > (+process.env.AT || 0) * 1000 && !globalThis.did) { globalThis.did = 1; await p.evaluate(process.env.EVAL); }
}
fs.writeFileSync(out, JSON.stringify(await p.evaluate(() => ({ t0: window.__t0, ...window.__LIPS, fr: window.__FR, cap: window.__CAP, meter: window.__MT, over: window.__OV || [], vo: window.__VO }))));
console.log(scene, 'errors', errs.length, errs.slice(0, 3)); await b.close();
