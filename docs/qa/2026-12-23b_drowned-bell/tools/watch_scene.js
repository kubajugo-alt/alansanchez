// Script for probe.js: lets a preview scene play, skipping each line after HOLD ms, picks the choice in PICK (or the first), a frame every STEP ms -> f_000.jpg ...
const HOLD=+(process.env.HOLD||900), STEP=+(process.env.STEP||900), MAX=+(process.env.MAX||150000), PICK=(process.env.PICK||'').split('|').filter(Boolean); const t0=Date.now(); let n=0,q=0,lastSkip=0,lastF=0; const caps=[];
while(Date.now()-t0<MAX){ const s=await page.evaluate(()=>({b:Engine.busy,d:!!Engine.dialogResolve,sk:!!Engine.skipFn,sp:Engine.speaking&&Engine.speaking.id,st:Engine.still&&Engine.still.name,sel:document.querySelector('#title').classList.contains('hidden')}));
 if(caps[caps.length-1]!==(s.sp||s.st)&&(s.sp||s.st)) caps.push(s.sp||s.st);
 if(Date.now()-lastF>STEP){ lastF=Date.now(); await shot('f_'+String(n++).padStart(3,'0')); }
 if(s.d){ await sleep(400); await page.evaluate(pk=>{const bs=[...document.querySelectorAll('#dialog button')]; const b=bs.find(b=>pk.some(k=>b.textContent.includes(k)))||bs[0]; b&&b.click();},PICK); }
 if(s.sk&&Date.now()-lastSkip>HOLD){ lastSkip=Date.now(); await page.keyboard.press('Space'); }
 if(!s.b&&!s.d){ if(++q>25) break; } else q=0; await sleep(100); }
log('frames',n,'secs',Math.round((Date.now()-t0)/1000)); log(caps.join(' '));
