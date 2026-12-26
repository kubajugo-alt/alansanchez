#!/bin/bash
# nb.sh out [pages] : photograph the notebook pages
S=/tmp/claude-0/s/293010927745/scratchpad/play; n=${2:-6}; rm -f $S/shots/nb?.jpg
$S/g.sh 'await click(1138,34); await sleep(900); for(let i=0;i<'$n';i++){ await page.screenshot({path:"'$S'/shots/nb"+i+".jpg",type:"jpeg",quality:75}); const a=(await page.screenshot({clip:{x:930,y:350,width:24,height:20}})).toString("base64").length; if(i<'$n'-1){ await click(942,360); await sleep(700);} } await page.keyboard.press("Escape"); await sleep(500); return 1' >/dev/null
cd $S/shots; ffmpeg -v error -y -framerate 1 -i nb%d.jpg -vf "crop=700:680:300:20,scale=460:-1,tile=3x2" -frames:v 1 -q:v 4 $1.jpg; echo $S/shots/$1.jpg
