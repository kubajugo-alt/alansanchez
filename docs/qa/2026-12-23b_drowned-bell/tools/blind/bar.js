// marker position from screen pixels only: clip of the bar, decoded with ffmpeg
const cp=process.getBuiltinModule('child_process');
globalThis.markerX = async (clip) => { const t=Date.now(); const b=await page.screenshot({clip,type:'png'}); const t2=Date.now(); const raw=cp.execFileSync('ffmpeg',['-v','error','-i','pipe:0','-f','rawvideo','-pix_fmt','gray','pipe:1'],{input:b,maxBuffer:1e8});
  const w=clip.width,h=clip.height; let best=-1,bx=-1; for(let x=0;x<w;x++){ let s=0; for(let y=0;y<h;y++) s+=raw[y*w+x]; if(s>best){best=s;bx=x;} } return {t:(t+t2)/2,x:bx+clip.x,v:best/h}; };
globalThis.timed = async (clip,lo,hi,target,bx,by,lat=30,speed=540) => { await page.mouse.move(bx,by); const a=await markerX(clip); await sleep(60); const b=await markerX(clip); const dir=Math.sign(b.x-a.x)||1; // reflect
  let d; if(dir>0) d = target>=b.x ? target-b.x : (hi-b.x)+(hi-target); else d = target<=b.x ? b.x-target : (b.x-lo)+(target-lo); let wait=d/speed*1000-(Date.now()-b.t)-lat; if(wait<0) wait+=2*(hi-lo)/speed*1000; await sleep(wait); await page.mouse.click(bx,by); return {a:a.x,b:b.x,dir,wait:Math.round(wait)}; };
