// usage: node level_rt.mjs <baseUrl> <out.json>   what comes out of the loudspeaker in every room: 14 s of the room's sound alone (music and voices off), then music alone, then one line spoken over both; mean power in dB (unweighted)
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,, base, out] = process.argv, b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true }));
  const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) { if (d instanceof AudioDestinationNode && !this.__an) { const k = this.context, hp = k.createBiquadFilter(), an = k.createAnalyser(); hp.type = 'highpass'; hp.frequency.value = 60; an.fftSize = 32768; c.call(this, hp); c.call(hp, an); (window.__ans = window.__ans || []).push(an); this.__an = an; } return c.call(this, d, ...a); };
  window.__pow = () => { let e = 0; for (const an of window.__ans || []) { const f = new Float32Array(an.fftSize); an.getFloatTimeDomainData(f); let s = 0; for (const v of f) s += v * v; e = Math.max(e, s / f.length); } return e; }; });
await p.goto(base + '?scene=shopjobs'); await p.waitForSelector('#title.ready', { timeout: 120000 }); await p.evaluate(() => { Game.begin(true); }); await p.waitForTimeout(3000);
const R = [];
for (const [room, ch] of [['shop', 3], ['street', 3], ['police', 3], ['tavern', 2], ['lavadouro', 2], ['ferreira', 3], ['bastos', 2], ['convent', 3], ['se_museum', 3], ['se_cloister', 3], ['se_tower', 3], ['antiques', 3], ['cais', 4], ['boat', 4], ['cabin', 4], ['shop', 5], ['street', 5], ['tavern', 5], ['convent_night', 5], ['pass_gallery', 5], ['cistern', 5]].slice(+process.env.FROM || 0)) {
  const r = await p.evaluate(async ([room, ch]) => { const w = ms => new Promise(r => setTimeout(r, ms)), dB = x => +(10 * Math.log10(x + 1e-12)).toFixed(1);
    const F = Game.flags; F.ch = ch; F.heard_machine = F.tide_wound = F.ferreira_lit = F.ferreira_open = true; F.finaleIntro = true; F.night_entered = true; Sound.setMusicVolume(0); Sound.setVoiceVolume(1);
    await Promise.race([Game.goRoom(room, null, { instant: true, noEnter: true, noSave: true }), w(15000)]); await w(3000);
    const mean = async n => { const a = []; for (let i = 0; i < n; i++) { await w(700); a.push(__pow()); } const s = a.slice().sort((x, y) => x - y); return [dB(a.reduce((x, y) => x + y) / n), dB(s[n >> 1]), dB(s[n - 1])]; };
    const amb = await mean(18); Sound.setMusicVolume(1); await w(4000); const mus = await mean(10); const t = Game.say('ines_genealogy', { offscreen: true }); for (let i = 0; i < 200 && !Sound.voicePlaying(); i++) await w(30); await w(900); const sp = await mean(6); Game.skipLine(); await Promise.race([t, w(4000)]); return { room, ch, amb, both: mus, speech: sp }; }, [room, ch]);
  R.push(r); console.log(JSON.stringify(r));
}
fs.writeFileSync(out, JSON.stringify(R)); console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
