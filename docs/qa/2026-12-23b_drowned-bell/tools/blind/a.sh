#!/bin/bash
# a.sh name "L x y; R x y; G x1 y1 x2 y2; K key; W ms; S" : player actions, each followed by waiting for speech to end; text + 3-col sheets
S=/tmp/claude-0/s/293010927745/scratchpad/play; n=$1; rm -f $S/shots/f_$n-*.jpg $S/shots/s_$n-*.jpg
{ echo "const S='$S';"; cat $S/boot.js; echo "return await act('$n',\`$2\`);"; } | curl -s -m 590 localhost:8900 --data-binary @- | python3 -c "
import sys,json
t=sys.stdin.read()
try: d=json.loads(t); print('ms',d['ms']); print('\n'.join(d['r']))
except Exception: print(t[:1500])"
c=$(ls $S/shots/f_$n-*.jpg | wc -l); [ $c -eq 1 ] && cp $S/shots/f_$n-00.jpg $S/shots/s_$n-1.jpg || ffmpeg -v error -y -framerate 1 -i $S/shots/f_$n-%02d.jpg -vf "scale=${W:-512}:-1,tile=3x$(( c>15?5:(c+2)/3 )):padding=3" -fps_mode vfr -q:v 5 $S/shots/s_$n-%d.jpg; echo "$c frames"
