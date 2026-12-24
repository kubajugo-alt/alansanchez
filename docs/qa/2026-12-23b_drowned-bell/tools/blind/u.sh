#!/bin/bash
# u.sh name itemLabel x y  : open the bag, find an item by its hover label, pick it, click it on x,y; watch
S=/tmp/claude-0/s/293010927745/scratchpad/play
{ echo "const S='$S';"; cat $S/boot.js; cat <<EOT
await page.mouse.move(640,450); await sleep(350); await page.mouse.move(640,714,{steps:5}); await sleep(800);
let f=null; for(let x=60;x<1240;x+=40){ await page.mouse.move(x,650); await sleep(60); if((await vt()).some(q=>q.s.toLowerCase().includes('$2'.toLowerCase())&&q.s!=='Read'&&q.s!=='Look')){f=x;break;} }
if(f===null) return ['item not found: $2'];
await page.mouse.click(f,650,{delay:50}); await sleep(350);
globalThis.kk=0; const pre=['picked $2 at '+f]; if('$3'==='N'){ const r=await act('$1','N $4 ${5:-330}'); return pre.concat(r);} await click($3,$4);
const r=await settle('$1',${5:-120000},${6:-3500}); await shot('f_$1-'+String(globalThis.kk++).padStart(2,'0')); return pre.concat(r);
EOT
} > $S/u.tmp; rm -f $S/shots/f_$1-*.jpg $S/shots/s_$1-*.jpg
curl -s -m 590 localhost:8900 --data-binary @$S/u.tmp | python3 -c "
import sys,json
t=sys.stdin.read()
try: d=json.loads(t); print('ms',d['ms']); print('\n'.join(d['r']))
except Exception: print(t[:1500])"
c=$(ls $S/shots/f_$1-*.jpg 2>/dev/null| wc -l); [ $c -eq 0 ] || ffmpeg -v error -y -framerate 1 -i $S/shots/f_$1-%02d.jpg -vf "scale=512:-1,tile=3x$(( c>15?5:(c+2)/3 )):padding=3" -fps_mode vfr -q:v 5 $S/shots/s_$1-%d.jpg; echo "$c frames"
