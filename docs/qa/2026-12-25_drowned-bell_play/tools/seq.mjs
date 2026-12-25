// node seq.mjs <save.json|snap:N[:auto]> "<target>/<verb>/<item>/<answers,..>" ... : plays the given actions from a save, prints what was said and the state after each
import fs from 'fs'; import { launch, open, settle, targets, said, act, st, snap, shot, reload } from './lib.mjs';
const [sv, ...acts] = process.argv.slice(2), b = await launch(); const m = /^(s2?):(\d+)(:auto)?$/.exec(sv);
const save = m ? snap(m[1] === 's' ? 'snaps' : 'snaps2', m[2])[m[3] ? 'auto' : 'state'] : fs.readFileSync(sv, 'utf8');
const p = await open(b, { save, fast: !process.env.SLOW, query: process.env.Q || '' }); await settle(p, { other: 'stop' });
const show = async n => { const s = await st(p), l = await said(p); console.log(`${n} => ${s.room} ch${s.ch} busy${s.busy} dlg${s.dlg} ${s.closeup ? 'CLOSEUP' : ''} ${s.modal} clock ${s.clock} at ${s.x},${s.y} | said ${l.said} | toasts ${l.toasts} | inv ${s.inv} ${l.errs.length ? 'ERR ' + l.errs : ''}`); };
await show('start'); if (process.env.LISTT) console.log(JSON.stringify(await targets(p)));
for (const a of acts) { if (a === 'RELOAD') { await reload(p); await show(a); continue; } if (a === 'LIST') { console.log(JSON.stringify(await targets(p))); continue; } if (a.startsWith('JS:')) { console.log(a, JSON.stringify(await p.evaluate(a.slice(3)))); await settle(p); await show('js'); continue; } if (a.startsWith('SHOT:')) { await shot(p, a.slice(5)); continue; }
  const [t, v, i, ans] = a.split('/'); let r = await act(p, t, v || null, i || null, { answers: ans ? ans.split(';') : [], timeout: +process.env.TO || 90000 }); await show(a + (r.err ? ' ERROR ' + r.err : '') + (r.timeout ? ' TIMEOUT' : '') + (r.missing ? ' MISSING ' + r.missing : '') + ' picks ' + r.log.join(' > ')); }
console.log('page errs', p.errs); await b.close();
