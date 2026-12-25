// Double clicks, clicks while walking / speaking / fading, and click response: node doubles.mjs <snaps> <steps,comma> [large touch]
// Real mouse on every hotspot, at normal speed. Prints per click: ms until anything visible answers (walk, caption, cursor, close-up, fade), and what is wrong afterwards.
import { launch, open, settle, st, said, snap, NODRAW } from './lib.mjs';
const [dir, steps] = process.argv.slice(2), b = await launch(); const all = [];
for (const n of steps.split(',').map(Number)) {
  const p = await open(b, { save: snap(dir, n).state, fast: false, query: '?life=0' }); await settle(p, { other: 'stop' });
  const room = (await st(p)).room;
  const spots = await p.evaluate(() => { const c = document.querySelector('canvas').getBoundingClientRect(), k = c.width / 1280; return (Engine.room.hotspots || []).filter(h => !h.hidden && h.rect && !(typeof h.when === 'function' && !h.when()) && !h.exit).slice(0, 6).map(h => ({ n: typeof h.name === 'function' ? h.name() : h.name, x: c.left + (h.rect[0] + h.rect[2] / 2) * k, y: c.top + (h.rect[1] + h.rect[3] / 2) * k })); });
  for (const s of spots) { if ((await st(p)).room !== room) break; await said(p);
    const ms = await p.evaluate(({ x, y }) => new Promise(res => { const t = performance.now(), P = Engine.player, x0 = P.x, d0 = P.dir; const cap = () => { const e = document.querySelector('#caption,#subs,#subtitle'); return e ? e.textContent : ''; }, c0 = cap(); const el = document.elementFromPoint(x, y); for (const ty of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) el.dispatchEvent(new (ty.startsWith('pointer') ? PointerEvent : MouseEvent)(ty, { bubbles: true, clientX: x, clientY: y, button: 0, pointerId: 1, isPrimary: true }));
      const f = () => { const dt = performance.now() - t; if (Engine.busy || P.walking || P.x !== x0 || P.dir !== d0 || cap() !== c0) return res(Math.round(dt)); if (dt > 1500) return res(-1); requestAnimationFrame(f); }; f(); }), s);
    await p.mouse.click(s.x, s.y); await p.mouse.dblclick(s.x + 3, s.y + 3); const q = await settle(p, { timeout: 40000, other: 'stop' }); const l = await said(p); const dup = l.said.filter((v, i) => l.said.indexOf(v) !== i);
    all.push(ms); console.log(String(n).padStart(3), room, '|', s.n, '| response', ms, 'ms | busy', q.busy, 'dlg', q.dlg ? 'open' : '-', '| said', l.said.join(' ').slice(0, 90), dup.length ? '!! SAID TWICE ' + dup : '', l.errs.length ? '!! ' + l.errs : ''); if (q.dlg || q.closeup) { await p.keyboard.press('Escape'); await settle(p, { other: 'last', timeout: 20000 }).catch(() => {}); } }
  await p.context().close(); }
all.sort((a, b) => a - b); console.log('clicks', all.length, 'median', all[all.length >> 1], '95th', all[Math.floor(all.length * 0.95)], 'worst', all.at(-1), 'none', all.filter(x => x < 0).length); await b.close();
