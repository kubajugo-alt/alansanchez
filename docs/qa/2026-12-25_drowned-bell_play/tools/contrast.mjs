// Contrast of the interface's text against what is really behind it: node contrast.mjs <snaps dir> <out dir> : hides the text, takes the picture, compares the text's colour with the brightest and the median tenth of the pixels under it. (Captions have a dark outline as well: listed apart.)
import fs from 'fs'; import { launch, open, settle, act, snap, NODRAW } from './lib.mjs';
import { execFileSync } from 'child_process';
const [dir, out] = process.argv.slice(2), b = await launch(); const rows = [];
const measure = async (p, where, sel) => { const els = await p.evaluate(sel => { const r = []; for (const e of document.querySelectorAll(sel)) { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (!n.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(), c = getComputedStyle(n.parentElement); let o = 1; for (let x = n.parentElement; x; x = x.parentElement) o *= +getComputedStyle(x).opacity; if (q.width > 3 && q.height > 3 && q.top >= 0 && q.bottom <= innerHeight && q.left >= 0 && q.right <= innerWidth && c.visibility === 'visible' && o > 0.05) r.push({ t: n.textContent.trim().slice(0, 40), c: c.color, o, s: parseFloat(c.fontSize), b: +c.fontWeight >= 700, sh: c.textShadow !== 'none', q: [q.left, q.top, q.width, q.height].map(Math.round) }); } } return r; }, sel); if (!els.length) { console.log(where, 'no text'); return; }
  await p.evaluate(s => { const x = document.createElement('style'); x.id = '__h'; x.textContent = `${s.split(',').map(q => q + ',' + q + ' *').join(',')} { color: transparent !important; text-shadow: none !important; -webkit-text-stroke: 0 !important }`; document.head.appendChild(x); }, sel); const f = `${out}/ct_${where.replace(/\W+/g, '_')}.png`; await p.screenshot({ path: f }); await p.evaluate(() => document.querySelector('#__h').remove()); rows.push({ where, f, els }); };
{ const p = await open(b, { cont: false, fast: false }); await p.waitForTimeout(3500); await measure(p, 'title', '#title'); await p.context().close(); }
for (const [n, who] of [[1, 'ines'], [48, null], [116, null]]) { const p = await open(b, { save: snap(dir, n).state, fast: false, query: '?life=0' }); await settle(p, { other: 'stop' }); await p.evaluate(() => document.querySelector('#menu').classList.add('open')); await p.waitForTimeout(300); await measure(p, 'menu ' + n, '#menu'); await p.evaluate(() => document.querySelector('#menu').classList.remove('open'));
  if (who) { await p.evaluate(w => { Game.act(w, 'talk'); }, who); for (let i = 0; i < 100 && !(await p.evaluate(() => !!document.querySelector('#dialog.open'))); i++) { await p.waitForTimeout(200); await p.keyboard.press('Space'); } await measure(p, 'choices ' + n, '#dialog'); }
  else { await p.evaluate(() => { Engine.readItem('notebook'); }); await p.waitForTimeout(1500); await measure(p, 'notebook ' + n, '#closeup'); }
  await p.evaluate(() => Engine.toast('Game saved', 8000)); await p.waitForTimeout(400); await measure(p, 'toast ' + n, '#toast'); await p.context().close(); }
fs.writeFileSync(out + '/ct.json', JSON.stringify(rows)); await b.close();
console.log(execFileSync('python3', ['-c', `
import json,re
from PIL import Image
import numpy as np
L=lambda a:(lambda x:np.where(x<=.03928,x/12.92,((x+.055)/1.055)**2.4)@np.array([.2126,.7152,.0722]))(np.asarray(a,float)/255)
for r in json.load(open('${out}/ct.json')):
    im=np.asarray(Image.open(r['f']).convert('RGB')); res=[]
    for e in r['els']:
        x,y,w,h=e['q']; px=im[y:y+h,x:x+w].reshape(-1,3)
        if not len(px): continue
        m=[float(v) for v in re.findall(r'[\\d.]+',e['c'])]; al=(m[3] if len(m)>3 else 1)*e['o']; bg=L(px); col=L(np.array(m[:3])*al+px*(1-al))
        c=(np.maximum(bg,col)+.05)/(np.minimum(bg,col)+.05); need=3 if e['s']>=24 or (e['b'] and e['s']>=18.7) else 4.5; res.append((float(np.median(c)),float(np.percentile(c,10)),need,e['t'],e['s'],e['sh']))
    bad=[x for x in res if x[0]<x[2]]; print(r['where'],len(res),'texts, lowest median %.1f'%min(x[0] for x in res),'| under the limit:',[(round(x[0],1),x[3],x[4]) for x in bad][:12])
`]).toString());
