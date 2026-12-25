// Usage: node roomfilm.js <base> <outdir> <light|full> <fps> <seconds> room:ch[:flag=1,..] ... : films rooms on a virtual clock with a gull sent over at once (S.life.fly); local copy only
const {chromium}=require('playwright'),fs=require('fs');const [,,base,out,fx,fps,secs,...rs]=process.argv;
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({args:['--mute-audio']});const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(fx=>{localStorage.setItem('drowned-bell-content','full');localStorage.setItem('drowned-bell-tips',JSON.stringify({seen:[],off:true}));localStorage.setItem('drowned-bell-effects',fx)},fx);
await p.clock.install();await p.goto(base+'?scene=walklab'+(process.env.LIFE0?'&life=0':''),{waitUntil:'load'});for(let i=0;i<300;i++){if(await p.evaluate(()=>!!document.querySelector('#title.ready')))break;await new Promise(r=>setTimeout(r,200))}
await p.evaluate(()=>{S.walkLab=null;document.querySelector('#btn-new').click()});await new Promise(r=>setTimeout(r,4000));
for(const r of rs){const [id,ch,fl='']=r.split(':');await p.evaluate(([id,ch,fl])=>{const f=Engine.state.flags;for(const k in f)delete f[k];Object.assign(f,{ch:+ch,heard_machine:true,met_celeste:true,met_vasco:true,se_visited:true,cais_entered:true,harbour:true,metRui:true});for(const k of fl.split(',').filter(Boolean)){const [a,v]=k.split('=');f[a]=v===undefined?true:+v||0}
 Engine.goRoom(id,'map',{noSave:true,noEnter:true});},[id,ch,fl]);await new Promise(r=>setTimeout(r,4500));
 await p.evaluate(()=>{try{S.life&&S.life.fly(0)}catch(e){}});await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1000))).catch(()=>{});
 for(let n=0;n<fps*secs;n++){await p.clock.runFor(1000/fps);await p.screenshot({path:`${out}/${id}_${ch}_${String(n).padStart(3,'0')}.jpg`,type:'jpeg',quality:82})}
 await p.clock.resume();console.log(r,'ok')}
console.log('errors',JSON.stringify([...new Set(errs)].slice(0,8)));await b.close()})();
