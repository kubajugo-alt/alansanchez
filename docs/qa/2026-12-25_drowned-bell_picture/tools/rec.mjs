// Plays a ?scene= on a virtual clock (30 pictures a second, however slow the machine) and keeps every picture in one mp4,
// plus rows.jsonl (each figure's painting, place, fades, per picture) and ev.txt (lines, poses, stills, menus).
// usage: node rec.mjs <base> <outDir> <scene> '<opts JSON>'
//  opts: max (s, default 200) from (s) effects full|light content full|discreet calm(bool) steps[js...] (each run when idle; may be 'await ...')
//        win [[ms,ms]..] draw only there; every n: draw one picture in n; wall (s) novid(bool) fps(30) vw,vh (viewport) lineCap(s: longest a line is held, 0=all) before(js) room/flags/items/pos (instead of a scene)
import { createRequire } from 'module';
import fs from 'fs'; import { spawn } from 'child_process';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [base, dir, scene, oj = '{}'] = process.argv.slice(2); const O = JSON.parse(oj);
const FPS = O.fps || 30, MAX = O.max || 200, FROM = O.from || 0, fx = (O.effects || 'full') === 'full' && !O.fast;
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: O.vw || 1280, height: O.vh || 720 } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200)); });
p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
if (O.win || O.every) await p.addInitScript(() => { const C = CanvasRenderingContext2D.prototype; for (const k of ['drawImage', 'fill', 'stroke', 'fillRect', 'fillText', 'strokeText', 'putImageData']) { const f = C[k]; C[k] = function (...a) { if (!window.__off || this.canvas.id !== 'scene') return f.apply(this, a); }; } });
if (O.fast) await p.addInitScript(() => { const C = CanvasRenderingContext2D.prototype; for (const k of ['drawImage', 'fill', 'stroke', 'fillRect', 'fillText', 'strokeText', 'putImageData']) C[k] = function () {}; });
await p.addInitScript(([content, effects, fx, calm]) => {
  try { localStorage.setItem('drowned-bell-content', content); localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); localStorage.setItem('drowned-bell-effects', effects); if (calm) localStorage.setItem('drowned-bell-motion', 'calm'); } catch (e) {}
  window.WARP = fx; if (calm) window.CALM = true;
  const rT = window.setTimeout.bind(window), D0 = Date.now(); let t = 0, id = 1, q = [], manual = false; const T = new Map();
  performance.now = () => t; Date.now = () => D0 + t;
  window.setTimeout = (f, ms = 0, ...a) => { T.set(++id, { at: t + Math.max(0, +ms || 0), f, a }); return id; };
  window.setInterval = (f, ms = 0, ...a) => { T.set(++id, { at: t + Math.max(4, +ms || 0), f, a, every: Math.max(4, +ms || 0) }); return id; };
  window.clearTimeout = window.clearInterval = i => { T.delete(i); };
  window.requestAnimationFrame = cb => { q.push(cb); return q.length; };
  const nap = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  const step = async ms => {
    const end = t + ms;
    for (let g = 0; g < 400; g++) { let n = null, k = null; for (const [i, x] of T) if (x.at <= end && (!n || x.at < n.at)) { n = x; k = i; } if (!n) break; t = Math.max(t, n.at); if (n.every) n.at = t + n.every; else T.delete(k); try { typeof n.f === 'function' && n.f(...n.a); } catch (e) { console.error('timer ' + e.message); } await nap(); }
    t = end; const c = q; q = []; for (const f of c) try { f(t); } catch (e) { console.error('raf ' + e.message + (e.stack || '').slice(0, 300)); } await nap();
  };
  window.__step = step; (async () => { while (!manual) { await step(16); await new Promise(r => rT(r, 4)); } })();
  window.__manual = () => { manual = true; }; window.__real = ms => new Promise(r => rT(r, ms)); window.__t = () => t;
}, [O.content || 'full', O.effects || 'full', fx, !!O.calm]);
await p.goto(base.replace(/\/?$/, '/') + '?rs=1' + (scene && scene !== '-' ? '&scene=' + scene : '&scene=shopjobs') + (O.fast ? '&noparallax&life=0' : '') + (O.query || ''));
for (let i = 0; i < 400; i++) { if (await p.evaluate(() => !!document.querySelector('#title.ready')).catch(() => false)) break; await new Promise(r => setTimeout(r, 500)); }
await p.evaluate(([js, cap, vw, vh]) => {
  const Snd = window.Sound, dur = {}; for (const s of Object.values(window.LIPSYNC)) for (const [k, v] of Object.entries(s)) dur[k] = v[0];
  let cur = null, end = 0, at = 0, log = window.__ev = []; const t = () => performance.now();
  const say = (k, ...a) => log.push([+t().toFixed(0), k, ...a]); window.__say = say;
  Snd.playVoice = async id => { const d = dur[id] || 2; cur = id; at = t(); end = at + (cap ? Math.min(cap, d) : d) * 1000; say('voice', id, d); return cap ? Math.min(cap, d) : d; };
  Snd.voicePlaying = () => !!cur && t() < end; Snd.voiceTime = () => cur && t() < end ? (t() - at) / 1000 : null; Snd.voiceId = () => cur && t() < end ? cur : null; Snd.stopVoice = () => { cur = null; }; Snd.voiceLevel = () => cur && t() < end ? 0.35 : 0;
  const sf = Snd.sfx; Snd.sfx = function (id, ...r) { say('sfx', id); return sf.call(this, id, ...r); };
  if (js) new Function(js)();
  window.__cv = document.createElement('canvas'); __cv.width = 1280; __cv.height = 720; window.__last = {}; window.__fk = 0; window.__used = {};
  window.__frame = async (shoot, ms) => {
    await window.__step(ms);
    const E = window.Engine, L = window.__last, now = +t().toFixed(0), row = { t: now, r: E.room && E.room.id, a: {} };
    const on = document.querySelector('#fade').classList.contains('on'); window.__fk = Math.max(0, Math.min(1, window.__fk + (on ? 1 : -1) * ms / 450));
    if (on !== L.fade) { L.fade = on; say(on ? 'FADE-OUT' : 'FADE-IN'); }
    if (row.r !== L.room) { L.room = row.r; say('ROOM', row.r); }
    const sn = E.still ? E.still.name + (E.still.target ? '' : ' (going)') : null; if (sn !== L.still) { L.still = sn; say('STILL', sn); }
    if (E.speaking && E.speaking.id !== L.line) say('line', E.speaking.id, (window.LINES[E.speaking.id] || [])[0], 'by', E.speaking.actor ? (E.speaking.actor === E.player ? 'ALAN' : E.speaking.actor.id) + ':' + E.speaking.actor.cur : '-'); L.line = E.speaking ? E.speaking.id : null; row.l = L.line;
    for (const a of [E.player, ...(E.npcs || [])]) {
      if (!a || !a.visible) continue; const id = a === E.player ? 'ALAN' : a.id; let P = null; try { P = a.cur ? a.place(a.cur, a.curFlip) : null; } catch (e) {} if (!P) continue;
      const B = [a.x + P.x, a.y + P.y, P.w, P.h].map(v => +v.toFixed(1));
      row.a[id] = [a.cur, a.curFlip ? 1 : 0, ...B, a.prev && a.fadeT > 0 ? a.prev : 0, +(a.fadeT > 0 ? a.fadeT : 0).toFixed(3), +(a.alpha == null ? 1 : a.alpha).toFixed(2), +(a.sink || 0).toFixed(2), +a.x.toFixed(1), +a.y.toFixed(1), +a.height().toFixed(1), a.dir, a.talking ? 1 : 0, a.pose || 0];
      const o = L[id]; if (o !== a.cur) { say('pose', id, o || '-', a.cur, 'fade', +(a.fadeDur || 0).toFixed(3), a.fadeT > 0 ? (a.fadeHand ? 'dissolve' : a.fadeSim ? 'xfade' : 'morph') : 'cut', a.curFlip ? 'mirrored' : ''); L[id] = a.cur; }
    }
    row.f = +window.__fk.toFixed(2); row.s = E.still ? [E.still.name, +(E.still.alpha == null ? 1 : E.still.alpha).toFixed(2)] : 0;
    const out = { cu: !document.querySelector('#closeup').classList.contains('hidden') && !E.speaking, row, ev: log.splice(0), dlg: [...document.querySelectorAll('#dialog.open button')].map(b => b.textContent), idle: !window.__stepping && !Game.isBusy && !E.speaking && ![E.player,...(E.npcs||[])].some(a=>a&&a.visible&&a===E.player&&/walk/.test(a.cur||'')), mod: !!document.querySelector('.modal.open,#modal.open') };
    if (shoot) { const c = window.__cv.getContext('2d'); c.drawImage(document.getElementById('scene'), 0, 0, 1280, 720); if (window.__fk > 0) { c.fillStyle = `rgba(0,0,0,${window.__fk})`; c.fillRect(0, 0, 1280, 720); } out.jpg = window.__cv.toDataURL('image/jpeg', 0.93).slice(23); }
    return out;
  };
}, [O.before || '', O.lineCap || 0]);
await p.evaluate(() => { window.__manual(); Game.begin(true); });
if (scene === '-') { // a room, not a scene
  for (let i = 0; i < 90; i++) await p.evaluate(() => window.__frame(false, 33.33));
  await p.evaluate(async o => { Object.assign(Game.flags, o.flags || {}); (o.items || []).forEach(i => Game.giveItem(i, true)); window.__go = Game.goRoom(o.room, o.entry || null, { instant: !o.entry, noEnter: !o.entry, noSave: true, pos: o.pos }); }, O);
}
const ff = O.novid || O.fast ? null : spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-g', '30', '-pix_fmt', 'yuv420p', '-threads', '1', dir + '/v.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
const evF = fs.createWriteStream(dir + '/ev.txt'), rowF = fs.createWriteStream(dir + '/rows.jsonl');
let T1 = 0, cuAt = 0, quiet = 0, n = 0, shot = 0, w0 = Date.now(), t0 = null, menuAt = 0, steps = [...(O.steps || [])], tried = new Set(); const LIMIT = (O.wall || 900) * 1000;
for (let i = 0; i < 3; i++) await p.evaluate(() => window.__frame(false, 33.33));
await new Promise(r => setTimeout(r, 1500));
for (;;) {
  const vt = n / FPS, sh = !!ff && vt >= FROM;
  // win: [[t0,t1],...] row times (ms) that are drawn; every: draw one picture in n
  const sk = sh && ((O.win && !O.win.some(([a, z]) => T1 >= a - 40 && T1 <= z)) || (O.every && n % O.every));
  if (O.win || O.every) await p.evaluate(([o, fx]) => { window.__off = o; }, [!!sk, fx]);
  const o = await p.evaluate(([s, ms]) => window.__frame(s, ms), [sh && !sk, 1000 / FPS]); T1 = o.row.t;
  if (t0 == null) t0 = o.row.t; n++;
  if (o.jpg) { o.row.k = shot++; if (!ff.stdin.write(Buffer.from(o.jpg, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
  rowF.write(JSON.stringify(o.row) + '\n'); for (const e of o.ev) evF.write(e.join(' ') + '\n');
  if (o.dlg.length) { if (++menuAt > 15) { let i = o.dlg.findIndex(x => !tried.has(x)); if (i < 0) i = o.dlg.length - 1; tried.add(o.dlg[i]); evF.write(`${o.row.t} MENU ${o.dlg.join(' | ')} -> ${i}\n`); await p.evaluate(i => document.querySelectorAll('#dialog.open button')[i].click(), i); menuAt = 0; } }
  if (vt < 2) await new Promise(r => setTimeout(r, 30));
  if (n % 30 === 0) await new Promise(r => setTimeout(r, 5)); // let the network land
  if (o.cu) { if (++cuAt > 75) { evF.write(`${o.row.t} CLOSEUP next/close\n`); await p.evaluate(() => { const c = document.querySelector('#closeup'), n = c.querySelector('.next'); (n && n.offsetParent && getComputedStyle(n).visibility !== 'hidden' && !n.disabled ? n : c.querySelector('.x')).click(); }); cuAt = 0; } } else cuAt = 0;
  quiet = o.idle && !o.dlg.length && vt > 4 ? quiet + 1 : 0;
  if (quiet > (steps.length ? 25 : (O.tail || 120)) && steps.length) { const s = steps.shift(); evF.write(`${o.row.t} STEP ${s}\n`); await p.evaluate(s => { const f = new (Object.getPrototypeOf(async () => {}).constructor)(s); window.__stepping = 1; f().catch(e => console.error('step ' + e)).finally(() => { window.__stepping = 0; }); }, s); quiet = 0; }
  else if (vt > MAX || (quiet > (O.tail || 120) && !steps.length) || Date.now() - w0 > LIMIT) { evF.write(`END vt=${vt.toFixed(1)} quiet=${quiet} wall=${((Date.now() - w0) / 1000).toFixed(0)}\n`); break; }
}
evF.write('ERRS ' + JSON.stringify(errs) + '\n'); if (ff) { ff.stdin.end(); await new Promise(r => ff.on('close', r)); } await new Promise(r => evF.end(r)); await new Promise(r => rowF.end(r));
console.log(scene, n, 'frames', ((Date.now() - w0) / 1000).toFixed(0), 's', errs.slice(0, 5)); await b.close();
