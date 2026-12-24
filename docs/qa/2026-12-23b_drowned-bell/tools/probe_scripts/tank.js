// Light effects: frames around the moment he leaves the tank, as fast as the browser gives them; also the actor's cross-fade state
const cdp=await ctx.newCDPSession(page); const fs=require('fs'); let on=false,n=0; const T=[];
cdp.on('Page.screencastFrame',async f=>{ cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{}); if(on){ fs.writeFileSync(OUT+'/t_'+String(n).padStart(4,'0')+'.jpg',Buffer.from(f.data,'base64')); n++; } });
await cdp.send('Page.startScreencast',{format:'jpeg',quality:75,maxWidth:1280,maxHeight:720,everyNthFrame:1}); on=true;
const t0=Date.now(); let last='',q=0; while(Date.now()-t0<150000){ const s=await page.evaluate(()=>{const p=Engine.player;return {b:Engine.busy,k:p&&p.pose,vis:p&&p.visible,fade:p&&p.prevKey,sp:Engine.speaking&&Engine.speaking.id,warp:window.WARP};}); const k=JSON.stringify([s.k,s.vis,s.sp]); if(k!==last){ log(Date.now()-t0,'frame',n,k,s.warp); last=k; } if(!s.b){ if(++q>30)break; } else q=0; await sleep(40); }
