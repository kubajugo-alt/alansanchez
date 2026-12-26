#!/bin/bash
# v.sh name maxMs quietMs 'js before' [every] : act, then watch text; prints lines, builds a 3-col sheet
S=/tmp/claude-0/s/293010927745/scratchpad/play; n=$1
rm -f $S/shots/f_$n-*.jpg $S/shots/s_$n-*.jpg
{ echo "const S='$S';"; cat $S/boot.js; echo "${4:-}; return await watch('$n',$2,$3,${5:-0});"; } | curl -s localhost:8900 --data-binary @- | python3 -c "
import sys,json
t=sys.stdin.read()
try:
  d=json.loads(t); print('ms',d['ms']); print('\n'.join(d['r'] or []))
except Exception: print(t[:1500])"
c=$(ls $S/shots/f_$n-*.jpg 2>/dev/null | wc -l); [ $c -gt 0 ] && ffmpeg -v error -y -framerate 1 -i $S/shots/f_$n-%02d.jpg -vf "scale=512:-1,tile=3x$(( c>15?5:(c+2)/3 )):padding=3" -fps_mode vfr -q:v 5 $S/shots/s_$n-%d.jpg; echo "$c frames"
