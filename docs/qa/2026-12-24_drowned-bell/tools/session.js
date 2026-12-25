// Long-lived browser session driven over HTTP. Usage: node session.js <url> <port> <workdir> [storageState.json] ; then curl -d '<js body>' localhost:<port>/  (page, ctx, shot, click, seq, tx available)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs');
const [,,URL_,PORT,WD,STATE]=process.argv;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--mute-audio']});
 const ctx=await b.newContext({viewport:{width:1280,height:720},storageState:STATE&&fs.existsSync(STATE)?STATE:undefined});
 let page=await ctx.newPage(); const t0=Date.now()-1000*(+process.env.T0||0);
 process.on('unhandledRejection',e=>fs.appendFileSync(WD+'/server_err.log',String(e)+'\n'));
 setInterval(()=>ctx.storageState({path:WD+'/st_auto.json'}).catch(()=>{}),60000);
 const lg=(f,o)=>fs.appendFileSync(WD+'/'+f,JSON.stringify({t:+((Date.now()-t0)/1000).toFixed(1),...o})+'\n');
 page.on('console',m=>{if(m.type()!='log')lg('console.jsonl',{type:m.type(),text:m.text().slice(0,400)})});
 page.on('pageerror',e=>lg('console.jsonl',{type:'pageerror',text:String(e).slice(0,400)}));
 page.on('requestfailed',r=>lg('net.jsonl',{fail:r.url(),e:r.failure()?.errorText}));
 page.on('response',r=>{if(r.status()>=400)lg('net.jsonl',{status:r.status(),url:r.url()})});
 // transcript of text that is really visible on screen (generic: no ids, no game state)
 let seen=[];
 const vis=()=>page.evaluate(()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){const s=n.nodeValue.trim();if(!s)continue;const e=n.parentElement;if(!e||!e.checkVisibility||!e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;
   const r=e.getBoundingClientRect();if(r.width<3||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
   const cx=Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),cy=Math.min(innerHeight-1,Math.max(0,r.top+r.height/2));
   out.push(s+(e.tagName=='BUTTON'?' [btn '+Math.round(cx)+','+Math.round(cy)+']':''))}return out});
 setInterval(async()=>{try{const v=await vis();const neu=v.filter(x=>!seen.includes(x));if(neu.length)lg('transcript.jsonl',{txt:neu});seen=v}catch(e){}},350);
 const api={page,ctx,b,fs,WD,vis,
  now:()=>+((Date.now()-t0)/1000).toFixed(1),
  shot:async(n)=>{const p=`${WD}/shots/${n}.jpg`;await page.screenshot({path:p,type:'jpeg',quality:80});return p},
  wait:ms=>new Promise(r=>setTimeout(r,ms)),
  click:async(x,y)=>{await page.mouse.move(x,y,{steps:4});await api.wait(80);await page.mouse.click(x,y)},
  // n screenshots every ms, for a contact sheet
  seq:async(n,cnt,ms)=>{for(let i=0;i<cnt;i++){await api.shot(`${n}_${String(i).padStart(2,'0')}`);await api.wait(ms)}return n},
  setPage:p=>{page=p;api.page=p}};
 http.createServer((q,s)=>{let d='';q.on('data',c=>d+=c).on('end',async()=>{try{
   const f=new (Object.getPrototypeOf(async()=>{}).constructor)(...Object.keys(api),d);const r=await f(...Object.values(api));s.end(JSON.stringify(r??null)+'\n')}catch(e){s.end('ERR '+e+'\n')}})}).listen(+PORT,'127.0.0.1');
 await page.goto(URL_,{waitUntil:'load',timeout:90000});lg('console.jsonl',{type:'loaded',ver:b.version()});
})();
