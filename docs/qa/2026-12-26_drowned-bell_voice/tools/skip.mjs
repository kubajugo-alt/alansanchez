// usage: node skip.mjs <baseUrl> <out.json> <dur.json>   a real click at the start, middle and end of 24 lines (12 beside a speaker, 12 offscreen): is the voice gone, the caption gone, the next line whole; then voices off, all off
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,, base, out] = process.argv, b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true }));
  const st = AudioBufferSourceNode.prototype.start; window.__live = new Set(); AudioBufferSourceNode.prototype.start = function (...a) { if (window.__mark) { window.__live.add(this); this.addEventListener('ended', () => window.__live.delete(this)); } return st.apply(this, a); }; });
await p.addInitScript(d => { window.LIPDUR = d; }, JSON.parse(fs.readFileSync(process.argv[4] || 'dur.json', 'utf8')));
await p.goto(base + '?scene=shopjobs'); await p.waitForSelector('#title.ready', { timeout: 120000 }); await p.evaluate(() => { Game.begin(true); }); await p.waitForTimeout(5000);
const res = await p.evaluate(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms)), out = [], ids = ['ines_work', 'alan_news', 'ines_grandpa', 'alan_machine_again', 'ines_fate', 'alan_desk_cat', 'ines_drowned', 'alan_door_first', 'ines_tenth', 'alan_look_register', 'ines_shop', 'alan_twin_plan'];
  const off = ['narr_look_shelves', 'narr_look_window', 'narr_look_kettle', 'narr_look_desk', 'narr_look_radiator', 'narr_look_phone', 'narr_1755', 'narr_look_news', 'narr_epilogue', 'narr_thursday', 'narr_pass_stair', 'narr_look_tin'];
  for (const [k, id] of [...ids, ...off].entries()) for (const at of [0.03, 0.5, 0.97]) {
    Sound.preloadVoice(id); await w(250); const dur = LIPDUR[id] || 5; let over = false; const t0 = performance.now();
    const pr = Game.say(id).then(() => { over = performance.now(); }); const nx = Game.say('alan_fine').then(() => {}); let s = 0; while (Engine.speaking?.id !== id || !Sound.voicePlaying()) { await w(10); if (performance.now() - t0 > 6000) break; } s = performance.now();
    await w(Math.max(200, at * dur * 1000)); const c = document.querySelector('canvas'); const click = performance.now();
    const r = c.getBoundingClientRect(); for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click']) c.dispatchEvent(new (t.startsWith('p') ? PointerEvent : MouseEvent)(t, { bubbles: true, clientX: r.x + 640, clientY: r.y + 90, button: 0 }));
    let gone = null; for (let i = 0; i < 60; i++) { if (!Engine.speaking || Engine.speaking.id !== id) { gone = performance.now() - click; break; } await w(10); }
    const lv = Sound.voicePlaying(), was = Engine.speaking?.id; while (Engine.speaking?.id !== 'alan_fine') { await w(10); if (performance.now() - click > 5000) break; }
    const nextAt = performance.now() - click; while (!Sound.voicePlaying() && performance.now() - click < 5000) await w(10); const v = Sound.voiceId ? (typeof Sound.voiceId === 'function' ? Sound.voiceId() : Sound.voiceId) : null; await nx; const whole = performance.now() - click - nextAt;
    out.push({ id, at, gone: gone && Math.round(gone), voiceAfter: lv, was, nextAt: Math.round(nextAt), nextVoice: v, whole: Math.round(whole) });
  }
  const q = []; for (const mode of ['voices off', 'all off']) { Sound.setVoice(false); if (mode === 'all off') { Sound.setMusicVolume(0); Sound.setSfxVolume(0); }
    for (const id of ['ines_work', 'alan_fine', 'narr_look_shelves', 'ines_genealogy']) { const t = performance.now(); await Game.say(id); const s = (performance.now() - t) / 1000, n = LINES[id][1].replace(/\[[^\]]*\]\s*/g, '').length; q.push({ mode, id, s: +s.toFixed(2), cps: +(n / s).toFixed(1) }); } }
  return { out, q };
});
fs.writeFileSync(out, JSON.stringify({ ...res, errs })); console.log('errors', errs.length); await b.close();
