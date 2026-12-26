// node look.mjs <base> <out.jpg> <@list|regex> [step] [cellH] [width]   each sprite: heat map of what moves | the real drawing at the top of a breath, x6
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [base,out,sel,step='1',cellH='190',width='1900',amp='6']=process.argv.slice(2);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(base);await p.waitForFunction(()=>window.Engine&&Engine.CHARS&&document.readyState==='complete',null,{timeout:60000});await p.waitForTimeout(2500);
const list=sel[0]==='@'?fs.readFileSync(sel.slice(1),'utf8').split('\n').filter(Boolean):null;
const r=await p.evaluate(async({list,sel,step,H,W,amp})=>{
 window.requestAnimationFrame=()=>0;window.WARP=true;window.LIT3D=false;const E=Engine;await new Promise(r=>setTimeout(r,300));
 E.lightsOn=()=>[];E.groundShadows=()=>{};E.lightSprite=c=>c;E.faceImage=null;E.skinTint=null;E.RS=1;
 let ks=list||Object.keys(SPRITES).filter(k=>new RegExp(sel).test(k));ks=ks.filter((k,i)=>i%step===0&&SPRITES[k]);
 const sc=document.getElementById('scene'),g=sc.getContext('2d');const cells=[];
 for(const k of ks){const sp=SPRITES[k],im=new Image();im.src=(sp.src||'art/sprites/'+k+'.webp');try{await im.decode()}catch(e){continue}
  E.IMG['spr:'+k]=im;const ch=Object.keys(E.CHARS)[0],a=new E.Actor('t',ch,0,0,'e');
  const show=(H-12),f=Math.min(show/sp.hh,440/sp.w),w=Math.ceil(sp.w*f);
  a.frameKey=()=>k;a.def={ambient:true};a.height=()=>sp.h*f;a.x=sp.ax*f+20;a.y=sp.fy*f+14;a.rate=1;a.seed=0;a.breath=.95;
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#777';g.fillRect(0,0,sc.width,sc.height);a.calm=amp;a.drawBody();
  const c=document.createElement('canvas');c.width=w*2+4;c.height=H;const x=c.getContext('2d');x.fillStyle='#333';x.fillRect(0,0,c.width,H);
  x.drawImage(sc,20,14,w,show,w+2,12,w,show);
  // heat: one at breath 1/head 0..., taken from the largest movement over a cycle
  x.globalAlpha=.75;x.filter='grayscale(1)';x.drawImage(im,0,12,sp.w*f,sp.hh*f);x.filter='none';x.globalAlpha=1;
  a.calm=1;const u=(window.BREATH[k]&&BREATH[k][0][0]?BREATH[k][0][0][2]:.137*sp.h)*f,fns=[];for(let t=0;t<8;t+=1){a.breath=t*.95;fns.push(a.motion(sp.h*f,sp.ax*f,sp.fy*f,sp,k,true,null))}
  const d=x.getImageData(0,12,w,show);for(let j=0;j<show;j+=1)for(let i=0;i<w;i+=1){const q=(j*w+i)*4;if(j%3||i%3){const q0=((j-j%3)*w+(i-i%3))*4;if(d.data[q0+3]&&d._||0);}
   if(j%2===0&&i%2===0){let m=0;for(const fn of fns){const r=fn(i,j);m=Math.max(m,Math.hypot(r[0]-i,r[1]-j))}const v=Math.min(1,m/(.042*u));for(const o of [0,1,w,w+1]){const z=q+o*4;if(z<d.data.length&&(d.data[z]!==51||d.data[z+1]!==51)){d.data[z]+= (255-d.data[z])*v*.85;d.data[z+2]*=1-v*.7;d.data[z+1]*=1-v*.5}}}}
  x.putImageData(d,0,12);x.fillStyle='#fff';x.font='10px sans-serif';x.fillText(k.slice(-Math.floor(c.width/5.2)),1,9);cells.push(c);delete E.IMG['spr:'+k];}
 const rows=[];let row=[],w=0;for(const c of cells){if(w+c.width>W&&row.length){rows.push(row);row=[];w=0}row.push(c);w+=c.width+3}rows.push(row);
 const o=document.createElement('canvas');o.width=W;o.height=rows.length*H;const x=o.getContext('2d');rows.forEach((r,j)=>{let u=0;for(const c of r){x.drawImage(c,u,j*H);u+=c.width+3}});
 return {n:cells.length,u:o.toDataURL('image/jpeg',.85)}},{list,sel,step:+step,H:+cellH,W:+width,amp:+amp});
fs.writeFileSync(out,Buffer.from(r.u.split(',')[1],'base64'));console.log(out,r.n);await b.close();
