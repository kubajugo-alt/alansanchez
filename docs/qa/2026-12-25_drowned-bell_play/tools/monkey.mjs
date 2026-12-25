// Random clicks: node monkey.mjs <snaps dir> <out.jsonl> <snap,snap,...> [n=200] [touch] : real mouse clicks (some double, some right, some keys) anywhere on the frame, then a check that the game still answers and nothing was lost.
import fs from 'fs'; import { launch, open, settle, snap, st, load, act, turn } from './lib.mjs';
const [dir, out, list, N = 200, touch] = process.argv.slice(2), b = await launch(); let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const n of list.split(',')) { const s = snap(dir, n), p = await open(b, { save: s.state, query: '?life=0', ctx: touch ? { hasTouch: true, isMobile: true } : {} }); let rooms = new Set(), lat = [];
  await p.evaluate(() => { window.__clicks = 0; });
  for (let i = 0; i < +N; i++) { await turn(); const x = 5 + R() * 1270, y = 5 + R() * 640, k = R(); const c = await st(p); rooms.add(c.room);
    if (c.modal.includes('ending')) break; if (c.modal.includes('death')) { await p.click('#btn-retry'); continue; }
    if (c.modal.length) { await p.evaluate(m => { const e = document.querySelector('#' + m + ' .cancel, #' + m + ' .go'); e && e.click(); }, c.modal[0]); continue; }
    if (c.dlg) { await p.evaluate(k => { const b = document.querySelectorAll('#dialog.open button'); b.length && b[Math.floor(k * b.length)].click(); }, R()); continue; }
    if (touch) await p.touchscreen.tap(x, y); else if (k < 0.12) await p.mouse.dblclick(x, y); else if (k < 0.25) await p.mouse.click(x, y, { button: 'right' }); else if (k < 0.3) await p.keyboard.press(['Tab', 'Enter', 'Escape', 'h', 'i', 'n', ' ', 'l'][Math.floor(R() * 8)]); else await p.mouse.click(x, y);
    await p.waitForTimeout(R() < 0.5 ? 20 : 160); }
  const e = await settle(p, { timeout: 60000 }); let ok = !e.timeout; const w0 = await st(p); // still answers: the notebook opens
  const nb = await p.evaluate(async () => { const x = document.querySelector('#closeup .x'); if (!document.querySelector('#closeup').classList.contains('hidden')) x.click(); await new Promise(r => setTimeout(r, 200)); const n0 = __P.closeups; if (!Game.has('notebook')) return 'no notebook'; Game.readItem('notebook'); await new Promise(r => setTimeout(r, 700)); return __P.closeups > n0; });
  const r = { snap: +n, room: s.room, n: +N, touch: !!touch, ok, nb, end: w0.room, ch: w0.ch, rooms: [...rooms], dup: w0.inv.length !== new Set(w0.inv).size, inv: w0.inv, busy: w0.busy, cut: w0.cut, h: await p.evaluate(() => [Game.player.h, Game.player.pose, Game.player.visible]), errs: p.errs.concat(await p.evaluate(() => __P.errs)), load: load() }; fs.appendFileSync(out, JSON.stringify(r) + '\n'); console.log(JSON.stringify(r)); await p.context().close(); }
await b.close();
