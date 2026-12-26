await idle(20000);
const st=()=>page.evaluate(()=>({room:Engine.room&&Engine.room.id, inv:Engine.state.inv, flags:Object.keys(Engine.state.flags||{}).length, title:document.querySelector('#title').className, disp:getComputedStyle(document.querySelector('#title')).display+'/'+getComputedStyle(document.querySelector('#title')).visibility+'/'+getComputedStyle(document.querySelector('#title')).opacity, foc:document.activeElement.id, saves:Object.keys(localStorage)}));
await page.evaluate(()=>{Game.giveItem('ledger',true);Game.giveItem('key',true)});
log(JSON.stringify(await st()));
await page.keyboard.press('n'); await sleep(900);
for(let i=0;i<12;i++){ await page.keyboard.press('Tab'); await sleep(150); const f=(await st()).foc; if(f==='btn-new'){ await shot('focus_on_hidden_newgame'); await page.keyboard.press('Enter'); break;} }
await sleep(2500); log('after enter',JSON.stringify(await st())); await shot('after_enter'); await sleep(6000); log(JSON.stringify(await st())); await shot('after_enter2');
// external: bag hover while documents open, bag+captions
