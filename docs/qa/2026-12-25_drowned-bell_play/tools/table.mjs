// The table of answers: node table.mjs <snaps dir> <out.jsonl> [from] [to] : in every snapshot plays look/use/talk/take/exit and every carried item on every target, and every item on every item; a cell whose answer reads the same flags as one already played is not played again.
import fs from 'fs';
import { launch, open, load, NODRAW, turn } from './lib.mjs';
const [dir, out, from = 1, to = 999] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter(f => /^\d+\.json$/.test(f)).sort().filter(f => +f.slice(0, 3) >= +from && +f.slice(0, 3) <= +to);
const seen = {}; if (fs.existsSync(out)) for (const l of fs.readFileSync(out, 'utf8').split('\n')) if (l) { const c = JSON.parse(l); (seen[c.key] = seen[c.key] || []).push(c.reads); }
let browser = await launch(), page = null, n = 0;
const INPAGE = () => {
  const E = window.Engine, W = window; let rec = null, off = 0;
  const raf = W.requestAnimationFrame.bind(W); W.requestAnimationFrame = cb => raf(t => { off++; try { cb(t); } finally { off--; } });
  const js = JSON.stringify; JSON.stringify = (...a) => { off++; try { return js(...a); } finally { off--; } };
  const wrapFlags = () => { const f = E.state.flags; if (f.__px) return; E.state.flags = new Proxy(f, { get(t, k) { if (k === '__px') return true; if (rec && !off && typeof k === 'string' && !(k in rec)) rec[k] = js(t[k]) || '-'; return t[k]; }, has(t, k) { if (rec && !off && typeof k === 'string' && !(k in rec)) rec[k] = js(t[k]) || '-'; return k in t; } }); };
  const has0 = E.has, has = id => { const r = has0(id); if (rec && !off && !('inv:' + id in rec)) rec['inv:' + id] = String(r); return r; }; E.has = has; W.Game.has = has;
  const sleep = ms => new Promise(r => setTimeout(r, ms)), vis = s => { const e = document.querySelector(s); return !!e && !e.classList.contains('hidden'); };
  const view = () => ({ f: JSON.parse(js(E.state.flags)), inv: E.state.inv.slice(), room: E.room.id });
  let S0 = null, dirty = true;
  W.__T = {
    async reset(s) { S0 = s; document.querySelector('#ending').classList.add('hidden'); document.querySelector('#death').classList.add('hidden'); await Game.loadSave(s); await sleep(30); let q = 0; for (let i = 0; i < 200 && q < 3; i++) { await sleep(20); this.poke(); q = E.busy || E.cutscene ? 0 : q + 1; } wrapFlags(); dirty = false; },
    poke(pick) {
      const d = document.querySelector('#dialog.open'); if (d) { const b = [...d.querySelectorAll('button')], names = b.map(x => x.textContent.replace(/^\d+/, '')); let k = b.length - 1; if (pick) { const i = names.findIndex(x => !pick.has(x)); if (i >= 0) k = i; pick.add(names[k]); } __P.picks.push(names[k]); if (W.__opts) names.forEach(x => W.__opts.add(x)); b[k].click(); return; }
      for (const m of ['cipher', 'bshelf', 'brec']) if (vis('#' + m)) { __P.modal = m; const c = document.querySelector('#' + m + ' .cancel'); c && c.click(); return; }
      if (vis('#closeup')) { const x = document.querySelector('#closeup .x'); x && x.click(); }
    },
    list() { const nm = d => typeof d.name === 'function' ? d.name() : d.name;
      return { room: E.room.id, inv: E.state.inv.slice(), t: E.room.hotspots.filter(h => !h.when || h.when()).map(h => ({ n: nm(h), k: h.exit ? 'exit' : 'hot', v: ['look', 'use', 'talk', 'take'].filter(v => h[v]) })).concat(E.npcs.filter(a => a.visible && a.def && a.def.name).map(a => ({ n: a.id, k: a.def.ambient ? 'amb' : 'npc', v: ['look', 'use', 'talk', 'take'].filter(v => a.def[v]) }))) }; },
    flags() { off++; const f = JSON.parse(js(E.state.flags)), i = E.state.inv.slice(); off--; return { f, i }; },
    async cell(target, verb, item, pick, limit) {
      if (dirty) await this.reset(S0); const a = view(); __P.said.length = __P.toasts.length = __P.errs.length = __P.picks.length = 0; __P.closeups = 0; __P.modal = null; W.__opts = new Set(); rec = {}; const t0 = performance.now(); let done = false, err = null, first = null;
      const run = verb === 'with' ? (async () => { const sl = id => document.querySelector(`#inventory .slot[data-id="${id}"]`); E.selItem = null; sl(target).click(); sl(item).click(); await sleep(30); })() : Game.act(target, verb === 'item' ? undefined : verb, verb === 'item' ? item : undefined);
      run.then(() => { done = true; }, e => { done = true; err = e.message; });
      let q = 0; while (performance.now() - t0 < limit) { await sleep(15); this.poke(pick); if (first == null && (__P.said.length || __P.closeups || __P.toasts.length || __P.picks.length || E.room.id !== a.room)) first = Math.round(performance.now() - t0); if (vis('#death') || vis('#ending')) break; if (done && !E.busy && !E.cutscene) { if (++q > 3) break; } else q = 0; }
      const stuck = performance.now() - t0 >= limit; const reads = rec; rec = null; const b = view(); const fd = {}; for (const k of new Set(Object.keys(a.f).concat(Object.keys(b.f)))) if (!/^_/.test(k) && js(a.f[k]) !== js(b.f[k])) fd[k] = [a.f[k], b.f[k]];
      const r = { said: __P.said.slice(), toasts: __P.toasts.slice(), closeups: __P.closeups, modal: __P.modal, picks: __P.picks.slice(), opts: [...W.__opts], errs: __P.errs.slice(), err, stuck, fd, gave: b.inv.filter(i => !a.inv.includes(i)), lost: a.inv.filter(i => !b.inv.includes(i)), dup: b.inv.length !== new Set(b.inv).size, room: b.room, death: vis('#death'), end: vis('#ending'), sel: E.selItem, ms: Math.round(performance.now() - t0), first, reads };
      dirty = !!(Object.keys(fd).length || r.gave.length || r.lost.length || r.room !== a.room || r.picks.length || r.modal || stuck || r.death || r.end || E.busy); return r;
    },
  };
};
async function fresh() { if (page) await page.context().close().catch(() => {}); page = await open(browser, { query: '?life=0', cont: false, init: NODRAW }); await page.evaluate(() => { document.querySelector('#title').classList.add('hidden'); try { Sound.init(); } catch (e) {} }); await page.evaluate(INPAGE); }
await fresh();
const write = c => fs.appendFileSync(out, JSON.stringify(c) + '\n');
for (const f of files) {
  const s = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8')), t0 = Date.now(); let played = 0, skipped = 0;
  const go = async (key, args, extra) => {
    await turn();
    const cur = await page.evaluate(() => __T.flags());
    const same = (seen[key] || []).some(r => Object.entries(r).every(([k, v]) => k.startsWith('inv:') ? String(cur.i.includes(k.slice(4))) === v : (JSON.stringify(cur.f[k]) || '-') === v));
    if (same) { skipped++; return null; }
    let r; try { r = await Promise.race([page.evaluate(([a, p]) => __T.cell(a[0], a[1], a[2], p ? (window.__pick = window.__pick || new Set()) : null, a[3]), [args, !!extra]), new Promise((_, j) => setTimeout(() => j(new Error('page hung')), args[3] + 20000))]); } catch (e) { r = { err: 'HARNESS ' + e.message, stuck: true, reads: {}, said: [] }; }
    played++; n++; (seen[key] = seen[key] || []).push(r.reads);
    write({ key, snap: +f.slice(0, 3), step: s.step, from: s.room, ch: JSON.parse(s.state).flags.ch, target: args[0], verb: args[1], item: args[2] || null, ...r });
    if (r.stuck) { await fresh(); await page.evaluate(x => __T.reset(x), s.state); }
    return r;
  };
  await page.evaluate(x => __T.reset(x), s.state); const L = await page.evaluate(() => __T.list());
  if (L.room !== s.room) { console.log('room differs', f, s.room, L.room); }
  for (const t of L.t) {
    for (const v of [...new Set(['look', ...(t.k === 'exit' ? ['exit'] : []), ...(t.k === 'amb' ? ['talk'] : t.k === 'npc' ? ['talk', 'use'] : ['use', 'take']), ...t.v])]) await go(`${L.room}|${t.n}|${v}`, [t.n, v, null, 45000]);
    for (const i of L.inv) await go(`${L.room}|${t.n}|item:${i}`, [t.n, 'item', i, 45000]);
    if (t.v.includes('talk') || t.k === 'npc') { // every choice offered
      await page.evaluate(() => { window.__pick = new Set(); }); let size = -1;
      for (let i = 0; i < 14; i++) { const r = await go(`${L.room}|${t.n}|choices${i}`, [t.n, 'talk', null, 60000], true); if (!r || !r.picks || !r.picks.length) break; const z = await page.evaluate(() => __pick.size); if (z === size) break; size = z; }
    }
  }
  for (const i of L.inv) await go(`${L.room}|self|item:${i}`, ['self', 'item', i, 30000]);
  for (const i of L.inv) for (const j of L.inv) if (i !== j) await go(`*|${i}|with:${j}`, [i, 'with', j, 30000]);
  console.log(f, s.step, L.room, 'played', played, 'skipped', skipped, ((Date.now() - t0) / 1000).toFixed(0) + ' s', 'load ' + load());
}
await browser.close();
