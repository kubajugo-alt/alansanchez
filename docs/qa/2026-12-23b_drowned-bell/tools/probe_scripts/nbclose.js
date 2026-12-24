await idle(40000,true); await sleep(500);
for(let k=0;k<4;k++){ await page.keyboard.press('n'); await sleep(900);
 await page.keyboard.press('Escape'); const t=Date.now(); let out=[]; while(Date.now()-t<6000){ const s=await page.evaluate(()=>({b:Engine.busy,c:Engine.cutscene,h:document.querySelector('#closeup').classList.contains('hidden'),sp:Engine.speaking&&Engine.speaking.id})); if(!out.length||JSON.stringify(out[out.length-1].s)!==JSON.stringify(s)) out.push({t:Date.now()-t,s}); await sleep(40);} log(k,JSON.stringify(out)); }
