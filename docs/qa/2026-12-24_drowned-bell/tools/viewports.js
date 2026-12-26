// Usage: node viewports.js <base> <state.json> <outdir> : the same saved room on several screens, with touch: a tap walks, a long press names, the bag and menu open
const {chromium}=require('playwright');const [,,base,st,out]=process.argv;require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--mute-audio']});
for(const [n,w,h,t,s] of [['phoneP',390,844,1,2],['phoneL',844,390,1,2],['tabP',768,1024,1,1],['desk1920',1920,1080,0,1],['ultra',2560,1080,0,1]]){
const c=await b.newContext({viewport:{width:w,height:h},storageState:st,hasTouch:!!t,isMobile:!!t,deviceScaleFactor:s});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto(base);await p.waitForSelector('#title.ready',{timeout:90000});await p.screenshot({path:`${out}/${n}_0title.jpg`,type:'jpeg',quality:80});
const bt=await p.evaluate(()=>{const e=[...document.querySelectorAll('#title button')].find(x=>/continue/i.test(x.textContent));const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]});
t?await p.touchscreen.tap(bt[0],bt[1]):await p.mouse.click(bt[0],bt[1]);await p.waitForTimeout(7000);await p.screenshot({path:`${out}/${n}_1room.jpg`,type:'jpeg',quality:80});
const m=await p.evaluate(()=>{const r=document.querySelector('#menu-btn').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]});
t?await p.touchscreen.tap(m[0],m[1]):await p.mouse.click(m[0],m[1]);await p.waitForTimeout(700);await p.screenshot({path:`${out}/${n}_2menu.jpg`,type:'jpeg',quality:80});
console.log(n,'continue',bt.map(Math.round),'menu',m.map(Math.round),er);await c.close()}
await b.close()})();
