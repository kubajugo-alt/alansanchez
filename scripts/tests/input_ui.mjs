// The interface while the player can't act, by keyboard, on a phone, and the size of the documents (QA of 2026-12-23,
// TDB-002, 003, 015-018).   node scripts/tests/input_ui.mjs [url] [folder for screenshots]
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const url = process.argv[2] || 'http://localhost:8098/', dir = process.argv[3];
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? '  ' + x : '')); };
const errs = [];
const open = async (opts, fast) => {
  const ctx = await browser.newContext(opts), page = await ctx.newPage(); page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(f => { window.FAST = f; }, !!fast);
  await page.goto(url, { waitUntil: 'load' }); await page.waitForSelector('#title.ready'); return page;
};
const shot = async (p, n) => { if (dir) await p.screenshot({ path: `${dir}/${n}.png` }); };
const enter = (p, room, flags, inv, pos) => p.evaluate(async ([room, flags, inv, pos]) => {
  Game.sandbox(); Object.assign(Game.flags, flags); Game.state.inv = inv; await Game.goRoom(room, null, { noEnter: true, instant: true, noSave: true, pos }); Game.renderInv();
  await Engine.ensure(['spr:alan_walk1']);
}, [room, flags, inv, pos]);
const ITEMS15 = ['notebook', 'key', 'ledger', 'coins', 'bunktile', 'file55', 'tidecard', 'lyrics_sheet', 'sketch', 'matches', 'tongue', 'vasco_card', 'knife', 'magnifier', 'lantern'];

async function busyAndBag() {
  const p = await open({ viewport: { width: 1280, height: 720 } });
  await enter(p, 'shop', { ch: 1, heard_machine: true }, ['notebook', 'key'], [640, 620, 'e']);
  await p.mouse.move(500, 500); await p.waitForTimeout(300);
  // a click on the floor while the game is busy for another moment is carried out when it's free
  const floor = await p.evaluate(() => { const y = 640; for (const x of [840, 780, 480, 420]) return Engine.clampToPoly(x, y, Game.room.walk); });
  // (clicks sent from inside the page, so a slow machine doesn't make them late)
  await p.evaluate(() => { window.__click = (x, y) => { const c = document.getElementById('scene'), r = c.getBoundingClientRect(); c.dispatchEvent(new MouseEvent('click', { clientX: r.left + x * r.width / 1280, clientY: r.top + y * r.height / 720, bubbles: true })); }; });
  const late = (ms, at, x) => p.evaluate(async ([ms, at, x, y]) => {
    const wait = t => new Promise(r => setTimeout(r, t)), x0 = Game.player.x, job = Game.busy(() => wait(ms));
    await wait(at); const cls = document.getElementById('scene').className; window.__click(x, y); await job; await wait(900);
    return [cls, Math.abs(Game.player.x - x0)];
  }, [ms, at, x, floor[1]]);
  const [cls, moved] = await late(1400, 900, floor[0]);
  ok('busy: another cursor, and the last click carried out', cls === 'c-busy' && moved > 5, `cursor ${cls}, moved ${moved.toFixed(0)} px`);
  await p.waitForFunction(() => !Game.isBusy);
  const [, old] = await late(2600, 300, floor[0] - 260); // an old one isn't
  ok('busy: a click more than a second old is let go', old < 2);
  // the bag
  const bag = () => p.evaluate(() => { const r = document.getElementById('inventory').getBoundingClientRect(); return r.top < 715; });
  await p.mouse.move(640, 500); await p.mouse.move(640, 700); await p.waitForTimeout(900); const up = await bag();
  await p.evaluate(() => { window.__line = Game.say(Object.keys(LINES).find(k => LINES[k][0] === 'alan' && LINES[k][1].length > 60)); }); await p.waitForFunction(() => Engine.skipFn, null, { timeout: 20000 }); await p.waitForTimeout(500);
  const during = await bag(), skip = await p.evaluate(() => document.getElementById('scene').className);
  await p.evaluate(async () => { const t = setInterval(Game.skipLine, 60); await window.__line; clearInterval(t); });
  await p.mouse.move(645, 702); await p.mouse.move(650, 703); await p.waitForTimeout(400); const after = await bag();
  await p.mouse.move(650, 500); await p.mouse.move(650, 703); await p.waitForTimeout(400); const again = await bag();
  ok('bag: shuts for a line, stays shut under a resting pointer, opens again from above', up && !during && !after && again && skip === 'c-skip', JSON.stringify({ up, during, after, again, skip }));
  await p.close();
}
async function documents(cap, vw, vh) {
  const p = await open({ viewport: { width: vw, height: vh } });
  await p.evaluate(c => document.documentElement.style.setProperty('--cap', c), cap);
  const out = await p.evaluate(async () => {
    Game.sandbox(); Object.assign(Game.flags, { ch: 5, decoded: true, genealogy_read: true, knows_twin: true, founder_order: true, sketched_tile: true, tongue_sketched: true, vasco_thursday: true, ze_believes: true, lore: ['irmandade', 'file1955', 'suit', 'turnings', 'celeste', 'reverse', 'blood', 'order', 'case', 'twin', 'father'] });
    await document.fonts.load("18px 'Homemade Apple'"); await document.fonts.load("18px 'IM Fell English'"); await document.fonts.load("18px 'Special Elite'");
    const res = [], el = document.getElementById('closeup'), page = el.querySelector('.page'), wait = ms => new Promise(r => setTimeout(r, ms));
    const S = window.S, docs = S.readLedger ? [['ledger', () => S.readLedger(true)], ['file', () => S.readFile55(true)], ['tide', () => S.readTideCard(true)], ['list', S.readList], ['repair', S.readRepair], ['notebook', S.readNotebook], ['sino', S.readSino], ['rima', S.readLyrics], ['paper', S.readPaper], ['deduction', S.deductionPage]] : [];
    window.__docs = docs;
    for (const [n, f] of docs) {
      f(); await wait(60);
      for (let i = 0; ; i++) {
        let min = 99; const w = document.createTreeWalker(page, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.textContent.trim()) min = Math.min(min, parseFloat(getComputedStyle(w.currentNode.parentElement).fontSize));
        page.scrollTop = 1e5; const last = [...page.querySelectorAll('p,tr,div')].pop(), foot = last ? last.getBoundingClientRect().bottom <= page.getBoundingClientRect().bottom + 1 : true;
        const wide = page.scrollWidth > page.clientWidth + 1; page.scrollTop = 0;
        res.push({ n: n + (i + 1), base: parseFloat(getComputedStyle(page).fontSize), min, over: page.scrollHeight - page.clientHeight, foot, wide });
        const nx = el.querySelector('.next'); if (nx.style.visibility === 'hidden') break; nx.click(); await wait(30);
      }
      el.querySelector('.x').click(); await wait(30);
    }
    return res;
  });
  if (dir) for (const n of ['notebook', 'sino', 'rima', 'tide', 'paper', 'ledger']) {
    await p.evaluate(n => { const d = window.__docs.find(d => d[0] === n); d[1](); }, n); await p.waitForTimeout(200); await shot(p, `doc_${n}_${cap}_${vw}`); await p.evaluate(() => document.querySelector('#closeup .x').click()); await p.waitForTimeout(60);
  }
  await p.close(); return out;
}
async function docs() {
  const [m, l, hd] = await Promise.all([documents(1, 1280, 720), documents(1.25, 1280, 720), documents(1, 1920, 1080)]);
  if (!m.length) return;
  ok('documents: Large is 1.25 times Medium', m.every((d, i) => l[i].base >= d.base * 1.249 && l[i].min >= d.min * 1.249), `${m[0].base} > ${l[0].base} px`);
  ok('documents: at least 27 px at 1920x1080', hd.every(d => d.base >= 27), `${hd[0].base} px, smallest ${Math.min(...hd.map(d => d.min)).toFixed(1)}`);
  ok('documents: nothing out of reach at any size', [...m, ...l, ...hd].every(d => d.foot && !d.wide), JSON.stringify([...m, ...l, ...hd].filter(d => !d.foot || d.wide)));
  ok('documents: at Medium every page fits its paper', m.every(d => d.over < 6), JSON.stringify(m.filter(d => d.over >= 6).map(d => [d.n, d.over])) + ' Large scrolls: ' + l.filter(d => d.over >= 6).map(d => d.n));
}
async function phone(w, h) {
  const p = await open({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  await enter(p, 'shop', { ch: 1, heard_machine: true }, ['notebook', 'key'], [640, 620, 'e']); await p.waitForTimeout(300); await shot(p, `phone_${w}`);
  const r = await p.evaluate(() => {
    const b = ['menu-btn', 'bag', 'nb-btn', 'hot-btn'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; });
    const cross = b.some((a, i) => b.some((c, j) => j > i && a[0] < c[2] && c[0] < a[2] && a[1] < c[3] && c[1] < a[3]));
    return { b, cross, small: Math.min(...b.map(a => Math.min(a[2] - a[0], a[3] - a[1]))), note: getComputedStyle(document.getElementById('frame'), '::after').content };
  });
  await p.tap('#menu-btn'); await p.waitForTimeout(200); await shot(p, `phone_menu_${w}`);
  const m = await p.evaluate(async () => {
    const menu = document.getElementById('menu'), out = [];
    for (const b of menu.querySelectorAll('button, label')) { if (b.offsetParent === null) continue; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); out.push([b.textContent.trim().slice(0, 20), Math.round(r.height), r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1, b.tagName]); }
    return out;
  });
  ok(`phone ${w}x${h}: buttons apart, 44 px`, !r.cross && r.small >= 43.9, JSON.stringify(r.b.map(a => a.map(Math.round))));
  ok(`phone ${w}x${h}: every menu row reachable, 44 px`, m.every(x => x[2] && (x[3] !== 'BUTTON' || x[1] >= 44)), JSON.stringify(m.filter(x => !x[2] || x[1] < 44)) + ' ' + m.length + ' rows');
  if (h > w) ok('phone upright: asked to turn it', /Turn the screen on its side/.test(r.note));
  await p.tap('#menu-btn'); await p.waitForTimeout(100); ok(`phone ${w}x${h}: the menu shuts`, await p.evaluate(() => !document.getElementById('menu').classList.contains('open')));
  await p.close();
}
// the rite with the mouse unplugged: ropes, lantern, blood, four blows (after the first, the mark alone)
async function rite() {
  const p = await open({ viewport: { width: 1280, height: 720 } }, true);
  if (!await p.evaluate(() => !!(window.S && S.strike))) return p.close();
  await enter(p, 'cistern', { ch: 5, finaleIntro: true, water: 0, strikes: 0, has_lantern: true, confessed: true, saw_afonso: true }, ITEMS15, [330, 640, 'e']);
  await p.evaluate(() => { window.__heard = []; const v = Sound.playVoice; Sound.playVoice = (id, ...a) => { window.__heard.push(id); return v(id, ...a); }; window.__clk = []; const c = Engine.setClock; new MutationObserver(() => window.__clk.push(document.getElementById('clock').textContent)).observe(document.getElementById('clock'), { childList: true, characterData: true, subtree: true }); });
  const free = () => p.waitForFunction(() => !Engine.busy && !Game.isBusy && !Engine.speaking, null, { timeout: 60000 });
  const label = () => p.evaluate(() => { const h = document.getElementById('hover'); return h.style.display === 'none' ? '' : h.textContent; });
  const take = async item => { await free(); await p.waitForTimeout(80); await p.keyboard.press('i'); for (let i = 0; i < 20; i++) { if (await p.evaluate(it => document.activeElement.dataset.id === it, item)) break; await p.keyboard.press('ArrowRight'); } await p.keyboard.press('Enter'); return p.evaluate(() => Engine.selItem); };
  const on = async name => { for (let i = 0; i < 20; i++) { await p.keyboard.press('Tab'); if ((await label()).endsWith(name)) { await p.keyboard.press('Enter'); await p.waitForTimeout(120); await free(); return true; } } return false; };
  const steps = [];
  steps.push(await take('knife'), await on('Inês')); steps.push(await take('lantern'), await on('Inês')); steps.push(await take('knife'), await on('Alan'));
  await p.waitForFunction(() => Game.flags.blood);
  const hint = await (async () => { await on('Sanches mark'); return p.evaluate(() => window.__heard[window.__heard.length - 1]); })();
  steps.push(await take('tongue'), await on('Sanches mark'));
  const strikes = [];
  for (const m of ['Coutinho mark', 'Bastos mark', 'Ferreira mark']) {
    strikes.push(await p.evaluate(() => [Game.flags.strikes, document.getElementById('clock').textContent]));
    for (let i = 0; i < 20; i++) { await p.keyboard.press('Tab'); if ((await label()) === m) { await p.keyboard.press('Enter'); break; } }
    if (m === 'Ferreira mark') await p.waitForFunction(() => Game.flags.strikes === 4, null, { timeout: 20000 }); else { await p.waitForTimeout(150); await free(); }
  }
  const end = await p.evaluate(() => ({ strikes: Game.flags.strikes, bell: window.__heard.filter(x => x === 'narr_bell_lit').length, lamp: window.__heard.filter(x => x === 'narr_lamp_lost').length, clk: [...new Set(window.__clk)] }));
  ok('the rite by keyboard alone', end.strikes === 4 && steps.every(Boolean), JSON.stringify([steps, strikes]));
  ok('the rite: the marks\' lines once, a short hint else', end.bell === 1 && end.lamp === 1 && hint === 'ines_hint_lastfirst', JSON.stringify([end, hint]));
  ok('the rite: the clock reaches 00:35 on the fourth blow', end.clk[end.clk.length - 1] === '00:35' && end.clk.length >= 4, end.clk.join(' '));
  await p.close();
}
const want = (process.env.ONLY || 'bag,docs,phone,rite').split(',');
await Promise.all([want.includes('bag') && busyAndBag(), want.includes('phone') && phone(844, 390).then(() => phone(390, 844)), want.includes('rite') && rite()].filter(Boolean));
if (want.includes('docs')) await docs();
ok('no script errors', !errs.length, errs.slice(0, 3).join(' | '));
await browser.close(); console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
