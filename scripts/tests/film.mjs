// Film a scene for review: plays it in real time and keeps every few frames of the picture, plus a log of who stood where,
// facing which way and in which painting at every line, and of anything that jumped (place, size) from one frame to the next.
//
//   node scripts/tests/film.mjs <baseUrl> <outDir> '<spec JSON>'
//   {"scene":"copguard"}                                  a ?scene= preview (its flags, room and script)
//   {"room":"shop","entry":"street","flags":{"ch":2},"items":["key"],"pos":[700,640,"e"],"noEnter":true,"steps":[...]}
// Either may carry:
//   steps    done in order after the start, each until the game is idle: {"act":["Kettle"]} / {"act":["rui","use","coffee"]} (hotspot name
//            or npc id, verb look|use|take|talk, item), {"go":["street","shop"]} (room, entry), {"walk":[x,y]}, {"js":"..."} (may await), {"wait":ms}
//   answers  words to pick in the dialog menus, in order; after them every option not yet tried, then the last one (Goodbye)
//   lineMs   how long a line is held before it is skipped (default 1500; 0 = its whole recording)
//   fx       true: the full effects (mesh warp, light on the figures, parallax), slow on a machine without a GPU: for the look.
//            Without it: flat figures at a better frame rate, for judging movement and timing
//   fps      frames kept per second (default 6); max: seconds before giving up (default 150); w: frame width kept (default 1280)
// Out: f_<ms>.jpg frames, log.txt. Then scripts/tests/film_sheet.py makes contact sheets. At most FILM_SLOTS (3) films run at once.
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [base, dir, js] = process.argv.slice(2);
if (!js) { console.log('usage: film.mjs <baseUrl> <outDir> <spec JSON>'); process.exit(1); }
const spec = JSON.parse(js), LINE = spec.lineMs == null ? 1500 : spec.lineMs, MAX = (spec.max || 150) * 1000, GAP = 1000 / (spec.fps || 6);
fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) if (/^(f_\d+\.jpg|log\.txt)$/.test(f)) fs.unlinkSync(path.join(dir, f));
// one of a few places in the queue: several browsers at once would all drop frames
const slot = await (async () => { for (;;) { for (let i = 0; i < (+process.env.FILM_SLOTS || 3); i++) { const l = `/tmp/film_slot_${i}`;
  try { fs.writeFileSync(l, String(process.pid), { flag: 'wx' }); return l; } catch (e) { try { process.kill(+fs.readFileSync(l, 'utf8'), 0); } catch (x) { if (x.code === 'ESRCH') try { fs.unlinkSync(l); } catch (y) {} } } }
  await new Promise(r => setTimeout(r, 1000)); } })();
const free = () => { try { fs.unlinkSync(slot); } catch (e) {} }; process.on('exit', free); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const out = []; let T0 = Date.now(); const ms = () => Date.now() - T0;
const log = s => out.push(`${String(ms()).padStart(7)}  ${s}`);
p.on('pageerror', e => log('PAGE ERROR ' + e.message));
p.on('console', m => { if (/warn|error/.test(m.type()) && !/net::|GL Driver|Failed to load/.test(m.text())) log('console: ' + m.text().slice(0, 200)); });
await p.addInitScript(() => { try { localStorage.setItem('drowned-bell-content', 'full'); localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); } catch (e) {} });
await p.addInitScript(fx => { window.WARP = fx; window.SWELL_ALWAYS = fx; }, !!spec.fx); // pinned, or the game would turn its effects down half-way on a slow machine
await p.goto(base.replace(/\/?$/, '/') + (spec.scene ? '?scene=' + spec.scene : '')); await p.waitForSelector('#title.ready', { timeout: 120000 });
// the watcher, inside the page: one look per frame
await p.evaluate(() => {
  const E = window.Engine, ev = window.__ev = []; let line = null, room = null, last = new Map(), still = null, n = 0, t0 = performance.now(), fade = 0, was = t0;
  const r = v => Math.round(v), blackEl = () => { const f = document.querySelector('#fade'); return f ? +getComputedStyle(f).opacity > 0.6 : false; };
  const st = a => { let bb = null; try { const k = a.bbox(); bb = [r(k.x), r(k.y), r(k.w), r(k.h)]; } catch (e) {} return { id: a === E.player ? 'ALAN' : a.id, x: r(a.x), y: r(a.y), dir: a.dir, cur: a.cur, pose: a.pose || '', set: a.set || '', bb, a: a.alpha == null ? 1 : a.alpha }; };
  const show = s => `${s.id}@${s.x},${s.y} dir=${s.dir} frame=${s.cur}${s.pose ? ' pose=' + s.pose : ''}${s.set ? ' set=' + s.set : ''} box=${s.bb}`;
  const all = () => [E.player, ...(E.npcs || [])].filter(a => a && a.visible);
  (function look() {
    requestAnimationFrame(look); n++; const nowT = performance.now(), dt = (nowT - was) / 1000; was = nowT;
    try {
      if (!E.room) return;
      if (E.room.id !== room) { room = E.room.id; last = new Map(); ev.push('ROOM ' + room); }
      const sn = E.still ? E.still.name : null; if (sn !== still) { still = sn; ev.push(sn ? 'STILL ' + sn : 'STILL over'); }
      if (n % 6 === 0) fade = blackEl();
      const id = E.speaking ? E.speaking.id : null;
      if (id && id !== line && E.speaking.actor !== undefined) {
        const L = (window.LINES[id] || ['?', '']), sp = E.speaking.actor, pl = E.player; let note = '';
        if (sp && sp !== pl && pl.visible && !pl.pairKey) { const right = pl.x > sp.x, faces = (d, rt) => d === 'e' ? rt : d === 'w' ? !rt : null;
          if (faces(sp.dir, right) === false) note += ' [SPEAKER FACES AWAY FROM ALAN]'; if (faces(pl.dir, !right) === false) note += ' [ALAN FACES AWAY FROM SPEAKER]'; }
        ev.push(`LINE ${id} <${L[0]}> "${L[1]}"${note}${sn ? ' (over a still)' : ''}`); if (!sn) for (const a of all()) ev.push('     ' + show(st(a)));
      }
      line = id;
      const seen = new Set();
      for (const a of all()) {
        const s = st(a), o = last.get(s.id); seen.add(s.id);
        if (o && !fade && !sn) {
          if (Math.hypot(s.x - o.x, s.y - o.y) > 26 + 700 * dt) /* faster than any walk, however slowly this machine draws */ ev.push(`JUMP ${s.id} ${o.x},${o.y} -> ${s.x},${s.y} (${o.cur} -> ${s.cur})`);
          if (o.cur !== s.cur) ev.push(`frame ${s.id} ${o.cur} -> ${s.cur}${o.dir !== s.dir ? ' dir ' + o.dir + '->' + s.dir : ''}`);
          else if (o.dir !== s.dir) ev.push(`dir ${s.id} ${o.dir} -> ${s.dir}`);
          if (o.bb && s.bb && o.cur === s.cur && Math.abs(s.y - o.y) < 8 && Math.abs(s.bb[3] / o.bb[3] - 1) > 0.06) ev.push(`SIZE ${s.id} height ${o.bb[3]} -> ${s.bb[3]} in one frame (${s.cur})`);
        } else if (!o && !fade && !sn && last.size) ev.push('APPEARS ' + show(s));
        last.set(s.id, s);
      }
      for (const k of [...last.keys()]) if (!seen.has(k)) { last.delete(k); if (!fade && !sn) ev.push('GONE ' + k); }
      if (performance.now() - t0 > 10000) { ev.push(`(drawn at ${(n * 1000 / (performance.now() - t0)).toFixed(0)} fps)`); n = 0; t0 = performance.now(); }
    } catch (e) { ev.push('watcher: ' + e.message); }
  })();
});
// the picture: Chromium's own screencast, thinned out
const cdp = await p.context().newCDPSession(p); let lastF = -1e9;
cdp.on('Page.screencastFrame', f => { cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); const t = ms();
  if (t - lastF >= GAP - 8) { lastF = t; fs.writeFile(path.join(dir, `f_${String(t).padStart(6, '0')}.jpg`), Buffer.from(f.data, 'base64'), () => {}); } });
if (!spec.scene) await p.evaluate(s => { window.Story.newGame = async () => { const G = window.Game; G.giveItem('notebook', true); Object.assign(G.flags, s.flags || { ch: 1 });
  for (const i of s.items || []) G.giveItem(i, true); await G.goRoom(s.room, s.entry || null, Object.assign({}, s.noEnter ? { noEnter: true, instant: true } : {}, s.pos ? { pos: s.pos } : {})); }; }, spec);
T0 = Date.now(); await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 82, maxWidth: spec.w || 1280, maxHeight: 720, everyNthFrame: 1 });
const answers = (spec.answers || []).slice(), tried = new Set(); let lineAt = [null, 0], shut = 0;
const go = (f, a) => p.evaluate(([f, a]) => { const s = window.__film = { done: false }; new Function('G', 'S', 'E', 'a', 'return (async () => {' + f + '})()')(window.Game, window.S, window.Engine, a).then(() => { s.done = true; }, e => { s.done = true; s.err = String(e && e.message || e); }); }, [f, a]);
async function settle(what) { // until the game is idle, answering menus, holding each line LINE ms
  let quiet = 0;
  while (ms() < MAX) {
    const s = await p.evaluate(() => { const v = q => { const e = document.querySelector(q); return !!e && !e.classList.contains('hidden'); }; const d = document.querySelector('#dialog.open'), E = window.Engine;
      return { ev: window.__ev.splice(0), done: window.__film.done, err: window.__film.err, busy: Game.isBusy || E.cutscene > 0, line: E.speaking ? E.speaking.id : null, dlg: d ? [...d.querySelectorAll('button')].map(b => b.textContent.replace(/^\d+/, '').trim()) : null,
        close: v('#closeup'), death: v('#death'), end: v('#ending'), modal: ['cipher', 'bshelf', 'brec'].find(m => v('#' + m)) || null }; });
    for (const e of s.ev) log(e);
    if (s.err) { log(`STEP ERROR in ${what}: ${s.err}`); break; }
    if (s.death || s.end) { log(s.death ? 'DEATH SCREEN' : 'END SCREEN'); await p.waitForTimeout(1500); break; }
    if (s.line !== lineAt[0]) lineAt = [s.line, Date.now()]; else if (s.line && LINE && Date.now() - lineAt[1] > LINE) { await p.evaluate(() => Game.skipLine()); lineAt[1] = Date.now(); }
    if (s.dlg && !s.line) { const L = s.dlg, w = answers[0]; let k = w ? L.findIndex(t => t.toLowerCase().includes(w.toLowerCase())) : -1; if (k >= 0) answers.shift();
      else { k = L.findIndex((t, i) => i < L.length - 1 && !tried.has(t)); if (k < 0) k = L.length - 1; }
      log(`MENU [${L.join(' | ')}] -> ${L[k]}`); tried.add(L[k]); await p.waitForTimeout(500); await p.evaluate(k => { const b = document.querySelectorAll('#dialog.open button')[k]; if (b) b.click(); }, k); quiet = 0; await p.waitForTimeout(150); continue; }
    if (s.modal) { log(`PUZZLE #${s.modal} is open (drive it with a js step)`); await p.waitForTimeout(800); return; }
    if (s.close) { if (!shut) { shut = Date.now(); log('CLOSE-UP open'); } else if (Date.now() - shut > 2200) { await p.evaluate(() => { const x = document.querySelector('#closeup .x'); if (x) x.click(); }); shut = 0; } quiet = 0; } else shut = 0;
    if (s.done && !s.busy && !s.close) { if (++quiet >= 6) return; } else quiet = 0;
    await p.waitForTimeout(100);
  }
  if (ms() >= MAX) log('TIME LIMIT in ' + what);
}
await go('await G.begin(true);'); await settle('start');
for (const s of spec.steps || []) {
  if (ms() >= MAX) break; log('STEP ' + JSON.stringify(s));
  if (s.wait) { await go(`await new Promise(r => setTimeout(r, ${s.wait}))`); }
  else if (s.act) await go('await G.act(...a.map(v => v === null ? undefined : v));', s.act);
  else if (s.go) await go('await G.goRoom(a[0], a[1] || null);', s.go);
  else if (s.walk) await go('await G.player.walkTo(a[0], a[1]);', s.walk);
  else if (s.js) await go(s.js);
  await settle(JSON.stringify(s));
}
await p.waitForTimeout(600); await cdp.send('Page.stopScreencast').catch(() => {});
log('END'); fs.writeFileSync(path.join(dir, 'log.txt'), out.join('\n') + '\n'); await b.close(); free();
const nf = fs.readdirSync(dir).filter(f => /^f_/.test(f)).length; console.log(`${dir}: ${nf} frames over ${(ms() / 1000).toFixed(0)} s, log.txt ${out.length} lines`);
for (const l of out) if (/JUMP|SIZE|FACES AWAY|ERROR|TIME LIMIT/.test(l)) console.log(l.slice(0, 220));
process.exit(0);
