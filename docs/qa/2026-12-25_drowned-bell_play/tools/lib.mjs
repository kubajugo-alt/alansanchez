// Shared by the other tools: opens the game with a given save in a fresh profile, records every line, toast, close-up and error, and drives the game from inside the page.
import { createRequire } from 'module';
import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
export const BASE = process.env.BASE || 'http://127.0.0.1:8113/live/';
export const KEY = 'drowned-bell-save-v3';
export const load = () => fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 2).join('/');
export const launch = () => chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'], ...(process.env.HTTPS_PROXY && /^https/.test(BASE) ? { proxy: { server: process.env.HTTPS_PROXY } } : {}) });
export const snap = (dir, n) => JSON.parse(fs.readFileSync(`${dir}/${String(n).padStart(3, '0')}.json`, 'utf8'));
const PROBE = () => {
  const P = window.__P = { said: [], toasts: [], rooms: [], closeups: 0, errs: [], picks: [], writes: [] };
  window.addEventListener('error', e => P.errs.push(String(e.message)));
  window.addEventListener('unhandledrejection', e => P.errs.push('rejection: ' + String(e.reason && e.reason.message || e.reason)));
  const w = console.warn; console.warn = (...a) => { P.errs.push('warn: ' + a.join(' ')); w.apply(console, a); };
  const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/save-v3/.test(k)) { const E = window.Engine; P.writes.push({ k, busy: E && E.busy, cut: E && E.cutscene, room: E && E.room && E.room.id, v }); if (P.writes.length > 400) P.writes.shift(); } return o.call(this, k, v); };
  document.addEventListener('DOMContentLoaded', () => {
    const pv = Sound.playVoice; Sound.playVoice = function (id, ...a) { P.said.push(id); return pv.call(this, id, ...a); };
    const t = document.querySelector('#toast'); new MutationObserver(() => { if (t.textContent) P.toasts.push(t.textContent); }).observe(t, { childList: true });
    const c = document.querySelector('#closeup'); let was = true; new MutationObserver(() => { const h = c.classList.contains('hidden'); if (was && !h) P.closeups++; was = h; }).observe(c, { attributes: true });
  });
};
export async function open(browser, { save, manual, fast = true, query = '', viewport = { width: 1280, height: 720 }, ctx: copts = {}, tips = false, cont = true, base = BASE, init, before } = {}) {
  const ctx = await browser.newContext({ viewport, ...copts }), page = await ctx.newPage();
  page.errs = []; page.on('pageerror', e => page.errs.push(e.message + ' @ ' + String(e.stack).split('\n').slice(1, 4).map(x => x.trim().replace(/https?:[^ ]*\//, '')).join(' < '))); page.on('console', m => { if (m.type() === 'error') page.errs.push('console: ' + m.text().slice(0, 200)); });
  page.on('response', r => { if (r.status() >= 400) page.errs.push(r.status() + ' ' + r.url()); });
  await page.addInitScript(PROBE);
  await page.addInitScript(([fast, tips]) => { window.FAST = fast; if (!tips) try { localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); } catch (e) {} }, [fast, tips]);
  if (init) await page.addInitScript(init);
  await page.addInitScript(([k, s, m]) => { if (sessionStorage.getItem('qa')) return; sessionStorage.setItem('qa', '1'); if (s) localStorage.setItem(k, s); if (m) localStorage.setItem(k + '-manual', m); }, [KEY, save || null, manual || null]);
  if (before) await before(page, ctx);
  await page.goto(base + query, { waitUntil: before ? 'commit' : 'load', timeout: 90000 });
  if (!/scene=/.test(query)) { await page.waitForSelector('#title.ready', { timeout: 90000 }); if (cont && (save || manual)) await cont_(page); }
  return page;
}
export async function cont_(page) { await page.click('#btn-continue'); await page.waitForFunction(() => window.Game && Game.room, null, { timeout: 60000 }); }
export const st = page => page.evaluate(() => {
  const vis = s => { const e = document.querySelector(s); return !!e && !e.classList.contains('hidden'); }, d = document.querySelector('#dialog.open');
  return { room: Game.room && Game.room.id, busy: Engine.busy, cut: Engine.cutscene, dlg: d ? [...d.querySelectorAll('button')].map(b => b.textContent.replace(/^\d+/, '').trim()) : null, closeup: vis('#closeup'),
    modal: ['cipher', 'bshelf', 'brec', 'death', 'ending', 'toss', 'title'].filter(m => vis('#' + m)), ch: Game.state && Game.flags.ch, inv: Game.state && Game.state.inv, x: Game.player && Math.round(Game.player.x), y: Game.player && Math.round(Game.player.y), walking: Game.player && Game.player.walking, clock: Game.state && Game.state.clockText };
});
// waits until the player has control again; `answers`: words of the options to pick in order, then `other` ('last' | 'first' | 'stop'); returns the state
export async function settle(page, { answers = [], other = 'last', timeout = 60000, skip = false } = {}) {
  const t0 = Date.now(), log = []; answers = answers.slice(); let quiet = 0;
  while (Date.now() - t0 < timeout) {
    await page.waitForTimeout(60);
    const s = await st(page); s.log = log;
    if (s.modal.includes('ending') || s.modal.includes('death')) return s;
    if (s.dlg) { quiet = 0; if (!answers.length && other === 'stop') return s; const a = answers.shift();
      let k = a == null ? (other === 'first' ? 0 : s.dlg.length - 1) : await page.evaluate(([a, d]) => { const B = window.S.LABELS || {}; let k = d.findIndex(t => t.toLowerCase().includes(a.toLowerCase())); if (k < 0) k = d.findIndex(t => Object.keys(B).some(id => B[id] === t && LINES[id] && LINES[id][1].toLowerCase().includes(a.toLowerCase()))); return k; }, [a, s.dlg]);
      if (k < 0) { s.missing = a; return s; } log.push(s.dlg[k]); await page.evaluate(k => document.querySelectorAll('#dialog.open button')[k].click(), k); continue; }
    if (s.modal.some(m => m !== 'title')) { s.modalOpen = true; return s; }
    if (s.closeup) { quiet = 0; await page.evaluate(() => { const x = document.querySelector('#closeup .x'); x && x.click(); }); continue; }
    if (skip) await page.evaluate(() => Game.skipLine());
    if (!s.busy && !s.cut) { if (++quiet >= 4) return s; } else quiet = 0;
  }
  const s = await st(page); s.timeout = true; s.log = log; return s;
}
export async function act(page, target, verb, item, opts) {
  await page.evaluate(([t, v, i]) => { window.__a = { done: false }; Game.act(t, v || undefined, i || undefined).then(() => { __a.done = true; }, e => { __a.done = true; __a.err = e.message; }); }, [target, verb, item]);
  const s = await settle(page, opts); s.err = await page.evaluate(() => __a.err || null); return s;
}
export const said = page => page.evaluate(() => { const P = __P, r = { said: P.said.splice(0), toasts: P.toasts.splice(0), closeups: P.closeups, errs: P.errs.splice(0) }; P.closeups = 0; return r; });
export async function reload(page) { await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#title.ready', { timeout: 90000 }); await cont_(page); return settle(page, { other: 'stop' }); }
export const targets = page => page.evaluate(() => { const n = d => typeof d.name === 'function' ? d.name() : d.name; return { hot: Game.room.hotspots.filter(h => !h.when || h.when()).map(h => ({ n: n(h), exit: !!h.exit })), npc: Game.npcs.filter(a => a.visible && a.def && a.def.name).map(a => a.id) }; });
export const shot = (page, f) => page.screenshot({ path: f, type: 'jpeg', quality: 80 });

// for tables only: nothing is painted (the pictures are not judged here), so the machine is left to the others
export const NODRAW = `(() => { const P = CanvasRenderingContext2D.prototype; for (const k of ['drawImage', 'fill', 'stroke', 'fillRect', 'clip', 'strokeRect', 'fillText']) P[k] = function () {}; try { localStorage.setItem('drowned-bell-effects', 'light'); localStorage.setItem('drowned-bell-motion', 'calm'); } catch (e) {} })()`;
// one browser at a time: a long job waits here while a file named by QA_PAUSE exists (and says so in <file>.ack)
export async function turn() { const f = process.env.QA_PAUSE; while (f && fs.existsSync(f)) { fs.writeFileSync(f + '.ack', '1'); await new Promise(r => setTimeout(r, 300)); } if (f && fs.existsSync(f + '.ack')) try { fs.unlinkSync(f + '.ack'); } catch (e) {} }
