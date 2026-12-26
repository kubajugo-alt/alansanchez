const fs=process.getBuiltinModule('fs');
globalThis.vt = async () => page.evaluate(() => { // only text painted on screen: in viewport, opaque enough, not covered
  const out=[]; const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){ const n=w.currentNode; const s=n.textContent.trim(); if(!s) continue; const e=n.parentElement; if(!e||['SCRIPT','STYLE','NOSCRIPT'].includes(e.tagName)) continue;
    const r=document.createRange(); r.selectNodeContents(n); const b=r.getBoundingClientRect();
    if(b.width<3||b.height<3||b.bottom<2||b.right<2||b.top>innerHeight-2||b.left>innerWidth-2) continue;
    if(!e.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue;
    let o=1; for(let p=e;p;p=p.parentElement) o*=+getComputedStyle(p).opacity; if(o<0.35) continue;
    out.push({s,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}); }
  return out; });
globalThis.T0=Date.now();
globalThis.fr=0;
// watch: until quietMs without text change or maxMs; logs text, one frame per change
globalThis.watch = async (name,maxMs,quietMs=7000,every=0) => { const t0=Date.now(); let last='',lastCh=Date.now(),k=0,lastShot=0; const lines=[];
  while(Date.now()-t0<maxMs){ let v; try{ v=await vt(); }catch(e){ await sleep(300); continue; }
    const cur=v.map(q=>q.s).filter(q=>q.length>1).join(' | ');
    if(cur!==last){ last=cur; lastCh=Date.now(); const l=((Date.now()-t0)/1000).toFixed(1)+' '+cur; lines.push(l); fs.appendFileSync(S+'/transcript.txt',new Date().toISOString().slice(11,19)+' '+name+' '+cur+'\n');
      if(cur){ await sleep(600); await shot('f_'+name+'-'+String(k++).padStart(2,'0')); lastShot=Date.now(); } }
    else if(every&&Date.now()-lastShot>every){ await shot('f_'+name+'-'+String(k++).padStart(2,'0')); lastShot=Date.now(); }
    if(Date.now()-lastCh>quietMs) break; await sleep(200); }
  return lines; };
globalThis.settle = async (name,maxMs=90000,gap=2600) => { const t0=Date.now(); let last='',lastCh=t0,lastTalk=t0+1800,k=globalThis.kk||0; const lines=[];
  while(Date.now()-t0<maxMs){ let v; try{ v=await vt(); }catch(e){ await sleep(300); continue; }
    const cur=v.map(q=>q.s).filter(q=>q.length>1).join(' | ');
    if(cur!==last){ last=cur; lastCh=Date.now(); lines.push('   '+((Date.now()-t0)/1000).toFixed(1)+' '+cur); fs.appendFileSync(S+'/transcript.txt',new Date().toISOString().slice(11,19)+' '+name+' '+cur+'\n');
      if(cur.length>22){ await sleep(500); await shot('f_'+name+'-'+String(k++).padStart(2,'0')); } }
    if(cur.split(' | ').some(q=>q.length>22)) { if(Date.now()-lastCh<16000) lastTalk=Date.now(); }
    if(Date.now()-lastTalk>gap) break; await sleep(150); }
  globalThis.kk=k; return lines; };
globalThis.act = async (name,steps) => { globalThis.kk=0; const out=[]; for(const st of steps.split(';').map(s=>s.trim()).filter(Boolean)){ const a=st.split(/\s+/); out.push('> '+st);
    if(a[0]==='L') await click(+a[1],+a[2]);
    else if(a[0]==='R'){ await page.mouse.move(+a[1],+a[2],{steps:5}); await sleep(100); await page.mouse.click(+a[1],+a[2],{button:'right',delay:50}); }
    else if(a[0]==='D'){ await page.mouse.dblclick(+a[1],+a[2],{delay:40}); }
    else if(a[0]==='M'){ await page.mouse.move(+a[1],+a[2],{steps:5}); }
    else if(a[0]==='G'){ await page.mouse.move(+a[1],+a[2],{steps:5}); await page.mouse.down(); await sleep(150); await page.mouse.move(+a[3],+a[4],{steps:18}); await sleep(120); await page.mouse.up(); }
    else if(a[0]==='K') await page.keyboard.press(a[1]);
    else if(a[0]==='C'){ const want=st.slice(2).trim(); const q=(await vt()).find(q=>q.s.includes(want)); if(!q){ out.push('   choice not visible'); continue; } await click(q.x,q.y); }
    else if(a[0]==='N'){ // hover along a row at y until the on-screen label reads a[1], then click
      const y=+(a[2]||330); let ok=false; for(let x=60;x<1240&&!ok;x+=35){ await page.mouse.move(x,y); await sleep(70); const v=await vt(); if(v.some(q=>(q.s.replace(/\s/g,'_')===a[1]||q.s.replace(/\s/g,'_').endsWith('_on_'+a[1])))){ await page.mouse.click(x,y,{delay:50}); ok=true; out.push('   found at '+x+','+y); } } if(!ok){ out.push('   not found'); continue; } }
    else if(a[0]==='W'){ await sleep(+a[1]); continue; }
    else if(a[0]==='S'){ await shot('f_'+name+'-'+String(globalThis.kk++).padStart(2,'0')); continue; }
    out.push(...await settle(name)); }
  await shot('f_'+name+'-'+String(globalThis.kk++).padStart(2,'0')); return out; };
