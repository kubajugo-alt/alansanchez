await idle(20000);
const st=()=>page.evaluate(()=>({scroll:document.querySelector('#game').scrollTop, foc:(document.activeElement.id||document.activeElement.className||document.activeElement.tagName), bag:document.querySelector('#invbar').className}));
await sleep(3000); await page.evaluate(()=>{Game.giveItem('ledger',true);Game.giveItem('newspaper',true)});
log('start',JSON.stringify(await st()));
await page.keyboard.press('n'); await sleep(900);
for(let i=0;i<9;i++){ await page.keyboard.press('Tab'); await sleep(200); log('closeup tab',i,JSON.stringify(await st())); }
await shot('tab_closeup'); await page.keyboard.press('Escape'); await sleep(700); log('after close',JSON.stringify(await st())); await shot('tab_after');
// menu
await page.evaluate(()=>{document.querySelector('#game').scrollTop=0}); 
await page.mouse.click(1244,32); await sleep(400);
for(let i=0;i<22;i++){ await page.keyboard.press('Tab'); await sleep(120); const s=await st(); if(s.scroll) {log('menu tab',i,JSON.stringify(s)); break;} }
await shot('tab_menu');
