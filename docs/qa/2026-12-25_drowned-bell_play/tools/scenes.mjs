// A preview scene under stress: node scenes.mjs <out dir> <scene> <mode,mode..> : modes watch | keys (Space 6 times a second) | clicks (a click at a random place 5 times a second) | slow (1.6 Mbit/s, 300 ms) | mobile4g (9 Mbit/s, 90 ms) | discreet | eased (Light effects, calm motion, Large text). Pictures every 4 s, answers = first choice offered; prints duration, end state and errors. A saved game put there first must be untouched.
import fs from 'fs'; import { launch, open, st, said, load } from './lib.mjs';
const [out, scene, modes] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
for (const mode of modes.split(',')) {
  const b = await launch(), t0 = Date.now();
  const opt = { discreet: { 'drowned-bell-content': 'discreet' }, eased: { 'drowned-bell-effects': 'light', 'drowned-bell-motion': 'calm', 'drowned-bell-text': 'large' } }[mode] || {};
  const p = await open(b, { save: '{"v":2,"qa":"untouched"}', fast: false, query: '?scene=' + scene, cont: false, init: `(() => { try { for (const [k, v] of Object.entries(${JSON.stringify(opt)})) localStorage.setItem(k, v); } catch (e) {} })()`, before: async (page, ctx) => {
    const net = { slow: [1.6e6 / 8, 300], mobile4g: [9e6 / 8, 90] }[mode]; if (!net) return; const c = await ctx.newCDPSession(page); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: net[1], downloadThroughput: net[0], uploadThroughput: net[0] }); } });
  let shot = 0, last = 0, quiet = 0, picks = [], lastSig = '', still = 0, longest = 0, where = ''; const lim = +process.env.LIMIT || 420000;
  const start = Date.now();
  while (Date.now() - start < lim) {
    const s = await st(p).catch(() => null); const now = Date.now();
    if (now - last > (+process.env.EVERY || 4000)) { last = now; await p.screenshot({ path: `${out}/${scene}_${mode}_${String(shot++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 62 }).catch(() => {}); }
    if (!s) { await p.waitForTimeout(150); continue; }
    if (!await p.evaluate(() => !!document.querySelector('#title.ready, #title.hidden')).catch(() => false)) { await p.waitForTimeout(150); continue; }
    const started = await p.evaluate(() => { const t = document.querySelector('#title'); return !!window.Game && (!t || t.classList.contains('hidden')); });
    if (!started) { const btn = p.locator('#btn-start, #btn-scene, #title button:visible').first(); if (await btn.isVisible().catch(() => false)) await btn.click({ timeout: 500 }).catch(() => {}); await p.waitForTimeout(150); continue; }
    const btns = await p.$$eval('#dialog.open button', q => q.map(x => x.textContent.trim())).catch(() => []);
    if (btns.length) { quiet = 0; const c = +process.env.PICK || 0; picks.push(btns.map(x => x.slice(0, 40)).join(' / ')); await p.locator('#dialog.open button').nth(Math.min(c, btns.length - 1)).click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(400); continue; }
    if (await p.locator('#closeup:not(.hidden)').count()) { await p.waitForTimeout(600); await p.keyboard.press('Escape'); }
    if (mode === 'keys') await p.keyboard.press('Space'); else if (mode === 'clicks') await p.mouse.click(60 + Math.random() * 1100, 120 + Math.random() * 480);
    if (s.room && s.busy === 0 && !s.cut) { if (!quiet) quiet = now; if (now - quiet > (mode === 'slow' ? 60000 : 4500) && now - start > 12000) break; } else quiet = 0;
    await p.waitForTimeout(160);
  }
  const s = await st(p), l = await said(p), x = await p.evaluate(() => { const q = Game.player; return { h: q.h, visible: q.visible, pose: q.pose, inscene: document.querySelector('#stage') && document.querySelector('#stage').className, save: localStorage.getItem('drowned-bell-save-v3').slice(0, 40), npcs: (Game.npcs || []).filter(n => n.visible).map(n => n.id + '@' + Math.round(n.x)) }; });
  await p.screenshot({ path: `${out}/${scene}_${mode}_end.jpg`, type: 'jpeg', quality: 75 });
  console.log(JSON.stringify({ scene, mode, sec: Math.round((Date.now() - start) / 1000), load: load(), end: s.room, ch: s.ch, busy: s.busy, cut: s.cut, inv: s.inv, ...x, picks, lines: l.said.length, first: l.said.slice(0, 2), lastLines: l.said.slice(-3), errs: p.errs }));
  await b.close();
}
