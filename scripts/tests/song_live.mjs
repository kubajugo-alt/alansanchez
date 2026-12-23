// The two recorded songs, in full and in real time: does the singer's mouth follow the words (js/songcues.js), and stay shut
// where nobody sings? Samples the shape on screen, the caption and the figure's painting; a picture at each of [times].
//   node scripts/tests/song_live.mjs <baseUrl> <outDir> [duarte|amalia] [t,t,...]
import { createRequire } from 'module';
import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [base, out, only, times] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const SONGS = [
  { who: 'duarte', song: 'rima_para_livreiro', room: 'bedroom', flags: { ch: 3 }, npc: 'npc_guitar', visitor: 'guitar_floor', quiet: [[2, 14], [122, 135]], run: 'duarteSong' },
  { who: 'amalia', song: 'o_sino_afogado', room: 'tavern', flags: { ch: 1, askedSong: true }, npc: 'amalia', quiet: [[4, 18]], run: 'fado' },
].filter(s => !only || s.who === only);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const results = await Promise.all(SONGS.map(async s => {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.addInitScript(() => { try { localStorage.setItem('drowned-bell-content', 'full'); localStorage.setItem('drowned-bell-tips', JSON.stringify({ seen: [], off: true })); } catch (e) {} });
  await p.goto(base.replace(/\/?$/, '/')); await p.waitForSelector('#title.ready', { timeout: 120000 });
  await p.evaluate(() => { window.Story.newGame = async () => {}; document.querySelector('#btn-new')?.click(); }); await p.waitForTimeout(800);
  await p.evaluate(async s => {
    const E = Engine, S = window.S; Game.giveItem('notebook', true); Object.assign(Game.flags, s.flags);
    await Promise.race([Game.goRoom(s.room, null, { noEnter: true, instant: true }), new Promise(r => setTimeout(r, 9000))]);
    if (s.visitor) { S.setVisitor(s.visitor); E.player.x = 640; E.player.y = 650; }
    const a = E.npcs.find(n => n.id === s.npc); window.T = { log: [], done: false, a }; const play = Sound.playSong;
    Sound.playSong = (...x) => (T.song = play(...x));
    (s.run === 'fado' ? S.fadoPerformance(a, Sound.playSong(S.SINO_SONG)) : S.duarteSong()).then(() => { T.done = true; }, e => { T.done = true; T.err = String(e); });
    setInterval(() => { if (T.song && !T.done) T.log.push([+T.song.el.currentTime.toFixed(2), a.faceM || '-', a.pose || '', document.querySelector('#narration .txt')?.textContent || '']); }, 60);
  }, s);
  for (const t of (times || '').split(',').filter(Boolean).map(Number)) {
    await p.waitForFunction(t => T.done || (T.song && T.song.el.currentTime >= t), t, { timeout: 260000 }); await p.screenshot({ path: `${out}/${s.who}_${t}.jpg`, quality: 85, type: 'jpeg' });
  }
  await p.waitForFunction(() => T.done, null, { timeout: 260000 });
  const r = await p.evaluate(() => ({ log: T.log, err: T.err, after: [T.a.pose, T.a.sings, T.a.perform] }));
  const cues = await p.evaluate(k => SONG_CUES[k], s.song), sung = r.log.filter(([t]) => { let v = 'X'; for (const [u, x] of cues) if (u <= t) v = x; return 'CDE'.includes(v); });
  const open = sung.filter(([, m]) => !'-AX'.includes(m)).length, quiet = r.log.filter(([t]) => s.quiet.some(([x, y]) => t > x && t < y)), loud = quiet.filter(([, m]) => !'-A'.includes(m)).length;
  await p.close();
  return { who: s.who, samples: r.log.length, to: r.log.at(-1)?.[0], sung: sung.length, mouthOpen: open, quiet: quiet.length, openInQuiet: loud, noMouth: [...new Set(sung.filter(([, m]) => m === '-').map(x => x[2]))], captions: new Set(r.log.map(x => x[3])).size, after: r.after, err: r.err, errs: errs.slice(0, 5) };
}));
results.forEach(r => console.log(JSON.stringify(r))); await b.close();
