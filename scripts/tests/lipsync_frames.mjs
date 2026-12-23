// Every painting a speaker can be in while talking (js/story: CHARS talk loops, sets, poses, the runs between them, and
// the rooms' extras) that has no mouth shapes:  node scripts/tests/lipsync_frames.mjs [http://localhost:8098/]
import { createRequire } from 'module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch(), p = await b.newPage();
await p.goto((process.argv[2] || 'http://localhost:8098/') + '?scene=apartment', { waitUntil: 'load' });
await p.waitForFunction(() => window.S && S.CHARS && S.ROOMS && window.FACES, null, { timeout: 60000 });
const out = await p.evaluate(() => {
  const arr = v => v == null ? [] : Array.isArray(v) ? v : typeof v === 'object' ? (v.frames || []) : [v], R = {};
  const ok = k => window.FACES[k] && FACES[k].ok && FACES[k].mouths.length;
  const add = (who, how, k) => { if (typeof k === 'string' && !ok(k)) ((R[who] ||= {})[how] ||= new Set()).add(k); };
  const frames = (who, F) => {
    const talk = new Set(arr(F.talk)); arr(F.talk).forEach(k => add(who, 'talk', k));
    for (const [n, v] of Object.entries(F.poses || {})) arr(v).forEach(k => add(who, 'pose ' + n, k));
    for (const [n, s] of Object.entries(F.sets || {})) frames(who + ':' + n, s);
    for (const [pair, seq] of Object.entries(F.inbetween || {})) if (pair.split('>').some(k => talk.has(k))) arr(seq).forEach(k => add(who, 'between ' + pair, k));
  };
  for (const [c, C] of Object.entries(S.CHARS)) if (C.frames && !/^alan/.test(c)) frames(c, C.frames);
  for (const [r, M] of Object.entries(S.ROOMS)) { let N; try { N = typeof M.npcs === 'function' ? M.npcs() : M.npcs; } catch (e) { continue; } for (const n of N || []) if (n && n.id) frames(r + '/' + n.id, { talk: n.talkFrames || (n.frames && (Array.isArray(n.frames) ? n.frames : n.frames.talk)), poses: n.poses, inbetween: n.inbetween, sets: n.sets }); }
  return Object.fromEntries(Object.entries(R).map(([w, H]) => [w, Object.fromEntries(Object.entries(H).map(([h, s]) => [h, [...s]]))]));
});
for (const [w, H] of Object.entries(out)) { console.log(w); for (const [h, l] of Object.entries(H)) console.log('  ' + h + ': ' + l.join(' ')); }
await b.close();
