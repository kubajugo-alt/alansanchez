// Does the mouth move at every sentence? Puts each speaker on stage and has him say every line he has, with its recording, for
// a second and a half; counts the mouth shapes really drawn on him.
//   node scripts/tests/lipsync_live.mjs <baseUrl> [speaker,speaker...] [max lines each]     (JOBS=3 pages at a time;
//   IDS=id,id,... only those lines, e.g. the ones just recorded)
// A line fails when fewer than two shapes were drawn. The last line of the output is the sum.
import { createRequire } from 'module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [base, only, max] = process.argv.slice(2);
// speaker -> room, flags, the figure's id
const STAGE = [
  ['amalia', 'tavern', { ch: 1 }], ['lino', 'tavern', { ch: 1 }], ['cards', 'tavern', { ch: 1 }], ['guitar', 'tavern', { ch: 1 }],
  ['rui', 'police', { ch: 1, metRui: true }], ['phone', 'police', { ch: 1, metRui: true }], ['ines', 'shop', { ch: 1 }],
  ['bench', 'street', { ch: 1 }], ['laundry', 'lavadouro', { ch: 2, lav_entered: true }], ['nun', 'convent', { ch: 2 }], ['tomas', 'convent', { ch: 2 }],
  ['washer1', 'lavadouro', { ch: 2, lav_entered: true }], ['washer2', 'lavadouro', { ch: 2, lav_entered: true }], ['celeste', 'cais', { ch: 4, cais_entered: true }],
  ['lacerda', 'antiques', { ch: 3, decoded: true, lac_suit_seen: true }], ['abilio', 'se_tower', { ch: 3, decoded: true }], ['vasco', 'se_cloister', { ch: 3, vasco_thursday: true, decoded: true }],
  ['fish', 'cais', { ch: 4, cais_entered: true }], ['mender1', 'cais', { ch: 4, cais_entered: true }], ['mender2', 'cais', { ch: 4, cais_entered: true }],
  ['ze', 'cabin', { ch: 4, ze_awake: true, ze_believes: true, ze_in_cabin: true, ze_saved: true }], ['alan', 'shop', { ch: 1 }],
].filter(s => !only || only.split(',').includes(s[0]));
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
let lines = 0, bad = 0; const todo = STAGE.slice();
async function worker() {
  for (let s; (s = todo.shift());) {
    const [who, room, flags] = s, p = await b.newPage({ viewport: { width: 640, height: 360 } });
    try {
      await p.addInitScript(() => { window.WARP = false; try { localStorage.setItem('drowned-bell-content', 'full'); localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); } catch (e) {} });
      await p.goto(base.replace(/\/?$/, '/')); await p.waitForSelector('#title.ready', { timeout: 120000 });
      await p.evaluate(() => { window.Story.newGame = async () => {}; document.querySelector('#btn-new')?.click(); }); await p.waitForTimeout(800);
      const r = await p.evaluate(async ({ who, room, flags, max, just }) => {
        const E = window.Engine, wait = ms => new Promise(r => setTimeout(r, ms)), W = window;
        W.Game.giveItem('notebook', true); Object.assign(W.Game.flags, flags); await Promise.race([W.Game.goRoom(room, null, { noEnter: true, instant: true }), wait(9000)]); await wait(1200);
        const a = who === 'alan' ? E.player : E.npcs.find(n => n.id === who || n.id === 'npc_' + who || (n.def && n.def.speaker === who));
        if (!a) return { who, none: E.npcs.map(n => n.id).join(' '), room: E.room && E.room.id };
        a.visible = true; const shapes = new Set(), keys = new Set(), f0 = E.faceImage;
        E.faceImage = function (x, k, im, any) { const o = f0.call(this, x, k, im, any); if (E.speaking && E.speaking.actor === x) { keys.add(k); const m = o._sig && /_([A-H](?:_\d+)?)\|/.exec(o._sig); shapes.add(m ? m[1] : 'painted'); } return o; };
        const ids = Object.keys(LINES).filter(i => LINES[i][0] === who && (!just || just.includes(i))).slice(0, max || 9999), fails = [];
        for (const id of ids) {
          for (let i = 0; i < 100 && E.speaking; i++) await wait(50);
          shapes.clear(); keys.clear(); const done = W.S.say(id), t0 = performance.now(); let m = 0;
          while (performance.now() - t0 < 4500) { await wait(100); m = [...shapes].filter(s => s !== 'painted').length; if (m >= 3) break; if (!E.speaking && performance.now() - t0 > 1500) break; }
          if (m < 2) fails.push(id + ' [' + [...keys].join(' ') + '] ' + [...shapes].join(''));
          for (let i = 0; i < 40 && E.speaking && E.speaking.id === id; i++) { if (E.skipFn) E.skipFn(); await wait(40); }
          await Promise.race([done, wait(1500)]);
        }
        return { who, n: ids.length, fails };
      }, { who, room, flags, max: +max || 0, just: process.env.IDS ? process.env.IDS.split(',') : null });
      if (r.none != null) { console.log(`${who}: NOT ON STAGE in ${r.room} (${r.none})`); bad++; } else {
        lines += r.n; bad += r.fails.length; console.log(`${who}: ${r.n - r.fails.length} of ${r.n} lines move the mouth` + r.fails.map(f => '\n   ' + f).join('')); }
    } catch (e) { bad++; console.log(who + ': ' + e.message.split('\n')[0]); }
    await p.close();
  }
}
await Promise.all(Array.from({ length: +process.env.JOBS || 3 }, worker));
console.log(JSON.stringify({ lines, bad })); await b.close(); process.exit(bad ? 1 : 0);
