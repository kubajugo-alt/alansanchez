// Usage: node pins.js <base> <outdir> <state.json ...> : opens the map from each saved game, lists its pins with their target, clicks each one and photographs where Alan lands
const {chromium}=require('playwright');const [,,base,out,...sts]=process.argv;require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--mute-audio']});
for(const st of sts){const n=st.replace(/.*st_|\.json/g,'');const c=await b.newContext({viewport:{width:1280,height:720},storageState:st});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(base);await p.waitForSelector('#title.ready',{timeout:90000});await p.mouse.click(659,481);await p.waitForTimeout(6000);
await p.evaluate(()=>Engine.goRoom('map',Engine.room&&Engine.room.id,{noSave:true}));await p.waitForTimeout(3500);
const pins=await p.evaluate(()=>Engine.room.id=='map'?(typeof Engine.room.hotspots=='function'?Engine.room.hotspots():Engine.room.hotspots).filter(h=>h.exit&&(!h.when||h.when())).map(h=>[typeof h.name=='function'?h.name():h.name,typeof h.exit=='function'?h.exit():h.exit,!!(h.locked&&h.locked())]):Engine.room.id);console.log(n,JSON.stringify(pins));
if(Array.isArray(pins))for(const [name,ex,lock] of pins){if(lock)continue;await p.evaluate(([ex])=>Engine.goRoom(ex,'map',{noSave:true}),[ex]);await p.waitForTimeout(2600);await p.screenshot({path:`${out}/${n}_${ex}.jpg`,type:'jpeg',quality:70});}
await c.close()}await b.close()})();
