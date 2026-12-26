// usage: node rotate.mjs <baseUrl> <snapsDir> <snap:target:times,...> [discreet]   speaks to one person several times from a saved state (fast mode) and prints the lines of each talk: rotations of remarks
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,, base, dir, jobs, disc] = process.argv, b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
for (const j of jobs.split(',')) { const [sn, who, n] = j.split(':'), p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  await p.addInitScript(d => { window.FAST = true; localStorage.setItem('drowned-bell-content', d ? 'discreet' : 'full'); localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); }, !!disc);
  await p.goto(base + '?life=0'); await p.waitForSelector('#title.ready', { timeout: 120000 });
  const s = JSON.parse(fs.readFileSync(`${dir}/${sn}.json`)).state, st = typeof s === 'string' ? JSON.parse(s) : s; if (disc) { delete st.flags.quay_heard; }
  const r = await p.evaluate(async ([s, who, n]) => { const w = ms => new Promise(r => setTimeout(r, ms)), said = [], out = []; document.querySelector('#title').classList.add('hidden'); const pv = Sound.playVoice; Sound.playVoice = function (id, ...a) { said.push(id); return pv.call(this, id, ...a); };
    await Game.loadSave(s); await w(500); let q = 0; for (let i = 0; i < 300 && q < 5; i++) { await w(30); q = Engine.busy ? 0 : q + 1; } said.length = 0;
    for (let k = 0; k < n; k++) { let d = false; Game.act(who, 'talk').then(() => d = true, e => { d = true; said.push('ERR ' + e.message); }); const used = new Set(); q = 0; for (let i = 0; i < 700 && q < 5; i++) { await w(20); const bt = [...document.querySelectorAll('#dialog.open button')]; if (bt.length) { const x = bt.find(e => !used.has(e.textContent)) || bt[bt.length - 1]; used.add(x.textContent); x.click(); } q = d && !Engine.busy ? q + 1 : 0; } out.push(said.splice(0).join(' ')); }
    return out; }, [JSON.stringify(st), who, +n]);
  console.log(`state ${sn} ${who}${disc ? ' (Discreet)' : ''}`); r.forEach((x, i) => console.log('  ', i + 1, x)); await p.context().close(); }
await b.close();
