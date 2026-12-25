// usage: node bed_rt.mjs <baseUrl> <saves dir> <out.json> 162,163,...   the room's own sound in saved states at real speed, music and voices off: output level every 0.7 s for 20 s, every effect called, every loop started (length in s, gain)
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'); const [,, base, dir, out, ns] = process.argv;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] }), R = [];
for (const n of ns.split(',')) {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), save = JSON.parse(fs.readFileSync(`${dir}/${n}.json`)).state;
  await p.addInitScript(s => { localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); localStorage.setItem('drowned-bell-save-v3', s);
    const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) { if (d instanceof AudioDestinationNode && !this.__an) { const an = this.context.createAnalyser(); an.fftSize = 32768; c.call(this, an); (window.__ans = window.__ans || []).push(an); this.__an = an; } (this.__to = this.__to || []).push(d); return c.call(this, d, ...a); };
    window.__loops = []; const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (this.loop) window.__loops.push([Math.round(performance.now()), +(this.buffer ? this.buffer.duration : 0).toFixed(2), () => this.__to && this.__to[0].gain ? +this.__to[0].gain.value.toFixed(3) : null]); return st.apply(this, a); }; }, save);
  await p.goto(base); await p.waitForSelector('#title.ready', { timeout: 120000 }); await p.evaluate(() => document.querySelector('#btn-continue').click()); await p.waitForFunction(() => window.Game && Game.room, null, { timeout: 60000 });
  const r = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), snd = [], sf = Sound.sfx; Sound.sfx = function (...a) { snd.push([Math.round(performance.now()), ...a]); return sf.apply(this, a); }; Sound.setMusicVolume(0); Sound.setVoice(false); await w(6000); const t0 = performance.now(), lv = [];
    for (let i = 0; i < 28; i++) { await w(700); let e = 0; for (const an of __ans) { const f = new Float32Array(an.fftSize); an.getFloatTimeDomainData(f); let s = 0; for (const v of f) s += v * v; e = Math.max(e, s / f.length); } lv.push(+(10 * Math.log10(e + 1e-12)).toFixed(1)); }
    const F = Game.flags; return { room: Game.room.id, ch: F.ch, water: F.cabin_water, busy: Engine.busy, lv, snd: snd.map(x => [Math.round(x[0] - t0), ...x.slice(1)]), loops: __loops.map(l => [Math.round(l[0] - t0), l[1], l[2]()]) }; });
  R.push({ n, ...r }); const s = r.lv.slice().sort((x, y) => x - y); console.log(n, r.room, 'low', s[2], 'middle', s[14], 'high', s[25], JSON.stringify(r.loops), JSON.stringify(r.snd).slice(0, 400)); await p.close();
}
fs.writeFileSync(out, JSON.stringify(R)); await b.close();
