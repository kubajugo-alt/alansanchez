await idle(40000,true); await sleep(500);
for (const size of ['Small','Medium','Large']) {
  await page.evaluate(s=>{ const b=document.querySelector('#opt-text'); let n=0; while(!b.textContent.includes(s)&&n++<5) b.click(); }, size); await sleep(300);
  await page.keyboard.press('n'); await sleep(900);
  for (let i=0;i<20;i++){
    const r=await page.evaluate(()=>{const p=document.querySelector('#closeup .page'); const pr=p.getBoundingClientRect(); const cut=[...p.querySelectorAll('*')].filter(e=>e.children.length===0&&e.textContent.trim()&&e.getBoundingClientRect().bottom>pr.bottom-2).map(e=>e.textContent.trim().slice(0,60)); return {fs:getComputedStyle(p).fontSize,h:p.clientHeight, sh:p.scrollHeight, t:p.textContent.trim().slice(0,40).replace(/\n/g,' '), n:getComputedStyle(document.querySelector('#closeup .next')).visibility, cut:cut.slice(0,3)};});
    log(size,i,JSON.stringify(r)); if(r.cut.length||size==='Medium') await shot('nb_'+size+'_'+i);
    if(r.n==='hidden') break; await page.click('#closeup .next'); await sleep(250);
  }
  await page.keyboard.press('Escape'); await sleep(700);
}
