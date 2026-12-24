const S0=()=>page.evaluate(()=>({room:Engine.room&&Engine.room.id,busy:Engine.busy,cap:(document.querySelector('#speech').style.display!=='none'&&document.querySelector('#speech').textContent)||(document.querySelector('#narration').style.display!=='none'&&document.querySelector('#narration .txt').textContent)||'',clock:document.querySelector('#clock').classList.contains('on')&&document.querySelector('#clock').textContent,inv:Engine.state.inv.join(','),dead:!document.querySelector('#death').classList.contains('hidden'),water:Engine.state.flags.water,struck:(Engine.state.flags.struck||[]).join(','),px:Engine.player&&[Math.round(Engine.player.x),Math.round(Engine.player.y)]}));
const free=async(max=60000,skip=true)=>{const t=Date.now();let q=0;while(Date.now()-t<max){const s=await page.evaluate(()=>({b:Engine.busy,d:!!Engine.dialogResolve,dead:!document.querySelector('#death').classList.contains('hidden'),skip:!!Engine.skipFn}));if(s.d||s.dead)return s;if(!s.b){if(++q>4)return s;}else q=0;if(skip&&s.skip)await page.keyboard.press('Space');await sleep(120);}return 'timeout';};
const pick=async n=>{await page.evaluate(()=>document.querySelector('#invbar').classList.add('show'));await sleep(350);const b=await page.evaluate(n=>{const s=[...document.querySelectorAll('#inventory .slot')].find(s=>s.title.toLowerCase().includes(n.toLowerCase()));if(!s)return null;const r=s.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/3];},n);if(!b)return 'no item '+n;await page.mouse.click(...b);await sleep(200);return true;};
const useOn=async(n,x,y)=>{const r=await pick(n);if(r!==true)log(r);await click(x,y);await sleep(300);};
const choose=async t=>{const ok=await page.evaluate(t=>{const b=[...document.querySelectorAll('#dialog button')].find(b=>b.textContent.toLowerCase().includes(t.toLowerCase()));if(b){b.click();return true;}return [...document.querySelectorAll('#dialog button')].map(b=>b.textContent);},t);return ok;};
await free(40000); page.evaluate(()=>{Game.goRoom('cistern','convent')}); await sleep(3000); await free(120000); log(JSON.stringify(await S0())); await shot('c0');
await useOn('knife',1078,560); log('free ropes',JSON.stringify(await free())); log(JSON.stringify(await S0()));
await useOn('lantern',1078,560); await free(); log(JSON.stringify(await S0()));
const pl=await page.evaluate(()=>{const b=Engine.player.bbox();return [b.x+b.w/2,b.y+b.h/2]});
await useOn('knife',pl[0],pl[1]); await free(); log('palm',JSON.stringify(await S0()));
await shot('c1');
// wrong order: Ferreira first, three times
for(let k=0;k<4;k++){ await useOn('tongue',585,232); await sleep(500); const f=await free(); const s=await S0(); log('wrong',k,JSON.stringify(s)); await shot('wrong'+k); if(s.dead)break; }
await sleep(1500); await shot('death'); log(await page.evaluate(()=>document.querySelector('#death').innerText));
await page.click('#btn-retry'); await sleep(2500); await free(); log('retry',JSON.stringify(await S0())); await shot('retry');
// reload in the cistern
await page.reload({waitUntil:'load'}); await page.waitForSelector('#title.ready',{timeout:90000}); await sleep(500); await shot('title'); await page.click('#btn-continue'); await sleep(2500); await free(); log('reloaded',JSON.stringify(await S0())); await shot('reloaded');
