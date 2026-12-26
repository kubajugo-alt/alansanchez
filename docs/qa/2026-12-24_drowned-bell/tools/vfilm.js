// Usage: [SKIP=frames: skip each line after so many frames] [STATE=save.json] [PICK='a|b'] [CLIP=x,y,w,h] node vfilm.js <base> <scene|-> <outdir> <fps> <max virtual s> [light|full] [full|discreet] [body.js]
// Films a scene on a virtual clock (page.clock), one frame at a time, so that joins between poses are seen at true speed on a slow machine. Local copy only.
// Writes f_00000.jpg..., log.tsv (frame, virtual s, speaking line, still, caption). Picture only.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const [,,base,scene,out,fps='12',max='60',fx='full',content='full',body]=process.argv;
(async()=>{fs.mkdirSync(out,{recursive:true});for(const f of fs.readdirSync(out))if(/^f_/.test(f))fs.unlinkSync(path.join(out,f));
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--mute-audio']});const ctx=await b.newContext({viewport:{width:1280,height:720}});const page=await ctx.newPage();
const errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});
await page.addInitScript(([fx,c])=>{localStorage.setItem('drowned-bell-content',c);localStorage.setItem('drowned-bell-tips',JSON.stringify({seen:[],off:true}));localStorage.setItem('drowned-bell-effects',fx)},[fx,content]);
const ST=process.env.STATE?JSON.parse(fs.readFileSync(process.env.STATE)).origins[0].localStorage.map(x=>[x.name,x.value]):null;
if(ST)await page.addInitScript(l=>{if(!sessionStorage.__st){sessionStorage.__st=1;for(const[k,v]of l)if(!/content|effects/.test(k))localStorage.setItem(k,v)}},ST);
await page.clock.install();await page.goto(base+(scene==='-'?'':'?scene='+scene),{waitUntil:'load'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<600;i++){if(await page.evaluate(()=>!!document.querySelector('#title.ready')))break;await sleep(200)}
await page.evaluate(c=>document.querySelector(c?'#btn-continue':'#btn-new').click(),!!ST);
await sleep(2500);await page.clock.pauseAt(Date.now()+5000).catch(()=>{});
const clip=process.env.CLIP?(([x,y,width,height])=>({x,y,width,height}))(process.env.CLIP.split(',').map(Number)):undefined;
const pick=(process.env.PICK||'').split('|').filter(Boolean),dt=1000/+fps;let q=0,log=[];const t0=Date.now();
const AF=Object.getPrototypeOf(async function(){}).constructor;const step=body?new AF('page','n','t','sleep',fs.readFileSync(body,'utf8')):null;
for(let n=0;n<+max*fps;n++){await page.clock.runFor(dt);if(Date.now()-t0>+(process.env.WALL||110)*1000){console.log('wall limit');break}
 const s=await page.evaluate(()=>({b:Engine.busy,d:!!Engine.dialogResolve,sp:Engine.speaking&&Engine.speaking.id||'',st:Engine.still&&Engine.still.name||'',r:Engine.room&&Engine.room.id,sk:!!Engine.skipFn}));
 await page.screenshot({path:path.join(out,'f_'+String(n).padStart(5,'0')+'.jpg'),type:'jpeg',quality:82,clip});log.push([n,(n/fps).toFixed(2),s.r,s.sp,s.st].join('\t'));
 if(step)await step(page,n,n/fps,sleep);
 if(process.env.SKIP&&s.sk){const k=s.sp||s.st;globalThis.K===k?globalThis.C++:(globalThis.K=k,globalThis.C=0);if(globalThis.C>=+process.env.SKIP){globalThis.C=0;await page.evaluate(()=>Engine.skipFn&&Engine.skipFn())}}
 if(s.d){await page.evaluate(pk=>{const bs=[...document.querySelectorAll('#dialog button')];const b=bs.find(b=>pk.some(k=>b.textContent.includes(k)))||bs[0];b&&b.click()},pick)}
 if(!s.b&&!s.d&&!s.st){if(++q>fps*4)break}else q=0}
fs.writeFileSync(path.join(out,'log.tsv'),log.join('\n'));console.log('frames',log.length,'wall s',Math.round((Date.now()-t0)/1000),'errors',JSON.stringify([...new Set(errs)].slice(0,5)));await b.close()})();
