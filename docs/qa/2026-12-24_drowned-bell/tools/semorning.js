// Usage: node semorning.js <base> <outdir> <runs> : plays the epilogue's tram at the Sé (S.seMorning) with Thursday's flags, on a virtual clock, 6 frames a second
const {chromium}=require('playwright'),fs=require('fs');const [,,base,out,runs]=process.argv;
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({args:['--mute-audio']});const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();
await p.addInitScript(()=>{localStorage.setItem('drowned-bell-content','full');localStorage.setItem('drowned-bell-tips',JSON.stringify({seen:[],off:true}));localStorage.setItem('drowned-bell-effects','full')});
await p.clock.install();await p.goto(base+'?scene=walklab',{waitUntil:'load'});for(let i=0;i<300;i++){if(await p.evaluate(()=>!!document.querySelector('#title.ready')))break;await new Promise(r=>setTimeout(r,200))}
await p.evaluate(()=>{S.walkLab=null;document.querySelector('#btn-new').click()});await new Promise(r=>setTimeout(r,4000));
for(let k=0;k<+runs;k++){await p.evaluate(()=>{const f=Engine.state.flags;for(const x in f)delete f[x];Object.assign(f,{ch:5,thursday:true,dawn:true,se_visited:true,met_vasco:true});window.D=0;S.seMorning(()=>{}).then(()=>window.D=1)});
 await new Promise(r=>setTimeout(r,2500));await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+20))).catch(()=>{});
 for(let n=0;n<60;n++){await p.clock.runFor(166);await p.screenshot({path:`${out}/${k}_${String(n).padStart(2,'0')}.jpg`,type:'jpeg',quality:82});if(await p.evaluate(()=>window.D))break}
 console.log(k,'pigeons',await p.evaluate(()=>S.life.flock.length));await p.clock.resume();await new Promise(r=>setTimeout(r,1500))}
await b.close()})();
