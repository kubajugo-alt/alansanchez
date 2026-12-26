import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [base,out]=process.argv.slice(2);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();
await p.goto(base);await p.waitForFunction(()=>window.Engine&&window.SPRITES&&window.Engine.CHARS&&document.readyState==='complete',null,{timeout:60000});await p.waitForTimeout(3000);
const d=await p.evaluate(()=>{const C={};for(const[k,c]of Object.entries(Engine.CHARS)){C[k]=JSON.parse(JSON.stringify({f:c.frames,anim:c.anim,sf:c.seatedFrames&&c.seatedFrames.source,scale:c.scale}))}
 const rooms={};for(const[k,r]of Object.entries(window.S&&S.ROOMS||Engine.ROOMS||{})){rooms[k]=(r.npcs||[]).map(n=>({id:n.id,ch:n.ch,h:n.h,anim:n.anim,frames:n.frames,talkFrames:n.talkFrames}))}
 return{S:SPRITES,F:window.FACES,C,rooms}});
fs.writeFileSync(out,JSON.stringify(d));console.log(Object.keys(d.S).length,Object.keys(d.C).length,Object.keys(d.rooms).length);await b.close();
