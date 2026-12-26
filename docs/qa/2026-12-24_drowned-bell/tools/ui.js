// Usage: node ui.js <base> <state.json> <outdir> : menu, Escape, Tab, click outside, small screens
const {chromium}=require('playwright');const [,,base,st,out]=process.argv;require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--mute-audio']});const c=await b.newContext({viewport:{width:1280,height:720},storageState:st});const p=await c.newPage();
await p.goto(base);await p.waitForSelector('#title.ready',{timeout:90000});await p.mouse.click(659,481);await p.waitForTimeout(9000);
const top=()=>p.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>e.scrollTop>0).map(e=>(e.id||e.className||e.tagName)+':'+e.scrollTop).join()+' win:'+scrollY);
const vis=()=>p.evaluate(()=>{const e=document.querySelector('#menu,.menu,#options');return [...document.querySelectorAll('[id*=menu],[class*=menu]')].map(e=>(e.id||e.className)+':'+(e.offsetParent!==null&&getComputedStyle(e).visibility!='hidden'&&getComputedStyle(e).opacity!=='0'&&!e.hidden)).join()});
await p.screenshot({path:out+'/0.jpg',type:'jpeg',quality:80});
await p.mouse.click(1242,31);await p.waitForTimeout(900);await p.screenshot({path:out+'/1menu.jpg',type:'jpeg',quality:80});console.log('open',await vis());
await p.keyboard.press('Escape');await p.waitForTimeout(700);await p.screenshot({path:out+'/2esc.jpg',type:'jpeg',quality:80});console.log('esc',await vis());
for(let i=0;i<14;i++){await p.keyboard.press('Tab');await p.waitForTimeout(80)}console.log('tab',await top());await p.screenshot({path:out+'/3tab.jpg',type:'jpeg',quality:80});
console.log('active',await p.evaluate(()=>document.activeElement&&(document.activeElement.id+'|'+document.activeElement.textContent.slice(0,40))));
await b.close()})();
