// lists every image the game registers and every character frame, room, layer. usage: node dump.mjs <base> <out.json>
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [base,out]=process.argv.slice(2);
const b=await chromium.launch({args:['--mute-audio']});const p=await b.newPage({viewport:{width:1280,height:720}});
const reqs=new Set(),bad=[];p.on('request',r=>{reqs.add(r.url().replace(base,''))});p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
await p.addInitScript(()=>{window.FAST=true;try{localStorage.setItem('drowned-bell-content','full')}catch(e){}});
await p.goto(base+'/?preload=all&scene=shopjobs');await p.waitForSelector('#title.ready',{timeout:400000});
const d=await p.evaluate(()=>{const E=window.Engine,cl=(o,n=0)=>{if(o==null||typeof o!='object')return typeof o=='function'?'fn':o;if(n>6)return '…';if(o instanceof Element||o instanceof Image)return 'el';if(Array.isArray(o))return o.map(x=>cl(x,n+1));const r={};for(const k of Object.keys(o))r[k]=cl(o[k],n+1);return r};
 return {img:Object.fromEntries(Object.entries(E.IMG).map(([k,v])=>[k,[v.naturalWidth||v.width,v.naturalHeight||v.height,v.src||'']])),sprites:cl(E.SPRITES),chars:cl(E.CHARS),rooms:cl(E.ROOMS),stills:window.STILLS,closeups:window.CLOSEUPS,extra:window.EXTRA_STILLS,items:cl(E.ITEMS)}});
d.reqs=[...reqs];d.bad=bad;fs.writeFileSync(out,JSON.stringify(d));console.log(Object.keys(d.img).length,'images',Object.keys(d.sprites).length,'sprites',Object.keys(d.chars).length,'chars',Object.keys(d.rooms).length,'rooms',reqs.size,'req',bad);await b.close();
