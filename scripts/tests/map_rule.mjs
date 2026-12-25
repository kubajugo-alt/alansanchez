// node scripts/tests/map_rule.mjs <url>      (about 20 seconds)
// The map rule: a place Alan has unlocked stays open until he comes to the quay (Chapter IV); from there one way only:
// the quay, then the shop, then the Carmo. Then every place opened late, in Chapter IV, for errors and for who is there.
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { window.FAST = true; localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); });
await p.goto(process.argv[2] || 'http://localhost:8098/'); await p.waitForSelector('#title.ready', { timeout: 60000 });
await p.evaluate(() => { window.Story.newGame = async () => {}; document.querySelector('#btn-new').click(); }); await p.waitForTimeout(600);
const got = await p.evaluate(async () => {
  const S = window.S, G = window.Game, f = G.flags, out = [];
  const at = (name, want) => { const is = S.PINS.filter(m => m.open()).map(m => m.id).sort().join(' '); out.push([name, is === want.split(' ').sort().join(' '), is]); };
  f.ch = 1; at('I: start', 'street');
  f.heard_machine = true; f.ines_plan = true; at('I: the plan', 'street police se_museum');
  f.ch = 2; f.drawer_open = true; at('II: the drawer', 'street police se_museum lavadouro');
  Object.assign(f, { ferreira_open: true, bastos_known: true, tide_wound: true, read_repair: true, tide_known: true, tidecardTaken: true, vkeyTaken: true, bkeyTaken: true, bastos_done: true, bastos_entered: true, ofelia_won: true, ofelia_met: true, bstreet_open: true });
  const II = 'street police se_museum lavadouro ferreira bastos'; at('II: the workshop finished, still open', II);
  f.ch = 3; f.ch2_done = true; at('III: start', II + ' convent');
  f.decoded = f.decoded_v6 = f.chose_chiado = f.has_tongue = f.knows_twin = true; at('III: the tongue taken', II + ' convent antiques');
  f.ch = 4; f.ch3_done = f.genealogy_read = true; at('IV: before the quay', II + ' convent antiques cais');
  const w = ms => new Promise(r => setTimeout(r, ms));
  const none = { police: 'rui', bastos_out: 'ines', bastos_stair: 'ines', bastos_landing: 'ines', bastos: 'ines' };
  for (const r of ['police', 'ferreira', 'convent', 'antiques_out', 'bastos_out', 'bastos_stair', 'bastos_landing', 'bastos', 'se_museum', 'lavadouro']) {
    const how = await Promise.race([G.goRoom(r, 'map', { instant: true }).then(() => 'open', e => String(e)), w(12000).then(() => 'too slow')]); await w(150);
    out.push(['IV: ' + r + ' visited late', how === 'open' && G.room.id === r && !(none[r] && G.npc(none[r])), how]);
  }
  await G.goRoom('antiques_out', 'map', { instant: true });
  out.push(["IV: Lacerda's door shut", G.room.hotspots.find(h => h.exit === 'antiques').locked() === true]);
  f.cais_entered = true; at('IV: at the quay', 'cais');
  f.ch = 5; f.ch4_done = true; at('V: back in the shop', 'street');
  f.ledger_found = f.rui_called = f.amalia_night = true; at('V: Amália seen', 'convent');
  return out;
});
let bad = errs.length; for (const [n, ok, is] of got) { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  ' + is)); }
if (errs.length) console.log('page errors:', errs.join(' | '));
console.log(bad ? bad + ' failed' : 'all passed'); await b.close(); process.exit(bad ? 1 : 0);
