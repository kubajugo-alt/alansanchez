// Continue from the saves the game makes during the end of Chapter III (Duarte's visit; the Chapter IV card): the ending must go on to the quay.
//   node scripts/tests/ch3_reload.mjs <baseUrl> [outDir: real speed, a picture every 2 s]
import { createRequire } from 'module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [base, out] = process.argv.slice(2), b = await chromium.launch();
const F = { ch: 3, heard_machine: true, knows_brotherhood: true, decoded: true, founder_order: true, has_tongue: true, heard_song: true, flirted_guitar: true, visit_guitar: true, ch3_done: true,
  ledger_with_ines: true, steaming: true, pages_steaming: true, amalia_box: true, clock: '15:30' };
const CASES = { declined: ['shop', { lyrics_on_stool: true }], accepted: ['shop', { duarte_scene: true }], card: ['antiques', { duarte_scene: true, sino_talk: true, ch: 4 }], 'back from the street': ['street', { duarte_scene: true, sino_talk: true }] };
let bad = 0;
const todo = Object.entries(CASES).filter(([k]) => !out || k === 'declined'), one = async ([k, [room, more]]) => {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(([s, fast]) => { window.FAST = fast; const K = 'drowned-bell-save-v3'; if (!localStorage.getItem(K)) localStorage.setItem(K, s); localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); },
    [JSON.stringify({ v: 2, room, inv: ['notebook', 'tongue'], flags: { ...F, ...more }, px: 760, py: 612, dir: 'w', savedAt: 1 }), !out]);
  p.setDefaultTimeout(120000); await p.goto(base, { timeout: 120000 }); await p.waitForSelector('#title.ready', { timeout: 120000 }); await p.click('#btn-continue'); await p.waitForFunction(() => window.Game && Game.room, null, { timeout: 60000 });
  if (room === 'street') { await p.waitForFunction(() => !Engine.busy, null, { timeout: 30000 }); await p.evaluate(() => { Game.act('Livraria Sanches', 'exit'); }); }
  let s; for (let i = 0; i < (out ? 35 : 150); i++) { await p.waitForTimeout(out ? 2000 : 600);
    if (out) await p.screenshot({ path: `${out}/c${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 70 });
    else await p.evaluate(() => { const x = document.querySelector('#closeup:not(.hidden) .x'); if (x) x.click(); });
    s = await p.evaluate(() => ({ room: Game.room && Game.room.id, ch: Game.flags.ch, read: !!Game.flags.genealogy_read, busy: Engine.busy, seen: Engine.player.visible, quay: !!S.PINS.find(x => x.id === 'cais').open() }));
    if (s.read && !s.busy) break; }
  const ok = s.room === 'shop' && s.ch === 4 && s.read && s.seen && s.quay && !errs.length; if (!ok && !out) bad++;
  console.log(out ? '..' : ok ? 'PASS' : 'FAIL', k, JSON.stringify(s), errs.slice(0, 2).join(' | ')); await p.close();
};
const go = async () => { for (let x; (x = todo.shift());) await one(x); };
await Promise.all([go(), go()]);
await b.close(); process.exit(bad ? 1 : 0);
