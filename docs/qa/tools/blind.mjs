// A player's eyes and hands for the first-time player agent (qa-newcomer): it holds one real browser and shows pictures of the
// screen, never the code or the game's state.
//   start:  node docs/qa/tools/blind.mjs serve <game url> <run folder> [port 8125] [WxH] &        (run in the background)
//   play:   node docs/qa/tools/blind.mjs [@port] <command>
//     click X Y | right X Y | dbl X Y | hover X Y | key NAME | type TEXT     then waits until the game is quiet (45 s at most)
//     drag X Y X2 Y2 [ms]     press, move, let go          look              a picture now
//     wait SECONDS            let the game run             reload            close the page and open it again
//     save NAME / clock       keep the browser's storage / both clocks       quit
// X and Y are in the picture's pixels. Each answer gives the last picture, the words that stood on the screen since the last
// command, and `sheet`: small pictures one second apart of what happened in between (look at it: scenes play while you wait).
// Two clocks: `play` counts only while a command runs, with 4 s of thinking for each; `wall` is the clock on the wall.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const argv = process.argv.slice(2);
if (argv[0] !== 'serve') {
  const port = argv[0] && argv[0][0] === '@' ? +argv.shift().slice(1) : 8125;
  const r = http.request({ port, host: '127.0.0.1', method: 'POST' }, s => { let t = ''; s.on('data', d => t += d); s.on('end', () => console.log(t)); });
  r.on('error', e => { console.log('no browser is held on port ' + port + ': ' + e.message); process.exit(1); }); r.end(JSON.stringify(argv));
} else {
  const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
  const [, url, dir, port = '8125', size = '1280x720'] = argv, [w, h] = size.split('x').map(Number), t0 = Date.now(); let play = 0, n = 0;
  fs.mkdirSync(dir + '/shots', { recursive: true }); while (fs.existsSync(shot(n + 1))) n++;
  function shot(i) { return path.resolve(dir, 'shots', String(i).padStart(4, '0') + '.jpg'); }
  const prof = path.resolve(dir, 'profile'), ctx = await chromium.launchPersistentContext(prof, { viewport: { width: w, height: h }, args: ['--autoplay-policy=no-user-gesture-required'] });
  // the visible words only: captions, the choices, notices, papers and full-screen cards
  await ctx.addInitScript(() => { const seen = window.__words = []; let last = {}; const S = ['#speech', '#narration', '#dialog', '#toast', '#card', '#closeup .page', '.modal', '#content-choice'];
    setInterval(() => { for (const s of S) for (const [i, e] of [...document.querySelectorAll(s)].entries()) { const k = s + i, o = getComputedStyle(e), b = e.getBoundingClientRect();
      const t = o.visibility !== 'hidden' && o.display !== 'none' && +o.opacity > 0.3 && b.width > 2 ? e.innerText.replace(/\s+/g, ' ').trim() : ''; if (t && t !== last[k]) seen.push(t); last[k] = t; } }, 120); });
  let p; const open = async () => { p = ctx.pages()[0] || await ctx.newPage(); await p.goto(url, { waitUntil: 'load', timeout: 120000 }); }; await open();
  const quiet = () => p.evaluate(() => { const E = window.Engine, d = document.querySelector('#dialog.open'); return !E || !!d || !(E.busy || E.cutscene) || !!document.querySelector('.modal:not(.hidden), #closeup:not(.hidden)'); }).catch(() => false);
  const words = () => p.evaluate(() => window.__words.splice(0)).catch(() => []);
  const run = async (ms, untilQuiet) => { const pics = [], s = Date.now(); let calm = 0; while (Date.now() - s < ms) { const a = Date.now(); const f = `${dir}/shots/_${pics.length}.jpg`;
    await p.screenshot({ path: f, type: 'jpeg', quality: 60 }); pics.push(f); if (untilQuiet) { calm = await quiet() ? calm + 1 : 0; if (calm > 1) break; } await p.waitForTimeout(Math.max(50, Math.min(1000, ms) - (Date.now() - a))); } return pics; };
  const act = { click: (x, y) => p.mouse.click(+x, +y), right: (x, y) => p.mouse.click(+x, +y, { button: 'right' }), dbl: (x, y) => p.mouse.dblclick(+x, +y), hover: (x, y) => p.mouse.move(+x, +y, { steps: 6 }),
    key: k => p.keyboard.press(k), type: (...t) => p.keyboard.type(t.join(' '), { delay: 60 }), reload: async () => { await p.close(); p = await ctx.newPage(); await open(); },
    drag: async (x, y, a, b, ms = 500) => { await p.mouse.move(+x, +y); await p.mouse.down(); await p.mouse.move(+a, +b, { steps: 12 }); await p.waitForTimeout(+ms); await p.mouse.up(); } };
  let line = Promise.resolve();
  http.createServer((q, s) => { let t = ''; q.on('data', d => t += d); q.on('end', () => { line = line.then(async () => {
    const [c = 'look', ...a] = JSON.parse(t || '[]'), s0 = Date.now(); let pics = [], note = '';
    try {
      if (c === 'quit') { s.end('closed'); await ctx.close(); process.exit(0); }
      if (c === 'save') { await ctx.storageState({ path: path.resolve(dir, a[0].replace(/\W/g, '_') + '.state.json') }); note = 'kept'; }
      else if (c === 'wait') pics = await run(Math.min(110, +a[0] || 1) * 1000);
      else if (act[c]) { await act[c](...a); pics = c === 'hover' ? await run(400) : await run(45000, true); }
      else if (c !== 'look' && c !== 'clock') note = 'unknown command ' + c;
      const f = shot(++n); await p.screenshot({ path: f, type: 'jpeg', quality: 85 }); let sheet = '';
      if (pics.length > 2) { sheet = f.replace('.jpg', '_sheet.jpg'); try { execFileSync('ffmpeg', ['-v', 'error', '-y', '-start_number', '0', '-i', `${dir}/shots/_%d.jpg`, '-frames:v', '1', '-vf', `scale=426:-2,tile=4x${Math.ceil(pics.length / 4)}`, '-q:v', '5', sheet]); } catch (e) { sheet = 'failed'; } }
      if (c !== 'look' && c !== 'clock' && c !== 'save') play += Date.now() - s0 + 4000; const m = x => (x / 60000).toFixed(1);
      const out = { step: n, did: [c, ...a].join(' '), picture: f, sheet: sheet || undefined, words: await words(), quiet: await quiet(), play_min: m(play), wall_min: m(Date.now() - t0), note: note || undefined };
      fs.appendFileSync(dir + '/steps.jsonl', JSON.stringify(out) + '\n'); s.end(JSON.stringify(out, null, 1));
    } catch (e) { s.end('error: ' + e.message.split('\n')[0]); } finally { for (const f of pics) try { fs.unlinkSync(f); } catch (e) { /* gone */ } }
  }); }); }).listen(+port, '127.0.0.1', () => console.log('ready on ' + port));
}
