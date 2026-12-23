// An item in hand, Alan standing in front of what takes it: no object may read as "use it on Alan" (handoff entry 120).
//   node scripts/tests/items_on_alan.mjs http://localhost:8098/ [part of]
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,,base,part='0',of='1']=process.argv; const b=await chromium.launch(), p=await b.newPage({viewport:{width:1280,height:720}}); const er=[]; p.on('pageerror',e=>er.push(e.message));
await p.addInitScript(()=>{try{localStorage.setItem('drowned-bell-content','full');localStorage.setItem('drowned-bell-tips',JSON.stringify({seen:[],off:true}));}catch(e){}});
await p.goto(base); await p.waitForSelector('#title.ready',{timeout:90000}); await p.evaluate(()=>{window.Story.newGame=async()=>{};document.querySelector('#btn-new')?.click();}); await p.waitForTimeout(500);
const rooms=await p.evaluate(()=>Object.keys((window.S&&S.ROOMS)||Engine.rooms||Engine.ROOMS));
const res=await p.evaluate(async([rooms,part,of])=>{ const E=Engine, out=[]; const cv=document.querySelector('canvas#game')||E.canvas; const v=(x,h)=>{try{return typeof x==='function'?x.call(h):x;}catch(e){return null;}};
 for(const [ri,r] of rooms.entries()){ if(ri%of!=part||r==='map')continue; for(const ch of [2,3,5]){ try{ Object.assign(S.F(),{ch}); await Game.goRoom(r,null,{instant:true,noEnter:true,noSave:true}); }catch(e){continue;} if(E.room.id&&E.room.id!==r)continue; Game.cutscene=false;
  await new Promise(q=>setTimeout(q,60));
  for(const h of E.room.hotspots||[]){ if(!h.items)continue; let ok=true; try{ok=!h.when||h.when();}catch(e){ok=false;} if(!ok||!h.at)continue; let rect=h.rect; if(!rect)continue;
   for(const it of Object.keys(h.items)){ if(it==='any')continue; const pl=E.player; pl.visible=true; pl.x=h.at[0]; pl.y=h.at[1]; E.selItem=it;
    let bad=0,n=0; for(const fx of [.25,.5,.75])for(const fy of [.2,.4,.6,.8]){ let x=rect[0]+rect[2]*fx,y=rect[1]+rect[3]*fy; const u=window.Parallax&&Parallax.active&&E.room.depth?Parallax.at(x,y):[x,y]; const c=E.canvas.getBoundingClientRect(); E.busy=false; E.canvas.dispatchEvent(new MouseEvent('mousemove',{clientX:c.left+u[0]*c.width/1280,clientY:c.top+u[1]*c.height/720,bubbles:true})); const t=(document.querySelector('#hover')||E.hoverEl).textContent; n++; if(/ on Alan$/.test(t))bad++; }
    const self=(E.room.self&&E.room.self.items&&E.room.self.items[it]); if(bad)out.push(`${r}|${v(h.name,h)}|${it}|${bad}/${n}${self?' (also for himself)':''}`); else out.push('ok'); E.selItem=null; } } } } return out; },[rooms,+part,+of]);
const bad=[...new Set(res.filter(x=>x!=='ok'))]; console.log(rooms.length+' rooms, tried '+res.length+', on Alan: '+bad.length); console.log(bad.slice(0,60).join('\n')); console.log('errors',[...new Set(er)].slice(0,4)); await b.close();
process.exit(bad.length || er.length ? 1 : 0);
