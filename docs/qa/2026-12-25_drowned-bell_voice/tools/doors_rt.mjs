// usage: node doors_rt.mjs <baseUrl> <out.json>   walks through every kind of door at real speed and writes which sounds came with it, and which effects were still playing 1.5 s after the new room showed
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,, base, out] = process.argv, b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
const F3 = { ch: 3, heard_machine: true, knows_brotherhood: true, ines_plan: true, heist_done: true, reserve_raided: true, vasco_thursday: true, decoded: true, chose_chiado: true, drawer_open: true, bastos_known: true, vkeyTaken: true, bkeyTaken: true, fkeyTaken: true, ferreira_open: true, ferreira_lit: true, met_celeste: true, tide_known: true, ch2_done: true, founder_order: true, met_tomas: true, met_vasco: true, se_visited: true, heard_song: true, amalia_hello: true, saw_stone: true, cais_entered: true };
const W = [['se_out', "The cathedral's door"], ['se_museum', 'Cloister'], ['se_cloister', 'Museum'], ['se_museum', 'Way out'], ['se_cloister', 'Stair to the bell tower'], ['se_tower', 'Stairs down'], ['carmo_out', 'The great door'], ['convent', 'Way out'], ['lavadouro_out', 'The washhouse door'], ['lavadouro', 'Way out'], ['bastos_out', 'Street door'], ['bastos_stair', 'Stairs up'], ['bastos_landing', 'Stairs down'], ['bastos_stair', 'Street door'], ['ferreira_out', "Ferreira's door"], ['ferreira', 'Door'], ['police_out', 'The door of the Judiciária'], ['police', 'Door'], ['antiques_out', "Lacerda's door"], ['street', 'Livraria Sanches'], ['shop', 'Door to the street'], ['street', 'Taberna da Saudade'], ['tavern', 'Door'], ['street', 'Tram 28 stop'], ['cais', 'Fishing boats'], ['boat', 'Back to the quay'], ['pass_stair', 'Into the passage'], ['pass_gallery', 'On, towards the light']];
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript({ path: new URL('./probe.js', import.meta.url).pathname });
await p.addInitScript(() => { localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); const st = AudioBufferSourceNode.prototype.start; window.__live = new Map();
  AudioBufferSourceNode.prototype.start = function (...a) { if (!this.loop && this.buffer) { window.__live.set(this, [performance.now(), this.buffer.duration]); this.addEventListener('ended', () => window.__live.delete(this)); } return st.apply(this, a); }; });
await p.goto(base + '?scene=shopjobs'); await p.waitForSelector('#title.ready', { timeout: 120000 }); await p.evaluate(() => { Game.begin(true); }); await p.waitForTimeout(3000);
const R = [];
for (const [room, name] of W) {
  const r = await p.evaluate(async ([room, name, F3]) => {
    const w = ms => new Promise(r => setTimeout(r, ms)), T = window.__LIPS; Object.assign(Game.flags, F3); for (const i of ['fkey', 'bkey', 'notebook', 'lantern', 'coins']) Game.giveItem(i, true);
    try { await Promise.race([Game.goRoom(room, null, { instant: true, noEnter: true, noSave: true }), w(15000)]); await w(500); const n = T.snd.length, t0 = performance.now(); let err = null;
      await Promise.race([Game.act(name, 'exit').catch(e => { err = e.message; }), (async () => { for (let i = 0; i < 260 && Game.room.id === room; i++) { await w(50); if (Engine.speaking) Game.skipLine(); } })()]);
      const t1 = performance.now(), to = Game.room.id; await w(1500); const s = T.snd.slice(n).filter(x => /^sfx/.test(x[0])).map(x => [x[1][0], Math.round(x[3] - t0)]);
      const live = [...window.__live.values()].filter(([t, d]) => t < t1 - 50 && t + d * 1000 > performance.now()).map(([t, d]) => +(d - (performance.now() - t) / 1000).toFixed(1)); for (let i = 0; i < 40 && Game.isBusy; i++) { Game.skipLine(); await w(100); }
      return { room, name, to, ms: Math.round(t1 - t0), s, live, err }; } catch (e) { return { room, name, err: e.message }; }
  }, [room, name, F3]); R.push(r); console.log(JSON.stringify(r));
}
fs.writeFileSync(out, JSON.stringify(R)); console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
