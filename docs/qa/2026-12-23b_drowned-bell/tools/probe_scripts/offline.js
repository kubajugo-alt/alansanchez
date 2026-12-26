const st=()=>page.evaluate(()=>{const s=Offline.state(); return {job:s.job&&{done:s.job.done,of:s.job.of,mb:Math.round(s.job.got/1e6)},ver:!!(s.state&&s.state.version)};});
const t0=Date.now(); const T=()=>Math.round((Date.now()-t0)/1000);
const press=async n=>{ const b=page.locator('#offline button:visible',{hasText:new RegExp('^'+n)}).first(); await b.click({timeout:8000}); };
await sleep(2000); await page.evaluate(()=>{Offline.open()}); await sleep(1500); await press('Download'); await sleep(7000); log(T(),'downloading',JSON.stringify(await st())); await press('Pause'); await sleep(3000); log(T(),'paused',JSON.stringify(await st()));
await page.reload({waitUntil:'load'}); await sleep(6000); await page.evaluate(()=>{Offline.open()}); await sleep(1500); await press('Continue'); log(T(),'pressed Continue after reload');
for(let i=0;i<30;i++){ await sleep(5000); const s=await st(); log(T(),JSON.stringify(s)); if(s.ver&&!s.job) break; }
await shot('ready'); await ctx.setOffline(true); await page.reload({waitUntil:'load'}).then(()=>log('offline reload ok')).catch(e=>log('offline reload FAILED',e.message));
const bad=[]; page.on('requestfailed',r=>bad.push(r.url().replace(/.*8110/,'')+' '+(r.failure()||{}).errorText));
await page.waitForSelector('#title.ready',{timeout:60000}); await page.evaluate(()=>document.querySelector('#btn-continue').click()); await idle(60000,true); log('offline room',await page.evaluate(()=>Engine.room&&Engine.room.id)); await shot('offline_start');
for(const r of ['police','lavadouro','antiques']){ await page.evaluate(r=>{Game.goRoom(r)},r); await idle(40000,true); await sleep(1500); log('offline',r,await page.evaluate(()=>Engine.room&&Engine.room.id)); await shot('offline_'+r); }
log('failed requests offline',JSON.stringify([...new Set(bad)].slice(0,8)));
